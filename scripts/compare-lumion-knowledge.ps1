param(
  [string]$Source = 'C:\Users\Vince\Downloads\Lumion_bokforingstips_utan_forfattaruppgifter.docx',
  [string]$Knowledge = (Join-Path $PSScriptRoot '..\data\knowledge-articles.json'),
  [string]$Report = (Join-Path $PSScriptRoot 'lumion-knowledge-comparison.json')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Get-Text([System.Xml.XmlNode]$Node, [System.Xml.XmlNamespaceManager]$Ns) {
  return (($Node.SelectNodes('.//w:t', $Ns) | ForEach-Object { $_.InnerText }) -join '')
}

function Normalize-Title([string]$Value) {
  if (-not $Value) { return '' }
  $value = $Value.Replace(([string][char]0x00AD), '').Normalize([Text.NormalizationForm]::FormD)
  $builder = [Text.StringBuilder]::new()
  foreach ($character in $value.ToCharArray()) {
    if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($character) -ne [Globalization.UnicodeCategory]::NonSpacingMark) {
      [void]$builder.Append($character)
    }
  }
  return (($builder.ToString().Normalize([Text.NormalizationForm]::FormC).ToLowerInvariant() -replace '[^a-z0-9åäö]+', ' ') -replace '\s+', ' ').Trim()
}

function Get-TitleTokens([string]$Value) {
  $stop = @('bokfora','bokforing','bokforingen','med','och','for','i','pa','av','till','fran','att','en','ett','den','det','de','som','sa','har','exempel','guide','guider','kompletta','varje','ditt','din','ert','era','sjalv','eller','kan','hur','vad','vilka','ny','funktion')
  $tokens = [Collections.Generic.HashSet[string]]::new()
  foreach ($token in ((Normalize-Title $Value) -split ' ')) {
    if ($token.Length -ge 3 -and $token -notin $stop) { [void]$tokens.Add($token) }
  }
  return [string[]]$tokens
}

function Get-TitleScore([string]$SourceTitle, [string]$ExistingTitle) {
  $sourceTokens = @(Get-TitleTokens $SourceTitle)
  $existingTokens = @(Get-TitleTokens $ExistingTitle)
  if ($sourceTokens.Count -eq 0 -or $existingTokens.Count -eq 0) { return 0 }
  $overlap = @($sourceTokens | Where-Object { $_ -in $existingTokens }).Count
  $coverage = $overlap / $sourceTokens.Count
  $precision = $overlap / $existingTokens.Count
  $sourceNormalized = Normalize-Title $SourceTitle
  $existingNormalized = Normalize-Title $ExistingTitle
  $containsBonus = if ($existingNormalized.Contains($sourceNormalized) -or $sourceNormalized.Contains($existingNormalized)) { 0.2 } else { 0 }
  return [Math]::Min(1, ($coverage * 0.7) + ($precision * 0.3) + $containsBonus)
}

