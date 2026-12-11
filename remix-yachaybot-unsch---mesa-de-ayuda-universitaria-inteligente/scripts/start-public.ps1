param([int]$Port = 3002)
$ErrorActionPreference = 'Stop'
$appRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
Set-Location -LiteralPath $appRoot
$runtime = Join-Path $appRoot '.runtime'
$tunnelExe = Join-Path $runtime 'cloudflared.exe'
$stateFile = Join-Path $runtime 'public-tunnel.json'
if (-not (Test-Path -LiteralPath $tunnelExe)) { throw 'Falta .runtime/cloudflared.exe. Consulte DEPLOYMENT.md para la descarga oficial.' }
if (Test-Path -LiteralPath $stateFile) {
  $previous = Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json
  $existing = Get-Process -Id $previous.processId -ErrorAction SilentlyContinue
  if ($existing -and $existing.Path -eq $tunnelExe -and $existing.StartTime.ToUniversalTime().ToString('o') -eq $previous.processStartedAt) {
    Write-Output ('El tunel sigue activo: ' + $previous.url)
    exit 0
  }
}
function Get-PortalHealth {
  try { return Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/health" -TimeoutSec 4 } catch { return $null }
}
$health = Get-PortalHealth
if (-not $health) {
  if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { throw 'El puerto esta ocupado por otro servicio; no se publicara.' }
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw 'La compilacion fallo; no se abre el tunel.' }
  $startScript = Join-Path $PSScriptRoot 'start-local.ps1'
  $server = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',('"'+$startScript+'"'),'-Production','-Port',[string]$Port) -WorkingDirectory $appRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'public-server.log') -RedirectStandardError (Join-Path $runtime 'public-server-error.log')
  $deadline = [DateTime]::UtcNow.AddMinutes(21)
  do {
    Start-Sleep -Seconds 2
    $health = Get-PortalHealth
    if ($health) { break }
    $server.Refresh()
    if ($server.HasExited) { throw 'El servidor no inicio. Consulte .runtime/public-server-error.log.' }
    if ([DateTime]::UtcNow -ge $deadline) { throw 'El servidor sigue sin estar listo. No se abrio el tunel.' }
  } while ($true)
}
if ($health.corpusKind -ne 'OFFICIAL' -or -not $health.databaseAvailable -or -not $health.storageAvailable -or $health.catalogue.Count -ne 5 -or ($health.catalogue | Where-Object { -not $_.ok })) { throw 'El catalogo institucional no esta listo; no se abre el tunel.' }
# A production-only marker prevents publishing the Vite development server by mistake.
$html = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/login" -UseBasicParsing -TimeoutSec 10
if ($html.Content -match '/@vite/client|/src/main.tsx') { throw 'El puerto sirve desarrollo. Use el servidor de produccion.' }
$log = Join-Path $runtime 'cloudflared.log'
# Rotate only this task's log; preserve prior evidence and never remove originals.
if (Test-Path -LiteralPath $log) { Move-Item -LiteralPath $log -Destination ($log+'.'+[DateTime]::UtcNow.ToString('yyyyMMddHHmmss')) }
$tunnel = Start-Process -FilePath $tunnelExe -ArgumentList @('tunnel','--url',"http://127.0.0.1:$Port",'--no-autoupdate','--logfile',('"'+$log+'"')) -WorkingDirectory $appRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'tunnel-stdout.log') -RedirectStandardError (Join-Path $runtime 'tunnel-stderr.log')
$deadline = [DateTime]::UtcNow.AddSeconds(90)
do {
  Start-Sleep -Seconds 2
  $tunnel.Refresh()
  if ($tunnel.HasExited) { throw 'Cloudflare Tunnel termino. Consulte .runtime/tunnel-stderr.log.' }
  $logs = ''
  foreach ($f in @($log,(Join-Path $runtime 'tunnel-stderr.log'))) { if (Test-Path -LiteralPath $f) { $logs += Get-Content -LiteralPath $f -Raw } }
  $urlMatch = [regex]::Match($logs,'https://[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com')
  if ($urlMatch.Success) {
    $state = @{ url=$urlMatch.Value; processId=$tunnel.Id; processStartedAt=$tunnel.StartTime.ToUniversalTime().ToString('o'); localPort=$Port; createdAt=[DateTime]::UtcNow.ToString('o'); mode='QUICK_TUNNEL'; costPEN=0 }
    $state | ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding utf8
    Set-Content -LiteralPath (Join-Path $runtime 'public-url.txt') -Value $state.url -Encoding utf8
    Write-Output ('URL publica: '+$state.url)
    Write-Output 'Mantenga encendidos este equipo, PostgreSQL, el servidor y el tunel. La URL cambia al crear otro tunel.'
    exit 0
  }
  if ([DateTime]::UtcNow -ge $deadline) { Stop-Process -Id $tunnel.Id; throw 'Cloudflare no entrego una URL. Consulte .runtime/tunnel-stderr.log.' }
} while ($true)
