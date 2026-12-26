# PahoLab 설치와 업데이트: 실행기(Electron)를 확인해서 풀고, 바로 가기를 만든 뒤 프로그램을 켭니다.
# 실행기는 공식 Electron 그대로이며, 아래 SHA-256 값과 다르면 쓰지 않습니다.
# 다시 실행하면 프로그램 파일만 새것으로 바꿉니다. 공부 기록(data 폴더)은 건드리지 않습니다.
#   -Elsewhere  사용자 폴더의 PahoLab 에 설치 (받은 압축 파일에서 설치할 때). 이 폴더에 새 파일을 만들 수 없을 때도 저절로 이렇게 합니다
param([switch]$NoLaunch, [switch]$Elsewhere, [string]$To = '', [switch]$NoShortcut)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$ver = '45.8.2'
$sha = '995589212D0DACEB6E37E828DCC565765C343ABA9BF2B7ACBC4F912C8B1BE3B3'
$url = "https://github.com/electron/electron/releases/download/v$ver/electron-v$ver-win32-x64.zip"
$src = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$root = $src
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }

function Say($t) {
  Write-Host $t
  try { $d = Join-Path (Join-Path $root 'data') 'logs'; if (Test-Path -LiteralPath $d) { Add-Content -LiteralPath (Join-Path $d 'setup.log') -Value ("[{0}] {1}" -f (Get-Date -Format 's'), $t) -Encoding UTF8 } } catch { }
}
function Good($f) { return ((Test-Path -LiteralPath $f) -and ((Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash -eq $sha)) }
function CanWrite($d) { try { $t = Join-Path $d 'write-test.tmp'; [IO.File]::WriteAllText($t, '1'); $ok = Test-Path -LiteralPath $t; [IO.File]::Delete($t); return $ok } catch { return $false } }
function IsReady($d) { $r = Join-Path (Join-Path $d 'runtime') 'ready.txt'; return ((Test-Path -LiteralPath (Join-Path (Join-Path $d 'runtime') 'electron.exe')) -and (Test-Path -LiteralPath $r) -and ((Get-Content -LiteralPath $r -TotalCount 1) -eq $ver)) }
function VersionOf($d) { try { return [version]((Get-Content -LiteralPath (Join-Path (Join-Path $d 'app') 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version) } catch { return $null } }
function Launch($d) { $e = Join-Path (Join-Path $d 'runtime') 'electron.exe'; Start-Process -FilePath $e -ArgumentList ('"' + (Join-Path $d 'app') + '"') -WorkingDirectory $d }
# 얼마나 받았는지 보여 주면서 받기
function Download($from, $out) {
  $req = [Net.WebRequest]::Create($from); $req.UserAgent = 'PahoLab'; $req.Timeout = 30000; $req.ReadWriteTimeout = 60000
  $res = $req.GetResponse()
  try {
    $len = $res.ContentLength; $in = $res.GetResponseStream(); $fs = [IO.File]::Create($out)
    try {
      $buf = New-Object byte[] 1048576; $got = 0; $last = -1
      while (($n = $in.Read($buf, 0, $buf.Length)) -gt 0) {
        $fs.Write($buf, 0, $n); $got += $n
        if ($len -gt 0) { $p = [int][Math]::Floor($got * 100 / $len); if ($p -ne $last) { $last = $p; Write-Host -NoNewline ("`r    {0,3}%   {1:N0} / {2:N0} MB  " -f $p, ($got / 1MB), ($len / 1MB)) } }
      }
    } finally { $fs.Dispose(); $in.Dispose(); Write-Host '' }
  } finally { $res.Close() }
}

try {
  if (-not $IsLinux) {
    if (-not [Environment]::Is64BitOperatingSystem) { throw '64비트 윈도우에서만 쓸 수 있어요.' }
    if ([Environment]::OSVersion.Version.Major -lt 10) { throw '윈도우 10이나 11이 필요해요.' }
  }
  Say 'PahoLab을 준비하고 있어요. 몇 분 걸릴 수 있어요. 이 창은 끝나면 저절로 닫혀요.'
  if ($To) { $root = $To } elseif ($Elsewhere -or -not (CanWrite $src)) { $root = Join-Path $env:USERPROFILE 'PahoLab' }
  $exe = Join-Path (Join-Path $root 'runtime') 'electron.exe'
  $running = @(Get-Process -Name 'electron' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exe }).Count -gt 0
  if ($root -ne $src) {
    $old = VersionOf $root; $new = VersionOf $src
    if ($old -and $new -and ($old -gt $new)) { Say "이미 더 새로운 버전($old)이 설치돼 있어서 프로그램은 그대로 뒀어요." }
    else {
      New-Item -ItemType Directory -Force -Path $root | Out-Null
      if ($old) {
        if ($old -eq $new) { Say "다시 설치하고 있어요(버전 $new). 공부 기록은 그대로 둬요." } else { Say "새 버전($new)으로 바꾸고 있어요. 공부 기록은 그대로 둬요." }
        # Claude에게 부탁해 고친 부분이 있을 수 있으니, 바꾸기 전 프로그램을 남겨 둡니다
        $keep = Join-Path (Join-Path $root '이전 버전') ("{0} ({1})" -f $old, (Get-Date -Format 'yyyy-MM-dd HHmmss'))
        New-Item -ItemType Directory -Force -Path $keep | Out-Null
        foreach ($n in @('app', 'modules')) { $p = Join-Path $root $n; if (Test-Path -LiteralPath $p) { Copy-Item -LiteralPath $p -Destination $keep -Recurse -Force } }
      } else { Say "여기에 설치해요: $root" }
      foreach ($n in @('app', 'modules', 'tools', 'CLAUDE.md', 'PahoLab 시작.bat')) { $p = Join-Path $src $n; if (Test-Path -LiteralPath $p) { Copy-Item -LiteralPath $p -Destination $root -Recurse -Force } }
    }
  }
  New-Item -ItemType Directory -Force -Path (Join-Path (Join-Path $root 'data') 'logs') | Out-Null
  $app = Join-Path $root 'app'
  $runtime = Join-Path $root 'runtime'
  $setup = Join-Path $src 'setup'
  $zip = Join-Path $root 'electron.zip'
  if (-not (IsReady $root)) {
    if ($running) { throw '켜져 있는 PahoLab을 먼저 닫고 다시 실행해 주세요.' }
    try { $free = (New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($root))).AvailableFreeSpace } catch { $free = 1TB }
    if ($free -lt 800MB) { throw ('디스크에 빈 공간이 모자라요. 1GB쯤 비우고 다시 실행해 주세요. (지금 {0:N0}MB)' -f ($free / 1MB)) }
    $parts = @(Get-ChildItem -Path $setup -Filter "electron-$ver.zip.*" -ErrorAction SilentlyContinue | Sort-Object Name)
    if ($parts.Count -gt 0) {
      Say ("1/3 실행기 조각 {0}개를 합치고 있어요." -f $parts.Count)
      $out = [IO.File]::Create($zip)
      try { foreach ($p in $parts) { $in = [IO.File]::OpenRead($p.FullName); try { $in.CopyTo($out) } finally { $in.Dispose() } } } finally { $out.Dispose() }
    }
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $why = ''
    for ($i = 1; -not (Good $zip); $i++) {
      if ($i -gt 3) { Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue; throw "실행기를 받지 못했어요. 인터넷 연결을 확인하고 다시 실행해 주세요. ($why)" }
      Say '1/3 실행기(Electron)를 공식 주소에서 받고 있어요. 약 150MB예요.'
      try { Download $url $zip; $why = '받은 파일이 공식 파일과 달라요' } catch { $why = $_.Exception.Message; Say "받다가 멈췄어요: $why"; Start-Sleep -Seconds 2 }
    }
    Say '2/3 실행기를 풀고 있어요.'
    $new = Join-Path $root 'runtime.new'
    if (Test-Path -LiteralPath $new) { Remove-Item -LiteralPath $new -Recurse -Force }
    if (Test-Path -LiteralPath $runtime) { Remove-Item -LiteralPath $runtime -Recurse -Force }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $new)
    if (-not (Test-Path -LiteralPath (Join-Path $new 'electron.exe'))) { throw '압축을 풀었지만 electron.exe가 없어요.' }
    Set-Content -LiteralPath (Join-Path $new 'ready.txt') -Value $ver -Encoding ASCII
    Rename-Item -LiteralPath $new -NewName 'runtime'
    Remove-Item -LiteralPath $zip -Force
    if (($root -eq $src) -and (Test-Path -LiteralPath $setup)) { Remove-Item -LiteralPath $setup -Recurse -Force -ErrorAction SilentlyContinue }
  }
  # electron.exe 를 그냥 켜도(작업 표시줄에 고정했을 때 등) PahoLab 이 열리게 합니다. 본체는 app 폴더에 있습니다
  $bare = Join-Path (Join-Path $runtime 'resources') 'app'
  New-Item -ItemType Directory -Force -Path $bare | Out-Null
  Set-Content -LiteralPath (Join-Path $bare 'package.json') -Value '{ "name": "paholab", "productName": "PahoLab", "main": "index.js", "private": true }' -Encoding ASCII
  Set-Content -LiteralPath (Join-Path $bare 'index.js') -Value "require(require('path').resolve(__dirname, '..', '..', '..', 'app', 'main.js'));" -Encoding ASCII
  if (-not $NoShortcut) {
    Say '3/3 바로 가기를 만들고 있어요.'
    foreach ($w in @('Programs', 'Desktop')) {
      try {
        $lnk = Join-Path ([Environment]::GetFolderPath($w)) 'PahoLab.lnk'
        $s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
        $s.TargetPath = $exe
        $s.Arguments = '"' + $app + '"'
        $s.WorkingDirectory = $root
        $s.IconLocation = (Join-Path $app 'icon.ico') + ',0'
        $s.Description = 'PahoLab'
        $s.Save()
        if (Test-Path -LiteralPath $lnk) { Say "만들었어요: $lnk" } else { throw '파일이 생기지 않았어요' }
      } catch { Say ("만들지 못했어요({0}): {1}" -f $w, $_.Exception.Message) }
    }
  }
  Say '준비가 끝났어요. 다음부터는 바탕 화면이나 시작 메뉴의 PahoLab으로 켜면 돼요.'
  if ($root -ne $src) { Say '받은 압축 파일과 풀어 놓은 폴더는 이제 지워도 돼요.' }
  if ($running) { Say '켜져 있던 PahoLab은 껐다 켜야 새 버전이 보여요.' }
  if (-not $NoLaunch) { Launch $root; Start-Sleep -Seconds 4 }
  exit 0
} catch {
  Say ('준비하지 못했어요: ' + $_.Exception.Message)
  Say '이 창의 글을 복사하거나 사진으로 찍어, 프로그램을 보내 준 사람이나 Claude에게 보여 주면 고칠 수 있어요.'
  exit 1
}
