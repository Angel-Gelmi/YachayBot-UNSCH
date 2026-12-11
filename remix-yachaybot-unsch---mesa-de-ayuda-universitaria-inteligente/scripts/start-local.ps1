param([switch]$Production, [int]$Port = 3000)
$ErrorActionPreference = 'Stop'
$appRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
Set-Location -LiteralPath $appRoot
$pgRoot = Join-Path $appRoot '.runtime/postgres'
$pgData = Join-Path $appRoot '.runtime/postgres-data'
$pgCtl = Join-Path $pgRoot 'bin/pg_ctl.exe'
if (-not (Test-Path -LiteralPath $pgCtl)) { throw 'Configure PostgreSQL con pgvector y DATABASE_URL según README.md. Este equipo usa .runtime/postgres.' }
if (-not (Test-Path -LiteralPath (Join-Path $pgData 'PG_VERSION'))) { throw 'No existe el clúster local preparado. No se reconstruirá ni borrará un clúster existente.' }
& $pgCtl -D $pgData status *> $null
if ($LASTEXITCODE -ne 0) {
  & $pgCtl -D $pgData -l (Join-Path $appRoot '.runtime/postgres.log') -o '-h 127.0.0.1 -p 55432' -w start
  if ($LASTEXITCODE -ne 0) {
    & $pgCtl -D $pgData status *> $null
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo iniciar PostgreSQL local. Consulte .runtime/postgres.log.' }
  }
}
# A running postmaster can still be recovering after an interrupted shutdown.
# Wait for readiness before migrations; never replace the existing cluster.
$pgReady = Join-Path $pgRoot 'bin/pg_isready.exe'
$readyDeadline = [DateTime]::UtcNow.AddMinutes(20)
$readyChecks = 0
do {
  & $pgReady -h 127.0.0.1 -p 55432 -t 2 *> $null
  if ($LASTEXITCODE -eq 0) { break }
  if ([DateTime]::UtcNow -ge $readyDeadline) { throw 'PostgreSQL sigue recuperándose. Revise .runtime/postgres.log; los datos se conservan.' }
  if ($readyChecks % 10 -eq 0) { Write-Output 'Esperando que PostgreSQL termine de recuperar los datos existentes...' }
  $readyChecks++
  Start-Sleep -Seconds 2
} while ($true)
& npm.cmd run db:migrate
if ($LASTEXITCODE -ne 0) { throw 'Migración fallida; se conservan los datos.' }
& npm.cmd run sources:bootstrap -- --stored
if ($LASTEXITCODE -ne 0) { throw 'El catálogo requiere atención; consulte el diagnóstico por documento.' }
# Stable manual acceptance: generated evidence and edits must not reload an open citation.
$env:DISABLE_HMR = 'true'
$env:PORT = [string]$Port
if ($Production) {
  if (-not (Test-Path -LiteralPath (Join-Path $appRoot 'build/server.cjs'))) { throw 'Ejecute npm.cmd run build antes de iniciar producción.' }
  $env:NODE_ENV = 'production'
  & npm.cmd start
} else {
  $env:NODE_ENV = 'development'
  & npm.cmd run dev
}
