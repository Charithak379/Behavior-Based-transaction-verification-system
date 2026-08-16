# Zero-dependency PowerShell Web Server for Behavior Based Transaction Verification System
$port = 3001

$folder = "$PSScriptRoot"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "  BEHAVIOR BASED TRANSACTION VERIFICATION SYSTEM" -ForegroundColor Green
    Write-Host "  Server running at: http://localhost:$port/" -ForegroundColor Yellow
    Write-Host "  Server running at: http://127.0.0.1:$port/" -ForegroundColor Yellow
    Write-Host "  (Press Ctrl+C in this terminal to stop the server)" -ForegroundColor Gray
    Write-Host "==========================================================" -ForegroundColor Cyan

    Start-Process "http://localhost:$port/"

    while ($listener.IsListening) {
        try {
            $context = $listener.GetContext()
            $request = $context.Request
            $response = $context.Response

            $path = $request.Url.LocalPath
            if ($path -eq "/" -or $path -eq "") { $path = "/index.html" }

            $cleanPath = $path.TrimStart("/").Replace("/", "\")
            $localPath = Join-Path $folder $cleanPath

            if (Test-Path $localPath -PathType Leaf) {
                $bytes = [System.IO.File]::ReadAllBytes($localPath)
                
                # Set content-type
                $ext = [System.IO.Path]::GetExtension($localPath).ToLower()
                switch ($ext) {
                    ".html" { $response.ContentType = "text/html; charset=utf-8" }
                    ".css"  { $response.ContentType = "text/css; charset=utf-8" }
                    ".js"   { $response.ContentType = "application/javascript; charset=utf-8" }
                    ".json" { $response.ContentType = "application/json; charset=utf-8" }
                    ".svg"  { $response.ContentType = "image/svg+xml" }
                    ".png"  { $response.ContentType = "image/png" }
                    ".jpg"  { $response.ContentType = "image/jpeg" }
                    ".jpeg" { $response.ContentType = "image/jpeg" }
                    ".ico"  { $response.ContentType = "image/x-icon" }
                    ".woff" { $response.ContentType = "font/woff" }
                    ".woff2"{ $response.ContentType = "font/woff2" }
                    default { $response.ContentType = "application/octet-stream" }
                }

                $response.StatusCode = 200
                $response.ContentLength64 = $bytes.Length
                if ($request.HttpMethod -ne "HEAD") {
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                }
            } else {
                $response.StatusCode = 404
                $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $path")
                $response.ContentType = "text/plain; charset=utf-8"
                $response.ContentLength64 = $errBytes.Length
                if ($request.HttpMethod -ne "HEAD") {
                    $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
                }
            }

            $response.OutputStream.Flush()
            $response.Close()
        } catch {
            Write-Host "Request handling error: $_" -ForegroundColor DarkGray
        }
    }
} catch {
    Write-Host "Server error: $_" -ForegroundColor Red
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
}
