#!/usr/bin/env bash
set -euo pipefail

# Sincroniza antikythera.deft.work/arquimedes/ al servidor Odroid M2
M2_HOST="${M2_HOST:-192.168.1.75}"
REMOTE_ROOT="/home/pirate/docker/uwas-anticitera/www/antikythera.deft.work"
SSH_OPTS="-o KexAlgorithms=curve25519-sha256 -o ConnectTimeout=6"

echo "==> Sincronizando /arquimedes/ y README.md a ${M2_HOST}:${REMOTE_ROOT}..."
rsync -avz --delete -e "ssh ${SSH_OPTS}" \
  /home/pirate/docker/antikythera/arquimedes/ \
  "pirate@${M2_HOST}:${REMOTE_ROOT}/arquimedes/"

rsync -avz -e "ssh ${SSH_OPTS}" \
  /home/pirate/docker/antikythera/README.md \
  "pirate@${M2_HOST}:${REMOTE_ROOT}/README.md"

echo "==> Despliegue completado en https://antikythera.deft.work/arquimedes/"
