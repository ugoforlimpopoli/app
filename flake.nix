{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  outputs = { nixpkgs, ... }:
    let
      systems = [ "aarch64-darwin" "x86_64-linux" "aarch64-linux" ];
      each = f: nixpkgs.lib.genAttrs systems (s: f nixpkgs.legacyPackages.${s});
      # shortcut: tools missing from nixpkgs run via npx at a pinned version; package them if fetch time hurts
      npmTool = pkgs: name: spec: pkgs.writeShellScriptBin name ''exec ${pkgs.nodejs_22}/bin/npx -y ${spec} "$@"'';
    in {
      devShells = each (pkgs:
        let
          default = pkgs.mkShell {
            packages = with pkgs; [
              cargo rustc clippy rustfmt nodejs_22 sqlite openspec
              (npmTool pkgs "gitnexus" "gitnexus@1.6.12")
              (npmTool pkgs "impeccable" "impeccable@4.13.16")
            ];
          };
          # Chromium's headless shell: unlike full Chrome's headless mode it has no 500 px minimum window width
          browsers = pkgs.playwright-driver.browsers.override {
            withChromium = false; withFirefox = false; withWebkit = false; withFfmpeg = false; withChromiumHeadlessShell = true;
          };
          # shot <url> <out.png> [WxH]: screenshot at 2x with a throwaway profile, after 3 s of page time to settle
          shot = pkgs.writeShellScriptBin "shot" ''
            [ $# -ge 2 ] || { echo "usage: shot <url> <out.png> [WxH, default 390x844]" >&2; exit 2; }
            chrome=$(find -L ${browsers}/ -name chrome-headless-shell -type f | head -1)
            size=''${3:-390x844}
            profile=$(mktemp -d); trap 'rm -rf "$profile"' EXIT
            "$chrome" --no-first-run --hide-scrollbars --user-data-dir="$profile" --force-device-scale-factor=2 \
              --window-size="''${size/x/,}" --virtual-time-budget=3000 --screenshot="$2" "$1" >/dev/null 2>&1
            [ -s "$2" ] && echo "$2"
          '';
        in {
          inherit default;
          # optional and heavier (Chromium headless shell): `nix develop .#screenshots` adds `shot` for checking the UI
          screenshots = pkgs.mkShell {
            inputsFrom = [ default ];
            packages = [ shot ];
            PLAYWRIGHT_BROWSERS_PATH = browsers;
          };
        });
    };
}
