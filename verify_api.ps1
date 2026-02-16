$baseUrl = "http://localhost:5000"

# 1. Register Teacher
$teacherSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
try {
    Write-Host "Registering Teacher..."
    [void](Invoke-RestMethod -Method Post -Uri "$baseUrl/api/register" -Body (@{username = "teacher2"; password = "password"; name = "Teacher Two"; role = "teacher" } | ConvertTo-Json) -ContentType "application/json" -WebSession $teacherSession)
    Write-Host "Teacher Registration: Success"
    
    # Login (usually auto-login after register, but let's be sure or just use the session)
    # Passport usually logs in after register.
}
catch {
    Write-Host "Teacher Registration: Failed - $($_.Exception.Message)"
    # If already exists, try login
    try {
        Write-Host "Trying Login..."
        [void](Invoke-RestMethod -Method Post -Uri "$baseUrl/api/login" -Body (@{username = "teacher2"; password = "password" } | ConvertTo-Json) -ContentType "application/json" -WebSession $teacherSession)
        Write-Host "Teacher Login: Success"
    }
    catch {
        Write-Host "Teacher Login after Reg failed: $($_.Exception.Message)"
        exit 1
    }
}

# 2. Create Test
try {
    $testBody = @{
        title       = "API Verification Test"
        subject     = "Computer Science"
        description = "Testing API flow"
        questions   = @(
            @{
                question      = "What is 2+2?"
                options       = @("3", "4", "5")
                correctAnswer = "4"
            }
        )
        dueDate     = (Get-Date).AddDays(1)
    }
    $testResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/tests" -Body ($testBody | ConvertTo-Json -Depth 5) -ContentType "application/json" -WebSession $teacherSession
    Write-Host "Create Test: Success (ID: $($testResponse.id))"
    $testId = $testResponse.id
}
catch {
    Write-Host "Create Test: Failed - $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        Write-Host "Details: $($reader.ReadToEnd())"
    }
    exit 1
}

# 3. Publish Results (optional, but good to test)
try {
    [void](Invoke-RestMethod -Method Post -Uri "$baseUrl/api/tests/$testId/publish" -WebSession $teacherSession)
    Write-Host "Publish Results: Success"
}
catch {
    Write-Host "Publish Results: Failed - $($_.Exception.Message)"
}

# 4. Register Student
$studentSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
try {
    Write-Host "Registering Student..."
    [void](Invoke-RestMethod -Method Post -Uri "$baseUrl/api/register" -Body (@{username = "student2"; password = "password"; name = "Student Two"; role = "student" } | ConvertTo-Json) -ContentType "application/json" -WebSession $studentSession)
    Write-Host "Student Registration: Success"
}
catch {
    Write-Host "Student Registration: Failed - $($_.Exception.Message)"
    try {
        [void](Invoke-RestMethod -Method Post -Uri "$baseUrl/api/login" -Body (@{username = "student2"; password = "password" } | ConvertTo-Json) -ContentType "application/json" -WebSession $studentSession)
        Write-Host "Student Login: Success"
    }
    catch {
        Write-Host "Student Login failed: $($_.Exception.Message)"
        exit 1
    }
}

# 5. Get Tests
try {
    $tests = Invoke-RestMethod -Method Get -Uri "$baseUrl/api/tests" -WebSession $studentSession
    $found = $tests | Where-Object { $_.id -eq $testId }
    if ($found) {
        Write-Host "Get Tests: Success (Found test $testId)"
    }
    else {
        Write-Error "Get Tests: Failed (Test $testId not found)"
    }
}
catch {
    Write-Host "Get Tests: Failed - $($_.Exception.Message)"
}

# 6. Submit Test
try {
    $submissionBody = @{
        answers = @("4")
    }
    $submitResponse = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/tests/$testId/submit" -Body ($submissionBody | ConvertTo-Json) -ContentType "application/json" -WebSession $studentSession
    Write-Host "Submit Test: Success (Score: $($submitResponse.score))"
}
catch {
    Write-Host "Submit Test: Failed - $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        Write-Host "Details: $($reader.ReadToEnd())"
    }
}
