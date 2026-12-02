@echo off
setlocal
set "MAVEN_VERSION=3.9.11"
set "WRAPPER_DIR=%~dp0.mvn\wrapper"
set "MAVEN_HOME=%WRAPPER_DIR%\dists\apache-maven-%MAVEN_VERSION%"
set "MAVEN_CMD=%MAVEN_HOME%\bin\mvn.cmd"
if not exist "%MAVEN_CMD%" (
  if not exist "%WRAPPER_DIR%\dists" mkdir "%WRAPPER_DIR%\dists"
  set "MAVEN_ZIP=%WRAPPER_DIR%\dists\apache-maven-%MAVEN_VERSION%-bin.zip"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; try { Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile '%WRAPPER_DIR%\dists\apache-maven-%MAVEN_VERSION%-bin.zip'; Expand-Archive -LiteralPath '%WRAPPER_DIR%\dists\apache-maven-%MAVEN_VERSION%-bin.zip' -DestinationPath '%WRAPPER_DIR%\dists' -Force } catch { Write-Error $_; exit 1 }"
  if errorlevel 1 exit /b 1
  if not exist "%MAVEN_CMD%" (
    echo Maven bootstrap failed: %MAVEN_CMD% not found
    exit /b 1
  )
)
"%MAVEN_CMD%" %*
exit /b %errorlevel%
