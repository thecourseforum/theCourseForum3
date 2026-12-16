# Code Formatting

## Standard

- **4-space indent** (no tabs)
- **Double quotes** for strings
- Enforced by Oxfmt (web files) and nixfmt (Nix files)

## How to format

### Web files (no Nix needed)

```sh
pnpm run format
```

This runs the project-local Oxfmt with the repository configuration.

### Whole repo, including `*.nix` (Nix users)

```sh
nix fmt
```

This invokes treefmt, which runs Oxfmt for web files and nixfmt for `*.nix`.

### Check without writing

```sh
pnpm run format:check # oxfmt --check (what CI runs)
nix flake check       # treefmt idempotency check (Nix users)
```

## Local checks with prek

`pnpm install` includes prek as a dev dependency. It uses the project's Oxfmt and ESLint versions to check files without rewriting them.

- **Git:** Run `pnpm exec prek install` once per checkout to check staged files on commit.
- **Jujutsu:** Git hooks don't run for `jj` commands. Keep using `jj fix` to format
  and run `pnpm exec prek run --all-files` manually to check the checkout.

CI runs `pnpm run format:check` and `pnpm run lint` over the whole repo. `pnpm run lint` runs Oxlint, then ESLint for Svelte files. It doesn't check formatting.

## treefmt setup

The formatting pipeline is defined in `treefmt.nix` and wired into `flake.nix` via the `treefmt-nix` flake input. The generated treefmt wrapper is exposed as:

- `nix fmt` (the flake `formatter` output)
- Available directly in the devshell as `treefmt`

### Covered file types

| Formatter | File patterns                                                                      |
| --------- | ---------------------------------------------------------------------------------- |
| oxfmt     | `*.js`, `*.ts`, `*.svelte`, `*.css`, `*.json`, `*.md`, `*.html`, `*.yaml`, `*.yml` |
| nixfmt    | `*.nix`                                                                            |

### Excluded paths

- `node_modules/`, `.svelte-kit/`, `build/`, `storybook-static/`, `.pnpm-home/`
- `pnpm-lock.yaml`, `flake.lock`, `drizzle/meta/*`

## jj fix

`jj fix` is wired to run Oxfmt and nixfmt on changed files. It operates on stdin/stdout (as jj requires) and assumes you are inside the Nix devshell.

Configuration lives in the repo-local jj config (migrated to `~/.config/jj/repos/<hash>/config.toml` by newer jj versions). The tools:

```toml
[fix.tools.oxfmt]
command = ["node_modules/.bin/oxfmt", "--stdin-filepath", "$path"]
patterns = [
    "glob:**/*.ts",
    "glob:**/*.js",
    "glob:**/*.svelte",
    "glob:**/*.css",
    "glob:**/*.json",
    "glob:**/*.md",
    "glob:**/*.html",
    "glob:**/*.yaml",
    "glob:**/*.yml",
]

[fix.tools.nixfmt]
command = ["nixfmt", "-"]
patterns = ["glob:**/*.nix"]
```

### Usage

```sh
nix develop          # enter devshell (provides nixfmt)
jj fix               # format all changed files in the working copy
jj fix -s @-        # also fix the parent commit
```

### Prerequisite

`jj fix` requires `node_modules/.bin/oxfmt` (from `pnpm install`) and `nixfmt` on PATH. `nixfmt` comes from `nix develop`. Without Nix, use `pnpm run format` instead.
