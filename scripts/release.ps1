<# Build DeskPilot release artifacts from an audited commit in the private repository. #>
param([Parameter(Mandatory)][string]$Repository)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
if ($Repository -notmatch '^[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+$' -or $Repository -notmatch '/DeskPilot-preview$') {
    throw 'Specify the authorized DeskPilot repository as OWNER/REPOSITORY.'
}
$changes = git -C $root status --porcelain
if ($LASTEXITCODE -or $changes) { throw 'Commit the reviewed source before building release artifacts.' }
$local = git -C $root rev-parse HEAD
if ($LASTEXITCODE -or $local -cnotmatch '^[0-9a-f]{40}$') { throw 'Could not read the full reviewed commit SHA.' }
$repo = gh repo view $Repository --json isPrivate,nameWithOwner | ConvertFrom-Json
if ($LASTEXITCODE -or -not $repo.isPrivate -or $repo.nameWithOwner -ine $Repository) {
    throw 'The authorized DeskPilot repository must be private during preview and release-candidate preparation.'
}
$remote = gh api "repos/$Repository/commits/main" --jq .sha
if ($LASTEXITCODE -or $local -ne $remote) { throw 'The reviewed commit must match main in the authorized repository.' }
gh workflow run release.yml --repo $Repository --ref main -f "reviewed_sha=$local"
if ($LASTEXITCODE) { throw 'Release artifact workflow dispatch failed.' }
Write-Host 'Release artifact build requested. Follow docs/RELEASING.md for signing and acceptance.'
