[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][string]$Frames,
    [Parameter(Mandatory=$true)][string]$Audio,
    [Parameter(Mandatory=$true)][string]$Output,
    [int]$Fps = 30,
    [int]$StartNumber = 0,
    [int]$Crf = 16,
    [string]$Preset = 'slow',
    [string]$FFmpeg = 'ffmpeg'
)
$ErrorActionPreference = 'Stop'
if ($Fps -le 0 -or $StartNumber -lt 0) { throw 'Invalid frame settings.' }
if (Test-Path -LiteralPath $Output) { throw 'Output already exists; choose a new version.' }
if (-not (Test-Path -LiteralPath $Audio -PathType Leaf)) { throw 'Missing soundtrack.' }
# Supply exactly the intended frame count and a matching soundtrack. No silent trim.
# Example frames argument: E:\ByteVerseToon\work\episode\frames\frame-%06d.png
# Export settings follow production/quality-profile.json "export": CRF 16, tune animation and
# aq-mode 3 keep flat navy gradients from banding; GOP of half the frame rate with 2 B-frames
# follows YouTube's upload guidance. Render main videos at 2560x1440, Shorts at 1080x1920.
$Gop = [int][Math]::Max(1, [Math]::Round($Fps / 2))
& $FFmpeg -n -framerate $Fps -start_number $StartNumber -i $Frames -i $Audio `
    -map 0:v:0 -map 1:a:0 -c:v libx264 -preset $Preset -crf $Crf -tune animation `
    -x264-params aq-mode=3 -profile:v high -g $Gop -bf 2 -pix_fmt yuv420p `
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
    -c:a aac -b:a 320k -ar 48000 -movflags +faststart $Output
if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed: $LASTEXITCODE" }
