@echo off
setlocal
call "%~1" -arch=x64 -host_arch=x64 -no_logo
if errorlevel 1 exit /b 1
pushd "%~2"
if errorlevel 1 exit /b 1
cl /nologo /std:c++17 /DUNICODE /D_UNICODE /MT /EHsc /utf-8 "%~dp0..\tests\windows_drop_probe.cpp" shell32.lib shlwapi.lib user32.lib ole32.lib uuid.lib /link /OUT:"%~2\MToolsDropProbe.exe"
set "CODE=%ERRORLEVEL%"
popd
exit /b %CODE%
