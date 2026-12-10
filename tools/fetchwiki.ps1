param(
    [Parameter(Mandatory = $true)][string]$Titles,
    [int]$Chars = 300,
    [int]$Delay = 550
)

# Research helper: print the intro extract of each Wikipedia title (pipe separated).
$ua = "hundred-research/1.0 (local history research script)"
foreach ($t in ($Titles -split '\|')) {
    $title = $t.Trim()
    if (-not $title) { continue }
    $u = "https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&exintro=1&redirects=1&titles=" + [uri]::EscapeDataString($title)
    try {
        $r = $null
        for ($try = 1; $try -le 3; $try++) {
            try {
                $r = Invoke-RestMethod -Uri $u -Headers @{ "User-Agent" = $ua } -TimeoutSec 25
                break
            } catch {
                if ($try -eq 3) { throw }
                Start-Sleep -Milliseconds 1800
            }
        }
        $page = $r.query.pages.PSObject.Properties | ForEach-Object { $_.Value } | Select-Object -First 1
        $e = $page.extract
        if (-not $e) { $e = "(no extract)" }
        if ($e.Length -gt $Chars) { $e = $e.Substring(0, $Chars) + " ..." }
        "=== " + $page.title + " ==="
        $e
    } catch {
        "=== " + $title + " === ERROR: " + $_.Exception.Message
    }
    Start-Sleep -Milliseconds $Delay
}
