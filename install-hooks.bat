@echo off
:: Configuration script for Git hooks on Windows Command Prompt
echo Configuring Git to use local hooks...

git config core.hooksPath .githooks

if exist .githooks\pre-commit (
    echo [SUCCESS] Git hooks path set to .githooks/ successfully!
) else (
    echo [ERROR] .githooks\pre-commit was not found!
)
pause
