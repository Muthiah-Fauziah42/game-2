@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  start "" http://localhost:8000
  py -3 demo.py
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Pasang Python 3 terlebih dahulu. Panduan tersedia di README.md.
  ) else (
    start "" http://localhost:8000
    python demo.py
  )
)
pause
