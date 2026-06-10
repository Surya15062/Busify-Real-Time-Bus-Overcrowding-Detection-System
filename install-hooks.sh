#!/bin/bash

# Configuration script for Git hooks (macOS / Linux / Git Bash)
echo "🔧 Configuring Git to use local hooks..."

# Set hooks path to .githooks
git config core.hooksPath .githooks

# Make pre-commit script executable
if [ -f ".githooks/pre-commit" ]; then
    chmod +x .githooks/pre-commit
    echo "✅ Git hooks path set to .githooks/ and pre-commit hook is now executable."
else
    echo "❌ Error: .githooks/pre-commit not found!"
    exit 1
fi
