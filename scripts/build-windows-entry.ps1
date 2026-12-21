param([Parameter(Mandatory)][string]$PackageDirectory)
$ErrorActionPreference = 'Stop'
$target = (Resolve-Path -LiteralPath $PackageDirectory).Path
$builder = $env:MTOOLS_VSDEVCMD
if (-not $builder) {
    $base = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    $vswhere = Join-Path $base 'Microsoft Visual Studio\Installer\vswhere.exe'
    if (Test-Path -LiteralPath $vswhere) {
        $installation = & $vswhere -latest -products '*' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
        if ($installation) { $builder = Join-Path $installation 'Common7\Tools\VsDevCmd.bat' }
    }
}
if (-not $builder -or -not (Test-Path -LiteralPath $builder -PathType Leaf)) {
    throw 'Build Tools for Visual Studio (C++ x64 and Windows SDK) required.'
}
$root = Split-Path -Parent $PSScriptRoot
$work = (New-Item -ItemType Directory -Force -Path (Join-Path $root 'build/windows-entry')).FullName
& (Join-Path $PSScriptRoot 'build-windows-entry.cmd') $builder $target $work
if ($LASTEXITCODE -ne 0) { throw 'MTools native Windows entry build failed.' }
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'mtools-drop-menu.ps1') -Destination $target
