# Build an unsigned MSIX for Store ingestion. Never use a test identity for submission.
[CmdletBinding(DefaultParameterSetName='Store')]
param(
    [Parameter(Mandatory)][string]$PublishDir,
    [Parameter(Mandatory)][string]$OutputDir,
    [Parameter(Mandatory,ParameterSetName='Test')][switch]$TestIdentity,
    [Parameter(Mandatory,ParameterSetName='Store')][ValidatePattern('^[A-Za-z0-9.-]{3,50}$')][string]$Identity,
    [Parameter(Mandatory,ParameterSetName='Store')][ValidatePattern('^CN=.+')][string]$Publisher,
    [Parameter(Mandatory,ParameterSetName='Store')][ValidateNotNullOrEmpty()][string]$PublisherDisplayName,
    [Parameter(Mandatory,ParameterSetName='Store')][version]$Version
)
$ErrorActionPreference = 'Stop'
if ($TestIdentity) {
    $Identity = 'DeskPilot.LocalPackagingTest'
    $Publisher = 'CN=DeskPilot Local Packaging Test'
    $PublisherDisplayName = 'DeskPilot Packaging Test'
    $Version = [version]'1.0.0.0'
} elseif ($Identity -eq 'DeskPilot.LocalPackagingTest' -or $Version.Revision -ne 0 -or
          $Version.Major -lt 1 -or ($Version.Major,$Version.Minor,$Version.Build | Where-Object { $_ -gt 65535 })) {
    throw 'Supply the reserved Store identity and a four-part Store version ending in zero.'
}
$sdk = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\makeappx.exe" |
    Sort-Object { [version]$_.Directory.Parent.Name } -Descending | Select-Object -First 1
if (!$sdk) { throw 'Install the Windows SDK with MakeAppx.' }
$output = (New-Item -ItemType Directory -Path $OutputDir -Force).FullName
$stage = (New-Item -ItemType Directory -Path (Join-Path $output ([guid]::NewGuid().ToString()))).FullName
$package = Join-Path $output "DeskPilot-$Identity-$Version-x64.msix"
if (Test-Path -LiteralPath $package) { throw 'Choose a new output directory or increment the package version.' }
Copy-Item -LiteralPath (Join-Path $PublishDir 'DeskPilotAgent.exe') -Destination $stage
Copy-Item -LiteralPath "$PSScriptRoot\..\..\agent\DeskPilot.Agent\THIRD-PARTY-NOTICES.txt" -Destination $stage
Copy-Item -LiteralPath "$PSScriptRoot\..\..\LICENSE" -Destination "$stage\LICENSE.txt"
Copy-Item -LiteralPath "$PSScriptRoot\..\..\PRIVACY.md" -Destination $stage
Add-Type -AssemblyName System.Drawing
$icon = [Drawing.Icon]::new("$PSScriptRoot\..\..\agent\DeskPilot.Agent\deskpilot.ico",256,256)
$bitmap = $icon.ToBitmap()
try {
    foreach ($size in 44,50,150) {
        $tile = [Drawing.Bitmap]::new($bitmap,$size,$size)
        try { $tile.Save("$stage\Logo$size.png",[Drawing.Imaging.ImageFormat]::Png) }
        finally { $tile.Dispose() }
    }
} finally { $bitmap.Dispose(); $icon.Dispose() }
$dn = [Security.SecurityElement]::Escape($PublisherDisplayName)
$subject = [Security.SecurityElement]::Escape($Publisher)
@"
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
 xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
 xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
 IgnorableNamespaces="uap rescap">
 <Identity Name="$Identity" Version="$Version" Publisher="$subject" ProcessorArchitecture="x64" />
 <Properties>
  <DisplayName>DeskPilot</DisplayName><PublisherDisplayName>$dn</PublisherDisplayName><Logo>Logo50.png</Logo>
 </Properties>
 <Dependencies>
  <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0" />
 </Dependencies>
 <Resources><Resource Language="en-us" /></Resources>
 <Applications>
  <Application Id="DeskPilot" Executable="DeskPilotAgent.exe" EntryPoint="Windows.FullTrustApplication">
   <uap:VisualElements DisplayName="DeskPilot" Description="Connect an Android panel to this computer"
    BackgroundColor="#101B29" Square150x150Logo="Logo150.png" Square44x44Logo="Logo44.png" />
  </Application>
 </Applications>
 <Capabilities><rescap:Capability Name="runFullTrust" /></Capabilities>
</Package>
"@ | Set-Content -LiteralPath "$stage\AppxManifest.xml" -Encoding utf8
& $sdk.FullName pack /d $stage /p $package /no
if ($LASTEXITCODE) { throw 'MakeAppx package validation failed.' }
Get-FileHash -LiteralPath $package -Algorithm SHA256
