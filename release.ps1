param(
    [Parameter(Mandatory=$true)]
    [string]$VersionName,

    [Parameter(Mandatory=$true)]
    [string]$Notas,

    [string]$UrlApk = "",

    [bool]$Obligatoria = $false
)

$ErrorActionPreference = "Stop"

# 1. Leer VITE_HOSTING_URL de .env
if (!(Test-Path ".env")) {
    Write-Error "No existe el archivo .env. Crea .env a partir de .env.example primero."
}

$envLines = Get-Content ".env"
$hostingUrl = ""
foreach ($line in $envLines) {
    if ($line -match "^VITE_HOSTING_URL=(.+)$") {
        $hostingUrl = $Matches[1].Trim().TrimEnd("/")
    }
}
if ([string]::IsNullOrWhiteSpace($hostingUrl) -or $hostingUrl -match "tu_proyecto") {
    Write-Error "Configura VITE_HOSTING_URL en .env con tu URL real de Firebase Hosting."
}

# 2. Calcular siguiente versionCode desde android/app/build.gradle
$gradlePath = "android\app\build.gradle"
$gradleContent = Get-Content $gradlePath -Raw
if ($gradleContent -match "versionCode\s+(\d+)") {
    $currentCode = [int]$Matches[1]
} else {
    Write-Error "No se encontró versionCode en $gradlePath"
}
$newCode = $currentCode + 1

Write-Host "Subiendo versión: versionCode $currentCode -> $newCode | versionName -> $VersionName" -ForegroundColor Cyan

# 3. Actualizar android/app/build.gradle
$gradleContent = $gradleContent -replace "versionCode\s+\d+", "versionCode $newCode"
$gradleContent = $gradleContent -replace 'versionName\s+"[^"]+"', "versionName `"$VersionName`""
Set-Content $gradlePath $gradleContent -Encoding UTF8

# 4. Actualizar src/shared/version.ts
$versionTs = @"
export const APP_VERSION_CODE = $newCode;
export const APP_VERSION_NAME = '$VersionName';
"@
Set-Content "src\shared\version.ts" $versionTs -Encoding UTF8

# 5. Compilar App del Dueño y sincronizar Capacitor
Write-Host "Compilando App del Dueño..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

npx cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# 6. Compilar APK firmado
Write-Host "Generando APK firmado..." -ForegroundColor Cyan
Push-Location "android"
.\gradlew.bat assembleRelease
$gradleExit = $LASTEXITCODE
Pop-Location
if ($gradleExit -ne 0) { exit $gradleExit }

$apkSource = "android\app\build\outputs\apk\release\app-release.apk"
if (!(Test-Path $apkSource)) {
    Write-Error "No se encontró el APK generado en $apkSource"
}

# 7. Copiar APK a releases/
New-Item -ItemType Directory -Force -Path "releases" | Out-Null
$apkFileName = "verduque-v$VersionName.apk"
$apkDest = "releases\$apkFileName"
Copy-Item $apkSource $apkDest -Force

# 8. Si no se pasó -UrlApk, publicar automáticamente en GitHub Releases
if ([string]::IsNullOrWhiteSpace($UrlApk)) {
    $ghCmd = Get-Command gh -ErrorAction SilentlyContinue
    if ($null -eq $ghCmd -and (Test-Path "C:\Program Files\GitHub CLI\gh.exe")) {
        $env:PATH += ";C:\Program Files\GitHub CLI"
        $ghCmd = Get-Command gh -ErrorAction SilentlyContinue
    }
    if ($null -eq $ghCmd) {
        Write-Error "No se encontró 'gh' (GitHub CLI) y no se pasó -UrlApk."
    }

    $remoteUrl = (git remote get-url origin).Trim()
    if ($remoteUrl -match "github\.com[:/]([^/]+)/([^/.]+)") {
        $ghOwner = $Matches[1]
        $ghRepo = $Matches[2]
    } else {
        Write-Error "No se pudo detectar el repositorio de GitHub en 'origin' ($remoteUrl)."
    }

    Write-Host "Subiendo cambios a GitHub y creando Release v$VersionName..." -ForegroundColor Cyan
    git add -A
    git commit -m "Release v$VersionName (code $newCode)" 2>&1 | Out-Null
    git push origin HEAD
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    gh release create "v$VersionName" $apkDest --title "Verduque v$VersionName" --notes $Notas
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    $UrlApk = "https://github.com/$ghOwner/$ghRepo/releases/download/v$VersionName/$apkFileName"
}

# 9. Actualizar hosting-public/version.json
$versionJson = @{
    versionCode = $newCode
    versionName = $VersionName
    urlApk = $UrlApk
    notas = $Notas
    obligatoria = $Obligatoria
} | ConvertTo-Json -Depth 3

Set-Content "hosting-public\version.json" $versionJson -Encoding UTF8

# 10. Compilar Web Pública y desplegar a Firebase Hosting
Write-Host "Compilando Web Pública y publicando version.json en Firebase Hosting..." -ForegroundColor Cyan
npm run build:web
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

firebase deploy --only hosting
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "¡Listo! Versión $VersionName (código $newCode) publicada." -ForegroundColor Green
Write-Host "APK en GitHub: $UrlApk"
Write-Host "URL Web: $hostingUrl"
Write-Host "URL version.json: $hostingUrl/version.json"
