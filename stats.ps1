$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
$cfg = Get-Content -Raw -Encoding UTF8 "config.json" | ConvertFrom-Json
$base = $cfg.analytics.endpoint.TrimEnd("/")
$ns = $cfg.analytics.namespace
$keys = @("view-home")
foreach ($d in $cfg.dramas) {
  $keys += "click-$($d.id)"
  $keys += "copy-$($d.id)"
}
$rows = foreach ($k in $keys) {
  try {
    $r = Invoke-RestMethod -Uri "$base/get/$ns/$k" -TimeoutSec 15
    [pscustomobject]@{ Key = $k; Count = $r.value }
  } catch {
    [pscustomobject]@{ Key = $k; Count = "err" }
  }
}
$rows | Format-Table -AutoSize
Write-Host "Namespace: $ns | Endpoint: $base"
Write-Host "Open the live page or clone the URL to see live counts: $base/get/$ns/view-home"
