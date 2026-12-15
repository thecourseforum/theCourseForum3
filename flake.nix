{
  description = "sv-tcf3 — theCourseForum rewrite (SvelteKit + Drizzle + Postgres)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    treefmt-nix.url = "github:numtide/treefmt-nix";
    treefmt-nix.inputs.nixpkgs.follows = "nixpkgs";
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      treefmt-nix,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs { inherit system; };

        nodejs = pkgs.nodejs_24;
        # pnpm pinned to the node's corepack-compatible major; nixpkgs `pnpm` tracks 10/11.
        pnpm = pkgs.pnpm_11;

        # Postgres client + server tools (psql, pg_dump, pg_restore, pg_ctl) for local DB work
        # and for loading ./latest.dump during the migration bootstrap.
        postgresql = pkgs.postgresql_18;

        # treefmt-nix evaluation
        treefmtEval = treefmt-nix.lib.evalModule pkgs ./treefmt.nix;
      in
      {
        # `nix fmt` — runs treefmt (prettier + nixfmt) over the whole repo.
        formatter = treefmtEval.config.build.wrapper;

        # Expose the full treefmt check as a flake check (useful for CI).
        checks.formatting = treefmtEval.config.build.check (
          builtins.path {
            path = ./.;
            name = "sv-tcf3-src";
          }
        );

        devShells.default = pkgs.mkShell {
          packages = [
            nodejs
            pnpm
            postgresql
            pkgs.docker-compose
            pkgs.jq
            # Formatting tools available directly in the devShell
            treefmtEval.config.build.wrapper
            pkgs.nixfmt
            # Playwright browsers (Nix-built, pinned to playwright-driver version)
            pkgs.playwright-driver.browsers
          ];

          # Keep node/pnpm fully self-contained inside the project; never touch any
          # system-global node/npm (the host may have a stray one — we ignore it).
          shellHook = ''
            export PNPM_HOME="$PWD/.pnpm-home"
            export PATH="$PNPM_HOME:$PATH"
            export COREPACK_ENABLE_STRICT=0
            # Default local dev database URL (overridden by .env / docker-compose).
            export DATABASE_URL="''${DATABASE_URL:-postgres://tcf:tcf@localhost:5432/tcf}"
            export NODE_ENV="''${NODE_ENV:-development}"

            # Playwright: use Nix-provided browsers instead of downloading
            export PLAYWRIGHT_BROWSERS_PATH="${pkgs.playwright-driver.browsers}"
            export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1

            echo "sv-tcf3 dev shell  •  node $(node --version)  •  pnpm $(pnpm --version)  •  $(pg_restore --version)"
            echo "  Playwright browsers: $PLAYWRIGHT_BROWSERS_PATH"
          '';
        };
      }
    );
}
