#!/usr/bin/env bash
# Run ONCE on the server as root:  bash setup.sh your.domain.com
# Installs Node and Caddy under /opt/hijra (nothing in /opt/guardian-resolver is touched, no apt changes),
# creates a locked-down "hijra" user, two systemd services and a nightly database backup.
set -euo pipefail
DOMAIN="${1:?usage: setup.sh your.domain.com}"
NODE_VER=22.23.4
CADDY_VER=2.8.4
HERE="$(cd "$(dirname "$0")" && pwd)"

id hijra &>/dev/null || useradd --system --home-dir /opt/hijra --shell /usr/sbin/nologin hijra
install -d -o root -g root /opt/hijra /opt/hijra/app
install -d -o hijra -g hijra -m 700 /var/lib/hijra /var/lib/hijra-caddy /var/backups/hijra

tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
if [ ! -x /opt/hijra/node/bin/node ]; then
  curl -fsSLO "https://nodejs.org/dist/v${NODE_VER}/node-v${NODE_VER}-linux-x64.tar.xz"
  curl -fsSL "https://nodejs.org/dist/v${NODE_VER}/SHASUMS256.txt" | grep "node-v${NODE_VER}-linux-x64.tar.xz" | sha256sum -c -
  mkdir -p /opt/hijra/node && tar -xJf "node-v${NODE_VER}-linux-x64.tar.xz" -C /opt/hijra/node --strip-components=1
fi
if [ ! -x /opt/hijra/caddy/caddy ]; then
  curl -fsSLO "https://github.com/caddyserver/caddy/releases/download/v${CADDY_VER}/caddy_${CADDY_VER}_linux_amd64.tar.gz"
  curl -fsSL "https://github.com/caddyserver/caddy/releases/download/v${CADDY_VER}/caddy_${CADDY_VER}_checksums.txt" | grep " caddy_${CADDY_VER}_linux_amd64.tar.gz$" | sha512sum -c -
  mkdir -p /opt/hijra/caddy && tar -xzf "caddy_${CADDY_VER}_linux_amd64.tar.gz" -C /opt/hijra/caddy caddy
fi

install -m 644 "$HERE/Caddyfile" /opt/hijra/Caddyfile
install -m 644 "$HERE/hijra.service" /etc/systemd/system/hijra.service
install -m 644 "$HERE/caddy.service" /etc/systemd/system/hijra-caddy.service
mkdir -p /etc/systemd/system/hijra-caddy.service.d
printf '[Service]\nEnvironment=HIJRA_DOMAIN=%s\n' "$DOMAIN" > /etc/systemd/system/hijra-caddy.service.d/domain.conf

cat > /etc/cron.d/hijra-backup <<CRON
15 3 * * * hijra cd /opt/hijra/app && DATA_DIR=/var/lib/hijra /opt/hijra/node/bin/node --disable-warning=ExperimentalWarning server/backup.js /var/backups/hijra >/dev/null 2>&1
CRON
chmod 644 /etc/cron.d/hijra-backup
systemctl daemon-reload
echo "Setup done. Next: deploy the app (deploy.sh), then: systemctl enable --now hijra hijra-caddy"
