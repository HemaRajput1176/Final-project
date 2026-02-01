# Test API endpoints and MongoDB storage (with auth)

Write-Host "=== Testing API Health ===" -ForegroundColor Cyan
$health = Invoke-RestMethod -Uri 'http://localhost:4000/api/system/health'
Write-Host "Health Status: $($health.status)" -ForegroundColor Green
Write-Host "MongoDB State: $($health.mongoState) (1 = Connected)" -ForegroundColor Green
Write-Host ""

# --------------------------------------------------
# Authenticate (register if needed, then login)
# --------------------------------------------------
$testEmail = "test@example.com"
$testPassword = "testpassword123"

Write-Host "=== Auth: Register/Login ===" -ForegroundColor Cyan

# Try to register (ignore conflict if already exists)
try {
    $regBody = @{ email = $testEmail; password = $testPassword } | ConvertTo-Json
    Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/register' -Method POST -Body $regBody -ContentType 'application/json' | Out-Null
    Write-Host "Registered test user: $testEmail" -ForegroundColor Yellow
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "User already exists: $testEmail" -ForegroundColor Yellow
    } else {
        Write-Host "Registration error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Login to get token
$loginBody = @{ email = $testEmail; password = $testPassword } | ConvertTo-Json
$loginResponse = Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json'
$token = $loginResponse.token
$headers = @{ Authorization = "Bearer $token" }
Write-Host "Got JWT token (first 40 chars): $($token.Substring(0,40))..." -ForegroundColor Green
Write-Host ""

# --------------------------------------------------
# Protected routes (use Authorization header)
# --------------------------------------------------

Write-Host "=== Checking Existing Missiles ===" -ForegroundColor Cyan
$missiles = Invoke-RestMethod -Uri 'http://localhost:4000/api/missiles' -Method GET -Headers $headers
Write-Host "Found $($missiles.Count) missiles" -ForegroundColor Yellow
if ($missiles.Count -gt 0) {
    $missiles | ConvertTo-Json -Depth 3
}
Write-Host ""

Write-Host "=== Creating Test Missile ===" -ForegroundColor Cyan
$newMissile = @{
    name = "Test Missile API"
    type = "Ballistic"
    speed = 5000
    status = "ready"
} | ConvertTo-Json

try {
    $created = Invoke-RestMethod -Uri 'http://localhost:4000/api/missiles' -Method POST -Headers $headers -Body $newMissile -ContentType 'application/json'
    Write-Host "✅ Missile created successfully!" -ForegroundColor Green
    Write-Host "Created Missile:" -ForegroundColor Yellow
    $created | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error creating missile: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "=== Verifying Missile Storage ===" -ForegroundColor Cyan
$allMissiles = Invoke-RestMethod -Uri 'http://localhost:4000/api/missiles' -Method GET -Headers $headers
Write-Host "Total missiles in database: $($allMissiles.Count)" -ForegroundColor Green
$allMissiles | ConvertTo-Json -Depth 3
Write-Host ""

Write-Host "=== Testing Other Endpoints ===" -ForegroundColor Cyan
Write-Host "System Stats:" -ForegroundColor Yellow
$stats = Invoke-RestMethod -Uri 'http://localhost:4000/api/system/stats' -Headers $headers
$stats | ConvertTo-Json

Write-Host "`nTelemetry List:" -ForegroundColor Yellow
try {
    $telemetry = Invoke-RestMethod -Uri 'http://localhost:4000/api/telemetry' -Method GET -Headers $headers
    Write-Host "Found $($telemetry.Count) telemetry records"
} catch {
    Write-Host "Telemetry endpoint: $($_.Exception.Message)"
}

Write-Host "`nRadar List:" -ForegroundColor Yellow
try {
    $radar = Invoke-RestMethod -Uri 'http://localhost:4000/api/radar' -Method GET -Headers $headers
    Write-Host "Found $($radar.Count) radar objects"
} catch {
    Write-Host "Radar endpoint: $($_.Exception.Message)"
}
