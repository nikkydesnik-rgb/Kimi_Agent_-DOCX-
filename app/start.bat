@echo off
chcp 65001 >nul
title Исполнительная Документация
cls

echo ========================================
echo   ИСПОЛНИТЕЛЬНАЯ ДОКУМЕНТАЦИЯ
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo Node.js найден, запуск сервера...
    node start.js
    goto :end
)

:: Fallback to Python
echo Node.js не найден, пробуем Python...
where python >nul 2>nul
if %errorlevel% equ 0 (
    python server.py
    goto :end
)

where python3 >nul 2>nul
if %errorlevel% equ 0 (
    python3 server.py
    goto :end
)

echo.
echo ОШИБКА: Ни Node.js, ни Python не найдены!
echo.
echo Установите одно из следующего:
echo   - Node.js: https://nodejs.org
echo   - Python:  https://python.org
echo.
pause

:end
pause
