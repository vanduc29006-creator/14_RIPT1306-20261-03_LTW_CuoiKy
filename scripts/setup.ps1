$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$server = Join-Path $root 'server'
$client = Join-Path $root 'client'

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Không tìm thấy Node.js. Cài Node.js 20.19+ (hoặc 22.12+) rồi chạy lại.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'Không tìm thấy npm.' }
$nodeVersionText = node -p "process.versions.node"
$nodeVersion = [version]$nodeVersionText
if ($nodeVersion -lt [version]'20.19.0' -and $nodeVersion.Major -lt 22) { throw "Node.js $nodeVersionText chưa đủ mới. Cần Node.js 20.19+ hoặc 22.12+." }
if ($nodeVersion.Major -eq 22 -and $nodeVersion -lt [version]'22.12.0') { throw "Node.js $nodeVersionText chưa đủ mới. Cần Node.js 22.12+." }

foreach ($target in @(@{ Folder = $server; Source = '.env.example'; Destination = '.env' }, @{ Folder = $client; Source = '.env.example'; Destination = '.env' })) {
    $destination = Join-Path $target.Folder $target.Destination
    if (-not (Test-Path -LiteralPath $destination)) { Copy-Item -LiteralPath (Join-Path $target.Folder $target.Source) -Destination $destination }
}

Push-Location $server
try { npm install } finally { Pop-Location }
Push-Location $client
try { npm install } finally { Pop-Location }
Write-Host 'Hoàn tất. Chạy npm run seed và npm run dev trong server; sau đó npm run dev trong client.' -ForegroundColor Green
