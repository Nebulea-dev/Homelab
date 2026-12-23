#!/usr/bin/env sh
set -eu

CDPATH= cd -- "$(dirname -- "$0")"
exec compose2nix \
  --env_files=.env \
  --include_env_files=true \
  -output=homelab.nix \
  -check_bind_mounts=true \
  -runtime=docker
