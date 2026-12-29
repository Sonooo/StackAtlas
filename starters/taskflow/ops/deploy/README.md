# Single VM deployment · TaskFlow 0.1.0

Allow 45 minutes. Use a dedicated Ubuntu 24.04 x86-64 host, a non-public rehearsal first, and a tested backup before every change. Point an A record at the VM and remove stale AAAA records. Restrict SSH to administrators and allow TCP 80 for validation and 443 for HTTPS at the cloud firewall. Block other inbound ports. Keep the API, PostgreSQL and Docker daemon private.

Run as the trusted operator in a root shell, in the extracted release directory. Replace the hostname and contact. Review pinned base digests in compose.yaml and ops/images/Dockerfile against the release inventory.

```bash
apt-get update
apt-get install -y docker.io docker-compose-v2 certbot openssl
systemctl enable --now docker
export DOMAIN=tasks.example.org
certbot certonly --standalone -d "$DOMAIN" -m ops@example.org --agree-tos
umask 077
install -d -o 101 -m 700 /etc/taskflow/tls
cat > /etc/letsencrypt/renewal-hooks/deploy/taskflow <<'HOOK'
#!/bin/sh
set -eu
for file in privkey.pem fullchain.pem; do
  install -m 400 -o 101 "$RENEWED_LINEAGE/$file" "/etc/taskflow/tls/$file"
done
docker kill --signal HUP taskflow-web-1
HOOK
chmod 700 /etc/letsencrypt/renewal-hooks/deploy/taskflow
for file in privkey.pem fullchain.pem; do
  install -m 400 -o 101 "/etc/letsencrypt/live/$DOMAIN/$file" "/etc/taskflow/tls/$file"
done
systemctl enable --now certbot.timer
certbot renew --dry-run
```

Use one certificate on this host. Only on initial provisioning, create a protected file and escrow it separately. Registration defaults closed. For onboarding explicitly authorize a short open window on a restricted network, then close and recreate api and web.

```bash
test ! -e /etc/taskflow/runtime && cat > /etc/taskflow/runtime <<EOF
NODE_ENV=production
APP_ORIGIN=https://$DOMAIN
ALLOW_REGISTRATION=false
TLS_DIR=/etc/taskflow/tls
POSTGRES_PASSWORD=$(openssl rand -hex 24)
APP_DB_PASSWORD=$(openssl rand -hex 24)
EOF
prod() { docker compose --env-file /etc/taskflow/runtime -p taskflow -f compose.yaml -f ops/deploy/compose.yaml "$@"; }
prod up --build -d --wait
prod images
curl -fsS "https://$DOMAIN/api/v1/health/ready"
```

Expect HTTP 200, a sign-in page at / and secure session cookies. Record image IDs, commit and ZIP hash. Verify with a disposable account by creating a project, saving a task and reloading it. Never enable seed, test or development overrides. Probe readiness externally every minute. Alert on two failures, certificate expiry under 14 days, low storage or missed backups. Keep redacted status, timing and request IDs for seven days. Exclude credentials, cookies, bodies and query strings.

## Recovery

Nightly and before upgrades, pause writes and take a dump. Copy to encrypted off-host storage with restricted access and 30-day retention. Test monthly.

```bash
umask 077
prod stop web api
prod exec -T db pg_dump -U postgres -d taskflow -Fc > taskflow.dump
sha256sum taskflow.dump > taskflow.dump.sha256
prod start api web
```

On readiness failure close public traffic. For compatible schema, enter the retained previous release directory, run `prod up --build -d --wait --force-recreate api web` and recheck HTTPS. Otherwise stop writes and obtain operator confirmation for a cutover. Restoring an old snapshot loses subsequent writes. Preserve the current volume and reconcile the gap first. Use a fresh project name and the matching previous release. Never restore over an existing database.

```bash
sha256sum -c taskflow.dump.sha256
restore() { docker compose --env-file /etc/taskflow/runtime -p recovered -f compose.yaml -f ops/deploy/compose.yaml "$@"; }
restore up -d --wait db
restore exec -T db pg_restore --exit-on-error --no-owner -U postgres -d taskflow < taskflow.dump
restore exec -T db psql -U postgres -d taskflow -c 'SELECT count(*) FROM tasks'
```

Compare counts with backup records. After explicit approval run `prod stop web api` then `restore up --build -d --wait`. Update the renewal hook container name, repeat the readiness and saved-task checks and record elapsed time before reopening traffic. If the checks fail keep maintenance enabled and retain both volumes.
