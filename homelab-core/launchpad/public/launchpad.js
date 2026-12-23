const overrides = {
  immich: { name: 'Immich', description: 'Photos and videos', badge: 'IM', group: 'Favorites' },
  safe: { name: 'Chibisafe', description: 'File sharing', badge: 'CH', group: 'Favorites' },
  metube: { name: 'MeTube', description: 'Video downloads', badge: 'MT', group: 'Apps' },
  docs: { name: 'Docs', description: 'Homelab guides', badge: 'DO', group: 'Apps' },
  pdf: { name: 'Stirling PDF', description: 'PDF tools', badge: 'PDF', group: 'Apps' },
  convertx: { name: 'ConvertX', description: 'File conversion', badge: 'CX', group: 'Apps' },
  ittools: { name: 'IT Tools', description: 'Developer utilities', badge: 'IT', group: 'Apps' },
  dozzle: { name: 'Dozzle', description: 'Container logs', badge: 'DZ', group: 'Administration' },
  wud: { name: 'WUD', description: 'Image updates', badge: 'WU', group: 'Administration' },
};

const groups = ['Favorites', 'Apps', 'Administration', 'Other apps'];
const directory = document.getElementById('services');
const status = document.getElementById('status');
let previous;
let refreshing = false;

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function describe(host) {
  const subdomain = host.slice(0, -'.nebulea.dev'.length);
  const words = subdomain.split(/[.-]/);
  const metadata = Object.hasOwn(overrides, subdomain) ? overrides[subdomain] : {
    name: words.map(word => word[0].toUpperCase() + word.slice(1)).join(' '),
    description: host,
    badge: subdomain.slice(0, 2).toUpperCase(),
    group: 'Other apps',
  };
  return { host, ...metadata };
}

function render(hosts) {
  const services = hosts.map(describe);
  const order = Object.keys(overrides);
  services.sort((a, b) => {
    const rank = service => {
      const index = order.indexOf(service.host.slice(0, -'.nebulea.dev'.length));
      return index === -1 ? order.length : index;
    };
    return rank(a) - rank(b) || a.name.localeCompare(b.name);
  });

  const sections = [];
  for (const group of groups) {
    const matches = services.filter(service => service.group === group);
    if (!matches.length) continue;
    const section = element('section', group === 'Favorites' ? 'favorites' : '');
    const grid = element('div', 'tile-grid');
    section.append(element('h2', '', group), grid);
    for (const service of matches) {
      const link = element('a', 'tile');
      link.href = `https://${service.host}/`;
      const badge = element('span', 'badge', service.badge);
      const text = element('span', 'tile-text');
      const arrow = element('span', 'arrow', '↗');
      badge.setAttribute('aria-hidden', 'true');
      arrow.setAttribute('aria-hidden', 'true');
      text.append(element('span', 'name', service.name), element('span', 'description', service.description));
      link.append(badge, text, arrow);
      grid.append(link);
    }
    sections.push(section);
  }
  directory.replaceChildren(...sections);
}

async function refresh() {
  if (refreshing) return;
  refreshing = true;
  try {
    const response = await fetch('/services.json', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error('Service list unavailable');
    const payload = await response.text();
    const hosts = JSON.parse(payload);
    if (!Array.isArray(hosts) || hosts.some(host => typeof host !== 'string' || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+nebulea\.dev$/.test(host))) {
      throw new Error('Invalid service list');
    }
    if (payload !== previous) {
      render(hosts);
      previous = payload;
    }
    status.hidden = hosts.length > 0;
    status.textContent = hosts.length ? '' : 'No services published yet.';
  } catch {
    if (previous === undefined) status.textContent = 'Service list unavailable. Retrying…';
  } finally {
    refreshing = false;
  }
}

refresh();
setInterval(() => { if (!document.hidden) refresh(); }, 15_000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
