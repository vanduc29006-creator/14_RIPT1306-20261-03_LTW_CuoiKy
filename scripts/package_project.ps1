$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$archiveName = 'Nhom14_RIPT1306-20261-03_LTW_CuoiKy'
$destination = Join-Path (Split-Path -Parent $root) ((Split-Path -Leaf $root) + '.zip')
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$excludedDirectories = @('.git', 'node_modules', 'dist', 'rendered', '__pycache__')
$stack = [System.Collections.Generic.Stack[string]]::new()
$stack.Push($root)
$archiveFile = [System.IO.File]::Open($destination, [System.IO.FileMode]::Create, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
$archive = [System.IO.Compression.ZipArchive]::new($archiveFile, [System.IO.Compression.ZipArchiveMode]::Create)
$added = 0
try {
    while ($stack.Count -gt 0) {
        $directory = $stack.Pop()
        foreach ($file in [System.IO.Directory]::GetFiles($directory)) {
            $name = [System.IO.Path]::GetFileName($file)
            $relative = $file.Substring($root.Length).TrimStart('\', '/') -replace '\\', '/'
            if ($name -eq '.env' -or ($name.StartsWith('.env.') -and $name -ne '.env.example') -or $name -eq '.DS_Store' -or $name.StartsWith('~$')) { continue }
            if ($relative.StartsWith('server/uploads/') -and $name -ne '.gitkeep') { continue }
            $entryName = "$archiveName/$relative"
            $entry = $archive.CreateEntry($entryName, [System.IO.Compression.CompressionLevel]::Optimal)
            $sourceStream = [System.IO.File]::OpenRead($file)
            $targetStream = $entry.Open()
            try { $sourceStream.CopyTo($targetStream) }
            finally { $targetStream.Dispose(); $sourceStream.Dispose() }
            $added++
        }
        foreach ($child in [System.IO.Directory]::GetDirectories($directory)) {
            if ($excludedDirectories -notcontains [System.IO.Path]::GetFileName($child)) { $stack.Push($child) }
        }
    }
}
finally { $archive.Dispose(); $archiveFile.Dispose() }
Write-Output "Đã đóng gói $added tệp: $destination"
