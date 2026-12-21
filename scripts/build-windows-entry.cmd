@echo off
setlocal
call "%~1" -arch=x64 -host_arch=x64 -no_logo
if errorlevel 1 exit /b 1
pushd "%~3"
if errorlevel 1 exit /b 1
set "NATIVE=%~dp0..\apps\desktop\native"
rc /nologo /I "%~dp0..\assets" /fo tray.res "%NATIVE%\tray.rc"
if errorlevel 1 exit /b 1
cl /nologo /std:c++17 /W4 /DUNICODE /D_UNICODE /O2 /MT /EHsc /utf-8 /LD "%NATIVE%\drop.cpp" ole32.lib shell32.lib shlwapi.lib user32.lib uuid.lib /link /EXPORT:DllCanUnloadNow,PRIVATE /EXPORT:DllGetClassObject,PRIVATE /OUT:"%~2\MToolsDrop-v3.dll"
if errorlevel 1 exit /b 1
cl /nologo /std:c++17 /W4 /DUNICODE /D_UNICODE /O2 /MT /EHsc /utf-8 "%NATIVE%\tray.cpp" tray.res shell32.lib user32.lib /link /SUBSYSTEM:WINDOWS /OUT:"%~2\MTools-Lightweight.exe"
if errorlevel 1 exit /b 1
popd
