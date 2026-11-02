#!/usr/bin/env bash
# Run on the server as root, AFTER the DNS A record points at this server:  bash set-domain.sh hijra.afwanedu.com
# Caddy then serves the app on your domain (and keeps the sslip.io name working). Certificates are automatic.
set -euo pipefail
NEW="${1:?usage: set-domain.sh your.domain.com}"
IP=$(curl -fsS https://api.ipify.org)
if ! getent hosts "$NEW" | grep -q "$IP"; then echo "DNS for $NEW does not point to $IP yet. Add the A record first."; exit 1; fi
SSLIP="$(echo "$IP" | tr . -).sslip.io"
printf '[Service]\nEnvironment="HIJRA_DOMAIN=%s, %s"\n' "$NEW" "$SSLIP" > /etc/systemd/system/hijra-caddy.service.d/domain.conf
systemctl daemon-reload && systemctl restart hijra-caddy
sleep 8; systemctl is-active hijra-caddy; curl -sI "https://$NEW/" | head -1
