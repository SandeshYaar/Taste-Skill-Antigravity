<#
.SYNOPSIS
  Install Taste Skill 2.6 for Antigravity on Windows PowerShell.
#>
param(
  [switch]$Workspace,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$NodeArgs = @((Join-Path $ScriptDir 'install.mjs'))
if ($Workspace) { $NodeArgs += '--workspace' }
if ($Force) { $NodeArgs += '--force' }

if (Get-Command node -ErrorAction SilentlyContinue) {
  & node @NodeArgs
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  exit 0
}

$RepoRoot = Resolve-Path (Join-Path $ScriptDir '..')
$Target = if ($Workspace) {
  Join-Path (Get-Location) '.agents\plugins\taste-skill-antigravity'
} else {
  Join-Path $env:USERPROFILE '.gemini\config\plugins\taste-skill-antigravity'
}

if ((Test-Path $Target) -and -not $Force) {
  throw "Destination already exists: $Target. Re-run with -Force to replace it."
}
if (Test-Path $Target) { Remove-Item -Recurse -Force $Target }
New-Item -ItemType Directory -Force -Path $Target | Out-Null

foreach ($Item in @('plugin.json','README.md','CREDITS.md','LICENSE','NOTICE','assets','rules','skills','docs')) {
  Copy-Item (Join-Path $RepoRoot $Item) (Join-Path $Target $Item) -Recurse -Force
}

Write-Host "Installed Taste Skill 2.6 for Antigravity to: $Target" -ForegroundColor Green
Write-Host "Credits: leonxlnx - https://github.com/Leonxlnx/taste-skill (MIT)"
