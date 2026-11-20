# Stack Studio -> SOLIDWORKS (trial). Run by Stack Studio; not meant to be run by hand.
# Compiles StackToSolidWorks.cs (next to this file) against the SOLIDWORKS interop assemblies installed with
# SOLIDWORKS, then builds the chimney sections and assembly. Prints PART/ASM lines and OK|revision, or ERROR|message.
param([Parameter(Mandatory=$true)][string]$DataFile)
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
    $exe = Join-Path (Split-Path (Split-Path $redist -Parent) -Parent) 'SLDWORKS.exe'
    if (Test-Path $exe) { $env:STACK_SW_EXE = $exe } else { $env:STACK_SW_EXE = '' }
    $dlls = @((Join-Path $redist 'SolidWorks.Interop.sldworks.dll'), (Join-Path $redist 'SolidWorks.Interop.swconst.dll'))
    foreach ($d in $dlls) { [void][System.Reflection.Assembly]::LoadFrom($d) }
    $only = Join-Path $PSScriptRoot 'only.txt'
    if (Test-Path $only) { $env:STACK_SW_ONLY = [System.IO.File]::ReadAllText($only) } else { $env:STACK_SW_ONLY = '' }
    $src = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'StackToSolidWorks.cs'))
    Add-Type -TypeDefinition $src -ReferencedAssemblies $dlls -Language CSharp
    $result = [StackToSolidWorks]::Build($DataFile)
    Write-Output $result
    exit 0
} catch {
    $e = $_.Exception
    while ($e.InnerException) { $e = $e.InnerException }
    Write-Output ('ERROR|' + ($e.Message -replace '[\r\n]+', ' '))
    exit 1
}
