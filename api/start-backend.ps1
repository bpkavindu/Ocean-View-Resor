param(
    [int]$Port = 8082,
    [switch]$SkipKill
)

$ErrorActionPreference = "Stop"

Write-Host "Starting backend from: $PSScriptRoot"
Set-Location $PSScriptRoot

if (-not $SkipKill) {
    $listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($listeners) {
        $pids = $listeners | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($pid in $pids) {
            try {
                Stop-Process -Id $pid -Force -ErrorAction Stop
                Write-Host "Stopped process PID $pid on port $Port"
            } catch {
                Write-Warning "Could not stop PID $pid. Try running PowerShell as Administrator."
                throw
            }
        }
    } else {
        Write-Host "No process is listening on port $Port"
    }
}

Write-Host "Running Spring Boot app on port $Port..."
mvn spring-boot:run "-Dspring-boot.run.arguments=--server.port=$Port"
