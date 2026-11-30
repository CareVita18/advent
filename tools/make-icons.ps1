# Erzeugt icons/icon-180.png und icons/icon-512.png (dunkler Hintergrund, goldener Stern).
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
New-Item -ItemType Directory -Force (Join-Path $root 'icons') | Out-Null

foreach ($size in 180, 512) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $rect = New-Object System.Drawing.Rectangle 0, 0, $size, $size
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.Color]::FromArgb(255, 43, 74, 85)), ([System.Drawing.Color]::FromArgb(255, 19, 32, 42)), 90
  $g.FillRectangle($bg, $rect)

  # Lichtschein
  $glowR = $size * 0.42
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddEllipse($size / 2 - $glowR, $size * 0.47 - $glowR, 2 * $glowR, 2 * $glowR)
  $glow = New-Object System.Drawing.Drawing2D.PathGradientBrush $path
  $glow.CenterColor = [System.Drawing.Color]::FromArgb(110, 227, 180, 92)
  $glow.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 227, 180, 92))
  $g.FillPath($glow, $path)

  # Fünfzackiger Stern
  $cx = $size / 2; $cy = $size * 0.48
  $outer = $size * 0.30; $inner = $outer * 0.42
  $pts = New-Object 'System.Drawing.PointF[]' 10
  for ($i = 0; $i -lt 10; $i++) {
    $r = if ($i % 2 -eq 0) { $outer } else { $inner }
    $a = -[Math]::PI / 2 + $i * [Math]::PI / 5
    $pts[$i] = New-Object System.Drawing.PointF ([float]($cx + $r * [Math]::Cos($a))), ([float]($cy + $r * [Math]::Sin($a)))
  }
  $gold = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 227, 180, 92))
  $g.FillPolygon($gold, $pts)

  # ein paar Schneeflocken
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(200, 255, 255, 255))
  foreach ($p in @(@(0.18, 0.2), @(0.8, 0.16), @(0.12, 0.72), @(0.86, 0.68), @(0.3, 0.88), @(0.7, 0.9))) {
    $d = $size * 0.025
    $g.FillEllipse($white, [float]($p[0] * $size), [float]($p[1] * $size), [float]$d, [float]$d)
  }

  $bmp.Save((Join-Path $root "icons/icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Write-Output 'Icons erstellt.'
