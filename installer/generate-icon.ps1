Add-Type -AssemblyName System.Drawing

function New-BeniBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([System.Drawing.Color]::Transparent)

    # Outer dark rounded square (#0F0F10)
    $pad = [Math]::Max(1, [int]($size * 0.03))
    $rectOuter = New-Object System.Drawing.Rectangle($pad, $pad, ($size - 2 * $pad), ($size - 2 * $pad))
    $rOuter = [Math]::Max(4, [int]($size * 0.22))
    $pathOuter = New-Object System.Drawing.Drawing2D.GraphicsPath
    $pathOuter.AddArc($rectOuter.X, $rectOuter.Y, $rOuter, $rOuter, 180, 90)
    $pathOuter.AddArc($rectOuter.Right - $rOuter, $rectOuter.Y, $rOuter, $rOuter, 270, 90)
    $pathOuter.AddArc($rectOuter.Right - $rOuter, $rectOuter.Bottom - $rOuter, $rOuter, $rOuter, 0, 90)
    $pathOuter.AddArc($rectOuter.X, $rectOuter.Bottom - $rOuter, $rOuter, $rOuter, 90, 90)
    $pathOuter.CloseFigure()
    $brushDark = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 15, 16))
    $g.FillPath($brushDark, $pathOuter)

    # Inner orange gradient rounded square (#F97316 -> #EA580C)
    $inPad = [Math]::Max(2, [int]($size * 0.09))
    $rectInner = New-Object System.Drawing.Rectangle($inPad, $inPad, ($size - 2 * $inPad), ($size - 2 * $inPad))
    $rInner = [Math]::Max(3, [int]($size * 0.18))
    $pathInner = New-Object System.Drawing.Drawing2D.GraphicsPath
    $pathInner.AddArc($rectInner.X, $rectInner.Y, $rInner, $rInner, 180, 90)
    $pathInner.AddArc($rectInner.Right - $rInner, $rectInner.Y, $rInner, $rInner, 270, 90)
    $pathInner.AddArc($rectInner.Right - $rInner, $rectInner.Bottom - $rInner, $rInner, $rInner, 0, 90)
    $pathInner.AddArc($rectInner.X, $rectInner.Bottom - $rInner, $rInner, $rInner, 90, 90)
    $pathInner.CloseFigure()
    $brushOrange = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rectInner,
        [System.Drawing.Color]::FromArgb(255, 249, 115, 22),
        [System.Drawing.Color]::FromArgb(255, 234, 88, 12),
        45.0
    )
    $g.FillPath($brushOrange, $pathInner)

    # Bold White "B" Emblem centered
    $fontSize = [float]($size * 0.54)
    $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $textRect = New-Object System.Drawing.RectangleF(0, ($size * 0.03), $size, $size)
    $g.DrawString("B", $font, [System.Drawing.Brushes]::White, $textRect, $sf)

    $font.Dispose()
    $brushOrange.Dispose()
    $brushDark.Dispose()
    $pathInner.Dispose()
    $pathOuter.Dispose()
    $g.Dispose()
    return $bmp
}

$outDir = "C:\Users\TEM\.gemini\antigravity\scratch\kenweb-studio\installer"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# Save 256x256 PNG logo
$bmp256 = New-BeniBitmap 256
$bmp256.Save((Join-Path $outDir "beni-logo.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$bmp256.Dispose()

# Build multi-size ICO (16, 32, 48, 64, 256) with PNG-compressed frames
$sizes = @(16, 32, 48, 64, 256)
$pngBuffers = @()
foreach ($s in $sizes) {
    $b = New-BeniBitmap $s
    $ms = New-Object System.IO.MemoryStream
    $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngBuffers += ,($ms.ToArray())
    $ms.Dispose()
    $b.Dispose()
}

$icoPath = Join-Path $outDir "beni.ico"
$fs = [System.IO.File]::Create($icoPath)
$bw = New-Object System.IO.BinaryWriter($fs)

# ICONDIR header (6 bytes)
$bw.Write([UInt16]0)
$bw.Write([UInt16]1)
$bw.Write([UInt16]$sizes.Count)

$offset = 6 + (16 * $sizes.Count)
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $s = $sizes[$i]
    $data = $pngBuffers[$i]
    $dim = if ($s -ge 256) { [byte]0 } else { [byte]$s }
    $bw.Write($dim)              # Width
    $bw.Write($dim)              # Height
    $bw.Write([byte]0)           # ColorCount
    $bw.Write([byte]0)           # Reserved
    $bw.Write([UInt16]1)         # Planes
    $bw.Write([UInt16]32)        # BitCount
    $bw.Write([UInt32]$data.Length)
    $bw.Write([UInt32]$offset)
    $offset += $data.Length
}
foreach ($data in $pngBuffers) {
    $bw.Write($data)
}
$bw.Close()
$fs.Close()
Write-Output "Generated $icoPath and beni-logo.png successfully."
