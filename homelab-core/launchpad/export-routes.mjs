import { readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const domain = 'nebulea.dev';
const excluded = new Set([`auth.${domain}`, `home.${domain}`]);
const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function discoverHosts(config) {
  const servers = config.apps?.http?.servers;
  if (!servers || typeof servers !== 'object' || Array.isArray(servers)) {
    throw new Error('Caddy HTTP configuration is unavailable');
  }

  const hosts = new Set();
  function inspectRoutes(routes, inherited = []) {
    for (const route of routes ?? []) {
      for (const matcher of route.match ?? [{}]) {
        const explicit = matcher.host?.map(host => host.toLowerCase());
        const active = explicit && inherited.length
          ? inherited.filter(host => explicit.includes(host))
          : (explicit ?? inherited);
        if (explicit && active.length === 0) continue;

        for (const handler of route.handle ?? []) {
          if (handler.handler === 'reverse_proxy') {
            for (const host of active) {
              if (host.endsWith(`.${domain}`) && !excluded.has(host) && host.split('.').every(part => label.test(part))) {
                hosts.add(host);
              }
            }
          }
          if (handler.handler === 'subroute') inspectRoutes(handler.routes, active);
        }
      }
    }
  }

  for (const server of Object.values(servers)) inspectRoutes(server.routes);
  return [...hosts].sort();
}

async function exportRoutes(source, destination) {
  let previous;
  let available = true;
  while (true) {
    try {
      const config = JSON.parse(await readFile(source, 'utf8'));
      const payload = `${JSON.stringify(discoverHosts(config))}\n`;
      if (payload !== previous) {
        const temporary = `${destination}.tmp`;
        await writeFile(temporary, payload, { mode: 0o644 });
        await rename(temporary, destination);
        previous = payload;
      }
      available = true;
    } catch {
      if (available) console.error('Could not read Caddy routes or publish the service list; retrying.');
      available = false;
    }
    await delay(2_000);
  }
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? '')).href) {
  await exportRoutes('/caddy/autosave.json', '/inventory/services.json');
}
