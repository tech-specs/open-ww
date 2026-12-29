$ErrorActionPreference = "Stop"
$bundle = "desktop/src-tauri/target/release/bundle"
$exe = Get-ChildItem "$bundle/nsis/*.exe" | Select-Object -First 1
$folder = Join-Path $env:RUNNER_TEMP "WWTest"
$setup = Start-Process -FilePath $exe.FullName -ArgumentList "/S", "/D=$folder" -Wait -PassThru
if ($setup.ExitCode -ne 0) { throw "NSIS installation failed" }
foreach ($name in "index.html","app.css","engine.js","languages.js","english-data.js","support.js","references.js","app.js","learning.js","words.js") {
  if ((Get-FileHash "site/$name").Hash -ne (Get-FileHash "$folder/study/$name").Hash) {
    throw "Installed resource differs from build"
  }
}
$app = Start-Process -FilePath "$folder/open-ww.exe" -PassThru
try {
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 1
    $app.Refresh()
    if ($app.HasExited) { throw "App exited during startup" }
    if ($app.MainWindowHandle -ne 0) { break }
  }
  if ($app.MainWindowHandle -eq 0) { throw "Window did not open" }
  Write-Output "Installed app opened a window"
} finally {
  if (!$app.HasExited) { Stop-Process -Id $app.Id -Force }
}
$remove = Start-Process -FilePath "$folder/uninstall.exe" -ArgumentList "/S" -Wait -PassThru
if ($remove.ExitCode -ne 0) { throw "Uninstall failed" }
for ($i = 0; $i -lt 30 -and (Test-Path "$folder/open-ww.exe"); $i++) { Start-Sleep -Seconds 1 }
if (Test-Path "$folder/open-ww.exe") { throw "Application was not removed" }
