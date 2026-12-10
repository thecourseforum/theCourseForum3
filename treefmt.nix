# treefmt-nix configuration for sv-tcf3
# Formats web files with the project-local oxfmt and *.nix files with nixfmt.
{ pkgs, ... }:
let
  # Wrapper that calls the project-local oxfmt so its Svelte and Tailwind support
  # use the repository configuration from node_modules.
  oxfmt = pkgs.writeShellScriptBin "oxfmt" ''
    # treefmt invokes formatters from the repo root, so node_modules is at ./node_modules.
    exec ./node_modules/.bin/oxfmt "$@"
  '';
in
{
  projectRootFile = "flake.nix";

  programs.nixfmt.enable = true;

  settings.formatter.oxfmt = {
    command = "${oxfmt}/bin/oxfmt";
    options = [
      "--write"
    ];
    includes = [
      "*.js"
      "*.ts"
      "*.svelte"
      "*.css"
      "*.json"
      "*.md"
      "*.html"
      "*.yaml"
      "*.yml"
    ];
    excludes = [
      "node_modules/*"
      ".svelte-kit/*"
      "build/*"
      "storybook-static/*"
      "pnpm-lock.yaml"
      "flake.lock"
      "drizzle/meta/*"
      ".pnpm-home/*"
    ];
  };

  settings.formatter.nixfmt = {
    excludes = [
      "node_modules/*"
    ];
  };

  # Global excludes
  settings.global.excludes = [
    "node_modules/*"
    ".svelte-kit/*"
    "build/*"
    "storybook-static/*"
    ".pnpm-home/*"
  ];
}
