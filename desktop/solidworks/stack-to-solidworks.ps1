# Stack Studio -> SOLIDWORKS (trial). Run by Stack Studio; not meant to be run by hand.
# Compiles StackToSolidWorks.cs (next to this file) against the SOLIDWORKS interop assemblies installed with
# SOLIDWORKS, then builds the shell part. Prints one line: OK|file|volume|revision, or ERROR|message.
param([Parameter(Mandatory=$true)][string]$DataFile, [Parameter(Mandatory=$true)][string]$OutFile)
$ErrorActionPreference = 'Stop'
try {
    $redist = $null
    foreach ($root in @($env:ProgramFiles, ${env:ProgramW6432})) {
        if ($root) {
            $p = Join-Path $root 'SOLIDWORKS Corp\SOLIDWORKS\api\redist'
            if (Test-Path (Join-Path $p 'SolidWorks.Interop.sldworks.dll')) { $redist = $p; break }
        }
    }
    if (-not $redist) {
        $key = 'HKLM:\SOFTWARE\SolidWorks\SOLIDWORKS 2025\Setup'
        if (Test-Path $key) {
            $dir = (Get-ItemProperty $key).'SolidWorks Folder'
            if ($dir) { $p = Join-Path $dir 'api\redist'; if (Test-Path (Join-Path $p 'SolidWorks.Interop.sldworks.dll')) { $redist = $p } }
        }
    }
    if (-not $redist) { throw 'SOLIDWORKS is not installed on this computer (its API files were not found).' }
    $dlls = @((Join-Path $redist 'SolidWorks.Interop.sldworks.dll'), (Join-Path $redist 'SolidWorks.Interop.swconst.dll'))
    foreach ($d in $dlls) { [void][System.Reflection.Assembly]::LoadFrom($d) }
    $src = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'StackToSolidWorks.cs'))
    Add-Type -TypeDefinition $src -ReferencedAssemblies $dlls -Language CSharp
    $result = [StackToSolidWorks]::Build($DataFile, $OutFile)
    Write-Output $result
    exit 0
} catch {
    $e = $_.Exception
    while ($e.InnerException) { $e = $e.InnerException }
    Write-Output ('ERROR|' + ($e.Message -replace '[\r\n]+', ' '))
    exit 1
}
