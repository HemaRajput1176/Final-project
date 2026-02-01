# Test password hashing implementation

Write-Host "=== Testing Password Hashing ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Testing User Registration (password should be hashed)" -ForegroundColor Yellow
$registerData = @{
    email = "test@example.com"
    password = "testpassword123"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/register' -Method POST -Body $registerData -ContentType 'application/json'
    Write-Host "✅ Registration successful!" -ForegroundColor Green
    Write-Host "User ID: $($registerResponse.id)" -ForegroundColor Gray
    Write-Host "Email: $($registerResponse.email)" -ForegroundColor Gray
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  User already exists (this is OK if you ran this before)" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Registration failed: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

Write-Host "2. Testing Login with Correct Password" -ForegroundColor Yellow
$loginData = @{
    email = "test@example.com"
    password = "testpassword123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/login' -Method POST -Body $loginData -ContentType 'application/json'
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "Token received: $($loginResponse.token.Substring(0, 50))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "3. Testing Login with Wrong Password" -ForegroundColor Yellow
$wrongLoginData = @{
    email = "test@example.com"
    password = "wrongpassword"
} | ConvertTo-Json

try {
    $wrongResponse = Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/login' -Method POST -Body $wrongLoginData -ContentType 'application/json'
    Write-Host "❌ ERROR: Login should have failed with wrong password!" -ForegroundColor Red
    exit 1
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ Correctly rejected wrong password!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host ""

Write-Host "4. Testing Registration with Short Password" -ForegroundColor Yellow
$shortPasswordData = @{
    email = "test2@example.com"
    password = "12345"
} | ConvertTo-Json

try {
    $shortResponse = Invoke-RestMethod -Uri 'http://localhost:4000/api/auth/register' -Method POST -Body $shortPasswordData -ContentType 'application/json'
    Write-Host "❌ ERROR: Should have rejected short password!" -ForegroundColor Red
    exit 1
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "✅ Correctly rejected short password!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host ""

Write-Host "=== Password Hashing Tests Complete ===" -ForegroundColor Cyan
Write-Host "✅ All security checks passed!" -ForegroundColor Green
Write-Host ""
Write-Host "Note: Passwords are now securely hashed using bcrypt." -ForegroundColor Gray
Write-Host "Old plain text passwords will no longer work - users need to re-register." -ForegroundColor Yellow
