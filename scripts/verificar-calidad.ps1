$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

$comandos = @('run lint', 'test', 'run build')

$comandos | ForEach-Object {
  $argumentos = $_ -split ' '
  Write-Host "`nEjecutando: npm $_"
  & npm @argumentos
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
}

Write-Host "`nTodas las comprobaciones de calidad finalizaron correctamente."
