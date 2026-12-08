/* FrogCog binder: more than one home (2026-12-08), as in the app since 2026-11-22. Up to 10 homes in one binder. The
 * binder keeps a current home, like the app's home switcher: every other tool shows that home's records and adds new
 * ones to it (folder.mjs). The checks are the app's own (homeRecord, moveHomeRecords: app-core.mjs).
 * A home is never removed with what is in it: its records move to another home first.
 */
import { obj, text, pick } from './schema.mjs';
import { change, read, told, homesOf, currentHome, CARRIED_LISTS } from './folder.mjs';
import { app, one, plural, clip } from './common.mjs';

const KINDS = app.HOME_KINDS;
const kindWords = (k, b) => app.homeKindLabel(k, b.binder.country);

function homeLine(b, h, cur){
  const c = app.homeContents(h.id, { warranties: b.warranties, maintenance: b.maintenance, receipts: b.receipts, homes: homesOf(b) });
  const where = [h.address, h.city, h.state, h.zip].filter(Boolean).join(', ');
  return { id: h.id, name: h.name, kind: h.kind, kind_words: kindWords(h.kind, b), address: where, current: h.id === cur.id,
    items: c.items, upkeep_jobs: c.reminders, receipts: c.receipts };
}

/* A record in any home: an item, an upkeep job or a receipt, by id or exact name. */
function anyRecord(b, ref){
  const r = String(ref || '').trim();
  for (const [list, what, name] of [[b.warranties, 'item', x => x.name], [b.maintenance, 'upkeep job', x => x.title], [b.receipts, 'receipt', x => x.title]]) {
    const hit = list.find(x => x.id === r) || (list.filter(x => String(name(x) || '').trim().toLowerCase() === r.toLowerCase()).length === 1 ? list.find(x => String(name(x) || '').trim().toLowerCase() === r.toLowerCase()) : null);
    if (hit) return { rec: hit, list, what, name: name(hit) };
  }
  throw told('No item, upkeep job or receipt with the id or name "' + r.slice(0, 80) + '" is in the binder. Nothing was changed.');
}

