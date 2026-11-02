#!/usr/bin/env bash
# Run on YOUR computer, from the hijra-game folder:  deploy/deploy.sh root@139.59.61.76
# Builds the app, copies it to the server, installs the (one) dependency and restarts the game.
set -euo pipefail
TARGET="${1:?usage: deploy/deploy.sh user@server}"
cd "$(dirname "$0")/.."
npm run build
ssh "$TARGET" 'mkdir -p /opt/hijra/app'
rsync -a --delete --exclude data --exclude node_modules dist server scripts package.json package-lock.json "$TARGET:/opt/hijra/app/"
ssh "$TARGET" 'cd /opt/hijra/app && PATH=/opt/hijra/node/bin:$PATH npm ci --omit=dev --no-audit --no-fund && chown -R root:root /opt/hijra/app && chmod -R go-w /opt/hijra/app && systemctl restart hijra && sleep 1 && systemctl is-active hijra'
echo "Deployed."
