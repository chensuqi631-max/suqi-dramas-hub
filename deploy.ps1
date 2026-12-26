param(
  [string]$Repo = "suqi-dramas-hub",
  [string]$CommitMessage = ""
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$login = ""
try { $login = (gh api user -q .login 2>$null | Select-Object -First 1).Trim() } catch { $login = "" }
if (-not $login) {
  Write-Host "GitHub CLI is not signed in. Ask the owner to run: gh auth login"
  gh auth status 2>&1
  exit 1
}
gh auth setup-git 2>$null | Out-Null

$full = "$login/$Repo"
$exists = $true
try { gh repo view $full *> $null } catch { $exists = $false }
if ($LASTEXITCODE -ne 0) { $exists = $false }

if (-not (Test-Path ".git")) {
  git init -b main | Out-Null
  git add -A | Out-Null
}
if (-not $CommitMessage) {
  $CommitMessage = "Update daily hub " + (Get-Date -Format "yyyy-MM-dd HH:mm")
}
git add -A | Out-Null
$pending = git status --porcelain
if ($pending) {
  git -c user.name="$login" -c user.email="$login@users.noreply.github.com" commit -m "$CommitMessage" | Out-Null
}

if (-not $exists) {
  gh repo create $full --public --description "Suqi Short Dramas daily hub" --source . --remote origin --push | Out-Null
} else {
  $hasOrigin = git remote 2>$null | Select-String -SimpleMatch "origin"
  if (-not $hasOrigin) { gh repo set-default $full | Out-Null; git remote add origin "https://github.com/$full.git" }
  git push -u origin main | Out-Null
}

$pages = $null
try { $pages = gh api "repos/$full/pages" 2>$null | ConvertFrom-Json } catch { $pages = $null }
if (-not $pages) {
  gh api -X POST "repos/$full/pages" -f "source[branch]=main" -f "source[path]=/" | Out-Null
}
Write-Host "Deployed: https://$login.github.io/$Repo/"
Write-Host "Pages may take 1-2 minutes to build on first deploy."
