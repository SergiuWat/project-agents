# Starts the Gateway (C#) and the web app (Angular) in two separate windows.
# Usage (from anywhere):  powershell -ExecutionPolicy Bypass -File scripts/start.ps1 [-NoBrowser]
param([switch]$NoBrowser)

$root = Split-Path $PSScriptRoot -Parent
$shell = (Get-Process -Id $PID).Path

# The corporate laptop has a 32-bit system Node that can't build Angular; prefer the portable x64 one if present.
$nodeX64 = Join-Path $env:LOCALAPPDATA 'Programs\node-x64'
$nodePath = if (Test-Path (Join-Path $nodeX64 'node.exe')) { "`$env:Path = '$nodeX64;' + `$env:Path; " } else { '' }

Start-Process $shell -WorkingDirectory $root -ArgumentList '-NoExit', '-Command',
    "`$host.UI.RawUI.WindowTitle = 'Gateway (5113)'; dotnet run --project src/Gateway --launch-profile http"

Start-Process $shell -WorkingDirectory (Join-Path $root 'apps\web') -ArgumentList '-NoExit', '-Command',
    "$nodePath`$host.UI.RawUI.WindowTitle = 'Web (4200)'; npx ng serve"

Write-Host 'Gateway: http://localhost:5113   Web: http://localhost:4200'
if ($NoBrowser) { return }

Write-Host 'Waiting for the web app...'
for ($i = 0; $i -lt 90; $i++) {
    try {
        Invoke-WebRequest http://localhost:4200 -UseBasicParsing -TimeoutSec 2 | Out-Null
        Start-Process http://localhost:4200
        return
    } catch { Start-Sleep -Seconds 1 }
}
Write-Warning 'The web app did not start within 90 seconds - check the "Web (4200)" window.'
