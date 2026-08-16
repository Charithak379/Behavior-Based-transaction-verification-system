@echo off
title Behavior Based Transaction Verification System
cd /d "%~dp0"
echo Starting Behavior Based Transaction Verification System...
powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
