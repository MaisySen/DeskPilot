; DeskPilot for Windows, installed per user into %LOCALAPPDATA%\DeskPilot\app.
; Uninstall removes the installed program and keeps the user's settings and log.
;
; Needs Inno Setup 6.3 or later (ArchitecturesAllowed=x64compatible). Defines passed with /D:
;   AppVersion     the release version, e.g. 0.9.28
;   SourceExe      the published DeskPilotAgent.exe (signed, when the release signs it)
;   SourceNotices  THIRD-PARTY-NOTICES.txt
;   OutDir         where DeskPilot-<version>-win-x64-setup.exe is written

#ifndef AppVersion
  #error Pass /DAppVersion=x.y.z
#endif
#ifndef SourceExe
  #error Pass /DSourceExe=path\to\DeskPilotAgent.exe
#endif
#ifndef SourceNotices
  #error Pass /DSourceNotices=path\to\THIRD-PARTY-NOTICES.txt
#endif
#ifndef OutDir
  #define OutDir "."
#endif

[Setup]
; never change: it is how a later installer recognises (and upgrades) this one
AppId={{C0317097-B8D8-4D27-804F-950B0E560A69}
AppName=DeskPilot
AppVersion={#AppVersion}
AppVerName=DeskPilot {#AppVersion}
AppPublisher=bidurkhatri
DefaultDirName={localappdata}\DeskPilot\app
AppMutex=Local\DeskPilot.Agent.28765
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir={#OutDir}
OutputBaseFilename=DeskPilot-{#AppVersion}-win-x64-setup
SetupIconFile=..\..\agent\DeskPilot.Agent\deskpilot.ico
UninstallDisplayIcon={app}\DeskPilotAgent.exe
UninstallDisplayName=DeskPilot
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
; Setup restores the last install's tasks over /TASKS, so a task could never be unticked from the command line
UsePreviousTasks=no
CloseApplications=no
RestartApplications=no

[Tasks]
Name: "autostart"; Description: "Start DeskPilot with Windows"; Flags: unchecked

[Files]
Source: "{#SourceExe}"; DestDir: "{app}"; DestName: "DeskPilotAgent.exe"; Flags: ignoreversion
Source: "{#SourceNotices}"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\DeskPilot"; Filename: "{app}\DeskPilotAgent.exe"; WorkingDir: "{app}"; Comment: "DeskPilot agent"
Name: "{userstartup}\DeskPilot"; Filename: "{app}\DeskPilotAgent.exe"; WorkingDir: "{app}"; Comment: "DeskPilot agent"; Tasks: autostart

[Run]
Filename: "{app}\DeskPilotAgent.exe"; WorkingDir: "{app}"; Description: "Start DeskPilot now"; Flags: nowait postinstall skipifsilent unchecked

[UninstallDelete]
; also the Start-with-Windows shortcut the tray menu may have added after install
Type: files; Name: "{userstartup}\DeskPilot.lnk"

[Code]
function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  if CompareText(ExpandConstant('{app}'), ExpandConstant('{localappdata}\DeskPilot\app')) <> 0 then
  begin
    Result := 'DeskPilot installs only into ' + ExpandConstant('{localappdata}\DeskPilot\app') + '.';
    Exit;
  end;
  Result := '';
end;

var
  AutostartPreselected: Boolean;

procedure CurPageChanged(CurPageID: Integer);
begin
  { a Start-with-Windows shortcut that is already there (made by the installer or by the tray menu) keeps its box ticked, once.
    Not in a silent run: Setup passes the tasks page there too, and this would undo an explicit /TASKS=!autostart }
  if (CurPageID = wpSelectTasks) and not AutostartPreselected and not WizardSilent then
  begin
    AutostartPreselected := True;
    if FileExists(ExpandConstant('{userstartup}\DeskPilot.lnk')) then WizardSelectTasks('autostart');
  end;
end;

function KeepAutostart: Boolean;
begin
  // A silent install with neither /TASKS nor /MERGETASKS says nothing about it, so a shortcut that is already there stays.
  // Otherwise the box in the wizard (ticked from the start when the shortcut exists, see CurPageChanged) or the switch decides.
  if WizardSilent and (ExpandConstant('{param:TASKS|}') = '') and (ExpandConstant('{param:MERGETASKS|}') = '') then Result := True
  else Result := WizardIsTaskSelected('autostart');
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  // Unticking the task on upgrade removes the Startup shortcut.
  if CurStep = ssInstall then
  begin
    Log('autostart kept: ' + IntToStr(Ord(KeepAutostart)) + ', task selected: ' + IntToStr(Ord(WizardIsTaskSelected('autostart'))));
    if not KeepAutostart then DeleteFile(ExpandConstant('{userstartup}\DeskPilot.lnk'));
  end;
end;

