param(
  [switch]$Apply,
  [string]$Comparison = (Join-Path $PSScriptRoot 'lumion-knowledge-comparison.json'),
  [string]$SwedishData = (Join-Path $PSScriptRoot '..\data\knowledge-articles.json'),
  [string]$PlanOutput = (Join-Path $PSScriptRoot 'lumion-knowledge-import-plan.json')
)

$ErrorActionPreference = 'Stop'

function ConvertTo-Slug([string]$Value) {
  $value = $Value.Replace(([string][char]0x00AD), '').Normalize([Text.NormalizationForm]::FormD)
  $builder = [Text.StringBuilder]::new()
  foreach ($character in $value.ToCharArray()) {
    if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($character) -ne [Globalization.UnicodeCategory]::NonSpacingMark) { [void]$builder.Append($character) }
  }
  return (($builder.ToString().ToLowerInvariant() -replace '[^a-z0-9]+', '-') -replace '(^-|-$)', '')
}

function Get-Taxonomy([string]$Title) {
  $lower = ConvertTo-Slug $Title
  if ($lower -match '^bokfora|^debit-och-kredit|^kontant-metoden|^lone-specifikation') { return @('bokforing', 'ovrig-bokforing') }
  if ($lower -match 'arsredovis|arsstamma|faststallelse|k2|k3|ixbrl|kontroll-balans|bokslut|noter') { return @('redovisningsnormer', 'arsredovisning') }
  if ($lower -match 'avdrag|skatt|moms|f-skatt|reseavdrag|prisbas') { return @('deklaration', 'skatter-och-avgifter') }
  if ($lower -match 'utdelning|tacknings|lon-eller|aktiebolag|enskild-firma|foretagarordlista') { return @('ekonomistyrning', 'organisation-och-styrning') }
  return @('blogg', 'ovrigt-blogg')
}

$explicitMatches = @{
  'arbetsgivardeklaration' = 'skattedeklaration-arbetsgivare'
  'bokfora-arets-resultat' = 'arets-resultat'
  'bokfora-avskrivningar' = 'avskrivningar'
  'bokfora-eget-uttag' = 'eget-uttag'
  'bokfora-export-och-momsfri-forsaljning' = 'tjansteforsaljning-export'
  'bokfora-forutbetalda-intakter' = 'forutbetalda-intakter'
  'bokfora-koncernbidrag' = 'koncernbidrag'
  'bokfora-kontorsmaterial' = 'kontorsmaterial'
  'bokfora-milersattning' = 'milersattningar'
  'bokfora-momsredovisning' = 'momsredovisning'
  'bokfora-nyemission' = 'nyemission'
  'bokfora-personalfest' = 'personalfester'
  'bokfora-presentkort' = 'presentkort'
  'bokfora-ranteintakter' = 'ranteintakter'
  'bokfora-reklamgava' = 'reklamgavor-till-kunder'
  'bokfora-semesterersattning' = 'semesterlon-semesterersattning'
  'bokfora-sjuklon' = 'sjuklon-sjukersattning'
  'bokfora-sjukvard-och-halsovard' = 'sjukvard-halsovard'
  'bokfora-skattekonto' = 'skattekontot'
  'bokfora-teckningsoptioner' = 'emission-teckningsoptioner'
  'bokfora-traktamente' = 'traktamenten'
  'bokfora-upplupna-kostnader' = 'upplupna-kostnader'
  'bokfora-utlagg' = 'eget-utlagg'
  'bokfora-varulager' = 'varulager'
  'julgava-till-anstallda' = 'julgavor-till-anstallda'
  'hobbyverksamhet' = 'hobbyverksamhet-ink'
  'tackningsbidrag' = 'totalt-tackningsbidrag'
}

