# Downloads third-party skills listed in agents/vendor-skills.json into agents/<target>/, pinned to the
# current upstream commit, together with the upstream LICENSE and a SOURCE.md (origin, commit, license, date).
# Vendored folders are overwritten on every run: never edit them by hand — put project-specific rules
# in our own skills instead (see docs/skill-sources.md).
#
# Usage:  powershell -ExecutionPolicy Bypass -File scripts/update-skills.ps1 [-Only angular]
param([string]$Only)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$entries = Get-Content (Join-Path $root 'agents/vendor-skills.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$today = Get-Date -Format 'yyyy-MM-dd'

foreach ($e in $entries) {
    if ($Only -and $e.target -notlike "*$Only*") { continue }
    Write-Host "== $($e.repo)/$($e.path) -> agents/$($e.target)"

    $commit = Invoke-RestMethod "https://api.github.com/repos/$($e.repo)/commits/$($e.branch)"
    $sha = $commit.sha
    $tree = Invoke-RestMethod "https://api.github.com/repos/$($e.repo)/git/trees/${sha}?recursive=1"
    $prefix = "$($e.path)/"
    $files = $tree.tree |
        Where-Object { $_.type -eq 'blob' -and $_.path.StartsWith($prefix) } |
        ForEach-Object { $_.path.Substring($prefix.Length) } |
        Where-Object { $_ -notin $e.exclude }
    if (-not $files) { throw "No files found under $($e.path) in $($e.repo)@$sha" }

    $dest = Join-Path $root "agents/$($e.target)"
    if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
    foreach ($f in $files) {
        $out = Join-Path $dest $f
        New-Item -ItemType Directory -Force (Split-Path $out -Parent) | Out-Null
        Invoke-WebRequest "https://raw.githubusercontent.com/$($e.repo)/$sha/$($e.path)/$f" -OutFile $out -UseBasicParsing
    }
    Invoke-WebRequest $e.licenseUrl -OutFile (Join-Path $dest 'LICENSE.txt') -UseBasicParsing

    $excluded = if ($e.exclude.Count) { ($e.exclude | ForEach-Object { "``$_``" }) -join ', ' } else { '—' }
    $source = @"
# Sursa acestui skill (NU edita fișierele din acest folder)

| | |
|---|---|
| Upstream | https://github.com/$($e.repo)/tree/$($e.branch)/$($e.path) |
| Commit | ``$sha`` ($($commit.commit.committer.date)) |
| Licență | $($e.license) — vezi ``LICENSE.txt`` |
| Descărcat | $today cu ``scripts/update-skills.ps1`` |
| Fișiere excluse | $excluded |

**De ce îl folosim:** $($e.why)

$(if ($e.excludedBecause) { "**De ce am exclus fișiere:** $($e.excludedBecause)" })

Folderul e suprascris la fiecare rulare a scriptului. Regulile specifice proiectului (care au prioritate) stau în
skill-urile noastre din același agent. Lista completă a surselor: ``docs/skill-sources.md``.
"@
    Set-Content (Join-Path $dest 'SOURCE.md') $source -Encoding UTF8
    Write-Host "   $($files.Count) files @ $($sha.Substring(0, 7))"
}
