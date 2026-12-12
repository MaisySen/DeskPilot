<#
.SYNOPSIS
  Installs DeskPilot-<version>-win-x64-setup.exe silently, checks the result, runs the installed agent, upgrades it and
  uninstalls. Run it on a disposable Windows user profile or a CI runner.
#>
param(
    [Parameter(Mandatory)][string]$Setup,
    [Parameter(Mandatory)][string]$Version
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$setup = (Resolve-Path -LiteralPath $Setup).Path
$app = Join-Path $env:LOCALAPPDATA 'DeskPilot\app'
$exe = Join-Path $app 'DeskPilotAgent.exe'
$programs = Join-Path ([Environment]::GetFolderPath('Programs')) 'DeskPilot.lnk'
$startup = Join-Path ([Environment]::GetFolderPath('Startup')) 'DeskPilot.lnk'
$uninstallKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\{C0317097-B8D8-4D27-804F-950B0E560A69}_is1'

function Assert([bool]$ok, [string]$what) { if (-not $ok) { throw "FAILED: $what" } ; Write-Host "ok  $what" }
function Install([string]$tasks, [string]$switch = 'TASKS') {
    $log = Join-Path $env:TEMP 'deskpilot-setup.log'
    $options = @('/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-', "/LOG=`"$log`"")
    if ($tasks) { $options += "/$switch=$tasks" }
    $p = Start-Process $setup -ArgumentList $options -WindowStyle Hidden -Wait -PassThru
    # what Setup decided about the autostart task, in the CI log (it is the one thing that depends on Setup's own rules)
    if (Test-Path -LiteralPath $log) { Select-String -Path $log -Pattern 'autostart' | ForEach-Object { Write-Host "    setup log: $($_.Line.Trim())" } }
    Assert ($p.ExitCode -eq 0) "installer exit code $($p.ExitCode) is 0"
}

Assert (-not (Test-Path -LiteralPath $app) -and -not (Test-Path -LiteralPath $programs) -and
    -not (Test-Path -LiteralPath $startup) -and -not (Test-Path -LiteralPath $uninstallKey)) 'the profile has no DeskPilot installation'
Install ''
Assert (-not (Test-Path -LiteralPath $startup)) 'a fresh install leaves startup disabled by default'
Assert (Test-Path -LiteralPath $exe) 'DeskPilotAgent.exe is in %LOCALAPPDATA%\DeskPilot\app'
Assert (Test-Path -LiteralPath (Join-Path $app 'THIRD-PARTY-NOTICES.txt')) 'the third-party notices are installed'
Assert ((Get-FileHash -LiteralPath (Join-Path $app 'LICENSE.txt')).Hash -eq (Get-FileHash -LiteralPath (Join-Path $root 'LICENSE')).Hash) 'the installed MIT license matches the source'
Assert (Test-Path -LiteralPath $programs) 'the Start Menu shortcut exists'
Install 'autostart'
Assert (Test-Path -LiteralPath $startup) 'the Start-with-Windows shortcut exists (task chosen)'
Assert (Test-Path $uninstallKey) 'the uninstall entry is registered for the current user'
Assert ((Get-Item $exe).VersionInfo.FileVersion -like "$Version*") "the installed agent is version $Version"

python (Join-Path $root 'tools\smoke-agent.py') $exe --version $Version
Assert ($LASTEXITCODE -eq 0) 'the installed agent starts and serves its API (smoke-agent.py)'

# An active agent must keep the installer from replacing its files, and the installer must leave it running.
$running = Start-Process $exe -WorkingDirectory $app -PassThru
try {
    Start-Sleep 3
    Assert (-not $running.HasExited) 'the agent is running before the upgrade'
    $busy = Start-Process $setup -ArgumentList '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-' -Wait -PassThru
    Assert ($busy.ExitCode -ne 0) 'the installer refused to upgrade while DeskPilot was running'
    Assert (-not $running.HasExited) 'the refused upgrade left the running agent alone'
} finally {
    if (-not $running.HasExited) { Stop-Process -InputObject $running; $running.WaitForExit() }
    $running.Dispose()
}
Install ''
Assert (Test-Path -LiteralPath $exe) 'the upgrade left the agent in place'
Assert (Test-Path -LiteralPath $startup) 'an upgrade that names no tasks keeps the Start-with-Windows shortcut'

# and explicitly unticking the task turns it off
Install '!autostart'
Assert (-not (Test-Path -LiteralPath $startup)) 'unticking the autostart task on an upgrade removes the Start-with-Windows shortcut'
# the same through /MERGETASKS, which adds to or removes from the default choice
Install 'autostart'
Assert (Test-Path -LiteralPath $startup) 'ticking the task again brings the Start-with-Windows shortcut back'
Install '!autostart' 'MERGETASKS'
Assert (-not (Test-Path -LiteralPath $startup)) '/MERGETASKS=!autostart on an upgrade removes the Start-with-Windows shortcut'

# another folder is refused (uninstalling deletes the app folder, so /DIR must not be able to point at the settings)
$other = Join-Path $env:TEMP 'deskpilot-other-dir'
$refused = Start-Process $setup -ArgumentList '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', "/DIR=$other" -Wait -PassThru
Assert ($refused.ExitCode -ne 0) "installing into another folder is refused (exit code $($refused.ExitCode))"
Assert (-not (Test-Path -LiteralPath (Join-Path $other 'DeskPilotAgent.exe'))) 'nothing was installed into the other folder'

# uninstall: the uninstaller copies itself to a temp folder and returns at once, so wait for the folder to go
$unins = Get-ChildItem (Join-Path $app 'unins*.exe') | Select-Object -First 1
Assert ($null -ne $unins) 'the uninstaller is installed'
Start-Process $unins.FullName -ArgumentList '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART' -Wait
for ($i = 0; $i -lt 60 -and (Test-Path -LiteralPath $app); $i++) { Start-Sleep 1 }
Assert (-not (Test-Path -LiteralPath $app)) 'uninstalling removes the app folder'
Assert (-not (Test-Path -LiteralPath $programs)) 'uninstalling removes the Start Menu shortcut'
Assert (-not (Test-Path -LiteralPath $startup)) 'uninstalling removes the Start-with-Windows shortcut'
Assert (-not (Test-Path $uninstallKey)) 'uninstalling removes the uninstall entry'
Write-Host 'PASS: install, smoke run, upgrade, uninstall'
