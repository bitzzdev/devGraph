# Workspace rules

## Branch and push
- All work lands on `dev` first. Push `dev` and `pre-prod` to all writable remotes using the account/identity per remote:
  - `github.com/bitzzzdev/devgraph` via gh as `bitzzzdev` (`bitzzzdev <bitzzzdev@gmail.com>`)
  - `github.com/bitzzdev/devGraph` via gh as `bitzzdev` (`bitzzdev <bitzzdev@gmail.com>`)
  - `gitlab.com/bitzzdev/devgraph` via glab as `bitzzdev` (`bitzzdev <bitzzdev@gmail.com>`)
- Watch GitHub Actions CI on `dev` after every push. When dev CI passes for the exact commit SHA, promote `dev -> pre-prod` to all remotes using gh/glab CLI (never force-push).
- `pre-prod -> prod` requires explicit human verification (`YES`) and is never automatic.
- Reconcile non-fast-forward divergences on `dev` by merging (preserve both histories); never force-push or rewrite shared history.

## Commits
- Commit identity: `bitzzdev <bitzzdev@gmail.com>` unless the project specifies otherwise.
- Preserve existing ownership, authorship, and Git history.

## Code style
- Keep changes modular, lightweight, and backward-compatible. Avoid unnecessary dependencies and duplicated logic.
- Do not narrow exported types (`parts`/`Visibility`/`Part`) that runtime code still reads.
