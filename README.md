# Lea's home lab

This is the entry point for all documentation and various resources about my home lab.

## Service folders

| Folder | Services |
| --- | --- |
| `homelab-core/administration/` | Borg backups, Dozzle, WireGuard, WUD |
| `homelab-core/game-servers/` | Core Keeper, CS2, Minecraft, Palworld, Terraria |
| `homelab-core/media/` | Chibisafe, Immich, MeTube |
| `homelab-core/utilities/` | ConvertX, IT Tools, Stirling PDF |
| `homelab-core/web/` | Caddy, Hugo docs, Launchpad, website |
| `media-server/` | Optional Jellyfin and download stack |

Run Compose from the repository root. The core Compose file groups service includes by category.

## Docker Compose setup

On a fresh checkout, create your local `.env` from the example.

```sh
cp -n .env.example .env
chmod 600 .env
cp -n homelab-core/web/caddy/conf/Caddyfile.example homelab-core/web/caddy/conf/Caddyfile
```

Edit `.env` to set the storage paths and a unique Immich database password. For an existing database, use its current database name, username, and password. Use `id -u` and `id -g` to look up the host account's UID and GID, and set `TIMEZONE` to your time zone. Palworld and the optional media-server and WireGuard services share those settings.

Set unique passwords for Palworld administration, Terraria, and Core Keeper, and choose a Palworld server name and optional join password. If you enable CS2, set its Steam game server login token and RCON password. If you use the optional Minecraft CurseForge configuration, set your API key in `MINECRAFT_CURSEFORGE_API_KEY`.

Terraria uses `homelab-core/game-servers/terraria/data/` by default. To reuse saves stored elsewhere, set `TERRARIA_DATA_LOCATION` in `.env` to their absolute directory path.

WUD reads its admin password from `homelab-core/administration/wud/admin-password`. Create that file locally with your chosen password and restrict its permissions to `600`. Keep your `.env` and credential files out of commits. Run `docker compose config --quiet` to validate the Compose configuration without printing resolved values.

The sample Caddyfile serves Launchpad on `http://localhost`. Edit your local `Caddyfile` to add your own domains and routes. If you configure AuthCrunch, set a unique signing secret in `CADDY_JWT`. Keep generated WireGuard peer configs and QR codes local. If you configure Dozzle's file-based authentication, put your credentials in `homelab-core/administration/dozzle/users.yml`.

## OpenVPN

The VPN server was setup using [this tutorial](https://www.baeldung.com/linux/vpn-server-setup). It's running on port 1194 and the subnet is `10.8.0.0/24`.
There is a script in `/home/ubuntu/openvpn` called `openvpn-install.sh`. It's used to add clients, and setup everything.
