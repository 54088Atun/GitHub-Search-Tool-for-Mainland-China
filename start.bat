@echo off
chcp 65001 >nul
cd /d "%~dp0"
title USE GITHUB - 本地服务

where python >nul 2>nul
if errorlevel 1 goto nopython

echo.
echo   USE GITHUB 正在启动...
echo   地址：http://127.0.0.1:8787
echo   关闭这个窗口即可停止服务。
echo.

start "" "http://127.0.0.1:8787/index.html"
python -m http.server 8787 --bind 127.0.0.1
goto end

:nopython
echo.
echo   没有检测到 Python。
echo   可以直接双击 index.html 打开，
echo   如果页面异常，请安装 Python 后重试：https://www.python.org/downloads/
echo.
pause

:end
