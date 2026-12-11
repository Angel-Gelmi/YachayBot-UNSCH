$ErrorActionPreference = 'Stop'
$appRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$stateFile = Join-Path $appRoot '.runtime/public-tunnel.json'
if (-not (Test-Path -LiteralPath $stateFile)) { Write-Output 'No hay un tunel registrado.'; exit 0 }
$state = Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json
$process = Get-Process -Id $state.processId -ErrorAction SilentlyContinue
if ($process) {
 if ($process.Path -ne (Join-Path $appRoot '.runtime/cloudflared.exe') -or $process.StartTime.ToUniversalTime().ToString('o') -ne $state.processStartedAt) { throw 'El PID pertenece a otro proceso; no se detiene.' }
 Stop-Process -Id $process.Id
}
Write-Output 'Acceso publico detenido. Los documentos, las consultas y el servidor local se conservan.'
