# Windows 离线导出。只读原件，各尺寸独立编码，避免从上次压缩结果再次导出。
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object MimeType -eq 'image/jpeg'

function Export-KeepsakeJpeg($source, $target, $longEdge, [long]$quality) {
    $image = [Drawing.Image]::FromFile((Join-Path $root $source))
    try {
        $scale = [Math]::Min(1.0, $longEdge / [Math]::Max($image.Width, $image.Height))
        $width = [int]($image.Width * $scale)
        $height = [int]($image.Height * $scale)
        $bitmap = [Drawing.Bitmap]::new($width, $height)
        $canvas = [Drawing.Graphics]::FromImage($bitmap)
        $edges = [Drawing.Imaging.ImageAttributes]::new()
        $options = [Drawing.Imaging.EncoderParameters]::new(1)
        try {
            $canvas.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $canvas.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
            $edges.SetWrapMode([Drawing.Drawing2D.WrapMode]::TileFlipXY)
            $rect = [Drawing.Rectangle]::new(0, 0, $width, $height)
            $canvas.DrawImage($image, $rect, 0, 0, $image.Width, $image.Height, [Drawing.GraphicsUnit]::Pixel, $edges)
            $options.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, $quality)
            $file = Join-Path $root $target
            [void][IO.Directory]::CreateDirectory((Split-Path -Parent $file))
            $bitmap.Save($file, $jpeg, $options)
            Write-Output "$target  ${width}x${height}  $((Get-Item -LiteralPath $file).Length) bytes"
        } finally {
            $options.Dispose()
            $edges.Dispose()
            $canvas.Dispose()
            $bitmap.Dispose()
        }
    } finally {
        $image.Dispose()
    }
}

Export-KeepsakeJpeg 'art-source/keepsakes/portrait.jpg' 'assets/siying/portrait.jpg' 1536 89
Export-KeepsakeJpeg 'art-source/keepsakes/behind.jpg' 'assets/cloud/behind.jpg' 1024 82
Export-KeepsakeJpeg 'art-source/keepsakes/portrait.jpg' 'assets/siying/thumb/portrait.jpg' 320 81
Export-KeepsakeJpeg 'art-source/keepsakes/behind.jpg' 'assets/cloud/thumb/behind.jpg' 320 81
Export-KeepsakeJpeg 'assets/cloud/suihe.jpg' 'assets/cloud/thumb/suihe.jpg' 320 81
