#!/usr/bin/env bash
set -euo pipefail
dsh=${DSH_BIN:-dsh}
root=$(mktemp -d)
export DSH_HOME="$root/.dsh" HOME="$root"
version=$(node -p 'require("./package.json").version')
"$dsh" --version
"$dsh" plugin --profile web add "$PWD/dist/dsh-evmscan-$version.tgz"
# Keep the probe outside the plugin package to avoid a duplicate DSH client module.
cp tests/dsh-probe.mjs "$root/probe.mjs"
printf '%s\n' '- id: evmscan' '  config:' '    enablePublicNodeFallback: false' '- insert:' '    - id: evmscan-probe' "      name: $root/probe.mjs" > "$DSH_HOME/probe.yml"
"$dsh" web --patch "$DSH_HOME/probe.yml" --host 127.0.0.1 --port 0 --no-open 2>&1 |
  sed '/[?]token=/d' | tee "$root/boot.log"
grep -qF 'EVMScan tool smoke test passed' "$root/boot.log"