function Get-WordArticles([string]$Path) {
  $zip = [System.IO.Compression.ZipFile]::OpenRead($Path)
  try {
    $entry = $zip.GetEntry('word/document.xml')
    $reader = [IO.StreamReader]::new($entry.Open())
    try { [xml]$xml = $reader.ReadToEnd() } finally { $reader.Dispose() }
    $ns = [Xml.XmlNamespaceManager]::new($xml.NameTable)
    $ns.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
    $articles = @()
    $current = $null
    foreach ($node in $xml.SelectSingleNode('//w:body', $ns).ChildNodes) {
      if ($node.LocalName -eq 'p') {
        $styleNode = $node.SelectSingleNode('./w:pPr/w:pStyle', $ns)
        $style = if ($styleNode) { $styleNode.GetAttribute('val', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main') } else { 'Normal' }
        $text = Get-Text $node $ns
        if ($style -in @('Heading1', 'Rubrik1')) {
          if ($current) { $articles += [pscustomobject]$current }
          $current = [ordered]@{ title = $text; blocks = @() }
          continue
        }
        if (-not $current -or -not $text.Trim()) { continue }
        # Word-underlagen kan ange länken som en fristående URL eller som en
        # källrad (exempelvis "Källadress: https://..."). Länkar ska inte
        # importeras till Kunskapsbanken.
        if ($text -match 'https?://') { continue }
        if ($style -in @('Heading2', 'Rubrik2')) {
          $current.blocks += [pscustomobject]@{ type = 'heading'; text = $text }
        } elseif ($node.SelectSingleNode('./w:pPr/w:numPr', $ns)) {
          if ($current.blocks.Count -gt 0 -and $current.blocks[$current.blocks.Count - 1].type -eq 'list') {
            $current.blocks[$current.blocks.Count - 1].items += $text
          } else {
            $items = @($text)
            $current.blocks += [pscustomobject]@{ type = 'list'; items = $items }
          }
        } else {
          $current.blocks += [pscustomobject]@{ type = 'paragraph'; text = $text }
        }
      } elseif ($node.LocalName -eq 'tbl' -and $current) {
        $rows = [Collections.Generic.List[object]]::new()
        foreach ($row in $node.SelectNodes('./w:tr', $ns)) {
          $cells = [Collections.Generic.List[string]]::new()
          foreach ($cell in $row.SelectNodes('./w:tc', $ns)) { [void]$cells.Add((Get-Text $cell $ns)) }
          [void]$rows.Add(@($cells))
        }
        $current.blocks += [pscustomobject]@{ type = 'table'; rows = @($rows) }
      }
    }
    if ($current) { $articles += [pscustomobject]$current }
    return $articles
  } finally { $zip.Dispose() }
}

function Get-BlockText($Blocks) {
  $parts = [Collections.Generic.List[string]]::new()
  foreach ($block in $Blocks) {
    if ($block.type -in @('paragraph', 'heading')) { [void]$parts.Add([string]$block.text) }
    elseif ($block.type -eq 'list') { foreach ($item in $block.items) { [void]$parts.Add([string]$item) } }
    elseif ($block.type -eq 'table') { foreach ($row in $block.rows) { foreach ($cell in $row) { [void]$parts.Add([string]$cell) } } }
  }
  return ($parts -join "`n")
}

$sourceArticles = Get-WordArticles $Source
$knowledgeArticles = Get-Content -Raw -Encoding utf8 $Knowledge | ConvertFrom-Json
$byTitle = @{}
foreach ($article in $knowledgeArticles) { $byTitle[(Normalize-Title $article.title)] = $article }

$matches = [Collections.Generic.List[object]]::new()
$missing = [Collections.Generic.List[object]]::new()
foreach ($sourceArticle in $sourceArticles) {
  $key = Normalize-Title $sourceArticle.title
  $sourceText = Get-BlockText $sourceArticle.blocks
  if ($byTitle.ContainsKey($key)) {
    $existing = $byTitle[$key]
    $existingText = Get-BlockText $existing.blocks
    [void]$matches.Add([pscustomobject]@{
      sourceTitle = $sourceArticle.title
      slug = $existing.slug
      existingTitle = $existing.title
      sourceCharacters = $sourceText.Length
      existingCharacters = $existingText.Length
      deltaCharacters = $sourceText.Length - $existingText.Length
      sourceBlocks = $sourceArticle.blocks.Count
      existingBlocks = $existing.blocks.Count
      sourceTables = @($sourceArticle.blocks | Where-Object type -eq 'table').Count
      existingTables = @($existing.blocks | Where-Object type -eq 'table').Count
    })
  } else {
    $best = $null
    $bestScore = 0
    foreach ($candidate in $knowledgeArticles) {
      $score = Get-TitleScore $sourceArticle.title $candidate.title
      if ($score -gt $bestScore) { $bestScore = $score; $best = $candidate }
    }
    [void]$missing.Add([pscustomobject]@{ title = $sourceArticle.title; characters = $sourceText.Length; blocks = $sourceArticle.blocks.Count; tables = @($sourceArticle.blocks | Where-Object type -eq 'table').Count; candidateSlug = $best.slug; candidateTitle = $best.title; candidateScore = [Math]::Round($bestScore, 3) })
  }
}

$reportObject = [ordered]@{
  generatedAt = (Get-Date).ToString('o')
  source = $Source
  sourceArticleCount = $sourceArticles.Count
  knowledgeArticleCount = $knowledgeArticles.Count
  matchedCount = $matches.Count
  missingCount = $missing.Count
  sourceLongerCount = @($matches | Where-Object deltaCharacters -gt 200).Count
  missing = @($missing)
  matches = @($matches | Sort-Object deltaCharacters -Descending)
  sourceArticles = @($sourceArticles)
}
$reportObject | ConvertTo-Json -Depth 8 | Set-Content -Encoding utf8 $Report
[pscustomobject]$reportObject | Select-Object sourceArticleCount,knowledgeArticleCount,matchedCount,missingCount,sourceLongerCount | Format-List
'MISSING TITLES'
$missing | Select-Object title,candidateScore,candidateSlug,candidateTitle | Format-Table -AutoSize -Wrap
'TOP CONTENT DELTAS'
$matches | Sort-Object deltaCharacters -Descending | Select-Object -First 40 sourceTitle,slug,sourceCharacters,existingCharacters,deltaCharacters,sourceBlocks,existingBlocks,sourceTables,existingTables | Format-Table -AutoSize
