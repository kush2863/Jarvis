---
name: commit
description: Create a well-formatted git commit for Jarvis changes
disable-model-invocation: true
allowed-tools: Bash
---

Create a git commit following project conventions:

1. Run `git status` to see changes
2. Run `git diff --staged` to see what will be committed
3. Stage relevant files (avoid .env files)
4. Create commit with format:
   - `feat(scope): description` for new features
   - `fix(scope): description` for bug fixes
   - `style(scope): description` for UI changes
   - Scopes: `frontend`, `backend`, `orb`, `voice`, `socket`

5. Include `Co-Authored-By: Claude <noreply@anthropic.com>` in commit body
