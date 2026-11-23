# Stack Studio -> SOLIDWORKS (trial). Run by Stack Studio; not meant to be run by hand.
# Compiles StackToSolidWorks.cs (next to this file) against the SOLIDWORKS interop assemblies installed with
# SOLIDWORKS, then builds the chimney sections and assembly. Prints PART/ASM lines and OK|revision, or ERROR|message.
# With -Templates <folder> it instead makes the Veda drawing templates (VedaTitleBlock.cs) in that folder and prints
# FILE lines and OK|folder.
param([string]$DataFile = '', [string]$Templates = '')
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
    $srcs = @((Join-Path $PSScriptRoot 'StackToSolidWorks.cs'), (Join-Path $PSScriptRoot 'VedaTitleBlock.cs'), (Join-Path $PSScriptRoot 'VedaGA.cs'), (Join-Path $PSScriptRoot 'VedaMfg.cs'))
    Add-Type -Path $srcs -ReferencedAssemblies $dlls
    if ($Templates -ne '') {
        $tb = Join-Path $PSScriptRoot 'titleblock'
        $result = [VedaTitleBlock]::Build($Templates, (Join-Path $tb 'veda-titleblock.txt'), (Join-Path $tb 'veda-logo.jpg'))
    } else {
        if ($DataFile -eq '') { throw 'No design data file was given.' }
        $result = [StackToSolidWorks]::Build($DataFile)
    }
    # Print, flush, and end this process at once: on a normal exit .NET releases the SOLIDWORKS COM objects one by
    # one, which can hang for as long as SOLIDWORKS stays open.
    [Console]::Out.WriteLine($result)
    [Console]::Out.Flush()
    [System.Diagnostics.Process]::GetCurrentProcess().Kill()
    exit 0
} catch {
    $e = $_.Exception
    while ($e.InnerException) { $e = $e.InnerException }
    Write-Output ('ERROR|' + ($e.Message -replace '[\r\n]+', ' '))
    exit 1
}
