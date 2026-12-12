<#
.SYNOPSIS
  Verify the signed DeskPilot packages and print their SHA-256 checksum lines.
  Run on Windows with PowerShell 7 and Android SDK Build Tools.
#>
param(
    [Parameter(Mandatory)][string]$PreviewApk,
    [Parameter(Mandatory)][string]$CandidateApk,
    [Parameter(Mandatory)][string]$WindowsInstaller,
    [Parameter(Mandatory)][ValidatePattern('^[0-9a-fA-F]{64}$')][string]$WindowsSignerSha256,
    [Parameter(Mandatory)][string]$AndroidBuildTools
)
$ErrorActionPreference = 'Stop'

$preview = (Get-Item -LiteralPath $PreviewApk).FullName
$candidate = (Get-Item -LiteralPath $CandidateApk).FullName
$installerFile = Get-Item -LiteralPath $WindowsInstaller
$installer = $installerFile.FullName
$buildTools = (Get-Item -LiteralPath $AndroidBuildTools).FullName
$aapt = Join-Path $buildTools 'aapt.exe'
$apksigner = Join-Path $buildTools 'apksigner.bat'
$files = @($preview, $candidate, $installer)
$before = Get-FileHash -LiteralPath $files -Algorithm SHA256

function Read-Apk([string]$path) {
    $signature = & $apksigner verify --print-certs $path
    if ($LASTEXITCODE -ne 0) { throw "APK signature verification failed for $(Split-Path -Leaf $path)." }
    $signers = @($signature | Select-String '^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]{64})$')
    if ($signers.Count -ne 1) { throw 'Expected exactly one DeskPilot APK signer.' }

    $badging = & $aapt dump badging $path
    if ($LASTEXITCODE -ne 0) { throw "Could not read Android package details for $(Split-Path -Leaf $path)." }
    $package = $badging | Select-String "^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'" | Select-Object -First 1
    if (!$package -or $package.Matches[0].Groups[1].Value -cne 'dev.deskpilot.panel') {
        throw 'Expected the DeskPilot Android application ID dev.deskpilot.panel.'
    }
    [pscustomobject]@{
        Signer = $signers[0].Matches[0].Groups[1].Value
        VersionCode = [long]$package.Matches[0].Groups[2].Value
        VersionName = $package.Matches[0].Groups[3].Value
    }
}

$old = Read-Apk $preview
$new = Read-Apk $candidate
if ($new.Signer -ine $old.Signer) { throw 'The Android candidate uses a different signer from the private preview.' }
if ($new.VersionCode -le $old.VersionCode) { throw 'The Android candidate version code must exceed the private preview version code.' }

$apk = [IO.Compression.ZipFile]::OpenRead($candidate)
try {
    $licenses = Join-Path (Split-Path $PSScriptRoot) 'android/app/src/main/assets/licenses'
    foreach ($name in 'Upstream-MIT', 'NOTICE.md', 'Apache-2.0', 'Desugar-JDK-Libraries') {
        $entry = $apk.GetEntry("assets/licenses/$name")
        if (!$entry -or !$entry.Length) { throw "Missing Android license asset $name." }
        $source = if ($name -eq 'Upstream-MIT') { Join-Path (Split-Path $PSScriptRoot) 'LICENSE' } else { Join-Path $licenses $name }
        $stream = $entry.Open()
        try {
            if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $source).Hash) {
                throw "Android license asset $name differs from source."
            }
        } finally { $stream.Dispose() }
    }
} finally { $apk.Dispose() }

if ($new.VersionName -notmatch '^\d+\.\d+\.\d+$' -or
    (Split-Path -Leaf $candidate) -cne "DeskPilot-$($new.VersionName).apk" -or
    (Split-Path -Leaf $installer) -cne "DeskPilot-$($new.VersionName)-win-x64-setup.exe") {
    throw 'Release file names must match the candidate version.'
}
$windowsProduct = ([string]$installerFile.VersionInfo.ProductName).TrimEnd()
$windowsVersion = ([string]$installerFile.VersionInfo.ProductVersion).TrimEnd()
if ($windowsProduct -cne 'DeskPilot' -or $windowsVersion -cne $new.VersionName) {
    throw 'Windows installer product metadata must match the DeskPilot candidate version.'
}

$windowsSignature = Get-AuthenticodeSignature -LiteralPath $installer
if ($windowsSignature.Status -ne 'Valid' -or !$windowsSignature.SignerCertificate) {
    throw "Windows installer Authenticode verification did not pass ($($windowsSignature.Status))."
}
$signer = $windowsSignature.SignerCertificate.GetCertHashString([System.Security.Cryptography.HashAlgorithmName]::SHA256)
if ($signer -ine $WindowsSignerSha256) { throw 'The Windows installer signer does not match the authorized certificate.' }

$after = Get-FileHash -LiteralPath $files -Algorithm SHA256
if (Compare-Object $before $after -Property Path, Hash) { throw 'A package changed during verification.' }
foreach ($file in $after | Select-Object -Skip 1) {
    "$($file.Hash.ToLowerInvariant())  $(Split-Path -Leaf $file.Path)"
}
