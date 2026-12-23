#!/bin/sh

apt-get update && apt-get install -y libicu-dev && /terraria-server/entrypoint.sh
