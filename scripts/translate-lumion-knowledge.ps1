param(
  [string]$Comparison = (Join-Path $PSScriptRoot 'lumion-knowledge-comparison.json'),
  [string]$Plan = (Join-Path $PSScriptRoot 'lumion-knowledge-import-plan.json'),
  [string]$SwedishData = (Join-Path $PSScriptRoot '..\data\knowledge-articles.json'),
  [string]$EnglishData = (Join-Path $PSScriptRoot '..\data\knowledge-articles.en.json'),
  [string]$Cache = (Join-Path $env:TEMP 'lumion-sv-en-translation-cache.json')
)

$ErrorActionPreference = 'Stop'
$separator = "`n[[[BMSEP]]]`n"

function Add-BlockTexts($Block, [Collections.Generic.HashSet[string]]$Set) {
  if ($Block.type -in @('paragraph', 'heading')) { if ($Block.text) { [void]$Set.Add([string]$Block.text) } }
  elseif ($Block.type -eq 'list') { foreach ($item in $Block.items) { if ($item) { [void]$Set.Add([string]$item) } } }
  elseif ($Block.type -eq 'table') { foreach ($row in $Block.rows) { foreach ($cell in $row) { if ($cell) { [void]$Set.Add([string]$cell) } } } }
}

function Get-GoogleTranslation([string]$Text) {
  $encoded = [Uri]::EscapeDataString($Text)
  $uri = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=sv&tl=en&dt=t&q=$encoded"
  $lastError = $null
  for ($attempt = 1; $attempt -le 5; $attempt++) {
    try {
      $client = [Net.WebClient]::new()
      $client.Encoding = [Text.Encoding]::UTF8
      try { $raw = $client.DownloadString($uri) } finally { $client.Dispose() }
      $json = $raw | ConvertFrom-Json
      return (($json[0] | ForEach-Object { [string]$_[0] }) -join '')
    } catch {
      $lastError = $_
      Start-Sleep -Seconds ([Math]::Min(10, $attempt * 2))
    }
  }
  throw $lastError
}

function Convert-Block($Block, $Translations) {
  if ($Block.type -in @('paragraph', 'heading')) { return [pscustomobject]@{ type=$Block.type; text=$Translations[[string]$Block.text] } }
  if ($Block.type -eq 'list') { return [pscustomobject]@{ type='list'; items=@($Block.items | ForEach-Object { $Translations[[string]$_] }) } }
  if ($Block.type -eq 'table') { return [pscustomobject]@{ type='table'; rows=@($Block.rows | ForEach-Object { $row=$_; ,@($row | ForEach-Object { $Translations[[string]$_] }) }) } }
  return $Block
}

$comparisonData = Get-Content -Raw -Encoding utf8 $Comparison | ConvertFrom-Json
$planData = Get-Content -Raw -Encoding utf8 $Plan | ConvertFrom-Json
$sourceByTitle = @{}
$texts = [Collections.Generic.HashSet[string]]::new()
foreach ($source in $comparisonData.sourceArticles) {
  $sourceByTitle[[string]$source.title] = $source
  [void]$texts.Add([string]$source.title)
  foreach ($block in $source.blocks) { Add-BlockTexts $block $texts }
}

$translations = @{}
if (Test-Path -LiteralPath $Cache) {
  $cached = Get-Content -Raw -Encoding utf8 $Cache | ConvertFrom-Json
  foreach ($property in $cached.psobject.Properties) { $translations[$property.Name] = [string]$property.Value }
}
$pending = @($texts | Where-Object { -not $translations.ContainsKey($_) })
Write-Output ("Translation strings: {0}; cached: {1}; pending: {2}" -f $texts.Count, $translations.Count, $pending.Count)

$chunks = [Collections.Generic.List[object]]::new()
$current = [Collections.Generic.List[string]]::new(); $length = 0
foreach ($text in $pending) {
  $addition = $text.Length + $separator.Length
  if ($current.Count -gt 0 -and $length + $addition -gt 1800) { [void]$chunks.Add(@($current)); $current = [Collections.Generic.List[string]]::new(); $length = 0 }
  [void]$current.Add($text); $length += $addition
}
if ($current.Count -gt 0) { [void]$chunks.Add(@($current)) }

for ($index = 0; $index -lt $chunks.Count; $index++) {
  $chunk = @($chunks[$index])
  $translated = Get-GoogleTranslation ($chunk -join $separator)
  $parts = @($translated -split '\s*\[\[\[BMSEP\]\]\]\s*')
  if ($parts.Count -ne $chunk.Count) {
    for ($itemIndex = 0; $itemIndex -lt $chunk.Count; $itemIndex++) { $translations[$chunk[$itemIndex]] = Get-GoogleTranslation $chunk[$itemIndex] }
  } else {
    for ($itemIndex = 0; $itemIndex -lt $chunk.Count; $itemIndex++) { $translations[$chunk[$itemIndex]] = $parts[$itemIndex].Trim() }
  }
  if (($index + 1) % 10 -eq 0 -or $index + 1 -eq $chunks.Count) {
    $translations | ConvertTo-Json -Depth 3 | Set-Content -Encoding utf8 $Cache
    Write-Output ("Translated chunks: {0}/{1}" -f ($index + 1), $chunks.Count)
  }
  Start-Sleep -Milliseconds 120
}

$swedish = Get-Content -Raw -Encoding utf8 $SwedishData | ConvertFrom-Json
$swedishBySlug = @{}; foreach ($article in $swedish) { $swedishBySlug[$article.slug] = $article }
$english = [Collections.Generic.List[object]]::new()
foreach ($article in (Get-Content -Raw -Encoding utf8 $EnglishData | ConvertFrom-Json)) { [void]$english.Add($article) }
$englishBySlug = @{}; foreach ($article in $english) { $englishBySlug[$article.slug] = $article }

foreach ($item in $planData.items) {
  $source = $sourceByTitle[[string]$item.sourceTitle]
  if ($item.action -eq 'enrich') {
    $target = $englishBySlug[[string]$item.slug]
    $combined = [Collections.Generic.List[object]]::new()
    foreach ($block in $target.blocks) { [void]$combined.Add($block) }
    [void]$combined.Add([pscustomobject]@{ type='heading'; text='Deep dive' })
    foreach ($block in $source.blocks) { [void]$combined.Add((Convert-Block $block $translations)) }
    $target.blocks = @($combined)
  } else {
    $sv = $swedishBySlug[[string]$item.slug]
    $newBlocks = @($source.blocks | ForEach-Object { Convert-Block $_ $translations })
    $newArticle = [pscustomobject][ordered]@{
      title = $translations[[string]$source.title]
      blocks = $newBlocks
      slug = $sv.slug
      category = $sv.category
      subcategory = $sv.subcategory
      order = $sv.order
      excerpt = if ($sv.excerpt) { $translations[[string]$sv.excerpt] } else { $translations[[string]$source.title] }
    }
    [void]$english.Add($newArticle); $englishBySlug[$newArticle.slug] = $newArticle
  }
}

$english | ConvertTo-Json -Depth 20 -Compress | Set-Content -Encoding utf8 $EnglishData
$indexPath = Join-Path (Split-Path $EnglishData) 'knowledge-article-index.en.json'
@($english | ForEach-Object { [ordered]@{ slug=$_.slug; title=$_.title; excerpt=$_.excerpt; category=$_.category; subcategory=$_.subcategory; order=$_.order } }) | ConvertTo-Json -Depth 5 -Compress | Set-Content -Encoding utf8 $indexPath
Write-Output ("English articles written: {0}" -f $english.Count)
