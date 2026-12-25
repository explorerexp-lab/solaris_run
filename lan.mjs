import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/controller', ['controller.html', 'text/html']],
  ['/vendor/three-r128.min.js', ['vendor/three-r128.min.js', 'text/javascript']],
].map(([route, [file, type]]) => [route, [readFileSync(new URL(file, import.meta.url)), type]]));

const roles = ['pilot', 'gunner'];
const slots = Object.fromEntries(roles.map(role => [role, {
  token: randomBytes(16).toString('hex'),
  expires: 0,
  state: null,
}]));
const buttons = {
  pilot: ['up', 'down', 'left', 'right', 'roll'],
  gunner: ['fire', 'missile', 'nova'],
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const reply = (status, body = '', type = 'text/plain') => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  if (req.method === 'GET' && files.has(url.pathname)) {
    const [body, type] = files.get(url.pathname);
    return reply(200, body, type);
  }
  if (req.method === 'GET' && url.pathname === '/inputs') {
    const state = Object.fromEntries(roles.map(role => {
      const slot = slots[role];
      return [role, slot.expires > Date.now() ? slot.state : null];
    }));
    return reply(200, JSON.stringify(state), 'application/json');
  }
  if (req.method !== 'POST' || url.pathname !== '/inputs') return reply(404);
  const role = url.searchParams.get('role');
  if (!roles.includes(role) || url.searchParams.get('token') !== slots[role].token) return reply(403);
  if (req.headers['content-type'] !== 'application/json') return reply(415);
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 512) break;
    }
    if (body.length > 512) return reply(413);
    const data = JSON.parse(body);
    if (!buttons[role].every(button => Number.isSafeInteger(data?.[button]) && data[button] >= 0)) {
      return reply(400);
    }
    slots[role].state = Object.fromEntries(buttons[role].map(button => [button, data[button]]));
    slots[role].expires = Date.now() + 450;
    return reply(204);
  } catch {
    if (!res.destroyed) reply(400);
  }
});
server.listen(Number(process.env.PORT ?? 8080), '0.0.0.0', () => {
  const { port } = server.address();
  console.log(`Host screen: http://localhost:${port}/?lan`);
  for (const addresses of Object.values(networkInterfaces())) {
    for (const ip of addresses) {
      if (ip.internal || ip.family !== 'IPv4') continue;
      for (const role of roles) {
        console.log(`${role}: http://${ip.address}:${port}/controller?role=${role}#${slots[role].token}`);
      }
    }
  }
});
