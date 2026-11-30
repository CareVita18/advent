# Verkleinert ein Foto, dreht es laut Handy-Ausrichtung richtig herum und speichert es neu –
# dabei gehen alle versteckten Metadaten (z. B. Aufnahmeort) verloren.
# Aufruf: powershell -File tools\prepare-photo.ps1 <eingabe.jpg> <ausgabe.jpg> [maxBreite]
param([string]$In, [string]$Out, [int]$MaxWidth = 900)
Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Image]::FromFile((Resolve-Path $In))
try {
  $orientation = 1
  if ($src.PropertyIdList -contains 0x0112) { $orientation = [int]$src.GetPropertyItem(0x0112).Value[0] }
  switch ($orientation) {
    3 { $src.RotateFlip('Rotate180FlipNone') }
    6 { $src.RotateFlip('Rotate90FlipNone') }
    8 { $src.RotateFlip('Rotate270FlipNone') }
  }
  $scale = [Math]::Min(1.0, $MaxWidth / $src.Width)
  $w = [int][Math]::Round($src.Width * $scale)
  $h = [int][Math]::Round($src.Height * $scale)
  $dst = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($src, 0, 0, $w, $h)
  $g.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $params = New-Object System.Drawing.Imaging.EncoderParameters 1
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L
  $dst.Save($Out, $codec, $params)
  $dst.Dispose()
  Write-Output "Foto vorbereitet: ${w}x${h}"
} finally {
  $src.Dispose()
}
