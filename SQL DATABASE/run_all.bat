@echo off
REM Runs the 7 SQL files in order. Edit SERVER if you use SQL Express: .\SQLEXPRESS
set SERVER=localhost
for %%f in (00_create_database 01_core_users 02_admin_catalog 03_freelancer_profile 04_projects_proposals 05_assignments 06_payments_reviews_notifications) do (
  echo Running %%f.sql ...
  sqlcmd -S %SERVER% -E -f 65001 -b -i "%%f.sql"
  if errorlevel 1 (
    echo FAILED in %%f.sql - stopping.
    exit /b 1
  )
)
echo.
echo All SQL files ran successfully.
