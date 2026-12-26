$ErrorActionPreference="Stop"
$root=Split-Path $PSScriptRoot -Parent
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$core=Join-Path $PSScriptRoot 'runtime\Microsoft.Web.WebView2.Core.dll'
$forms=Join-Path $PSScriptRoot 'runtime\Microsoft.Web.WebView2.WinForms.dll'
if(-not (Test-Path -LiteralPath $forms) -or -not (Test-Path -LiteralPath $core) -or -not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'runtime/WebView2Loader.dll'))){
    $sdk=Join-Path $PSScriptRoot 'runtime'
    New-Item -ItemType Directory -Path $sdk -Force | Out-Null
    $zip=Join-Path $sdk 'webview2.zip'
    $package=Join-Path $sdk 'sdk'
    Invoke-WebRequest -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -OutFile $zip
    Expand-Archive -LiteralPath $zip -DestinationPath $package -Force
    foreach($file in @('lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll')){
        Copy-Item -LiteralPath (Join-Path $package $file) -Destination $sdk -Force
    }
}
$source=Join-Path $PSScriptRoot 'Rift.cs'
$target=Join-Path $root '裂空突袭.exe'
& $compiler /nologo /codepage:65001 /platform:x64 /target:winexe /optimize+ "/out:$target" "/reference:$core" "/reference:$forms" /reference:System.Drawing.dll /reference:System.Windows.Forms.dll $source
if($LASTEXITCODE -ne 0){throw "Compilation failed"}
