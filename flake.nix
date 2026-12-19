{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  outputs = { nixpkgs, ... }:
    let
      systems = [ "aarch64-darwin" "x86_64-linux" "aarch64-linux" ];
      each = f: nixpkgs.lib.genAttrs systems (s: f nixpkgs.legacyPackages.${s});
      # shortcut: tools missing from nixpkgs run via npx at a pinned version; package them if fetch time hurts
      npmTool = pkgs: name: spec: pkgs.writeShellScriptBin name ''exec ${pkgs.nodejs_22}/bin/npx -y ${spec} "$@"'';
    in {
      devShells = each (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            cargo rustc clippy rustfmt nodejs_22 sqlite openspec
            (npmTool pkgs "gitnexus" "gitnexus@1.6.12")
            (npmTool pkgs "impeccable" "impeccable@4.13.16")
          ];
        };
      });
    };
}
