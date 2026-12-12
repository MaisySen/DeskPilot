# Renders the DeskPilot icon as a Windows .ico and a legacy Android launcher image.
# Usage: pwsh tools/make-icon.ps1  ->  agent/DeskPilot.Agent/deskpilot.ico
Add-Type -AssemblyName System.Drawing
$outDir = Join-Path $PSScriptRoot '..\agent\DeskPilot.Agent'
$out = Join-Path (Resolve-Path -LiteralPath $outDir).Path 'deskpilot.ico'

function New-RoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $p.CloseFigure()
    return $p
}

function New-Brush([string]$hex) { New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($hex)) }

function New-IconPng([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.Clear([System.Drawing.Color]::Transparent)
    $s = $size / 256.0

    # background
    $g.FillPath((New-Brush '#101B29'), (New-RoundRect 0 0 ($size - 1) ($size - 1) (56 * $s)))
    # Monitor behind the paired phone.
    $g.FillPath((New-Brush '#DDEBFA'), (New-RoundRect (43 * $s) (66 * $s) (150 * $s) (98 * $s) (13 * $s)))
    $g.FillPath((New-Brush '#22364D'), (New-RoundRect (56 * $s) (79 * $s) (124 * $s) (72 * $s) (5 * $s)))
    $g.FillRectangle((New-Brush '#DDEBFA'), 105 * $s, 160 * $s, 20 * $s, 23 * $s)
    $g.FillPath((New-Brush '#DDEBFA'), (New-RoundRect (78 * $s) (181 * $s) (74 * $s) (12 * $s) (6 * $s)))
    $g.FillPath((New-Brush '#8AF0DF'), (New-RoundRect (153 * $s) (105 * $s) (59 * $s) (91 * $s) (12 * $s)))
    $g.FillPath((New-Brush '#101B29'), (New-RoundRect (163 * $s) (115 * $s) (39 * $s) (66 * $s) (4 * $s)))
    $g.FillEllipse((New-Brush '#101B29'), 179 * $s, 185 * $s, 7 * $s, 7 * $s)

    $g.Dispose()
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    return , $ms.ToArray()
}

$sizes = 16, 24, 32, 48, 64, 128, 256
$images = foreach ($sz in $sizes) { , (New-IconPng $sz) }

$fs = [System.IO.File]::Create($out)
$bw = New-Object System.IO.BinaryWriter $fs
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $sz = $sizes[$i]; $len = $images[$i].Length
    $dim = if ($sz -ge 256) { 0 } else { $sz }
    $bw.Write([byte]$dim); $bw.Write([byte]$dim)
    $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32)
    $bw.Write([uint32]$len); $bw.Write([uint32]$offset)
    $offset += $len
}
foreach ($img in $images) { $bw.Write([byte[]]$img) }
$bw.Close()
"icon written: $out ($((Get-Item $out).Length) bytes)"
$android = Join-Path $PSScriptRoot '..\android\app\src\main\res\mipmap-nodpi'
New-Item -ItemType Directory -Path $android -Force | Out-Null
[IO.File]::WriteAllBytes((Join-Path $android 'ic_launcher.png'), (New-IconPng 192))