$comparisonData = Get-Content -Raw -Encoding utf8 $Comparison | ConvertFrom-Json
$sourceArticles = @($comparisonData.sourceArticles)
$articles = [Collections.Generic.List[object]]::new()
foreach ($article in (Get-Content -Raw -Encoding utf8 $SwedishData | ConvertFrom-Json)) { [void]$articles.Add($article) }
$bySlug = @{}; $usedSlugs = [Collections.Generic.HashSet[string]]::new()
foreach ($article in $articles) { $bySlug[$article.slug] = $article; [void]$usedSlugs.Add([string]$article.slug) }
$nextOrder = ($articles | Measure-Object order -Maximum).Maximum + 1
$plan = [Collections.Generic.List[object]]::new()
$deepeningHeading = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('RsO2cmRqdXBuaW5n'))

foreach ($source in $sourceArticles) {
  $sourceTitle = [string]$source.title
  $targetSlug = $explicitMatches[(ConvertTo-Slug $sourceTitle)]
  if ($targetSlug) {
    if (-not $bySlug.ContainsKey($targetSlug)) { throw "Missing mapped article: $targetSlug" }
    $target = $bySlug[$targetSlug]
    $newBlocks = [Collections.Generic.List[object]]::new()
    [void]$newBlocks.Add([pscustomobject]@{ type = 'heading'; text = $deepeningHeading })
    foreach ($block in $source.blocks) { [void]$newBlocks.Add($block) }
    [void]$plan.Add([pscustomobject]@{ action = 'enrich'; sourceTitle = $source.title; slug = $targetSlug; addedBlocks = $newBlocks.Count })
    if ($Apply) {
      $combined = [Collections.Generic.List[object]]::new()
      foreach ($block in $target.blocks) { [void]$combined.Add($block) }
      foreach ($block in $newBlocks) { [void]$combined.Add($block) }
      $target.blocks = @($combined)
    }
    continue
  }

  $baseSlug = ConvertTo-Slug $source.title
  $slug = $baseSlug
  if ($usedSlugs.Contains($slug)) { $slug = "$baseSlug-lumion" }
  $suffix = 2
  while ($usedSlugs.Contains($slug)) { $slug = "$baseSlug-lumion-$suffix"; $suffix++ }
  [void]$usedSlugs.Add($slug)
  $taxonomy = Get-Taxonomy $source.title
  $firstParagraph = $source.blocks | Where-Object type -eq 'paragraph' | Select-Object -First 1
  $newArticle = [pscustomobject][ordered]@{
    title = [string]$source.title
    blocks = @($source.blocks)
    slug = $slug
    category = $taxonomy[0]
    subcategory = $taxonomy[1]
    order = $nextOrder
    excerpt = if ($firstParagraph) { [string]$firstParagraph.text } else { [string]$source.title }
  }
  [void]$plan.Add([pscustomobject]@{ action = 'add'; sourceTitle = $source.title; slug = $slug; addedBlocks = $source.blocks.Count })
  if ($Apply) { [void]$articles.Add($newArticle); $bySlug[$slug] = $newArticle; $nextOrder++ }
}

$summary = [pscustomobject]@{
  generatedAt = (Get-Date).ToString('o')
  sourceArticles = $sourceArticles.Count
  enrichments = @($plan | Where-Object action -eq 'enrich').Count
  additions = @($plan | Where-Object action -eq 'add').Count
  applied = [bool]$Apply
  items = @($plan)
}
$summary | ConvertTo-Json -Depth 8 | Set-Content -Encoding utf8 $PlanOutput

if ($Apply) {
  $articles | ConvertTo-Json -Depth 20 -Compress | Set-Content -Encoding utf8 $SwedishData
  $indexPath = Join-Path (Split-Path $SwedishData) 'knowledge-article-index.json'
  @($articles | ForEach-Object { [ordered]@{ slug=$_.slug; title=$_.title; excerpt=$_.excerpt; category=$_.category; subcategory=$_.subcategory; order=$_.order } }) | ConvertTo-Json -Depth 5 -Compress | Set-Content -Encoding utf8 $indexPath
}

$summary | Select-Object sourceArticles,enrichments,additions,applied | Format-List
