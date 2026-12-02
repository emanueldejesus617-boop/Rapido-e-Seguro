# Script para gerar todos os icones PWA a partir do novo logo transparente preservando a proporcao
Add-Type -AssemblyName System.Drawing

$srcPath   = "c:\Users\poiuj\Desktop\RPIDOE~1\public\images\logo.png"
$iconsDir  = "c:\Users\poiuj\Desktop\RPIDOE~1\public\icons"
$publicDir = "c:\Users\poiuj\Desktop\RPIDOE~1\public"

$source = [System.Drawing.Image]::FromFile($srcPath)
Write-Host "Logo carregado: $($source.Width) x $($source.Height) px"

function Resize-ImageSquare {
    param (
        [System.Drawing.Image]$img,
        [int]$size,
        [string]$outPath,
        [int]$paddingPercent = 6
    )
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $usable = $size * (1 - ($paddingPercent * 2 / 100.0))
    $ratio = [Math]::Min($usable / $img.Width, $usable / $img.Height)
    $drawW = [int][Math]::Round($img.Width * $ratio)
    $drawH = [int][Math]::Round($img.Height * $ratio)
    $posX = [int][Math]::Round(($size - $drawW) / 2.0)
    $posY = [int][Math]::Round(($size - $drawH) / 2.0)

    $g.DrawImage($img, $posX, $posY, $drawW, $drawH)
    $g.Dispose()
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "   OK: $([System.IO.Path]::GetFileName($outPath)) ($size x $size)"
}

Resize-ImageSquare $source 192 "$iconsDir\icon-192x192.png" 4
Resize-ImageSquare $source 512 "$iconsDir\icon-512x512.png" 4
Resize-ImageSquare $source 192 "$iconsDir\icon-maskable-192x192.png" 12
Resize-ImageSquare $source 512 "$iconsDir\icon-maskable-512x512.png" 12
Resize-ImageSquare $source 180 "$iconsDir\apple-touch-icon.png" 6
Resize-ImageSquare $source 32  "$publicDir\favicon.png" 2
Resize-ImageSquare $source 32  "$iconsDir\favicon.png" 2

$source.Dispose()
Write-Host "Todos os icones gerados com sucesso!"
