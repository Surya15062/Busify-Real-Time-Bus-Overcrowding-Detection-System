#!/usr/bin/env python3
import sys
import subprocess
import re
import os

# Reconfigure stdout/stderr to use UTF-8 and handle encoding errors gracefully on Windows
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass


# Define regex patterns for typical secrets and keys
SECRET_PATTERNS = {
    "Google / Firebase API Key": r"AIzaSy[A-Za-z0-9-_]{35}",
    "AWS Access Key ID": r"(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}",
    "AWS Secret Access Key": r"(?i)aws_(?:secret|key|token).{0,10}['\"]([A-Za-z0-9/+=]{40})['\"]",
    "MongoDB Connection URI": r"mongodb(?:\+srv)?://[a-zA-Z0-9_.-]+:[a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+",
    "Slack Token": r"xox[baprs]-[0-9a-zA-Z]{10,48}",
    "Stripe API Key": r"sk_live_[0-9a-zA-Z]{24}",
    "Generic Private Key": r"-----BEGIN[ A-Z0-9_-]{0,20} PRIVATE KEY-----",
    "JWT Secret Key Assignment": r"(?i)(?:jwt|session|token|auth|secret|key|passwd|password)\s*[:=]\s*['\"]([A-Za-z0-9_-]{16,})['\"]",
    "OAuth Secret": r"(?i)(?:client_secret|oauth_secret|client-secret)\s*[:=]\s*['\"]([A-Za-z0-9_-]{16,})['\"]"
}

# Values that look like placeholders and shouldn't trigger alerts
PLACEHOLDER_SUBSTRINGS = [
    "<username>", "<password>", "<cluster>", "<dbname>", "<your_", "your_google", 
    "placeholder", "dummy", "example", "secret_key_here", "insert_here",
    "mongodb_connection_string", "api_url", "http://<", "localhost", "PORT="
]

# File types or paths to ignore
EXCLUDED_PATTERNS = [
    r"\.env\.example$",
    r"package-lock\.json$",
    r"yarn\.lock$",
    r"pnpm-lock\.yaml$",
    r"\.png$",
    r"\.jpg$",
    r"\.jpeg$",
    r"\.gif$",
    r"\.ico$",
    r"\.webp$",
    r"\.woff2?$",
    r"\.ttf$",
    r"\.eot$",
    r"\.mp[34]$",
    r"\.pdf$",
    r"yolov8n\.pt$",
    r"\.githooks/secret_scanner\.py$"
]

def should_exclude(filepath):
    """Check if file path matches any exclusion patterns."""
    for pattern in EXCLUDED_PATTERNS:
        if re.search(pattern, filepath, re.IGNORECASE):
            return True
    return False

def is_placeholder(val):
    """Check if a matched value is a placeholder."""
    val_lower = val.lower()
    for placeholder in PLACEHOLDER_SUBSTRINGS:
        if placeholder in val_lower:
            return True
    return False

def get_staged_files():
    """Get list of files currently staged in Git."""
    try:
        result = subprocess.run(
            ["git", "diff", "--cached", "--name-only"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            check=True
        )
        return [line.strip() for line in result.stdout.splitlines() if line.strip()]
    except Exception as e:
        print(f"Error getting staged files: {e}", file=sys.stderr)
        return []

def get_staged_content(filepath):
    """Get the staged content of a file from Git index."""
    try:
        result = subprocess.run(
            ["git", "show", f":{filepath}"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True
        )
        # Try decoding as utf-8, ignore errors for binary files
        try:
            return result.stdout.decode("utf-8")
        except UnicodeDecodeError:
            # File is likely binary
            return None
    except Exception as e:
        # File might be deleted, return None
        return None

def mask_secret(secret):
    """Mask the secret for display, showing only first 4 and last 4 characters."""
    if len(secret) <= 8:
        return "****"
    return f"{secret[:4]}...{secret[-4:]}"

def scan_file(filepath):
    """Scan staged file content for patterns of secrets."""
    content = get_staged_content(filepath)
    if content is None:
        return []

    findings = []
    lines = content.splitlines()
    for idx, line in enumerate(lines, 1):
        for name, pattern in SECRET_PATTERNS.items():
            matches = re.finditer(pattern, line)
            for match in matches:
                matched_val = match.group(0)
                # If the regex has group capture, get the actual secret part
                if len(match.groups()) > 0 and match.group(1):
                    matched_val = match.group(1)

                # Skip if it is a placeholder or common variable name
                if is_placeholder(matched_val):
                    continue

                findings.append({
                    "line_no": idx,
                    "line_content": line.strip(),
                    "pattern_name": name,
                    "matched_val": matched_val
                })
    return findings

def main():
    staged_files = get_staged_files()
    if not staged_files:
        print("No staged files detected.")
        sys.exit(0)

    violations_found = False
    print("Checking staged files for hardcoded secrets...")

    for filepath in staged_files:
        if should_exclude(filepath):
            continue

        findings = scan_file(filepath)
        if findings:
            violations_found = True
            print(f"\n🚨 \033[1;31mSecret detected in: {filepath}\033[0m")
            for f in findings:
                masked = mask_secret(f["matched_val"])
                # Highlight the offending line without printing the exact secret
                masked_line = f["line_content"].replace(f["matched_val"], masked)
                print(f"  Line {f['line_no']}: [{f['pattern_name']}]")
                print(f"    Code:   \033[0;33m{masked_line}\033[0m")
                print(f"    Secret: \033[0;31m{masked}\033[0m")

    if violations_found:
        print("\n\033[1;31mScan failed: Hardcoded secrets found. Commit aborted!\033[0m")
        sys.exit(1)
    else:
        print("\033[1;32mNo secrets found in staged files. Safe to proceed.\033[0m")
        sys.exit(0)

if __name__ == "__main__":
    main()
