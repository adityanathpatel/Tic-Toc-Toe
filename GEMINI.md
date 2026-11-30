# Project Git & Quality Workflow

- **Commit & Push Regularly**: Whenever you complete and verify code or documentation edits in this repository, stage the modified files, write a clear conventional commit message (matching `fix:`, `feat:`, `docs:`, etc.), and push to the tracking branch (`origin/main`) without leaving finished work uncommitted.
- **Verify Before Pushing**: Run `npm test` and `npm run build` before committing code changes so broken builds or failing tests are never pushed.
- **Code Comments**: Write concise, senior-level comments explaining non-obvious invariants and *why* decisions are made, preserving existing unrelated comments.
