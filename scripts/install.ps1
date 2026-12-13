[CmdletBinding()]
param(
    [ValidateSet("install","use","uninstall","status","build")]
    [string]$Action = "install",
    [ValidateSet("orbital","survey","crt")]
    [string]$Family = "orbital",
    [ValidateSet("compact","standard","spacious")]
    [string]$Density = "standard",
    [ValidateSet("on","off")]
    [string]$Motion = "on",
    [ValidateSet("subtle","standard","off")]
    [string]$Watermark = "standard",
    [string]$ThemesDir = "",
    [switch]$NoActivate
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Cli = Join-Path $RepoRoot "bin\ad-astra-t3.mjs"

Write-Host "[AD-ASTRA-T3] action=$Action family=$Family density=$Density motion=$Motion watermark=$Watermark"
if ($ThemesDir) { Write-Host "[AD-ASTRA-T3] themesDir=$ThemesDir" }

$args = @($Cli, $Action)
if ($Action -in @("install", "use", "build")) {
    $args += @("--family", $Family, "--density", $Density, "--motion", $Motion, "--watermark", $Watermark)
    if ($ThemesDir) { $args += @("--themes-dir", $ThemesDir) }
    if ($NoActivate) { $args += "--no-activate" }
}

& node @args
if ($LASTEXITCODE -ne 0) {
    Write-Error "[AD-ASTRA-T3] command failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}
Write-Host "[AD-ASTRA-T3] completed action=$Action"
