# Security Policy & Secret Remediation Manual

This document details the security policy for the **Busify** project and provides instructions on managing secrets, responding to credential leaks, and configuring GitHub security options.

---

## 📞 Reporting a Vulnerability

If you discover a security vulnerability in this project, **do not open a public issue**. Instead, please report it via one of the following methods:
* Report the vulnerability privately via **GitHub Private Vulnerability Reporting** (enabled under the "Security" tab of the repository).
* Alternatively, contact the repository owner `@Surya15062` directly.

A security response will be coordinated to address and patch the issue as quickly as possible.

---

## 🔒 Secret Management Guidelines

### 1. Environment Variables Strategy
* All configurations containing sensitive credentials must reside in local `.env` files.
* Local `.env` files are ignored by git in `.gitignore` and **must never be committed**.
* A `.env.example` file is provided in both [backend/.env.example](file:///d:/Surya/Project/Busify/backend/.env.example) and [frontend/.env.example](file:///d:/Surya/Project/Busify/frontend/.env.example) as templates. When checking out the repository, copy them to `.env`:
  ```bash
  # In backend/
  cp .env.example .env
  
  # In frontend/
  cp .env.example .env
  ```
* Fill in the actual credentials on your local machine.

### 2. Frontend Security Best Practices
* **No high-privilege backend secrets should ever be in the frontend `.env`**.
* React Native / Expo compiles and bundles environment variables (specifically those prefixed with `EXPO_PUBLIC_`) directly into the final application bundle.
* Because mobile app bundles can be decompiled, any credentials in the frontend are public.
* Only store public-facing configuration values in the frontend (e.g. public endpoint URLs, public API keys with restricted referrers). Backend secrets (like MongoDB credentials, database passwords, and private signing keys) must remain in the backend only.

---

## 🛡️ Recommended Repository Security Settings

For maximum protection, enable the following security features in the GitHub Repository Settings web interface under **Security > Code security and analysis**:

1. **Dependency Graph & Dependabot**:
   * **Dependency graph**: Enabled (Allows tracking of manifest files).
   * **Dependabot alerts**: Enabled (Notifies you when vulnerabilities exist).
   * **Dependabot security updates**: Enabled (Automatically creates PRs to patch packages).

2. **GitHub Secret Scanning & Push Protection**:
   * **Secret scanning**: Enabled (Scans history for secrets).
   * **Push protection**: Enabled (Blocks push attempts containing known secret structures).

3. **Branch Protection Rules**:
   * Under **Settings > Branches**, add a rule for `main` / `master`:
     * Require a pull request before merging.
     * Require status checks to pass before merging (e.g. check that your "Security Scanning" workflow passes).

---

## 🧹 Secret Remediation & Purging Git History

If a secret or credential (e.g., MongoDB URI, Google Maps API key, private key) has been accidentally committed and pushed to GitHub:

> [!CAUTION]
> **CREDENTIAL ROTATION IS MANDATORY**: Purging a secret from your git history does not undo the leak. Assume the secret is compromised. You **MUST** immediately revoke, disable, or rotate the secret at the provider console (e.g. MongoDB Atlas, Google Cloud Console) and issue a new credential.

To remove the secret from the git repository history completely and reduce repository size, follow these steps:

### 1. Install `git-filter-repo`
The tool `git-filter-repo` is the modern, official recommendation for cleaning git history, replacing `git filter-branch` and BFG.
* **Via python pip**:
  ```bash
  pip install git-filter-repo
  ```
* Ensure `git-filter-repo` is in your PATH.

### 2. Create a Text Replacement File
Create a text file named `passwords.txt` in a temporary directory outside the project workspace containing the secret to remove and its replacement:
```text
your_actual_mongodb_uri_here==>REPLACED_BY_FILTER_REPO
your_exposed_google_api_key_here==>REPLACED_BY_FILTER_REPO
```

### 3. Run the Filter Command
In the root of your local clone, run:
```bash
git filter-repo --replace-text ../passwords.txt
```
This command scans the entire history of all files on all branches, replacing occurrences of the exact secrets listed with the replacement string.

### 4. Force Push to GitHub
After running `git-filter-repo`, git will clear remote references. You must force push all branches and tags:
```bash
git push origin --force --all
git push origin --force --tags
```
Instruct all other project collaborators to delete their local clones and re-clone the repository from scratch to avoid re-introducing the leaked history.