export const homeTools = [
  {
    name: 'homes', title: 'The homes in the binder', allHomes: true,
    description: 'More than one home in one binder (up to 10): a holiday home, a home the person rents out, a family member\'s. action "list" shows each home with what is in it and which is current; "add" adds a home; "change" renames it or changes its kind, address or notes; "switch" makes a home current, so the other tools show its records and add new ones to it; "move" moves one item, upkeep job or receipt to another home (an item\'s upkeep and receipts go with it); "remove" removes a home after moving everything in it to another home, and needs confirm true after the person has agreed. The first home\'s address is the owner\'s address (set_profile).',
    input: obj({
      action: pick(['list', 'add', 'change', 'switch', 'move', 'remove']),
      home: text(80, 'The home\'s id or name: the one to change, switch to, remove, or move a record to.'),
      name: text(60, 'For add or change: the home\'s name, for example "Lake house".'),
      kind: pick(KINDS, 'For add or change: main (I own it and live here), renting (I rent it), second (holiday or vacation home), family (a family member\'s home), rented (I rent it out), other.'),
      address: text(200), city: text(120), state: text(60), zip: text(20), notes: text(2000),
      record: text(200, 'For move: the item, upkeep job or receipt, by id or exact name.'),
      move_to: text(80, 'For remove: the home that gets everything in the removed one. Leave out for the first home.'),
      confirm: { type: 'boolean', description: 'For remove: true only after the person has agreed.' },
    }, ['action']),
    async run(a){
      if (a.action === 'list') {
        const { b } = read({ allHomes: true });
        const cur = currentHome(b), hs = homesOf(b).map(h => homeLine(b, h, cur));
        return { text: (hs.length === 1 ? 'One home: ' : plural(hs.length, 'home') + ':\n') + hs.map(h => (hs.length === 1 ? '' : '- ') + h.name + ' (' + h.kind_words + ')' + (h.address ? ', ' + h.address : '')
              + ': ' + plural(h.items, 'item') + ', ' + plural(h.upkeep_jobs, 'upkeep job') + ', ' + plural(h.receipts, 'receipt') + (h.current && hs.length > 1 ? '. Current.' : '.')).join('\n')
            + '\nA binder keeps up to ' + app.HOME_LIMIT + ' homes. ' + app.HOMES_FREE_LINE,
          data: { homes: hs, current: cur.id, limit: app.HOME_LIMIT } };
      }
      return change(b => {
        const hs = homesOf(b), cur = currentHome(b);
        const target = () => { if (!clip(a.home, 80)) throw told('Which home? Give its name or id. Nothing was changed.'); return one(hs, a.home, 'home'); };
        const fields = () => ({ name: a.name, kind: a.kind, address: a.address, city: a.city, state: a.state, zip: a.zip, notes: a.notes });

        if (a.action === 'add') {
          const res = app.homeRecord(fields(), null, hs, 'h' + app.uid());
          if (res.error) throw told(res.error + ' Nothing was saved.');
          b.homes = app.storeHome(b.homes, res.record);
          const h = homesOf(b).find(x => x.id === res.record.id);
          return { text: 'Added the home "' + h.name + '" (' + kindWords(h.kind, b) + '). It is empty. ' + (cur ? 'The current home is still "' + cur.name + '"; to add records to the new one, switch to it.' : ''),
            data: { home: { id: h.id, name: h.name, kind: h.kind }, homes: homesOf(b).length } };
        }
        if (a.action === 'change') {
          const h = target();
          const isFirst = h.id === app.MAIN_HOME;
          if (isFirst && [a.address, a.city, a.state, a.zip].some(v => v !== undefined)) throw told('The first home\'s address is the owner\'s address: change it with set_profile. Nothing was changed.');
          const f = Object.assign({}, h, Object.fromEntries(Object.entries(fields()).filter(([, v]) => v !== undefined)));
          const res = app.homeRecord(f, h, hs);
          if (res.error) throw told(res.error + ' Nothing was saved.');
          b.homes = app.storeHome(b.homes, res.record);
          const n = homesOf(b).find(x => x.id === h.id);
          return { text: 'Saved the home "' + n.name + '" (' + kindWords(n.kind, b) + ')' + ([n.address, n.city, n.state, n.zip].some(Boolean) ? ', ' + [n.address, n.city, n.state, n.zip].filter(Boolean).join(', ') : '') + '.',
            data: { home: { id: n.id, name: n.name, kind: n.kind, address: n.address, city: n.city, state: n.state, zip: n.zip, notes: n.notes } } };
        }
        if (a.action === 'switch') {
          const h = target();
          b.binder.home = h.id;
          return { text: 'The current home is now "' + h.name + '". The other tools show its records, and new records go into it.', data: { current: { id: h.id, name: h.name } } };
        }
        if (a.action === 'move') {
          const h = target(), found = anyRecord(b, a.record);
          const i = found.list.indexOf(found.rec);
          if (found.rec.itemId && found.list !== b.warranties) throw told('This ' + found.what + ' belongs to an item, and goes wherever the item is. Move the item instead. Nothing was changed.');
          found.list[i] = app.setHome(found.rec, h.id);
          return { text: 'Moved the ' + found.what + ' "' + (found.name || '') + '" to "' + h.name + '".' + (found.what === 'item' ? ' Its upkeep jobs and receipts went with it.' : ''), data: { moved: found.what, to: { id: h.id, name: h.name } } };
        }
        if (a.action === 'remove') {
          const h = target();
          if (h.id === app.MAIN_HOME) throw told('The first home cannot be removed. Nothing was changed.');
          const to = a.move_to ? one(hs, a.move_to, 'home') : hs[0];
          if (to.id === h.id) throw told('Pick a different home to move its records to. Nothing was changed.');
          const c = app.homeContents(h.id, { warranties: b.warranties, maintenance: b.maintenance, receipts: b.receipts, homes: hs });
          if (a.confirm !== true) return { unchanged: true, text: 'Not removed yet. Removing "' + h.name + '" moves its ' + plural(c.items, 'item') + ', ' + plural(c.reminders, 'upkeep job') + ' and ' + plural(c.receipts, 'receipt') + ' to "' + to.name + '". Ask the person, then call again with confirm true.', data: { removed: false, would_move: c, to: to.name } };
          const m = app.moveHomeRecords(h.id, to.id, b);
          b.warranties = m.warranties; b.maintenance = m.maintenance; b.receipts = m.receipts;
          // Its own extras: room photos join the other home's; a whole-home plan only where that home has none.
          const ex = app.homeExtrasFor(b.homeExtras, h.id), extras = Object.assign({}, b.homeExtras || {});
          delete extras[h.id];
          const into = to.id === app.MAIN_HOME ? { plan: b.homePlan, roomPhotos: b.roomPhotos || {} } : app.homeExtrasFor(extras, to.id);
          const rooms = Object.assign({}, into.roomPhotos); for (const r of Object.keys(ex.roomPhotos)) rooms[r] = (rooms[r] || []).concat(ex.roomPhotos[r]);
          const plan = into.plan || ex.plan || null;
          if (to.id === app.MAIN_HOME) { b.roomPhotos = rooms; b.homePlan = plan; } else extras[to.id] = Object.assign({}, extras[to.id] || {}, { roomPhotos: rooms, plan });
          b.homeExtras = extras;
          // The app's other records that name the home follow it too, and contacts forget it.
          for (const k of CARRIED_LISTS) if (Array.isArray(b[k])) b[k] = b[k].map(r => {
            if (!r || typeof r !== 'object') return r;
            const o = Object.assign({}, r);
            if (o.homeId === h.id) o.homeId = to.id;
            if (Array.isArray(o.homes)) o.homes = [...new Set(o.homes.map(x => x === h.id ? to.id : x))];
            return o;
          });
          if (b.guides && b.guides[h.id]) { const g = Object.assign({}, b.guides); if (!g[to.id]) g[to.id] = g[h.id]; delete g[h.id]; b.guides = g; }
          b.contacts = b.contacts.map(ct => Array.isArray(ct.homes) ? Object.assign({}, ct, { homes: ct.homes.filter(x => x !== h.id) }) : ct);
          b.homes = (b.homes || []).filter(x => x && x.id !== h.id);
          if (b.binder.home === h.id) b.binder.home = to.id;
          return { text: 'Removed the home "' + h.name + '". Its ' + plural(c.items, 'item') + ', ' + plural(c.reminders, 'upkeep job') + ' and ' + plural(c.receipts, 'receipt') + ' are now in "' + to.name + '".', data: { removed: true, moved: c, to: { id: to.id, name: to.name } } };
        }
        throw told('Unknown action. Nothing was changed.');
      }, { allHomes: true });
    },
  },
];
