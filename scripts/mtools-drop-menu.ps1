[CmdletBinding()]
param([Parameter(Mandatory)][ValidateSet('Enable','Disable')][string]$Action)
$ErrorActionPreference = 'Stop'
$clsid = '{64FAC10E-51F9-49F4-BE8B-59672684256C}'
$previous = [ordered]@{
    '{F1D23D8B-EDE0-4D8B-A15B-8359410ACC22}' = 'MToolsDrop.dll'
    '{26DB7562-543B-4347-A88E-5B0AA71631FF}' = 'MToolsDrop-v2.dll'
}
$classes = [Microsoft.Win32.Registry]::CurrentUser
$registration = "Software\Classes\CLSID\$clsid"
$dll = Join-Path $PSScriptRoot 'MToolsDrop-v3.dll'
$handlers = @('Directory','Drive') | ForEach-Object { "Software\Classes\$_\shellex\DragDropHandlers\MTools" }
function Get-DefaultValue([string]$Path) {
    $key = $classes.OpenSubKey($Path)
    if ($key) { try { $key.GetValue('') } finally { $key.Dispose() } }
}
$existing = Get-DefaultValue "$registration\InprocServer32"
$ownedPrevious = @($previous.Keys | Where-Object {
    (Get-DefaultValue "Software\Classes\CLSID\$_\InprocServer32") -eq (Join-Path $PSScriptRoot $previous[$_])
})
if ($existing -and $existing -ne $dll) {
    throw "The menu belongs to another MTools package: $existing. Disable it from that package first."
}
foreach ($handler in $handlers) {
    $existingHandler = Get-DefaultValue $handler
    if ($existingHandler -and $existingHandler -ne $clsid -and ($existingHandler -notin $ownedPrevious)) {
        throw "Another application owns $handler."
    }
}
if ($Action -eq 'Enable') {
    if (-not [Environment]::Is64BitProcess -or [Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString() -ne 'X64') {
        throw 'The right-drag extension requires x64 Windows and 64-bit PowerShell.'
    }
    if (-not (Test-Path -LiteralPath $dll -PathType Leaf) -or
        -not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'MTools.exe') -PathType Leaf)) {
        throw 'Run this script inside a complete MTools package.'
    }
    $key = $classes.CreateSubKey("$registration\InprocServer32")
    try {
        $key.SetValue('', $dll)
        $key.SetValue('ThreadingModel', 'Apartment')
    } finally { $key.Dispose() }
    foreach ($handler in $handlers) {
        $key = $classes.CreateSubKey($handler)
        try { $key.SetValue('', $clsid) } finally { $key.Dispose() }
    }
} else {
    foreach ($handler in $handlers) {
        $value = Get-DefaultValue $handler
        if ($value -eq $clsid -or ($value -in $ownedPrevious)) { $classes.DeleteSubKey($handler, $false) }
    }
    if ($existing -eq $dll) {
        $classes.DeleteSubKey("$registration\InprocServer32", $false)
        $classes.DeleteSubKey($registration, $false)
    }
}
foreach ($oldId in $ownedPrevious) {
    $classes.DeleteSubKey("Software\Classes\CLSID\$oldId\InprocServer32", $false)
    $classes.DeleteSubKey("Software\Classes\CLSID\$oldId", $false)
}
if (-not ('MTools.ShellChange' -as [type])) {
    Add-Type -Namespace MTools -Name ShellChange -MemberDefinition '[System.Runtime.InteropServices.DllImport("shell32.dll")] public static extern void SHChangeNotify(uint change, uint flags, System.IntPtr first, System.IntPtr second);'
}
[MTools.ShellChange]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero)
Write-Output "MTools right-drag menu: $Action"
