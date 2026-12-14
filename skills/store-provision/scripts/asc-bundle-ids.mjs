// Copyright (c) 2026 Zak. All rights reserved.
// Registers iOS bundle IDs through the App Store Connect API, with no Apple ID password, and lists app records.
// Usage: node asc-bundle-ids.mjs <bundle_id> "<Name>" [<bundle_id> "<Name>" ...]
// Reads ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH from /Users/vertiv/Projects/appstore-provision/.env (team Zak Nixon, 7C89MV6K4H).
import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const ENV_FILE = process.env.ASC_ENV_FILE ?? '/Users/vertiv/Projects/appstore-provision/.env';
const env = Object.fromEntries(readFileSync(ENV_FILE, 'utf8').split('\n')
  .filter(l => l.includes('=') && !l.startsWith('#'))
  .map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid: env.ASC_KEY_ID, typ: 'JWT' });
const body = b64({ iss: env.ASC_ISSUER_ID, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' });
const sig = createSign('SHA256').update(`${head}.${body}`)
  .sign({ key: readFileSync(env.ASC_KEY_PATH.replace('~', process.env.HOME)), dsaEncoding: 'ieee-p1363' })
  .toString('base64url');
const headers = { Authorization: `Bearer ${head}.${body}.${sig}`, 'Content-Type': 'application/json' };
const api = (p, o = {}) => fetch('https://api.appstoreconnect.apple.com' + p, { ...o, headers })
  .then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }));

const args = process.argv.slice(2);
if (args.length < 2 || args.length % 2) { console.error('usage: asc-bundle-ids.mjs <bundle_id> "<Name>" ...'); process.exit(1); }
const ids = [];
for (let i = 0; i < args.length; i += 2) {
  const [id, name] = [args[i], args[i + 1]]; ids.push(id);
  const ex = await api(`/v1/bundleIds?filter[identifier]=${id}`);
  const hit = (ex.j.data || []).find(d => d.attributes.identifier === id);
  if (hit) { console.log(`${id} exists (${hit.id})`); continue; }
  const r = await api('/v1/bundleIds', { method: 'POST', body: JSON.stringify({ data: { type: 'bundleIds', attributes: { identifier: id, name, platform: 'IOS' } } }) });
  console.log(`${id} ${r.s === 201 ? 'created (' + r.j.data.id + ')' : 'FAILED ' + r.s + ' ' + JSON.stringify(r.j.errors?.[0]?.detail)}`);
}
const apps = await api(`/v1/apps?filter[bundleId]=${ids.join(',')}`);
console.log('app records:', (apps.j.data || []).map(a => `${a.attributes.bundleId} → ${a.attributes.name} (${a.id})`).join(', ') || 'none');
