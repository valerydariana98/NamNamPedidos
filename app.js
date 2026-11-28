/* Ñam Ñam · prototipo de alta fidelidad (v3)
   Navegación por pila de pantallas, estado en memoria y render con plantillas. */

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const bs = n => 'Bs ' + n;
const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DOWL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function fd(s) { const n = diffDays(s), d = dayOf(s); if (n === 0) return 'Hoy'; if (n === 1) return 'Mañana'; return `${DOW[d.getDay()]} ${d.getDate()} de ${MON[d.getMonth()]}.`; }
function fdl(s) { const d = dayOf(s); const base = `${DOWL[d.getDay()]} ${d.getDate()} de ${MONL[d.getMonth()]}`; const n = diffDays(s); return cap(n === 0 ? 'hoy, ' + base : n === 1 ? 'mañana, ' + base : base); }
let SIM_HM = null;
const nowHM = () => { if (SIM_HM) return SIM_HM; const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fromMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const total = o => o.items.reduce((a, i) => a + i.qty * i.price, 0);
const HOURS = (() => { const a = []; for (let m = 6 * 60; m <= 23 * 60; m += 30) a.push(fromMin(m)); return a; })();

/* ---------- íconos ---------- */
const P = {
  back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  box: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  stock: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  wifi: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M2 2l20 20"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  wa: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2 2 0 0 1-2-2V7"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  arrows: '<path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- estado ---------- */
let ST;
function freshState() {
  const s = {
    role: null,
    user: { name: 'Mayra Jaldin', first: 'Mayra', email: 'mayra@correo.com', phone: '70012345', alg: ['Maní'],
      addrs: [{ id: 'a1', name: 'Casa', addr: 'Calle Jordán 123', zona: 'Centro', ref: 'Puerta verde, segundo piso', pin: [36, 54] }, { id: 'a2', name: 'Trabajo', addr: 'Av. Ballivián 555', zona: 'Cala Cala', ref: 'Edificio Torres, piso 4', pin: [62, 28] }] },
    clients: { 'Mayra Jaldin': '70012345', 'Jorge Rojas': '71234567', 'Luis Mendoza': '76543210', 'Carla Paz': '70456789', 'Gabriel Ríos': '72345678', 'Rocío Fernández': '79876543', 'Daniela Soto': '73456789', 'Ana Vargas': '74567890' },
    biz: clone(SEED_BIZ), products: clone(SEED_PRODUCTS), orders: clone(SEED_ORDERS), stockOv: {},
    cart: { biz: null, items: [], name: 'Mayra Jaldin', phone: '70012345', mode: 'local', loc: null, addrId: 'a1', date: null, time: null },
    notifs: [{ oid: 1038, kind: 'aceptado', when: 'Ayer, 19:02', read: true }, { oid: 1031, kind: 'rechazado', when: 'Hace 3 días', read: true }],
    snotifs: [{ oid: 1042, kind: 'nuevo', when: 'Hoy, 10:10', read: false }, { oid: 1045, kind: 'nuevo', when: 'Hoy, 09:45', read: false }],
    sellerBiz: 'dh', stack: [{ id: 'P01', p: {} }], f: {}, err: {}, banner: null, offline: false, homeLoaded: false,
    recent: ['Torta de chocolate', 'Café Aroma'], nextId: 1048, tabs: { P16: 'Todos', P28: 'Pendientes' }, homeCat: 'Todos',
    search: { q: '', type: 'Productos', max: false, sort: 'cercano', loading: false },
    cal: { y: TODAY.getFullYear(), m: TODAY.getMonth(), sel: addDays(2) }, stockDay: addDays(2), sheetCal: null, draft: null,
  };
  s.products.forEach(p => { if (p.listo === undefined) p.listo = !(p.antic > 0); p.encargo = true; if (!(p.antic > 0)) p.antic = 1; });
  Object.values(s.biz).forEach(b => { if (!b.locs) b.locs = [{ id: 'l1', name: 'Local principal', addr: b.addr, zona: b.zona, ref: b.ref, pin: b.pin }]; b.cats = b.cats || []; });
  s.notifs.unshift({ oid: 1044, kind: 'listo', when: 'Hoy, 17:20', read: false }, { oid: 1036, kind: 'vencido', when: 'Ayer, 09:00', read: true });
  // Hora de envío de las solicitudes pendientes, para calcular cuándo vencen (24 horas).
  s.orders.forEach(o => { const m = /^(Hoy|Ayer), (\d\d:\d\d)$/.exec(o.sent || ''); if (m) o.sentAt = TODAY.getTime() + (m[1] === 'Ayer' ? -864e5 : 0) + toMin(m[2]) * 6e4; });
  // Las fechas de ejemplo son relativas a hoy: si un pedido futuro cae en un día cerrado, se mueve al siguiente día abierto.
  s.orders.forEach(o => { const b = s.biz[o.biz]; if (!b || diffDays(o.date) < 0) return; let n = 0; while (!hoursOn(b, o.date) && n++ < 7) o.date = isoOf(new Date(dayOf(o.date).getTime() + 864e5)); });
  const first = s.orders.filter(o => o.biz === 'dh' && o.status === 'pendiente').map(o => o.date).sort()[0] || isoOf(TODAY);
  s.cal.sel = first; s.stockDay = first; s.cal.y = dayOf(first).getFullYear(); s.cal.m = dayOf(first).getMonth();
  return s;
}
ST = freshState();
const cur = () => ST.stack[ST.stack.length - 1];
const F = () => ST.f;
const prod = id => ST.products.find(p => p.id === id);
const bizOf = id => ST.biz[id];
const order = id => ST.orders.find(o => o.id === +id);
const sbiz = () => ST.biz[ST.sellerBiz];
const myOrders = () => ST.orders.filter(o => o.client === ST.user.name);
const bizOrders = () => ST.orders.filter(o => o.biz === ST.sellerBiz);
const cartCount = () => ST.cart.items.reduce((a, i) => a + i.qty, 0);
const fromPrice = p => Math.min(...p.sizes.map(s => s[1]));
const phoneOf = name => ST.clients[name] || (name === ST.user.name ? ST.user.phone : '70000000');

/* ---------- reglas de negocio: horario, capacidad y stock ---------- */
const PREP_MIN = 30;   /* minutos mínimos para recoger un producto listo hoy */
const EXPIRE_H = 24;   /* horas que tiene el negocio para responder una solicitud */
const active = o => ['pendiente', 'aceptado', 'listo'].includes(o.status);
const usesStock = o => active(o) || o.status === 'entregado';
/* Un producto puede venderse listo (con stock), por encargo (con anticipación) o de las dos formas.
   Si es de las dos formas: para un día con menos anticipación usa el stock; con la anticipación completa es encargo. */
const kindTxt = p => p.listo ? 'Listo en tienda y por encargo' : 'Solo por encargo';
function itemEnc(pid, iso) { const p = prod(pid); if (!p || !p.encargo) return false; if (!p.listo) return true; return diffDays(iso) >= p.antic; }
const usesStockOn = (pid, iso) => { const p = prod(pid); return !!p && p.listo && !itemEnc(pid, iso); };
const myAlg = p => ST.role === 'c' ? p.alg.filter(a => ST.user.alg.includes(a)) : [];
function expiresIn(o) { if (o.status !== 'pendiente' || !o.sentAt) return ''; const left = o.sentAt + EXPIRE_H * 36e5 - Date.now(); if (left <= 0) return 'Venció'; const h = Math.floor(left / 36e5); return h >= 1 ? `Vence en ${h} h` : `Vence en ${Math.max(1, Math.round(left / 6e4))} min`; }
function sweepExpired() { ST.orders.forEach(o => { if (o.status === 'pendiente' && o.sentAt && Date.now() > o.sentAt + EXPIRE_H * 36e5) { o.status = 'vencido'; if (o.client === ST.user.name) ST.notifs.unshift({ oid: o.id, kind: 'vencido', when: 'Hoy, ' + nowHM(), read: false }); } }); }
function hoursOn(b, iso) { if (iso in b.exc) return b.exc[iso]; return b.week[dayOf(iso).getDay()]; }
function ordersOn(bizId, iso, ignore) { return ST.orders.filter(o => o.biz === bizId && o.date === iso && active(o) && o.id !== ignore).length; }
function reserved(pid, iso, ignore) { if (!usesStockOn(pid, iso)) return 0; return ST.orders.filter(o => o.date === iso && usesStock(o) && o.id !== ignore).reduce((a, o) => a + o.items.filter(i => i.pid === pid).reduce((s, i) => s + i.qty, 0), 0); }
function stockTotal(pid, iso) { const ov = ST.stockOv[pid]; return ov && iso in ov ? ov[iso] : prod(pid).daily; }
function avail(pid, iso, ignore) { return Math.max(0, stockTotal(pid, iso) - reserved(pid, iso, ignore)); }
function minAntic(items) { return items.reduce((a, i) => { const p = prod(i.pid); return Math.max(a, p.encargo && !p.listo ? p.antic : 0); }, 0); }
/* Devuelve null si el día sirve para estos productos, o el motivo en lenguaje del usuario. */
function dayCheck(bizId, iso, items) {
  const b = bizOf(bizId), n = diffDays(iso);
  if (n < 0) return 'Ese día ya pasó.';
  const need = minAntic(items);
  if (n < need) { const nm = items.map(i => prod(i.pid)).find(p => p.encargo && !p.listo && p.antic === need).name; return `${nm} se pide con ${need} ${need === 1 ? 'día' : 'días'} de anticipación. Elige desde el ${fd(addDays(need)).toLowerCase()}`; }
  const h = hoursOn(b, iso);
  if (!h) return iso in b.exc ? `${b.name} no atiende ese día.` : `${b.name} no atiende los ${DOWL[dayOf(iso).getDay()]}.`;
  if (n === 0 && toMin(nowHM()) + PREP_MIN > toMin(h[1]) - 30) return `Hoy ${b.name} ya no tiene horarios disponibles.`;
  const qty = {}; items.filter(i => usesStockOn(i.pid, iso)).forEach(i => qty[i.pid] = (qty[i.pid] || 0) + i.qty);
  for (const pid in qty) { const p = prod(pid); const a = avail(pid, iso); if (a < qty[pid]) { const more = p.encargo ? ` Por encargo puedes pedirlo desde el ${fd(addDays(p.antic)).toLowerCase()}.` : ''; return (a === 0 ? `No quedan ${p.name} para ese día.` : `Para ese día solo quedan ${a} de ${p.name}.`) + more; } }
  return null;
}
function nextAvailable(p) { for (let n = 0; n < 60; n++) { const iso = addDays(n); if (!dayCheck(p.biz, iso, [{ pid: p.id, qty: 1 }])) return iso; } return null; }
function slotsFor(bizId, iso) { const h = hoursOn(bizOf(bizId), iso); if (!h) return []; const out = []; let start = toMin(h[0]); if (diffDays(iso) === 0) start = Math.max(start, Math.ceil((toMin(nowHM()) + PREP_MIN) / 30) * 30); for (let m = start; m <= toMin(h[1]) - 30; m += 30) out.push(fromMin(m)); return out; }
function hoursText(b) {
  const groups = []; const order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach(d => { const h = b.week[d]; const key = h ? h.join('-') : 'x'; const g = groups[groups.length - 1]; if (g && g.key === key) g.days.push(d); else groups.push({ key, days: [d], h }); });
  return groups.filter(g => g.h).map(g => (g.days.length > 1 ? `${DOW[g.days[0]]} a ${DOW[g.days[g.days.length - 1]]}` : DOW[g.days[0]]) + ` ${g.h[0]} a ${g.h[1]}`).join(' · ') || 'Sin horario';
}
function todayLine(b) { const h = hoursOn(b, addDays(0)); if (!h) return { t: 'Hoy no atiende', c: 'tag-rej' }; const n = toMin(nowHM()); if (n < toMin(h[0])) return { t: `Abre hoy a las ${h[0]}`, c: 'tag-pend' }; if (n >= toMin(h[1])) return { t: 'Ya cerró por hoy', c: 'tag-rej' }; return { t: `Abierto hasta las ${h[1]}`, c: 'tag-ok' }; }
const waLink = (phone, text) => `https://wa.me/591${phone}?text=${encodeURIComponent(text)}`;
function orderLines(o) {
  const b = bizOf(o.biz);
  const items = o.items.map(i => { const p = prod(i.pid); return `• ${i.qty} × ${p ? p.name : 'Producto'}${p && p.sizes.length > 1 ? ' (' + i.size.split(' (')[0] + ')' : ''}: ${bs(i.qty * i.price)}${i.note ? `\n   Nota: "${i.note}"` : ''}`; }).join('\n');
  const where = o.mode === 'local' ? `Recojo: ${fdl(o.date)}, ${o.time}\nEn: ${locOf(o).name} (${locOf(o).addr}${locOf(o).ref ? ', ' + locOf(o).ref : ''})` : `Envío: ${fdl(o.date)}, ${o.time}\nA: ${o.addr || 'dirección por confirmar'}`;
  return `Pedido N.° ${o.id} · ${b.name}\n${items}\nTotal: ${bs(total(o))}\n${where}`;
}
function waSummary(o) { const b = bizOf(o.biz); return `¡Hola ${o.client.split(' ')[0]}! ${b.name} aceptó tu pedido en Ñam Ñam.\n\n${orderLines(o)}\n\nCoordinemos el pago${o.mode === 'local' ? '' : ' y el costo del envío'} por aquí.`; }
function waReady(o) { return `¡Hola ${o.client.split(' ')[0]}! Tu pedido ya está listo${o.mode === 'local' ? ' para recoger' : '. Coordinemos la entrega'}.\n\n${orderLines(o)}\n\nGracias por pedir en ${bizOf(o.biz).name}.`; }
function waToBiz(o) { return `Hola, soy ${ST.user.first}. Te escribo por mi pedido de Ñam Ñam:\n\n${orderLines(o)}`; }

/* ---------- navegación ---------- */
const SCR = {};
function go(id, p = {}) { ST.err = {}; ST.banner = null; SCR[id].init?.(p); ST.stack.push({ id, p }); show('push'); }
function back() { if (ST.stack.length < 2) return; ST.err = {}; ST.banner = null; ST.stack.pop(); show('pop'); }
function root(id, p = {}) { ST.err = {}; ST.banner = null; SCR[id].init?.(p); ST.stack = [{ id, p }]; show('fade'); }
function replace(id, p = {}) { ST.err = {}; ST.banner = null; SCR[id].init?.(p); ST.stack[ST.stack.length - 1] = { id, p }; show('fade'); }
function popTo(id) { const i = ST.stack.map(s => s.id).lastIndexOf(id); if (i >= 0) { ST.err = {}; ST.banner = null; ST.stack = ST.stack.slice(0, i + 1); show('pop'); } else root(id); }
function renderCur() { sweepExpired(); const c = cur(); return SCR[c.id].r(c.p); }
function show(anim) {
  closeSheet(true);
  const vp = $('#vp'); const old = vp.querySelector('.scr:not(.leaving)');
  const el = document.createElement('div'); el.className = 'scr'; el.innerHTML = renderCur();
  if (anim === 'pop' && old) { vp.insertBefore(el, old); old.classList.add('leaving', 'out-pop'); el.classList.add('in-pop'); }
  else { vp.appendChild(el); if (old) old.classList.add('leaving', anim === 'push' ? 'out-push' : 'gone'); el.classList.add(anim === 'push' ? 'in-push' : 'in-fade'); }
  if (old) setTimeout(() => old.remove(), anim === 'fade' ? 0 : 290);
  mount(el); syncPanel();
  try { history.replaceState(null, '', '#' + cur().id.toLowerCase()); } catch (e) { }
}
function rerender() {
  const el = $('#vp .scr:not(.leaving)'); if (!el) return;
  const sc = [...el.querySelectorAll('.content,.chips.scroll,.daystrip')].map(x => x.scrollLeft + ',' + x.scrollTop);
  const a = document.activeElement; const aid = a && el.contains(a) ? a.id : null; let s1 = null; try { s1 = a.selectionStart; } catch (e) { }
  el.innerHTML = renderCur();
  [...el.querySelectorAll('.content,.chips.scroll,.daystrip')].forEach((x, i) => { if (sc[i]) { const [l, t] = sc[i].split(','); x.scrollLeft = +l; x.scrollTop = +t; } });
  if (aid) { const n = document.getElementById(aid); if (n) { n.focus({ preventScroll: true }); try { if (s1 != null) n.setSelectionRange(s1, s1); } catch (e) { } } }
  mount(el); syncPanel();
}
function mount(el) { const c = cur(); SCR[c.id].mount?.(el, c.p); }

/* ---------- piezas comunes ---------- */
function hdr(title, o = {}) {
  const backBtn = o.back === false ? '' : `<button class="ibtn" data-a="back" aria-label="Volver">${ic('back')}</button>`;
  return `<header class="hdr ${o.big ? 'big' : ''}">${backBtn}<h1>${esc(title)}${o.sub ? `<span class="sub">${esc(o.sub)}</span>` : ''}</h1>${o.right || ''}${o.bell ? bellBtn() : ''}${o.cart ? cartBtn() : ''}</header>`;
}
function bellBtn() { const list = ST.role === 'v' ? ST.snotifs : ST.notifs; const un = list.some(n => !n.read); return `<button class="ibtn" data-go="P17" aria-label="Notificaciones${un ? ', tienes nuevas' : ''}">${ic('bell')}${un ? '<span class="dot"></span>' : ''}</button>`; }
function cartBtn() { const n = cartCount(); return `<button class="ibtn" id="cartBtn" data-go="P12" aria-label="Carrito, ${n} productos">${ic('cart')}${n ? `<span class="badge-n">${n}</span>` : ''}</button>`; }
function tabbar(active) {
  const t = ST.role === 'v'
    ? [['P28', 'Pedidos', 'list'], ['P37', 'Calendario', 'cal'], ['P26', 'Catálogo', 'box'], ['S01', 'Stock', 'stock'], ['P27', 'Perfil', 'user']]
    : [['P06', 'Inicio', 'home'], ['P16', 'Mis pedidos', 'list'], ['P21', 'Perfil', 'user']];
  return `<nav class="tabbar" aria-label="Navegación principal">${t.map(([id, l, i]) => `<button class="${id === active ? 'on' : ''}" data-a="tab" data-id="${id}" ${id === active ? 'aria-current="page"' : ''}>${ic(i)}${l}</button>`).join('')}</nav>`;
}
function field(k, label, o = {}) {
  const e = ST.err[k]; const v = F()[k] ?? '';
  const input = o.area ? `<textarea class="inp" id="f-${k}" data-f="${k}" placeholder="${esc(o.ph || '')}" maxlength="${o.max || 300}">${esc(v)}</textarea>`
    : `<input class="inp" id="f-${k}" data-f="${k}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} placeholder="${esc(o.ph || '')}" value="${esc(v)}" ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="${o.ac || 'off'}">`;
  const wrapped = o.eye ? `<div class="inp-wrap">${input}<button type="button" class="ibtn" data-a="eye" data-k="${k}" aria-label="${o.type === 'password' ? 'Mostrar' : 'Ocultar'} contraseña">${ic(o.type === 'password' ? 'eye' : 'eyeoff')}</button></div>` : input;
  return `<div class="field ${e ? 'err' : ''}"><label for="f-${k}">${label}${o.opt ? ' <span class="opt">(opcional)</span>' : ''}</label>${wrapped}${e ? ferr(e) : o.hint ? `<p class="hint" id="h-${k}">${o.hint}</p>` : ''}${o.after || ''}</div>`;
}
const ferr = t => `<p class="ferr" role="alert">${ic('alert')}${esc(t)}</p>`;
function selectF(k, label, opts, o = {}) { const v = F()[k] ?? ''; const e = ST.err[k]; return `<div class="field ${e ? 'err' : ''}"><label for="f-${k}">${label}</label><select class="inp" id="f-${k}" data-f="${k}">${o.ph ? `<option value="" ${!v ? 'selected' : ''} disabled>${o.ph}</option>` : ''}${opts.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>${e ? ferr(e) : ''}</div>`; }
function banner() { const b = ST.banner; if (!b) return ''; return `<div class="alert alert-${b.t || 'e'}" role="alert">${ic(b.t === 's' ? 'check' : b.t === 'i' ? 'info' : 'alert')}<div><b>${esc(b.title)}</b>${b.text ? `<span class="alert-txt">${esc(b.text)}</span>` : ''}</div></div>`; }
const tagOf = s => ({ pendiente: '<span class="tag tag-pend">Pendiente</span>', aceptado: '<span class="tag tag-ok">Aceptado</span>', listo: '<span class="tag tag-listo">Listo para recoger</span>', entregado: '<span class="tag tag-can">Entregado</span>', rechazado: '<span class="tag tag-rej">Rechazado</span>', cancelado: '<span class="tag tag-can">Cancelado</span>', vencido: '<span class="tag tag-can">Vencido</span>' }[s]);
const itemsLine = o => o.items.map(i => (i.qty > 1 ? i.qty + ' × ' : '') + prod(i.pid).name).join(', ');
const stepper = (a, id, v, min, max, sm, label) => `<div class="stepper ${sm ? 'sm' : ''}" role="group" aria-label="${esc(label || 'Cantidad')}"><button data-a="${a}" data-id="${id}" data-d="-1" ${v <= min ? 'disabled' : ''} aria-label="Quitar uno">${ic('minus')}</button><span class="v" aria-live="polite">${v}</span><button data-a="${a}" data-id="${id}" data-d="1" ${v >= max ? 'disabled' : ''} aria-label="Agregar uno">${ic('plus')}</button></div>`;
const empty = (icon, title, text, btn = '') => `<div class="empty"><div class="ill">${ic(icon)}</div><h2 class="h-sec">${title}</h2><p class="muted">${text}</p>${btn}</div>`;
const checkSvg = '<svg class="check" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="46"/><path d="M28 50 l13 13 l27 -29"/></svg>';
function algBadges(p) { const mine = myAlg(p); return p.alg.length ? `<div class="alg" aria-label="Contiene: ${p.alg.join(', ')}">${p.alg.map(a => `<span class="${mine.includes(a) ? 'me' : ''}">${mine.includes(a) ? ic('alert') : ''}${a}</span>`).join('')}</div>` : ''; }
function stockLine(p) {
  if (!p.listo) return `<span class="stockline" style="color:var(--texto-2)">Solo por encargo · ${p.antic} ${p.antic === 1 ? 'día' : 'días'} de anticipación</span>`;
  const iso = addDays(0); const h = hoursOn(bizOf(p.biz), iso); if (!h) return `<span class="stockline" style="color:var(--texto-2)">Disponible desde ${fd(nextAvailable(p) || addDays(1)).toLowerCase()}</span>`;
  const a = avail(p.id, iso); if (a === 0) return '<span class="stockline" style="color:var(--aviso)">Agotado por hoy</span>';
  if (dayCheck(p.biz, iso, [{ pid: p.id, qty: 1 }])) { const nx = nextAvailable(p); return `<span class="stockline" style="color:var(--texto-2)">Disponible ${nx ? fd(nx).toLowerCase() : 'pronto'}</span>`; }
  return '<span class="stockline" style="color:var(--exito)">Disponible hoy</span>';
}

/* ---------- avisos flotantes y hojas ---------- */
let toastFns = {}; let toastN = 0;
function toast(msg, action) {
  const id = 't' + (++toastN); const box = $('#toasts');
  if (action) toastFns[id] = action.fn;
  box.insertAdjacentHTML('beforeend', `<div class="toast" id="${id}">${ic('check')}<span class="grow">${esc(msg)}</span>${action ? `<button data-a="toastAct" data-id="${id}">${esc(action.label)}</button>` : ''}</div>`);
  while (box.children.length > 2) box.firstElementChild.remove();
  setTimeout(() => { const t = document.getElementById(id); if (t) { t.classList.add('out'); setTimeout(() => t.remove(), 260); } delete toastFns[id]; }, action ? 5000 : 3000);
}
let sheetR = null; let sheetT = null;
function openSheet(render) { clearTimeout(sheetT); sheetR = render; $('#toasts').innerHTML = ''; const l = $('#sheetLayer'); l.hidden = false; $('#sheet').classList.remove('closing'); $('#sheet').innerHTML = '<div class="grab"></div>' + render(); setTimeout(() => $('#sheet').querySelector('button,[tabindex]')?.focus(), 50); }
function rerenderSheet() { if (sheetR && !$('#sheetLayer').hidden) $('#sheet').innerHTML = '<div class="grab"></div>' + sheetR(); }
function closeSheet(instant) { const l = $('#sheetLayer'); if (l.hidden) return; sheetR = null; if (instant) { l.hidden = true; return; } $('#sheet').classList.add('closing'); sheetT = setTimeout(() => { l.hidden = true; }, 210); }
const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button class="ibtn" data-a="closeSheet" aria-label="Cerrar">${ic('x')}</button></div>`;
function confirmSheet({ title, text, ok, okCls = 'btn-d', cancel = 'Volver', fn, onCancel }) {
  A._confirm = fn; A._cancel = onCancel;
  openSheet(() => `${sheetHead(title)}<div class="sheet-b"><p class="muted" style="font-size:15px;color:var(--texto)">${text}</p></div><div class="footer"><button class="btn btn-s" data-a="_confirmNo">${cancel}</button><button class="btn ${okCls}" data-a="_confirmOk">${ok}</button></div>`);
}
function loading(btn, ms, fn, prog) { if (!btn) return fn(); btn.classList.add('loading'); if (prog) { btn.classList.remove('loading'); btn.disabled = true; btn.innerHTML = 'Enviando…<span class="prog"></span>'; } setTimeout(fn, ms); }

/* ---------- calendario reutilizable ---------- */
function calGrid(y, m, dayInfo, selIso) {
  const first = new Date(y, m, 1); const offset = (first.getDay() + 6) % 7; const days = new Date(y, m + 1, 0).getDate();
  let h = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="dow">${d}</span>`).join('') + '<span></span>'.repeat(offset);
  for (let d = 1; d <= days; d++) { const iso = `${y}-${pad(m + 1)}-${pad(d)}`; const inf = dayInfo(iso); h += `<button class="d ${inf.cls || ''} ${iso === selIso ? 'sel' : ''} ${diffDays(iso) === 0 ? 'today' : ''}" data-a="${inf.a}" data-iso="${iso}" ${inf.off ? 'aria-disabled="true"' : ''} aria-label="${fdl(iso)}${inf.label ? ', ' + inf.label : ''}">${d}</button>`; }
  return `<div class="cal">${h}</div>`;
}
function calNav(y, m, a) { const canPrev = y > TODAY.getFullYear() || m > TODAY.getMonth(); return `<div class="cal-head"><button class="ibtn" data-a="${a}" data-d="-1" ${canPrev ? '' : 'disabled'} aria-label="Mes anterior">${ic('left')}</button><b>${cap(MONL[m])} ${y}</b><button class="ibtn" data-a="${a}" data-d="1" aria-label="Mes siguiente">${ic('right')}</button></div>`; }

/* =====================================================================
   ACCESO
   ===================================================================== */
SCR.P01 = {
  name: 'Inicio de sesión', init() { ST.f = { email: 'mayra@correo.com', pass: 'namnam123', passType: 'password' }; },
  r() {
    return `<div class="content" style="justify-content:center">
      <div style="text-align:center" class="stack"><div style="margin:0 auto;width:72px;height:72px;border-radius:20px;background:var(--canela);color:#fff;display:grid;place-items:center;font:800 26px var(--f)">ÑÑ</div>
      <h1 class="h-tit" style="font-size:28px;line-height:34px">Ñam Ñam</h1><p class="muted">Pide hoy, recoge cuando quieras</p></div>
      ${banner()}
      ${field('email', 'Correo electrónico', { type: 'email', ph: 'ejemplo@correo.com', mode: 'email', ac: 'email' })}
      ${field('pass', 'Contraseña', { type: F().passType, ph: 'Tu contraseña', eye: true, ac: 'current-password', after: '<button class="link" style="align-self:flex-end;font-size:14px" data-a="forgot">¿Olvidaste tu contraseña?</button>' })}
      <div class="stack"><button class="btn btn-p" data-a="login" data-r="c">Ingresar como cliente</button><button class="btn btn-s" data-a="login" data-r="v">Ingresar como vendedor</button></div>
      <p class="muted" style="text-align:center">¿No tienes cuenta? <button class="link" data-go="P03">Crear cuenta</button></p>
      <p class="hint" style="justify-content:center;font-size:12px">${ic('info')}Es un prototipo: ya dejamos un correo y una contraseña de prueba.</p></div>`;
  },
};
SCR.P03 = {
  name: 'Crear cuenta', init() { ST.f.rol = ST.f.rol || ''; },
  r() {
    const r = F().rol; const card = (v, t, s) => `<label class="opt ${r === v ? 'sel' : ''}" style="border:1.5px solid ${r === v ? 'var(--canela)' : 'var(--borde-fuerte)'};border-radius:12px"><input type="radio" name="rol" data-f="rol" value="${v}" ${r === v ? 'checked' : ''}><span class="grow"><b>${t}</b><span class="muted" style="display:block">${s}</span></span></label>`;
    return `${hdr('Crear cuenta')}<div class="content"><p class="lbl">Paso 1 de 2</p><h2 class="h-tit">¿Cómo usarás Ñam Ñam?</h2>
      <div class="stack">${card('c', 'Soy cliente', 'Quiero pedir tortas, postres y bebidas')}${card('v', 'Soy vendedor', 'Tengo una repostería, cafetería u otro negocio')}</div></div>
      <div class="footer"><button class="btn btn-p" data-a="regNext" ${r ? '' : 'disabled'}>Siguiente</button></div>`;
  },
};
function pwStrength(v) { let s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) s++; return s; }
function pwMeter(v) { const s = pwStrength(v); const t = ['Escribe al menos 8 caracteres', 'Débil', 'Aceptable', 'Buena', 'Muy buena'][v ? Math.max(1, s) : 0]; const cls = s <= 1 ? 'full' : s === 2 ? 'warn' : ''; return `<div class="stack" style="gap:4px" id="pwm"><div class="bar ${cls}"><i style="width:${v ? Math.max(1, s) * 25 : 0}%"></i></div><p class="hint">${t}</p></div>`; }
SCR.P04 = {
  name: 'Registro de cliente', init() { Object.assign(ST.f, { name: '', email: '', pass: '', passType: 'password', phone: '', zona: '' }); },
  r() {
    return `${hdr('Registro de cliente')}<div class="content"><p class="lbl">Paso 2 de 2</p>${banner()}
      ${field('name', 'Nombre completo', { ph: 'Ej. Mayra Jaldin', ac: 'name' })}
      ${field('email', 'Correo electrónico', { type: 'email', ph: 'ejemplo@correo.com', mode: 'email' })}
      ${field('pass', 'Contraseña', { type: F().passType, ph: 'Mínimo 8 caracteres', eye: true, after: ST.err.pass ? '' : pwMeter(F().pass || '') })}
      ${field('phone', 'Celular con WhatsApp', { type: 'tel', mode: 'numeric', ph: 'Ej. 70012345', max: 8, hint: `${ic('wa')}Cuando un negocio acepte tu pedido, te llegará el resumen por WhatsApp.` })}
</div>
      <div class="footer"><button class="btn btn-s" data-a="back">Cancelar</button><button class="btn btn-p" data-a="regClient">Crear cuenta</button></div>`;
  },
};
SCR.P05 = {
  name: 'Registro de vendedor', init() { Object.assign(ST.f, { bname: '', rubro: '', email: '', pass: '', passType: 'password', phone: '' }); },
  r() {
    const rb = F().rubro;
    return `${hdr('Registro de vendedor')}<div class="content"><p class="lbl">Paso 2 de 2</p>${banner()}
      ${field('bname', 'Nombre del negocio', { ph: 'Ej. Pastelería Dulce Hogar' })}
      <div class="field ${ST.err.rubro ? 'err' : ''}"><span class="flabel">Rubro</span><div class="chips" role="radiogroup" aria-label="Rubro">${RUBROS.map(r => `<button class="chip ${rb === r ? 'on' : ''}" role="radio" aria-checked="${rb === r}" data-a="setF" data-k="rubro" data-v="${r}">${r}</button>`).join('')}</div>${ST.err.rubro ? ferr(ST.err.rubro) : ''}</div>
      ${field('phone', 'Celular del negocio con WhatsApp', { type: 'tel', mode: 'numeric', ph: 'Ej. 70098765', max: 8, hint: `${ic('wa')}Desde este número coordinarás el pago con tus clientes.` })}
      ${field('email', 'Correo electrónico', { type: 'email', ph: 'negocio@correo.com', mode: 'email' })}
      ${field('pass', 'Contraseña', { type: F().passType, ph: 'Mínimo 8 caracteres', eye: true, after: ST.err.pass ? '' : pwMeter(F().pass || '') })}
      <p class="hint">${ic('info')}Después podrás configurar tu ubicación y horario desde tu Perfil.</p></div>
      <div class="footer"><button class="btn btn-s" data-a="back">Cancelar</button><button class="btn btn-p" data-a="regSeller">Crear cuenta</button></div>`;
  },
};

/* =====================================================================
   CLIENTE
   ===================================================================== */
SCR.P06 = {
  name: 'Inicio', init() { },
  r() {
    const cats = ['Todos', ...RUBROS.filter(r => r !== 'Otro')];
    let body;
    if (!ST.homeLoaded && ST.offline) body = empty('wifi', 'No pudimos cargar los negocios', 'Parece que no tienes conexión a internet. Revisa tu wifi o tus datos móviles y vuelve a intentar.', '<button class="btn btn-p" data-a="retryHome">Reintentar</button>');
    else if (!ST.homeLoaded) body = `<div class="bizgrid" aria-label="Cargando negocios">${'<div class="stack"><div class="sk" style="aspect-ratio:4/3"></div><div class="sk" style="height:14px;width:80%"></div><div class="sk" style="height:12px;width:55%"></div></div>'.repeat(4)}</div>`;
    else {
      const list = Object.values(ST.biz).filter(b => b.id !== 'nuevo' && (ST.homeCat === 'Todos' || b.rubro === ST.homeCat)).sort((a, b) => a.km - b.km);
      body = !list.length ? empty('store', `Aún no hay ${RUBRO_PL[ST.homeCat].toLowerCase()} cerca de ti`, 'Estamos sumando negocios nuevos. Mientras tanto, mira las otras categorías.', '<button class="btn btn-s" data-a="homeCat" data-v="Todos">Ver todos</button>') : `<div class="bizgrid">${list.map(b => { const t = todayLine(b); return `<button class="bizcard" data-go="P10" data-id="${b.id}"><div class="ph">${art(b.art)}</div><b>${esc(b.name)}</b><span class="muted">${b.rubro} · ${String(b.km).replace('.', ',')} km</span><span class="tag ${t.c}" style="align-self:flex-start">${t.t}</span></button>`; }).join('')}</div>`;
    }
    return `${hdr('Hola, ' + ST.user.first, { back: false, big: true, bell: true, cart: true })}<div class="content">
      <button class="picker" data-go="P07" style="border-radius:24px">${ic('search')}<span class="ph" style="flex:1">Busca postres o negocios</span></button>
      <div class="chips scroll" role="radiogroup" aria-label="Rubro">${cats.map(c => `<button class="chip ${ST.homeCat === c ? 'on' : ''}" role="radio" aria-checked="${ST.homeCat === c}" data-a="homeCat" data-v="${c}">${c === 'Todos' ? c : RUBRO_PL[c]}</button>`).join('')}</div>
      <h2 class="h-sec">Negocios cerca de ti</h2>${body}</div>${tabbar('P06')}`;
  },
  mount() { if (!ST.homeLoaded && !ST.offline) setTimeout(() => { ST.homeLoaded = true; if (cur().id === 'P06') rerender(); }, 900); },
};
function suggestions(q) {
  if (!q) return `<div class="stack"><p class="lbl">Búsquedas recientes</p>${ST.recent.length ? `<div class="list">${ST.recent.map((r, i) => `<div class="li" style="padding:6px 6px 6px 14px">${ic('history', 'chev')}<button class="grow" style="border:0;background:none;text-align:left;padding:8px 0" data-a="runSearch" data-q="${esc(r)}">${esc(r)}</button><button class="ibtn" data-a="delRecent" data-i="${i}" aria-label="Quitar ${esc(r)} de recientes">${ic('x')}</button></div>`).join('')}</div>` : '<p class="muted">Aún no buscaste nada.</p>'}</div>
    <div class="stack"><p class="lbl">Lo más pedido</p><div class="chips">${['Tortas de cumpleaños', 'Brownies', 'Cheesecake', 'Capuchino', 'Pizza familiar'].map(t => `<button class="chip" data-a="runSearch" data-q="${t}">${ic('trend')}${t}</button>`).join('')}</div></div>`;
  const nq = norm(q); const hl = s => { const i = norm(s).indexOf(nq); return i < 0 ? esc(s) : esc(s.slice(0, i)) + `<mark class="hl">${esc(s.slice(i, i + q.length))}</mark>` + esc(s.slice(i + q.length)); };
  const names = [...new Set(ST.products.filter(p => norm(p.name).includes(nq)).map(p => p.name))].slice(0, 5);
  const bizs = Object.values(ST.biz).filter(b => b.id !== 'nuevo' && norm(b.name).includes(nq)).slice(0, 3);
  if (!names.length && !bizs.length) return `<p class="muted">Sin sugerencias para “${esc(q)}”. Toca Buscar para ver todos los resultados.</p>`;
  return `${names.length ? `<div class="stack"><p class="lbl">Productos</p><div class="list">${names.map(n => `<button class="li" data-a="runSearch" data-q="${esc(n)}">${ic('search', 'chev')}<span class="grow">${hl(n)}</span></button>`).join('')}</div></div>` : ''}
    ${bizs.length ? `<div class="stack"><p class="lbl">Negocios</p><div class="list">${bizs.map(b => `<button class="li" data-go="P10" data-id="${b.id}"><span class="ph" style="width:36px;height:36px;border-radius:8px;overflow:hidden;flex:none">${art(b.art)}</span><span class="grow">${hl(b.name)} <span class="muted">· ${b.rubro}</span></span></button>`).join('')}</div></div>` : ''}`;
}
SCR.P07 = {
  name: 'Buscar', init(p) { ST.f.q = p.q ?? ST.search.q ?? ''; },
  r() { return `<header class="hdr"><button class="ibtn" data-a="back" aria-label="Volver">${ic('back')}</button><div class="inp-wrap" style="flex:1"><input class="inp" id="f-q" data-f="q" type="search" enterkeyhint="search" placeholder="Busca postres o negocios" value="${esc(F().q)}" style="border-radius:24px;min-height:44px" aria-label="Buscar"><button class="ibtn" data-a="clearQ" aria-label="Borrar búsqueda" ${F().q ? '' : 'hidden'} id="clearQ">${ic('x')}</button></div></header><div class="content" id="sugg">${suggestions(F().q)}</div>`; },
  mount(el) { const i = el.querySelector('#f-q'); setTimeout(() => i?.focus(), 300); },
};
SCR.P09 = {
  name: 'Resultados de búsqueda', init(p) { ST.search.q = p.q; ST.search.loading = true; },
  r() {
    const s = ST.search; const nq = norm(s.q);
    const head = `<header class="hdr"><button class="ibtn" data-a="back" aria-label="Volver">${ic('back')}</button><button class="picker" style="flex:1;border-radius:24px;min-height:44px" data-a="editSearch">${ic('search')}<span style="flex:1">${esc(s.q)}</span></button></header>`;
    const chips = `<div class="chips scroll"><button class="chip ${s.type === 'Productos' ? 'on' : ''}" data-a="sType" data-v="Productos">Productos</button><button class="chip ${s.type === 'Negocios' ? 'on' : ''}" data-a="sType" data-v="Negocios">Negocios</button>${s.type === 'Productos' ? `<button class="chip ${s.max ? 'on' : ''}" data-a="sMax" aria-pressed="${s.max}">Hasta Bs 100</button>` : ''}<button class="chip" data-a="sortSheet">${ic('arrows')}${{ cercano: 'Más cercano', barato: 'Menor precio', caro: 'Mayor precio' }[s.sort]}</button></div>`;
    if (s.loading) return `${head}<div class="content">${chips}${'<div class="row" style="gap:12px"><div class="sk" style="width:84px;height:84px;flex:none"></div><div class="stack grow" style="flex:1"><div class="sk" style="height:14px;width:70%"></div><div class="sk" style="height:12px;width:50%"></div><div class="sk" style="height:12px;width:30%"></div></div></div>'.repeat(4)}</div>`;
    let rows = [];
    if (s.type === 'Productos') {
      rows = ST.products.filter(p => ST.biz[p.biz] && p.biz !== 'nuevo' && (norm(p.name).includes(nq) || norm(p.cat).includes(nq) || (ws => ws.length > 0 && ws.every(w => norm(p.name + ' ' + p.cat).includes(w.replace(/s$/, ''))))(nq.split(' ').filter(w => w.length > 2 && !['con', 'para', 'los', 'las', 'del'].includes(w))))).filter(p => !s.max || fromPrice(p) <= 100);
      rows.sort((a, b) => s.sort === 'barato' ? fromPrice(a) - fromPrice(b) : s.sort === 'caro' ? fromPrice(b) - fromPrice(a) : bizOf(a.biz).km - bizOf(b.biz).km);
      rows = rows.map(p => `<button class="li" data-go="P11" data-id="${p.id}" style="align-items:flex-start"><span class="ph" style="width:84px;height:84px;border-radius:12px;overflow:hidden;flex:none">${art(p.art)}</span><span class="grow stack" style="gap:2px"><b>${esc(p.name)}</b><span class="muted">${esc(bizOf(p.biz).name)} · ${String(bizOf(p.biz).km).replace('.', ',')} km</span><b class="num">${p.sizes.length > 1 ? 'Desde ' : ''}${bs(fromPrice(p))}</b>${stockLine(p)}</span></button>`);
    } else {
      rows = Object.values(ST.biz).filter(b => b.id !== 'nuevo' && (norm(b.name).includes(nq) || norm(b.rubro).includes(nq) || ST.products.some(p => p.biz === b.id && norm(p.name).includes(nq)))).sort((a, b) => a.km - b.km)
        .map(b => `<button class="li" data-go="P10" data-id="${b.id}"><span class="ph" style="width:64px;height:64px;border-radius:12px;overflow:hidden;flex:none">${art(b.art)}</span><span class="grow"><b>${esc(b.name)}</b><span class="muted" style="display:block">${b.rubro} · ${String(b.km).replace('.', ',')} km</span></span>${ic('chev', 'chev')}</button>`);
    }
    const res = rows.length ? `<p class="muted"><b>${rows.length}</b> ${rows.length === 1 ? 'resultado' : 'resultados'} para “${esc(s.q)}”</p><div class="list">${rows.join('')}</div>`
      : empty('search', `No encontramos “${esc(s.q)}”`, 'Revisa cómo lo escribiste o prueba con una categoría.', `<div class="chips" style="justify-content:center">${['Tortas', 'Postres', 'Bebidas'].map(c => `<button class="chip" data-a="runSearch" data-q="${c}">${c}</button>`).join('')}</div>`);
    return `${head}<div class="content">${chips}${res}</div>`;
  },
  mount() { if (ST.search.loading) setTimeout(() => { ST.search.loading = false; if (cur().id === 'P09') rerender(); }, 550); },
};
SCR.P10 = {
  name: 'Negocio', init(p) { ST.f.bq = ''; ST.tabs.P10 = null; },
  r(p) {
    const b = bizOf(p.id); const t = todayLine(b);
    const prods = ST.products.filter(x => x.biz === b.id); const cats = bizCats(b).filter(c => prods.some(x => x.cat === c));
    const tab = ST.tabs.P10 || cats[0]; const q = norm(F().bq || '');
    const list = prods.filter(x => q ? norm(x.name).includes(q) : x.cat === tab);
    const rec = prods.filter(x => x.rec);
    const guest = ST.role === 'g';
    return `${hdr(b.name, { cart: !guest, back: !guest || ST.stack.length > 1 })}<div class="content flush">
      ${guest ? `<div style="padding:12px 16px 0;background:var(--blanco)"><div class="alert alert-i">${ic('info')}<div><b>Estás viendo el catálogo de ${esc(b.name)}</b><span class="alert-txt">Puedes mirar todo. Para hacer un pedido necesitas una cuenta.</span><span class="row" style="gap:14px;margin-top:4px"><button class="link" data-a="guestLogin">Ingresar</button><button class="link" data-a="guestSignup">Crear cuenta</button></span></div></div></div>` : ''}
      <div style="padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--blanco)">
        <div class="meta">${ic('pin')}${esc(b.addr)}${b.locs.length > 1 ? ` · y ${b.locs.length - 1} ${b.locs.length === 2 ? 'sucursal más' : 'sucursales más'}` : ''}</div>
        <div class="row" style="flex-wrap:wrap"><span class="tag ${t.c}">${t.t}</span><span class="muted">${hoursText(b)}</span></div>
        <div class="inp-wrap"><input class="inp" id="f-bq" data-f="bq" type="search" placeholder="Buscar en ${esc(b.name)}" value="${esc(F().bq || '')}" style="border-radius:24px;min-height:44px;padding-left:44px" aria-label="Buscar en el negocio"><span style="position:absolute;left:14px;top:12px;color:var(--texto-2)">${ic('search').replace('<svg', '<svg width="20" height="20"')}</span></div>
      </div>
      ${!q && rec.length ? `<section style="padding:4px 0 12px;background:var(--blanco)" aria-roledescription="carrusel" aria-label="Recomendados"><div class="between" style="padding:0 16px 8px"><p class="lbl">Recomendados</p>${rec.length > 1 ? `<div class="row" style="gap:4px"><button class="ibtn sm" data-a="car" data-d="-1" aria-label="Anterior">${ic('left')}</button><button class="ibtn sm" data-a="car" data-d="1" aria-label="Siguiente">${ic('right')}</button></div>` : ''}</div>
        <div class="carousel" id="car">${rec.map((x, i) => `<button class="slide-card" data-go="P11" data-id="${x.id}" aria-label="${i + 1} de ${rec.length}: ${esc(x.name)}"><div class="ph">${art(x.art)}${algBadges(x)}</div><div class="between" style="padding:10px 12px"><span class="stack" style="gap:0;text-align:left"><b>${esc(x.name)}</b><span class="muted">${x.sizes.length > 1 ? 'Desde ' : ''}${bs(fromPrice(x))}</span></span>${stockLine(x)}</div></button>`).join('')}</div>
        ${rec.length > 1 ? `<div class="dots" aria-hidden="true">${rec.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}</section>` : ''}
      ${q ? '' : `<div class="tabs" role="tablist" style="position:sticky;top:0;z-index:2">${cats.map(c => `<button role="tab" aria-selected="${c === tab}" class="${c === tab ? 'on' : ''}" data-a="bizTab" data-v="${c}">${c}</button>`).join('')}</div>`}
      <div style="padding:16px" class="stack-lg">
        ${q ? `<p class="muted">${list.length} ${list.length === 1 ? 'producto' : 'productos'} para “${esc(F().bq)}”</p>` : ''}
        ${list.length ? `<div class="pgrid">${list.map(pcard).join('')}</div>` : `<p class="muted">No hay productos con ese nombre en ${esc(b.name)}.</p>`}
      </div></div>`;
  },
  mount(el) { const c = el.querySelector('#car'); if (!c) return; const dots = el.querySelectorAll('.dots i'); c.addEventListener('scroll', () => { const i = Math.round(c.scrollLeft / (c.firstElementChild.offsetWidth + 12)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true }); },
};
function bizCats(b) { return [...CATS, ...b.cats.filter(c => !CATS.includes(c))]; }
function pcard(p) {
  const soldToday = p.listo && hoursOn(bizOf(p.biz), addDays(0)) && avail(p.id, addDays(0)) === 0;
  return `<div class="pcard"><button class="main" data-go="P11" data-id="${p.id}"><div class="ph">${art(p.art)}${algBadges(p)}${soldToday ? '<div class="sold-out"><span class="tag tag-warn">Agotado por hoy</span></div>' : ''}</div><span class="name">${esc(p.name)}</span><span class="price num">${p.sizes.length > 1 ? 'Desde ' : ''}${bs(fromPrice(p))}</span>${stockLine(p)}</button><button class="add-fab" data-go="P11" data-id="${p.id}" aria-label="Ver ${esc(p.name)} para agregarlo">${ic('plus')}</button></div>`;
}
SCR.P11 = {
  name: 'Detalle del producto', init(p) { const pr = prod(p.id); ST.f.size = 0; ST.f.note = ''; ST.f.qty = 1; },
  r(p) {
    const pr = prod(p.id); const b = bizOf(pr.biz); const sz = pr.sizes[F().size]; const next = nextAvailable(pr);
    const todayA = pr.listo && hoursOn(b, addDays(0)) ? avail(pr.id, addDays(0)) : null;
    return `${hdr(pr.name, { cart: ST.role !== 'g' })}<div class="content">
      <div class="hero">${art(pr.art)}${algBadges(pr)}</div>
      ${myAlg(pr).length ? `<div class="alert alert-e" role="alert">${ic('alert')}<div><b>Contiene ${myAlg(pr).join(' y ').toLowerCase()}</b><span class="alert-txt">Lo marcaste en tus alergias. Si tienes dudas, consulta al negocio antes de pedir.</span></div></div>` : ''}
      <div class="stack"><h2 class="h-tit">${esc(pr.name)}</h2><button class="link" style="align-self:flex-start;font-size:14px" data-go="P10" data-id="${b.id}">${esc(b.name)}</button><p style="margin:0">${esc(pr.desc)}</p></div>
      <div class="soft stack">
        ${pr.listo ? `<div class="meta">${ic('store')}<span><b style="color:var(--texto)">Listo en tienda</b>: para recoger o con envío, demora de 30 min a 1 hora</span></div>` : `<div class="meta">${ic('receipt')}<span><b style="color:var(--texto)">Solo por encargo</b>: ${pr.antic} ${pr.antic === 1 ? 'día' : 'días'} de anticipación</span></div>`}
        ${pr.listo ? '' : `<div class="meta">${ic('cal')}<span>${next ? `Primera fecha disponible: <b style="color:var(--texto)">${fd(next)}</b>` : 'Sin fechas disponibles por ahora'}</span></div>`}
        ${todayA === 0 ? `<div class="meta" style="color:var(--aviso)">${ic('stock')}<span>Agotado por hoy. Puedes encargarlo para otro día.</span></div>` : ''}
        ${pr.alg.length && !myAlg(pr).length ? `<div class="meta">${ic('alert')}<span>Contiene: ${pr.alg.join(', ').toLowerCase()}</span></div>` : ''}
      </div>
      ${pr.sizes.length > 1 ? `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel" style="font:600 14px/20px var(--f);margin-bottom:6px">Tamaño</legend><div class="opt-list">${pr.sizes.map((s, i) => `<label class="opt ${F().size === i ? 'sel' : ''}"><input type="radio" name="size" data-f="size" value="${i}" ${F().size === i ? 'checked' : ''}><span class="grow">${esc(s[0])}</span><b class="num">${bs(s[1])}</b></label>`).join('')}</div></fieldset>` : `<div class="between"><span class="muted">${esc(sz[0])}</span><b class="num">${bs(sz[1])}</b></div>`}
      ${field('note', 'Nota para el vendedor', { area: true, opt: true, ph: 'Ej. Escribir “Feliz cumple, Ana”', max: 80, hint: `<span id="cnt-note">${(F().note || '').length}/80</span>` })}
      </div><div class="footer" style="align-items:center">${stepper('qty', '', F().qty, 1, 20, false, 'Cantidad')}<button class="btn btn-p" style="flex:1" data-a="addCart" data-id="${pr.id}">Agregar · ${bs(sz[1] * F().qty)}</button></div>`;
  },
};
const cartLoc = () => { const b = bizOf(ST.cart.biz); return b.locs.find(l => l.id === ST.cart.loc) || b.locs[0]; };
const cartAddr = () => ST.user.addrs.find(a => a.id === ST.cart.addrId) || ST.user.addrs[0];
const locOf = o => { const b = bizOf(o.biz); return b.locs.find(l => l.id === o.loc) || b.locs[0]; };
function cartErrors() {
  const c = ST.cart, e = {};
  if (!c.name.trim()) e.cname = 'Escribe quién recogerá el pedido';
  if (!/^[67]\d{7}$/.test(c.phone)) e.cphone = 'Escribe un celular de 8 dígitos que empiece con 6 o 7';
  if (c.mode === 'domicilio' && !ST.user.addrs.some(a => a.id === c.addrId)) e.caddr = 'Elige una dirección de entrega';
  if (!c.date) e.cdate = 'Elige la fecha de retiro';
  else { const why = dayCheck(c.biz, c.date, c.items); if (why) e.cdate = why; }
  if (!c.time) e.ctime = c.date ? 'Elige una hora dentro del horario del negocio' : 'Primero elige la fecha';
  else if (c.date && !slotsFor(c.biz, c.date).includes(c.time)) e.ctime = 'Esa hora ya no está disponible. Elige otra.';
  return e;
}
SCR.P12 = {
  name: 'Carrito', init() { },
  r() {
    const c = ST.cart;
    if (!c.items.length) return `${hdr('Carrito')}<div class="content">${empty('cart', 'Tu carrito está vacío', 'Explora los negocios y agrega lo que quieras pedir.', '<button class="btn btn-p" data-a="tab" data-id="P06">Explorar negocios</button>')}</div>`;
    const b = bizOf(c.biz); const sub = c.items.reduce((a, i) => a + i.qty * i.price, 0); const need = minAntic(c.items); const e = ST.err;
    const nErr = Object.keys(e).length;
    return `${hdr('Carrito')}<div class="content">
      <p class="muted">Pedido a <button class="link" data-go="P10" data-id="${b.id}">${esc(b.name)}</button></p>
      <div class="list">${c.items.map((i, k) => { const pr = prod(i.pid); return `<div class="li" style="align-items:flex-start"><span class="ph" style="width:64px;height:64px;border-radius:10px;overflow:hidden;flex:none">${art(pr.art)}</span><span class="grow stack" style="gap:2px"><b>${esc(pr.name)}</b><span class="muted">${esc(i.size)}${i.note ? ` · “${esc(i.note)}”` : ''}</span><b class="num">${bs(i.price * i.qty)}</b></span><div class="stepper sm" role="group" aria-label="Cantidad de ${esc(pr.name)}"><button data-a="cartQty" data-id="${k}" data-d="-1" aria-label="${i.qty === 1 ? 'Quitar del carrito' : 'Quitar uno'}">${ic(i.qty === 1 ? 'trash' : 'minus')}</button><span class="v">${i.qty}</span><button data-a="cartQty" data-id="${k}" data-d="1" aria-label="Agregar uno">${ic('plus')}</button></div></div>`; }).join('')}</div>
      <div class="between"><b>Subtotal</b><b class="num">${bs(sub)}</b></div><hr class="sep">
      <h2 class="h-sec">Datos del pedido</h2>
      ${nErr ? `<div class="alert alert-e" role="alert">${ic('alert')}<div><b>Revisa ${nErr} ${nErr === 1 ? 'dato' : 'datos'} antes de continuar.</b></div></div>` : ''}
      <div class="field ${e.cname ? 'err' : ''}"><label for="c-name">Nombre de quien recoge</label><input class="inp" id="c-name" data-c="name" value="${esc(c.name)}">${e.cname ? ferr(e.cname) : '<p class="hint">Lo completamos desde tu perfil</p>'}</div>
      <div class="field ${e.cphone ? 'err' : ''}"><label for="c-phone">Celular con WhatsApp</label><input class="inp" id="c-phone" data-c="phone" inputmode="numeric" maxlength="8" value="${esc(c.phone)}">${e.cphone ? ferr(e.cphone) : `<p class="hint">${ic('wa')}Aquí te llegará el resumen cuando acepten tu pedido</p>`}</div>
      <div class="chips" role="radiogroup" aria-label="Forma de entrega"><button class="chip ${c.mode === 'local' ? 'on' : ''}" role="radio" aria-checked="${c.mode === 'local'}" data-a="cartMode" data-v="local">${ic('store')}Retiro en el local</button><button class="chip ${c.mode === 'domicilio' ? 'on' : ''}" role="radio" aria-checked="${c.mode === 'domicilio'}" data-a="cartMode" data-v="domicilio">${ic('pin')}Envío a domicilio</button></div>
      ${c.mode === 'domicilio' ? `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel" style="font:600 14px/20px var(--f);margin-bottom:6px">Dirección de entrega</legend><div class="opt-list ${e.caddr ? 'err-b' : ''}">${ST.user.addrs.map(a => `<label class="opt ${c.addrId === a.id ? 'sel' : ''}"><input type="radio" name="caddr" data-a="cartAddr" value="${a.id}" ${c.addrId === a.id ? 'checked' : ''}><span class="grow"><b>${esc(a.name || a.addr)}</b>${a.name ? `<span class="muted" style="display:block">${esc(a.addr)}</span>` : ''}</span></label>`).join('')}</div>${e.caddr ? ferr(e.caddr) : ''}<button class="link small-link" data-go="A01" data-who="c" data-from="cart">+ Otra dirección</button><p class="hint">${ic('wa')}El envío y su costo se coordinan con el negocio por WhatsApp</p></fieldset>`
        : b.locs.length > 1 ? `<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel" style="font:600 14px/20px var(--f);margin-bottom:6px">¿En qué sucursal recoges?</legend><div class="opt-list">${b.locs.map(l => `<label class="opt ${cartLoc().id === l.id ? 'sel' : ''}"><input type="radio" name="cloc" data-a="cartLoc" value="${l.id}" ${cartLoc().id === l.id ? 'checked' : ''}><span class="grow"><b>${esc(l.name)}</b><span class="muted" style="display:block">${esc(l.addr)}, ${esc(l.zona)}</span></span></label>`).join('')}</div></fieldset>` : `<p class="hint">${ic('pin')}${esc(b.addr)}, ${esc(b.zona)}</p>`}
      <div class="grid2">
        <div class="field ${e.cdate ? 'err' : ''}"><span class="flabel">Fecha de retiro</span><button class="picker" data-a="dateSheet" aria-label="Fecha de retiro: ${c.date ? fdl(c.date) : 'sin elegir'}">${c.date ? `<span>${fd(c.date)}</span>` : '<span class="ph">Elegir fecha</span>'}${ic('cal')}</button></div>
        <div class="field ${e.ctime ? 'err' : ''}"><span class="flabel">Hora de retiro</span><button class="picker" data-a="timeSheet" ${c.date ? '' : 'disabled style="background:var(--dis-bg);border-color:var(--dis-bg)"'} aria-label="Hora de retiro: ${c.time || 'sin elegir'}">${c.time ? `<span>${c.time}</span>` : `<span class="ph">${c.date ? 'Elegir hora' : 'Elige la fecha'}</span>`}${ic('clock')}</button></div>
      </div>
      ${e.cdate ? ferr(e.cdate) : ''}${e.ctime && !e.cdate ? ferr(e.ctime) : ''}
      ${need ? `<p class="hint">${ic('clock')}<span>Anticipación mínima de este pedido: <b style="color:var(--texto)">${need} ${need === 1 ? 'día' : 'días'}</b></span></p>` : ''}
      </div><div class="footer"><button class="btn btn-s" data-go="P10" data-id="${b.id}">Seguir comprando</button><button class="btn btn-p" data-a="reviewOrder">Revisar pedido</button></div>`;
  },
};
function dateSheetR() {
  const c = ST.cart; const v = ST.sheetCal; const why = v.why;
  const info = iso => { const r = dayCheck(c.biz, iso, c.items); return r ? { cls: 'off', off: true, a: 'pickDateWhy', label: 'no disponible' } : { a: 'pickDate' }; };
  return `${sheetHead('Fecha de retiro')}<div class="sheet-b">${calNav(v.y, v.m, 'sheetMonth')}${calGrid(v.y, v.m, info, c.date)}
    ${why ? `<div class="alert alert-w" role="status">${ic('info')}<div><b>${fdl(why.iso)} no está disponible</b><span class="alert-txt">${esc(why.t)}</span></div></div>` : `<p class="hint">${ic('info')}<span>Los días tachados no están disponibles; tócalos para saber por qué.</span></p>`}</div>`;
}
function timeSheetR() {
  const c = ST.cart; const sl = slotsFor(c.biz, c.date); const h = hoursOn(bizOf(c.biz), c.date);
  const grp = [['Mañana', s => toMin(s) < 720], ['Tarde', s => toMin(s) >= 720 && toMin(s) < 1140], ['Noche', s => toMin(s) >= 1140]];
  return `${sheetHead('Hora de retiro')}<div class="sheet-b"><p class="muted">${fdl(c.date)} · ${esc(bizOf(c.biz).name)} atiende de ${h[0]} a ${h[1]}</p>
    ${grp.map(([g, f]) => { const s = sl.filter(f); return s.length ? `<div class="stack"><p class="lbl">${g}</p><div class="slots">${s.map(t => `<button class="chip ${c.time === t ? 'on' : ''}" data-a="pickTime" data-v="${t}">${t}</button>`).join('')}</div></div>` : ''; }).join('')}</div>`;
}
SCR.P14 = {
  name: 'Resumen del pedido',
  r() {
    const c = ST.cart; const b = bizOf(c.biz); const sub = c.items.reduce((a, i) => a + i.qty * i.price, 0);
    return `${hdr('Resumen del pedido')}<div class="content">${banner()}<div><p class="lbl">Revisa antes de enviar</p><h2 class="h-tit">${esc(b.name)}</h2></div>
      <div class="list">${c.items.map(i => `<div class="li" style="align-items:flex-start"><span class="grow"><span>${i.qty} × ${esc(prod(i.pid).name)}${prod(i.pid).sizes.length > 1 ? ` (${esc(i.size.split(' (')[0])})` : ''}</span>${i.note ? `<span class="muted" style="display:block">Nota: “${esc(i.note)}”</span>` : ''}</span><span class="num">${bs(i.qty * i.price)}</span></div>`).join('')}<div class="li"><b class="grow">Total</b><b class="num">${bs(sub)}</b></div></div>
      <div class="soft stack"><div class="meta" style="color:var(--texto)">${ic('user')}Recoge: <b>${esc(c.name)}</b></div><div class="meta" style="color:var(--texto)">${ic('wa')}WhatsApp: ${esc(c.phone)}</div><div class="meta" style="color:var(--texto)">${ic(c.mode === 'local' ? 'store' : 'pin')}${c.mode === 'local' ? `Retiro en ${esc(cartLoc().name)} · ${esc(cartLoc().addr)}` : `Envío a ${cartAddr().name ? esc(cartAddr().name) + ': ' : ''}${esc(cartAddr().addr)} · costo a coordinar`}</div><div class="meta" style="color:var(--texto)">${ic('cal')}${fdl(c.date)} · ${c.time}</div></div>
      <p class="hint">${ic('info')}<span>Esto es una solicitud: ${esc(b.name)} tiene ${EXPIRE_H} horas para aceptarla. Si la acepta, te llegará el resumen por WhatsApp para coordinar el pago.</span></p></div>
      <div class="footer"><button class="btn btn-s" data-a="back">Atrás</button><button class="btn btn-p" data-a="sendOrder">${ST.banner ? 'Reintentar envío' : 'Enviar pedido'}</button></div>`;
  },
};
SCR.P15 = {
  name: 'Pedido enviado',
  r(p) { const o = order(p.id); const b = bizOf(o.biz); return `<div class="content"><div class="success">${checkSvg}<h1 class="h-tit" style="font-size:26px">¡Pedido enviado!</h1><p class="muted" style="font-size:15px">${esc(b.name)} revisará tu pedido. Te avisaremos cuando lo acepte o lo rechace. Si no responde en ${EXPIRE_H} horas, la solicitud vence y podrás pedir en otro negocio.</p>${tagOf('pendiente')}<p class="muted">Pedido N.° ${o.id} · ${fd(o.date)} · ${o.time}</p></div></div><div class="footer col"><button class="btn btn-p" data-a="tab" data-id="P16">Ver mis pedidos</button><button class="btn btn-s" data-a="tab" data-id="P06">Volver al inicio</button></div>`; },
};
function orderCard(o, seller) {
  const b = bizOf(o.biz);
  return `<button class="card tap" data-go="${seller ? 'P30' : 'P19'}" data-id="${o.id}"><div class="between"><b>${seller ? `Pedido N.° ${o.id} · ${esc(o.client)}` : esc(b.name)}</b>${o.unread && (seller ? o.status === 'pendiente' : true) ? '<span class="unread" aria-label="Nuevo"></span>' : ''}</div><span class="muted">${seller ? '' : `Pedido N.° ${o.id} · `}${esc(itemsLine(o))}</span><div class="between"><span class="meta">${ic('cal')}${seller ? 'Retiro: ' : ''}${fd(o.date)} · ${o.time}</span>${tagOf(o.status)}</div>${o.status === 'pendiente' && o.sentAt ? `<span class="meta" style="color:var(--info)">${ic('clock')}${expiresIn(o)}${seller ? ' si no respondes' : ''}</span>` : ''}</button>`;
}
SCR.P16 = {
  name: 'Mis pedidos',
  r() {
    const tabs = ['Todos', 'Pendientes', 'En curso', 'Terminados']; const t = ST.tabs.P16;
    const f = { Todos: () => true, Pendientes: o => o.status === 'pendiente', 'En curso': o => o.status === 'aceptado' || o.status === 'listo', Terminados: o => !active(o) }[t];
    const rank = o => active(o) ? 0 : 1;
    const list = myOrders().filter(f).sort((a, b) => rank(a) - rank(b) || (rank(a) ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
    const emptyTxt = { Todos: ['Aún no hiciste pedidos', 'Cuando envíes tu primer pedido aparecerá aquí con su estado.'], Pendientes: ['No tienes pedidos pendientes', 'Aquí verás los pedidos que esperan la respuesta del negocio.'], 'En curso': ['No tienes pedidos en curso', 'Cuando un negocio acepte tu pedido lo verás aquí hasta que lo recojas.'], Terminados: ['Aún no tienes pedidos terminados', 'Aquí verás los pedidos entregados, rechazados, cancelados o vencidos.'] }[t];
    return `${hdr('Mis pedidos', { back: false, big: true, bell: true, cart: true })}<div class="tabs" role="tablist">${tabs.map(x => `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''}" data-a="ordTab" data-v="${x}">${x}</button>`).join('')}</div>
      <div class="content">${list.length ? list.map(o => orderCard(o)).join('') : empty('receipt', emptyTxt[0], emptyTxt[1], t === 'Todos' ? '<button class="btn btn-p" data-a="tab" data-id="P06">Explorar negocios</button>' : '')}</div>${tabbar('P16')}`;
  },
};
SCR.P17 = {
  name: 'Notificaciones',
  r() {
    const seller = ST.role === 'v'; const list = seller ? ST.snotifs.filter(n => order(n.oid)?.biz === ST.sellerBiz) : ST.notifs;
    const txt = n => { const o = order(n.oid); const b = bizOf(o.biz);
      if (n.kind === 'nuevo') return [`Nuevo pedido N.° ${o.id} · ${o.client}`, `${itemsLine(o)} · Retiro: ${fd(o.date)} ${o.time}`, 'Revisar pedido', 'P30'];
      if (n.kind === 'cancelado') return [`Pedido N.° ${o.id} cancelado`, `${o.client} canceló su pedido. Los productos volvieron a tu stock.`, 'Ver pedido', 'P30'];
      if (n.kind === 'aceptado') return [`Pedido N.° ${o.id} · ${b.name}`, 'Tu pedido fue aceptado. Te enviamos el resumen por WhatsApp para coordinar el pago.', 'Ver pedido', 'P19'];
      if (n.kind === 'listo') return [`Pedido N.° ${o.id} · ${b.name}`, `¡Tu pedido está listo! Puedes recogerlo ${fd(o.date).toLowerCase()} a las ${o.time}.`, 'Ver pedido', 'P19'];
      if (n.kind === 'vencido') return [`Pedido N.° ${o.id} · ${b.name}`, `${b.name} no respondió a tiempo y tu solicitud venció. Puedes pedirlo en otro negocio.`, 'Buscar otro negocio', 'P07'];
      return [`Pedido N.° ${o.id} · ${b.name}`, `No pudieron aceptar tu pedido. Motivo: “${o.reason}”.`, 'Buscar otro negocio', 'P07']; };
    return `${hdr('Notificaciones')}<div class="content">${list.length ? list.map(n => { const [t, s, l, g] = txt(n); const o = order(n.oid); return `<div class="card stack" style="gap:6px;${n.read ? '' : 'border-color:var(--canela)'}"><div class="between"><b>${esc(t)}</b>${tagOf(o.status)}</div><p class="muted" style="color:var(--texto)">${esc(s)}</p><div class="between"><span class="muted" style="font-size:12px">${n.when}</span><button class="link" data-a="openNotif" data-id="${o.id}" data-g="${g}">${l}</button></div></div>`; }).join('') : empty('bell', 'No tienes notificaciones', seller ? 'Aquí te avisaremos cuando llegue un pedido nuevo.' : 'Aquí te avisaremos cuando un negocio responda tu pedido.')}</div>`;
  },
  mount() { setTimeout(() => { (ST.role === 'v' ? ST.snotifs : ST.notifs).forEach(n => n.read = true); }, 600); },
};
SCR.P19 = {
  name: 'Detalle del pedido (cliente)',
  init(p) { const o = order(p.id); if (o) o.unread = false; },
  r(p) {
    const o = order(p.id); const b = bizOf(o.biz);
    const box = { pendiente: `<div class="alert alert-i">${ic('clock')}<div><b>Esperando respuesta · ${expiresIn(o).toLowerCase()}</b><span class="alert-txt">${esc(b.name)} tiene ${EXPIRE_H} horas para responder. Si no lo hace, la solicitud vence y te avisamos.</span></div></div>`,
      listo: `<div class="alert alert-s">${ic('check')}<div><b>¡Tu pedido está listo!</b><span class="alert-txt">${o.mode === 'local' ? `Recógelo ${fd(o.date).toLowerCase()} a las ${o.time} en ${esc(locOf(o).name)} (${esc(locOf(o).addr)}).` : `Coordina la entrega con ${esc(b.name)} por WhatsApp.`}</span></div></div>`,
      entregado: `<div class="alert alert-n">${ic('check')}<div><b>Recogiste este pedido</b><span class="alert-txt">¡Gracias por pedir en ${esc(b.name)}!</span></div></div>`,
      vencido: `<div class="alert alert-n">${ic('clock')}<div><b>La solicitud venció</b><span class="alert-txt">${esc(b.name)} no respondió en ${EXPIRE_H} horas. No se te cobró nada; puedes pedirlo en otro negocio.</span></div></div>`,
      aceptado: `<div class="alert alert-s">${ic('check')}<div><b>${esc(b.name)} aceptó tu pedido</b><span class="alert-txt">Te enviamos el resumen por WhatsApp al ${esc(ST.user.phone)}. Por ahí coordinas el pago y cualquier detalle.</span></div></div>`,
      rechazado: `<div class="alert alert-n">${ic('info')}<div><b>No pudieron aceptar tu pedido</b><span class="alert-txt">Motivo: “${esc(o.reason)}”${o.msg ? `<br>Mensaje: “${esc(o.msg)}”` : ''}</span></div></div>`,
      cancelado: `<div class="alert alert-n">${ic('info')}<div><b>Cancelaste esta solicitud</b></div></div>` }[o.status];
    const tl = [`<div class="tl done"><div class="b"><i></i></div><p><b>Enviado</b><br>${o.sent}</p></div>`];
    if (o.status === 'pendiente') tl.push(`<div class="tl now"><div class="b"><i></i></div><p><b>Esperando respuesta</b></p></div>`);
    const past = ['aceptado', 'listo', 'entregado'];
    if (past.includes(o.status)) tl.push(`<div class="tl done"><div class="b"><i></i></div><p><b>Aceptado</b><br>${o.accepted || ''} · resumen enviado por WhatsApp</p></div>`);
    if (o.status === 'aceptado') tl.push(`<div class="tl now"><div class="b"><i></i></div><p><b>En preparación</b><br>Te avisamos cuando esté listo</p></div>`);
    if (['listo', 'entregado'].includes(o.status)) tl.push(`<div class="tl done"><div class="b"><i></i></div><p><b>Listo para recoger</b>${o.ready ? '<br>' + o.ready : ''}</p></div>`);
    if (['rechazado', 'cancelado', 'vencido'].includes(o.status)) tl.push(`<div class="tl x"><div class="b"><i></i></div><p><b>${{ rechazado: 'Rechazado', cancelado: 'Cancelado', vencido: 'Venció sin respuesta' }[o.status]}</b></p></div>`);
    else tl.push(`<div class="tl ${o.status === 'entregado' ? 'done' : o.status === 'listo' ? 'now' : ''}"><div class="b"><i></i></div><p><b>${o.status === 'entregado' ? 'Recogido' : 'Recoger'}</b><br>${fdl(o.date)} · ${o.time}</p></div>`);
    const wa = `<a class="btn btn-p" href="${waLink(b.phone, waToBiz(o))}" target="_blank" rel="noopener">${ic('wa')}Escribir al negocio por WhatsApp</a>`;
    const other = `<button class="btn btn-p" data-a="runSearch" data-q="${esc(prod(o.items[0].pid).name)}">Buscar otro negocio</button>`;
    const foot = { pendiente: `<button class="btn btn-do" data-a="cancelOrder" data-id="${o.id}">Cancelar solicitud</button>`, aceptado: wa, listo: wa,
      rechazado: other, vencido: other, entregado: `<button class="btn btn-s" data-a="tab" data-id="P06">Volver al inicio</button>`, cancelado: `<button class="btn btn-s" data-a="tab" data-id="P06">Volver al inicio</button>` }[o.status];
    const note = o.status === 'aceptado' || o.status === 'listo' ? `<p class="hint">${ic('info')}<span>Un pedido aceptado ya no se puede cancelar desde la app. Si necesitas un cambio, escríbele al negocio.</span></p>` : '';
    return `${hdr('Pedido N.° ' + o.id)}<div class="content"><div class="between"><h2 class="h-sec">${esc(b.name)}</h2>${tagOf(o.status)}</div>${box}
      <div class="list">${o.items.map(i => `<div class="li"><span class="grow">${i.qty} × ${esc(prod(i.pid).name)}${i.note ? `<span class="muted" style="display:block">Nota: “${esc(i.note)}”</span>` : ''}</span><span class="num">${bs(i.qty * i.price)}</span></div>`).join('')}<div class="li"><b class="grow">Total</b><b class="num">${bs(total(o))}</b></div></div>
      <div class="meta">${ic('cal')}${fdl(o.date)} · ${o.time} · ${o.mode === 'local' ? 'Retiro en el local' : 'Envío a domicilio (se coordina por WhatsApp)'}</div>
      <div class="stack"><h3 class="h-sec" style="font-size:16px">Estado</h3><div class="timeline">${tl.join('')}</div></div>${note}</div><div class="footer">${foot}</div>`;
  },
};
SCR.P21 = {
  name: 'Perfil (cliente)', init() { const u = ST.user; Object.assign(ST.f, { pname: u.name, pemail: u.email, pphone: u.phone }); },
  r() {
    const u = ST.user; const f = F(); const dirty = f.pname !== u.name || f.pemail !== u.email || f.pphone !== u.phone;
    return `${hdr('Perfil', { back: false, big: true })}<div class="content"><div class="row" style="gap:14px"><div style="width:56px;height:56px;border-radius:50%;background:var(--caramelo);display:grid;place-items:center;font-weight:800;color:var(--canela)">${esc(u.name.split(' ').map(x => x[0]).join('').slice(0, 2))}</div><div><b style="font-size:18px">${esc(u.name)}</b><p class="muted">Cliente</p></div></div>
      <div class="stack"><h2 class="h-sec" style="font-size:16px">Mis datos</h2>
      ${field('pname', 'Nombre completo')}${field('pemail', 'Correo electrónico', { type: 'email' })}${field('pphone', 'Celular con WhatsApp', { mode: 'numeric', max: 8, hint: `${ic('wa')}Aquí te llegan los resúmenes de tus pedidos aceptados` })}
      <button class="btn btn-p" data-a="saveProfile" ${dirty ? '' : 'disabled'} id="saveP">Guardar cambios</button></div><hr class="sep">
      <div class="stack"><h2 class="h-sec" style="font-size:16px">Mis direcciones</h2><p class="muted">Para los pedidos con envío a domicilio.</p>
        ${addrList(u.addrs, 'c')}<button class="btn btn-s" data-go="A01" data-who="c">${ic('plus')}Agregar dirección</button></div><hr class="sep">
      <div class="stack"><h2 class="h-sec" style="font-size:16px">Mis alergias</h2><p class="muted">Te avisamos si un producto contiene algo de esto.</p>
        <div class="chips">${ALG.map(a => `<button class="chip ${u.alg.includes(a) ? 'on' : ''}" aria-pressed="${u.alg.includes(a)}" data-a="togMyAlg" data-v="${a}">${u.alg.includes(a) ? ic('check') : ''}${a}</button>`).join('')}</div></div><hr class="sep">
      <button class="btn btn-g" data-a="logout">${ic('logout')}Cerrar sesión</button></div>${tabbar('P21')}`;
  },
};
function addrList(list, who) { return `<div class="list">${list.map(a => `<button class="li" data-go="A01" data-who="${who}" data-id="${a.id}"><span class="li-ic">${ic(who === 'v' ? 'store' : a.name === 'Casa' ? 'home' : 'pin')}</span><span class="grow"><b>${esc(a.name || a.addr)}</b>${a.name || a.ref ? `<span class="muted" style="display:block">${[a.name ? esc(a.addr) : '', a.ref ? 'Ref.: ' + esc(a.ref) : ''].filter(Boolean).join(' · ')}</span>` : ''}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div>`; }
/* Editor de dirección o sucursal, compartido por clientes (who 'c') y vendedores (who 'v'). */
const STREETS_H = [[20, 'Calle Jordán'], [32, 'Av. América'], [44, 'Calle Sucre']], STREETS_V = [[24, 'Calle Beni'], [52, 'Calle Potosí'], [80, 'Calle Oruro']];
function addrFromPin(pin) {
  const x = pin[0], y = pin[1] * .62; const near = (list, v) => list.reduce((a, s2) => Math.abs(s2[0] - v) < Math.abs(a[0] - v) ? s2 : a);
  const h = near(STREETS_H, y), v = near(STREETS_V, x); const dh = Math.abs(h[0] - y), dv = Math.abs(v[0] - x);
  if (dh < 3 && dv < 3) return `${h[1]} esq. ${v[1]}`;
  return dh <= dv ? `${h[1]} ${Math.round(x * 12) + 100}` : `${v[1]} ${Math.round(y * 20) + 100}`;
}
const ANAMES = ['Casa', 'Trabajo'];
SCR.A01 = {
  name: 'Dirección',
  init(p) { const list = p.who === 'v' ? sbiz().locs : ST.user.addrs; const a = list.find(x => x.id === p.id); Object.assign(ST.f, a ? { aname: a.name, addr: a.addr, ref: a.ref, pin: [...a.pin], customName: !!a.name && !ANAMES.includes(a.name) } : { aname: '', addr: addrFromPin([50, 46]), ref: '', pin: [50, 46], customName: false }); },
  r(p) {
    const v = p.who === 'v'; const f = F(); const list = v ? sbiz().locs : ST.user.addrs; const editing = !!p.id; const e = ST.err;
    return `${hdr(editing ? (v ? 'Editar sucursal' : 'Editar dirección') : (v ? 'Nueva sucursal' : 'Nueva dirección'))}<div class="content">
      <div class="field"><span class="flabel">Toca el mapa en ${v ? 'la puerta de tu local' : 'tu puerta'}</span><div class="map" data-a="movePin" role="button" aria-label="Toca el mapa para mover el marcador">${MAP}<span class="pin" style="left:${f.pin[0]}%;top:${f.pin[1]}%">${ic('pin').replace('fill="none"', 'fill="currentColor"').replace('<svg', '<svg width="34" height="34" stroke="#fff"')}</span></div>
        <div class="meta" style="color:var(--texto);margin-top:8px">${ic('pin')}<span id="addrTxt"><b>${esc(f.addr)}</b></span></div></div>
      ${v ? field('aname', 'Nombre de la sucursal', { ph: 'Ej. Sucursal Norte', max: 30 })
        : `<div class="field"><span class="flabel">Nombre <span class="opt">(opcional)</span></span><div class="chips">${ANAMES.map(q => `<button class="chip ${!f.customName && f.aname === q ? 'on' : ''}" aria-pressed="${!f.customName && f.aname === q}" data-a="pickName" data-v="${q}">${!f.customName && f.aname === q ? ic('check') : ''}${q}</button>`).join('')}<button class="chip ${f.customName ? 'on' : ''}" aria-pressed="${!!f.customName}" data-a="pickName" data-v="+">${ic('plus')}Otro</button></div>
          ${f.customName ? `<input class="inp" id="f-aname" data-f="aname" placeholder="Escribe el nombre, ej. Casa de mi mamá" value="${esc(f.aname)}" maxlength="30" aria-label="Nombre de la dirección">` : ''}<p class="hint">Si no le pones nombre, la mostramos con la dirección.</p></div>`}
      ${field('ref', 'Referencia', { opt: true, ph: v ? 'Ej. Portón café, al lado de la farmacia' : 'Ej. Puerta verde, segundo piso', max: 80 })}
      ${editing && list.length > 1 ? `<button class="btn btn-do" data-a="delAddr" data-who="${p.who}" data-id="${p.id}">${ic('trash')}${v ? 'Eliminar sucursal' : 'Eliminar dirección'}</button>` : ''}</div>
      <div class="footer"><button class="btn btn-s" data-a="back">Cancelar</button><button class="btn btn-p" data-a="saveAddr" data-who="${p.who}" data-id="${p.id || ''}">Guardar</button></div>`;
  },
};

/* =====================================================================
   VENDEDOR
   ===================================================================== */
SCR.P28 = {
  name: 'Pedidos recibidos',
  r() {
    const b = sbiz(); const all = bizOrders();
    if (!all.length) { const hasP = ST.products.some(p => p.biz === b.id); return `${hdr(b.name, { back: false, bell: true })}<div class="content">${empty('receipt', 'Aún no tienes pedidos', hasP ? 'Comparte el enlace de tu negocio para que tus clientes te encuentren. Cuando te hagan un pedido, aparecerá aquí.' : 'Cuando un cliente te haga un pedido, aparecerá aquí. Primero crea tu catálogo para que te encuentren.', hasP ? '<button class="btn btn-p" data-go="P25">Compartir mi negocio</button>' : '<button class="btn btn-p" data-a="tab" data-id="P26">Crear mi catálogo</button>')}</div>${tabbar('P28')}`; }
    const tabs = ['Pendientes', 'Por entregar', 'Historial']; const t = tabs.includes(ST.tabs.P28) ? ST.tabs.P28 : 'Pendientes';
    const F28 = { Pendientes: o => o.status === 'pendiente', 'Por entregar': o => o.status === 'aceptado' || o.status === 'listo', Historial: o => !active(o) };
    const cnt = x => all.filter(F28[x]).length;
    const list = all.filter(F28[t]).sort((a, c) => t === 'Historial' ? (c.date + c.time).localeCompare(a.date + a.time) : (a.date + a.time).localeCompare(c.date + c.time));
    const today = all.filter(o => o.date === addDays(0) && (o.status === 'aceptado' || o.status === 'listo')).length;
    return `${hdr(b.name, { back: false, bell: true })}<div class="tabs" role="tablist">${tabs.map(x => `<button role="tab" aria-selected="${x === t}" class="${x === t ? 'on' : ''}" data-a="sOrdTab" data-v="${x}">${x}${x === 'Historial' ? '' : ` <span class="cnt">${cnt(x)}</span>`}</button>`).join('')}</div>
      <div class="content">${t === 'Pendientes' && today ? `<div class="alert alert-i">${ic('cal')}<div><b>Hoy tienes ${today} ${today === 1 ? 'pedido' : 'pedidos'} por entregar</b><button class="link" data-a="sOrdTab" data-v="Por entregar">Ver pedidos de hoy</button></div></div>` : ''}
      ${list.length ? list.map(o => orderCard(o, true)).join('') : empty('receipt', { Pendientes: 'No tienes solicitudes pendientes', 'Por entregar': 'No tienes pedidos por entregar', Historial: 'Tu historial está vacío' }[t], t === 'Pendientes' ? 'Respondiste todas las solicitudes. Te avisaremos cuando llegue una nueva.' : 'Aquí aparecerán cuando los tengas.')}
      ${t === 'Pendientes' ? `<p class="muted">Tienes ${EXPIRE_H} horas para responder cada solicitud. Las aceptadas se agregan a tu <button class="link" data-a="tab" data-id="P37">Calendario</button>.</p>` : ''}</div>${tabbar('P28')}`;
  },
};
SCR.P30 = {
  name: 'Detalle del pedido (vendedor)', init(p) { const o = order(p.id); if (o) o.unread = false; },
  r(p) {
    const o = order(p.id); const b = sbiz(); const nDay = ordersOn(b.id, o.date, o.id);
    const stockInfo = o.items.filter(i => usesStockOn(i.pid, o.date)).map(i => { const a = avail(i.pid, o.date); return `<div class="meta" style="color:var(--texto)">${ic('stock')}<span>${esc(prod(i.pid).name)}: ${o.status === 'pendiente' || o.status === 'aceptado' ? `quedan <b>${a}</b> de ${stockTotal(i.pid, o.date)} contando este pedido` : `${a} disponibles ese día`}</span></div>`; }).join('');
    const foot = o.status === 'pendiente' ? `<div class="footer col">${ST.banner ? banner() : ''}<button class="btn btn-p" data-a="acceptOrder" data-id="${o.id}">${ic('check')}Aceptar pedido</button><button class="btn btn-do" data-go="P35" data-id="${o.id}">Rechazar pedido</button></div>`
      : o.status === 'aceptado' ? `<div class="footer col">${ST.banner ? banner() : ''}<button class="btn btn-p" data-a="markReady" data-id="${o.id}">${ic('check')}Marcar como listo</button><a class="btn btn-s" href="${waLink(phoneOf(o.client), waSummary(o))}" target="_blank" rel="noopener">${ic('wa')}Escribir a ${esc(o.client.split(' ')[0])} por WhatsApp</a></div>`
      : o.status === 'listo' ? `<div class="footer col"><button class="btn btn-p" data-a="markDone" data-id="${o.id}">${ic('check')}Marcar como entregado</button><a class="btn btn-s" href="${waLink(phoneOf(o.client), waReady(o))}" target="_blank" rel="noopener">${ic('wa')}Escribir a ${esc(o.client.split(' ')[0])} por WhatsApp</a></div>` : '';
    return `${hdr('Pedido N.° ' + o.id)}<div class="content"><div class="between"><div><h2 class="h-sec">${esc(o.client)}</h2><p class="muted">Recibido ${o.sent.toLowerCase()}</p></div>${tagOf(o.status)}</div>
      ${o.status === 'rechazado' ? `<div class="alert alert-n">${ic('info')}<div><b>Rechazaste este pedido</b><span class="alert-txt">Motivo: “${esc(o.reason)}”</span></div></div>` : ''}${o.status === 'cancelado' ? `<div class="alert alert-n">${ic('info')}<div><b>El cliente canceló esta solicitud</b><span class="alert-txt">Los productos volvieron a tu stock.</span></div></div>` : ''}${o.status === 'vencido' ? `<div class="alert alert-n">${ic('clock')}<div><b>Esta solicitud venció</b><span class="alert-txt">No respondiste en ${EXPIRE_H} horas y el cliente fue avisado.</span></div></div>` : ''}${o.status === 'pendiente' ? `<div class="alert alert-i">${ic('clock')}<div><b>${expiresIn(o)}</b><span class="alert-txt">Si no respondes, la solicitud vence y se libera el stock.</span></div></div>` : ''}${o.status === 'listo' ? `<div class="alert alert-s">${ic('check')}<div><b>Le avisamos a ${esc(o.client.split(' ')[0])} que su pedido está listo</b><span class="alert-txt">Cuando lo recoja, márcalo como entregado.</span></div></div>` : ''}
      <div class="soft stack"><div class="meta" style="color:var(--texto)">${ic('cal')}Retiro: <b>${fdl(o.date)} · ${o.time}</b></div><div class="meta" style="color:var(--texto)">${ic(o.mode === 'local' ? 'store' : 'pin')}${o.mode === 'local' ? 'Retiro en el local' : 'Envío a domicilio'}</div><div class="meta" style="color:var(--texto)">${ic('wa')}WhatsApp: ${esc(phoneOf(o.client))}</div></div>
      <div class="list">${o.items.map(i => `<div class="li" style="align-items:flex-start"><span class="grow">${i.qty} × ${esc(prod(i.pid).name)}${prod(i.pid).sizes.length > 1 ? ` (${esc(i.size.split(' (')[0])})` : ''}${i.note ? `<span class="muted" style="display:block">Nota: “${esc(i.note)}”</span>` : ''}</span><span class="num">${bs(i.qty * i.price)}</span></div>`).join('')}<div class="li"><b class="grow">Total</b><b class="num">${bs(total(o))}</b></div></div>
      ${o.status === 'pendiente' ? `<div class="stack"><h3 class="h-sec" style="font-size:16px">Ese día</h3>${stockInfo}<div class="meta" style="color:var(--texto)">${ic('cal')}<span>Ya tienes <b>${nDay}</b> ${nDay === 1 ? 'pedido' : 'pedidos'} para ese día</span><button class="link" data-a="seeCal" data-iso="${o.date}">Ver calendario</button></div></div>` : ''}
      ${o.status === 'pendiente' ? `<p class="hint">${ic('wa')}<span>Al aceptar, le llega a ${esc(o.client.split(' ')[0])} el resumen del pedido por WhatsApp para coordinar el pago.</span></p>` : ''}</div>${foot}`;
  },
};
SCR.P31 = {
  name: 'Pedido aceptado (vendedor)',
  r(p) { const o = order(p.id); const first = o.client.split(' ')[0];
    return `<div class="content"><div class="success" style="flex:none;padding-top:32px">${checkSvg}<h1 class="h-tit">Pedido aceptado</h1><p class="muted" style="font-size:15px">Queda en tu calendario el <b style="color:var(--texto)">${fd(o.date).toLowerCase()} a las ${o.time}</b> y le enviamos a ${esc(o.client)} este resumen por WhatsApp:</p></div>
      <div style="background:#E7F4EC;border-radius:14px;padding:12px"><div class="bub them" style="max-width:100%;white-space:pre-line;font-size:14px">${esc(waSummary(o))}<small>Enviado ${nowHM()} ✓✓</small></div></div>
      <p class="hint">${ic('info')}<span>Coordinen el pago${o.mode === 'local' ? '' : ' y el envío'} por WhatsApp. Ñam Ñam no cobra ni procesa pagos. Cuando el pedido esté listo, márcalo en Pedidos y le avisamos.</span></p></div>
      <div class="footer col"><a class="btn btn-p" href="${waLink(phoneOf(o.client), waSummary(o))}" target="_blank" rel="noopener">${ic('wa')}Abrir WhatsApp con ${esc(first)}</a><button class="btn btn-s" data-a="tab" data-id="P28">Volver a pedidos</button></div>`; },
};
SCR.P35 = {
  name: 'Rechazar pedido', init() { ST.f.motivo = ''; ST.f.rmsg = ''; },
  r(p) { const o = order(p.id); const e = ST.err.motivo;
    return `${hdr('Rechazar pedido')}<div class="content"><p class="muted">Pedido N.° ${o.id} · ${esc(o.client)} · ${fd(o.date)} ${o.time}</p>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font:600 14px/20px var(--f);margin-bottom:6px">Motivo del rechazo</legend><div class="opt-list ${e ? 'err-b' : ''}">${MOTIVOS.map(m => `<label class="opt ${F().motivo === m ? 'sel' : ''}"><input type="radio" name="motivo" data-f="motivo" value="${m}" ${F().motivo === m ? 'checked' : ''}><span class="grow">${m}</span></label>`).join('')}</div>${e ? ferr(e) : ''}</fieldset>
      ${field('rmsg', `Mensaje para ${esc(o.client.split(' ')[0])}`, { area: true, opt: true, ph: 'Ej. “Puedo hacerla para el lunes si te sirve”', max: 160 })}
      <p class="hint">${ic('info')}<span>${esc(o.client.split(' ')[0])} verá el motivo en sus notificaciones y los productos vuelven a tu stock.</span></p></div>
      <div class="footer"><button class="btn btn-s" data-a="back">Cancelar</button><button class="btn btn-d" data-a="rejectOrder" data-id="${o.id}">Rechazar pedido</button></div>`; },
};
SCR.P37 = {
  name: 'Calendario',
  r(p) {
    const b = sbiz(); const c = ST.cal; const sel = c.sel; const fromOrder = p && p.back;
    const info = iso => { const n = ordersOn(b.id, iso); const h = hoursOn(b, iso); const cls = !h ? 'closed' : n ? 'has' : ''; return { cls, a: 'calSel', label: !h ? 'cerrado' : n ? `${n} pedidos` : '' }; };
    const day = bizOrders().filter(o => o.date === sel && active(o)).sort((a, x) => a.time.localeCompare(x.time)); const h = hoursOn(b, sel); const n = day.length;
    const special = sel in b.exc; const normal = b.week[dayOf(sel).getDay()]; const future = diffDays(sel) >= 0;
    const hoursLine = h ? `${ic('clock')}<span>${special ? 'Horario especial' : 'Atiendes'}: <b>${h[0]} a ${h[1]}</b></span>` : `${ic('info')}<span><b>Cerrado</b>${special ? ' (día especial)' : ' según tu horario fijo'}</span>`;
    const quick = !future ? '' : h
      ? `<div class="grid2"><button class="btn btn-s btn-sm" data-a="dayHours" data-iso="${sel}">Cambiar horario</button><button class="btn btn-s btn-sm" data-a="dayClose" data-iso="${sel}">Cerrar este día</button></div>${special ? `<button class="link" style="align-self:flex-start" data-a="dayReset" data-iso="${sel}">Volver al horario normal (${normal ? normal.join(' a ') : 'cerrado'})</button>` : ''}`
      : `<div class="grid2"><button class="btn btn-s btn-sm" data-a="${special && normal ? 'dayReset' : 'dayHours'}" data-iso="${sel}">${ic('check')}Abrir este día</button><button class="btn btn-s btn-sm" data-go="S02">${ic('cal')}Horario fijo</button></div>`;
    return `${fromOrder ? hdr('Calendario', { back: false, sub: `Desde el pedido N.° ${p.back}` }) : hdr('Calendario', { back: false, big: true })}<div class="content">${calNav(c.y, c.m, 'calMonth')}${calGrid(c.y, c.m, info, sel)}
      <div class="legend"><span><i style="background:var(--exito)"></i>Con pedidos</span><span style="color:#8C7F78">12 Cerrado</span></div><hr class="sep">
      <div class="between"><h2 class="h-sec" style="font-size:16px">${fdl(sel)}</h2>${h ? `<span class="muted num">${n} ${n === 1 ? 'pedido' : 'pedidos'}</span>` : ''}</div>
      <div class="soft stack"><div class="meta" style="color:var(--texto)">${hoursLine}</div>${quick}</div>
      ${day.length ? `<div class="list">${day.map(o => `<button class="li" data-go="P30" data-id="${o.id}"><b class="num" style="width:48px">${o.time}</b><span class="grow"><span>${esc(itemsLine(o))}</span><span class="muted" style="display:block">${esc(o.client)}</span></span>${tagOf(o.status)}</button>`).join('')}</div>` : h ? '<p class="muted">No tienes pedidos para este día.</p>' : ''}</div>
      ${fromOrder ? `<div class="footer"><button class="btn btn-s" data-a="back">${ic('back')}Volver al pedido N.° ${p.back}</button></div>` : tabbar('P37')}`;
  },
};
function dayHoursR() {
  const v = ST.sheetCal; const b = sbiz(); const normal = b.week[dayOf(v.iso).getDay()]; const bad = toMin(v.h[0]) >= toMin(v.h[1]); const n = ordersOn(b.id, v.iso);
  const sel = (k, val) => `<select class="inp" data-exh="${k}" aria-label="${k ? 'Hasta' : 'Desde'}">${HOURS.map(t => `<option ${t === val ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `${sheetHead('Horario de este día')}<div class="sheet-b"><p class="muted"><b style="color:var(--texto)">${fdl(v.iso)}</b>. Solo cambia este día; tu horario fijo de los ${DOWL[dayOf(v.iso).getDay()]} (${normal ? normal.join(' a ') : 'cerrado'}) sigue igual.</p>
    <div class="grid2"><div class="field"><span class="flabel">Abre</span>${sel(0, v.h[0])}</div><div class="field"><span class="flabel">Cierra</span>${sel(1, v.h[1])}</div></div>${bad ? ferr('La hora de cierre debe ser después de la de apertura') : ''}
    ${n ? `<p class="hint" style="color:var(--aviso)">${ic('alert')}<span>Tienes ${n} ${n === 1 ? 'pedido' : 'pedidos'} ese día. Si alguno queda fuera del horario, avísale por WhatsApp.</span></p>` : ''}</div>
    <div class="footer"><button class="btn btn-s" data-a="closeSheet">Cancelar</button><button class="btn btn-p" data-a="saveDayHours" ${bad ? 'disabled' : ''}>Guardar horario</button></div>`;
}
const fdA = iso => diffDays(iso) === 0 ? 'hoy' : diffDays(iso) === 1 ? 'mañana' : 'el ' + fd(iso).toLowerCase().replace(/\.$/, '');
function restoreExc(b, iso, prev) { if (prev === undefined) delete b.exc[iso]; else b.exc[iso] = prev; if (cur().id === 'P37') rerender(); }
const prodSnap = () => { const f = F(); return JSON.stringify([f.foto, f.cat, f.pname, f.pdesc, f.sizes, f.listo, f.antic, f.daily, f.alg, f.rec]); };
const kindLong = p => p.listo ? `Listo: ${p.daily} por día · Encargo: ${p.antic} ${p.antic === 1 ? 'día' : 'días'}` : `Solo por encargo · ${p.antic} ${p.antic === 1 ? 'día' : 'días'}`;
SCR.P26 = {
  name: 'Catálogo',
  r() {
    const b = sbiz(); const ps = ST.products.filter(p => p.biz === b.id);
    if (!ps.length) return `${hdr('Catálogo', { back: false, big: true })}<div class="content">${empty('box', 'Crea tu catálogo', 'Agrega al menos un producto con foto y precio para que los clientes puedan pedirte.', '<button class="btn btn-p" data-go="P23">Agregar producto</button>')}</div>${tabbar('P26')}`;
    const all = bizCats(b); const cats = [...all, ...new Set(ps.map(p => p.cat).filter(c => !all.includes(c)))].filter(c => ps.some(p => p.cat === c));
    return `${hdr('Catálogo', { back: false, big: true })}<div class="content">      ${cats.map(c => `<div class="stack"><div class="between"><h2 class="h-sec">${esc(c)} <span class="muted">(${ps.filter(p => p.cat === c).length})</span></h2><button class="ibtn add-cat" data-go="P23" data-cat="${esc(c)}" aria-label="Agregar producto en ${esc(c)}">${ic('plus')}</button></div><div class="list">${ps.filter(p => p.cat === c).map(p => `<button class="li" data-a="prodSheet" data-id="${p.id}"><span class="ph" style="width:52px;height:52px;border-radius:10px;overflow:hidden;flex:none">${art(p.art)}</span><span class="grow"><b>${esc(p.name)}</b><span class="muted" style="display:block">${p.sizes.length > 1 ? 'Desde ' : ''}${bs(fromPrice(p))} · ${kindLong(p)}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div></div>`).join('')}
      <button class="btn btn-g" style="align-self:flex-start" data-go="P23">${ic('plus')}Agregar producto</button></div>${tabbar('P26')}`;
  },
};
SCR.P22 = SCR.P26;
const FOTO = { Tortas: 'vainilla', Postres: 'cheesecake', Bebidas: 'juice', Salados: 'empanada' };
SCR.P23 = {
  name: 'Agregar producto',
  init(p) { const x = p.id && prod(p.id); const cat = p.cat || ''; Object.assign(ST.f, x ? { editId: x.id, foto: x.art, cat: x.cat, pname: x.name, pdesc: x.desc || '', sizes: x.sizes.map(z => [z[0], String(z[1])]), listo: !!x.listo, encargo: true, antic: x.antic || 1, daily: x.daily || 10, alg: [...x.alg], rec: !!x.rec } : { editId: null, foto: '', cat, pname: '', pdesc: '', sizes: [['', '']], listo: false, encargo: true, antic: 2, daily: 10, alg: [], rec: false }); ST.f.snap = prodSnap(); },
  r() {
    const f = F(); const e = ST.err; const n = Object.keys(e).length;
    return `${hdr(F().editId ? 'Editar producto' : 'Agregar producto')}<div class="content">
      ${n ? `<div class="alert alert-e" role="alert">${ic('alert')}<div><b>Faltan datos obligatorios.</b><span class="alert-txt">Revisa los campos marcados; lo que escribiste no se borró.</span></div></div>` : ''}
      <div class="field ${e.foto ? 'err' : ''}"><span class="flabel">Foto del producto</span><div class="row" style="gap:14px"><button class="ph" data-a="pickPhoto" style="width:96px;height:96px;border-radius:12px;overflow:hidden;border:2px dashed ${e.foto ? 'var(--error)' : 'var(--borde-fuerte)'};background:var(--blanco);display:grid;place-items:center;padding:0;flex:none" aria-label="${f.foto ? 'Cambiar foto' : 'Subir foto'}">${f.foto ? art(f.foto) : `<span style="display:flex;flex-direction:column;align-items:center;font-size:12px;font-weight:600;color:var(--texto-2)">${ic('camera').replace('<svg', '<svg width="24" height="24"')}Subir foto</span>`}</button><p class="muted">${f.foto ? 'Toca la foto para cambiarla.' : 'Una foto clara ayuda al cliente a decidir.'}</p></div>${e.foto ? ferr(e.foto) : ''}</div>
      <div class="field ${e.cat ? 'err' : ''}"><span class="flabel">Categoría</span><button class="picker" id="f-cat" data-a="catSheet" aria-haspopup="dialog">${f.cat ? `<span>${esc(f.cat)}</span>` : '<span class="ph">Busca o elige una categoría</span>'}${ic('search')}</button>${e.cat ? ferr(e.cat) : '<p class="hint">Si no está la que necesitas, puedes crearla.</p>'}</div>
      ${field('pname', 'Nombre del producto', { ph: 'Ej. Torta de vainilla', max: 40 })}
      ${field('pdesc', 'Descripción', { area: true, ph: 'Ingredientes, relleno, cobertura', max: 120, hint: `<span id="cnt-pdesc">${f.pdesc.length}/120</span>` })}
      <div class="field"><span class="flabel">Tamaños y precios</span>${f.sizes.map((s, i) => `<div class="grid2" style="grid-template-columns:1fr 110px auto;align-items:start"><div class="field ${e['sz' + i] ? 'err' : ''}"><input class="inp" id="sz-${i}" data-sz="${i}" data-k="0" placeholder="${i ? 'Ej. Grande' : 'Ej. Mediana o Unidad'}" value="${esc(s[0])}" aria-label="Tamaño ${i + 1}">${e['sz' + i] ? ferr(e['sz' + i]) : ''}</div><div class="field ${e['pr' + i] ? 'err' : ''}"><div class="inp-wrap"><span style="position:absolute;left:12px;top:13px;color:var(--texto-2);font-weight:600">Bs</span><input class="inp" id="pr-${i}" data-sz="${i}" data-k="1" inputmode="numeric" placeholder="0" value="${esc(s[1])}" style="padding-left:40px;padding-right:12px" aria-label="Precio del tamaño ${i + 1}"></div>${e['pr' + i] ? ferr(e['pr' + i]) : ''}</div>${f.sizes.length > 1 ? `<button class="ibtn" data-a="delSize" data-i="${i}" aria-label="Quitar tamaño">${ic('trash')}</button>` : '<span></span>'}</div>`).join('')}<button class="btn btn-g" style="align-self:flex-start" data-a="addSize" ${f.sizes.length >= 4 ? 'disabled' : ''}>${ic('plus')}Agregar otro tamaño</button></div>
      <div class="card stack"><div class="between"><div><b style="font-size:14px">Anticipación para encargos</b><p class="hint">Todos tus productos se pueden encargar. El cliente lo pide con ${f.antic} ${f.antic === 1 ? 'día' : 'días'} o más.</p></div>${stepper('antic', '', f.antic, 1, 15, false, 'Días de anticipación')}</div><hr class="sep">
        <label class="between" style="cursor:pointer"><span><b style="font-size:14px">También lo tengo listo en tienda</b><span class="hint" style="display:block">Para vender el mismo día, con unidades por día</span></span><span class="switch"><input type="checkbox" data-f="listo" ${f.listo ? 'checked' : ''} aria-label="También lo tengo listo en tienda"><span></span></span></label>
        ${f.listo ? `<div class="between"><div><b style="font-size:14px">Unidades listas por día</b><p class="hint">Lo cambias por fecha en Stock.</p></div>${stepper('daily', '', f.daily, 1, 200, false, 'Unidades por día')}</div>` : ''}</div>
      <div class="field"><span class="flabel">Alérgenos que contiene <span class="opt">(se muestran sobre la foto)</span></span><div class="chips">${ALG.map(a => `<button class="chip ${f.alg.includes(a) ? 'on' : ''}" aria-pressed="${f.alg.includes(a)}" data-a="togAlg" data-v="${a}">${f.alg.includes(a) ? ic('check') : ''}${a}</button>`).join('')}</div></div>
      <label class="between" style="cursor:pointer"><span><b style="font-size:14px">Mostrar en Recomendados</b><span class="hint" style="display:block">Aparece arriba en tu negocio</span></span><span class="switch"><input type="checkbox" data-f="rec" ${f.rec ? 'checked' : ''} aria-label="Mostrar en Recomendados"><span></span></span></label>
      </div><div class="footer"><button class="btn btn-s" data-a="cancelProduct">Cancelar</button><button class="btn btn-p" data-a="saveProduct">${F().editId ? 'Guardar cambios' : 'Guardar producto'}</button></div>`;
  },
};
SCR.P25 = {
  name: 'Compartir catálogo',
  r() { const b = sbiz(); const url = `namnam.app/${b.slug}`; const fromProfile = ST.stack.length > 1;
    const msg = `¡Hola! Mira el catálogo de ${b.name} en Ñam Ñam y haz tu pedido aquí: https://${url}`;
    return `${fromProfile ? hdr('Compartir mi catálogo') : ''}<div class="content"><div class="success" ${fromProfile ? 'style="padding-top:8px"' : ''}>${fromProfile ? '' : checkSvg}<h1 class="h-tit">${fromProfile ? 'Tu enlace' : 'Tu negocio ya está publicado'}</h1><p class="muted" style="font-size:15px">Cuando un cliente te pida por WhatsApp, mándale este enlace: abre directo tu catálogo.</p>
      <div class="between card" style="width:100%"><span class="num">${url}</span><button class="btn btn-g" data-a="copyLink" data-v="${url}" id="copyBtn">${ic('copy')}Copiar</button></div>
      <p class="hint" style="text-align:left">${ic('info')}<span>Cualquiera puede ver tu catálogo con el enlace. Para pedir, le pedimos crear su cuenta con su nombre y WhatsApp.</span></p></div></div>
      <div class="footer col"><a class="btn btn-p" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('wa')}Compartir por WhatsApp</a>${fromProfile ? '' : '<button class="btn btn-s" data-a="tab" data-id="P28">Ir a mis pedidos</button>'}</div>`; },
};
SCR.S01 = {
  name: 'Stock',
  r() {
    const b = sbiz(); const ps = ST.products.filter(p => p.biz === b.id && p.listo); const sel = ST.stockDay; const nEnc = ST.products.filter(p => p.biz === b.id && !p.listo).length;
    if (!ps.length && !nEnc) return `${hdr('Stock', { back: false, big: true })}<div class="content">${empty('stock', 'Aún no tienes productos', 'Agrega productos a tu catálogo para manejar su stock por día.', '<button class="btn btn-p" data-go="P23">Agregar producto</button>')}</div>${tabbar('S01')}`;
    const days = Array.from({ length: 14 }, (_, i) => addDays(i)); const h = hoursOn(b, sel);
    return `${hdr('Stock', { back: false, big: true })}<div class="content">
      <div class="daystrip" role="radiogroup" aria-label="Día">${days.map(d => { const dd = dayOf(d); const hh = hoursOn(b, d); const full = false; return `<button class="dayc ${d === sel ? 'on' : ''} ${!hh ? 'closed' : ''} ${full ? 'full' : ''}" role="radio" aria-checked="${d === sel}" data-a="stockDay" data-iso="${d}" aria-label="${fdl(d)}${!hh ? ', cerrado' : full ? ', lleno' : ''}"><small>${diffDays(d) === 0 ? 'Hoy' : DOW[dd.getDay()]}</small><b>${dd.getDate()}</b><i></i></button>`; }).join('')}</div>
      <div class="card stack"><div class="between"><b>${fdl(sel)}</b>${!h ? '<span class="tag tag-rej">Cerrado</span>' : ''}</div>
        ${h ? `<p class="hint">Cada pedido descuenta del stock de su día. Si vendes algo en tienda, baja el número o márcalo como agotado.</p>` : `<p class="hint">Según tu horario no atiendes este día, así que los clientes no pueden elegirlo. <button class="link" data-go="S02">Cambiar horario</button></p>`}</div>
      ${h && ps.length ? `<div class="between"><h2 class="h-sec" style="font-size:16px">Productos listos</h2></div>` : ''}
      ${h ? bizCats(b).filter(c => ps.some(p => p.cat === c)).map(c => `<div class="stack"><p class="lbl">${c}</p><div class="list">${ps.filter(p => p.cat === c).map(p => { const t = stockTotal(p.id, sel), r = reserved(p.id, sel), a = Math.max(0, t - r); const late = false;
        return `<div class="stock-row"><div class="ph">${art(p.art)}</div><div class="grow stack" style="gap:2px"><b style="font-size:15px">${esc(p.name)}</b><span class="muted">Pedidos: ${r} · ${a === 0 ? '<span class="tag tag-warn">Agotado</span>' : `Quedan <b style="color:var(--texto)">${a}</b>`}</span>${late ? `<span class="hint" style="font-size:12px">Por su anticipación de ${p.antic} ${p.antic === 1 ? 'día' : 'días'}, ya no se puede pedir para este día</span>` : `<button class="link" style="align-self:flex-start;font-size:13px" data-a="${a === 0 ? 'restock' : 'soldOut'}" data-id="${p.id}">${a === 0 ? 'Volver a habilitar' : 'Marcar agotado'}</button>`}</div>${stepper('stockQty', p.id, t, r, 300, true, 'Stock de ' + p.name)}</div>`; }).join('')}</div></div>`).join('') : ''}
      ${h && nEnc ? `<p class="hint">${ic('info')}<span>Tus ${nEnc} productos por encargo no llevan stock: solo piden anticipación, y tú decides si aceptas cada pedido.</span></p>` : ''}
      </div>${tabbar('S01')}`;
  },
};
SCR.P27 = {
  name: 'Perfil del negocio',
  r() { const b = sbiz(); const row = (go, icn, t, s) => `<button class="li" data-go="${go}"><span class="li-ic">${ic(icn)}</span><span class="grow"><b>${t}</b><span class="muted" style="display:block">${s}</span></span>${ic('chev', 'chev')}</button>`;
    const nExc = Object.keys(b.exc).filter(d => diffDays(d) >= 0).length;
 return `${hdr('Perfil del negocio', { back: false, big: true })}<div class="content"><button class="hero biz-photo" data-go="S05" style="aspect-ratio:16/7" aria-label="Cambiar foto del negocio">${art(b.art)}<span class="photo-btn">${ic('camera')}Cambiar foto</span></button><div><h2 class="h-tit">${esc(b.name)}</h2><p class="muted">${b.rubro} · namnam.app/${b.slug}</p></div>
      <div class="list">${row('S05', 'store', 'Datos del negocio', `${esc(b.rubro)} · WhatsApp ${esc(b.phone)}`)}${row('S04', 'pin', b.locs.length > 1 ? 'Sucursales' : 'Ubicación', b.locs.map(l => esc(l.name)).join(' · '))}${row('S02', 'clock', 'Horario de atención', hoursText(b) + (nExc ? ` · ${nExc} ${nExc === 1 ? 'día especial' : 'días especiales'}` : ''))}${row('P25', 'share', 'Compartir mi catálogo', `namnam.app/${b.slug}`)}</div>
      <button class="btn btn-g" data-a="logout">${ic('logout')}Cerrar sesión</button></div>${tabbar('P27')}`; },
};
SCR.S02 = {
  name: 'Horario de atención', init() { const b = sbiz(); ST.draft = { week: clone(b.week), exc: clone(b.exc) }; },
  r() {
    const b = sbiz(); const d = ST.draft; const dirty = JSON.stringify(d.week) !== JSON.stringify(b.week) || JSON.stringify(d.exc) !== JSON.stringify(b.exc); const e = ST.err;
    const sel = (day, k, v, dis) => `<select class="inp" style="min-height:40px;padding:6px 32px 6px 10px;width:96px;background-position:right 6px center" data-wk="${day}" data-k="${k}" ${dis ? 'disabled' : ''} aria-label="${k ? 'Hasta' : 'Desde'} el ${DOWL[day]}">${HOURS.map(t => `<option ${t === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    const exc = Object.keys(d.exc).filter(x => diffDays(x) >= 0).sort();
    return `${hdr('Horario de atención')}<div class="content"><p class="muted">Este es tu horario fijo. Los clientes solo pueden elegir días y horas dentro de él.</p>
      <div class="list">${[1, 2, 3, 4, 5, 6, 0].map(day => { const h = d.week[day]; return `<div class="li" style="flex-wrap:wrap;gap:10px"><label class="row" style="flex:1;min-width:120px;cursor:pointer"><span class="switch"><input type="checkbox" data-a="togDay" data-day="${day}" ${h ? 'checked' : ''} aria-label="Atiendo el ${DOWL[day]}"><span></span></span><b style="font-size:15px">${cap(DOWL[day])}</b></label>${h ? `<div class="row">${sel(day, 0, h[0])}<span class="muted">a</span>${sel(day, 1, h[1])}</div>` : '<span class="muted">Cerrado</span>'}${e['wk' + day] ? `<div style="width:100%">${ferr(e['wk' + day])}</div>` : ''}</div>`; }).join('')}</div>
      <div class="stack"><h2 class="h-sec" style="font-size:16px">Días especiales</h2><p class="muted">¿Un día atiendes media jornada, más horas o no abres? Agrégalo aquí y los clientes solo podrán pedir en ese horario.</p>
      ${exc.length ? `<div class="list">${exc.map(x => { const n = ordersOn(b.id, x); return `<div class="li"><span class="li-ic">${ic('cal')}</span><span class="grow"><b>${fdl(x)}</b><span class="muted" style="display:block">${d.exc[x] ? `Horario especial: ${d.exc[x][0]} a ${d.exc[x][1]}` : 'Cerrado todo el día'}</span>${n ? `<span class="hint" style="color:var(--aviso)">${ic('alert')}Tienes ${n} ${n === 1 ? 'pedido' : 'pedidos'} ese día. Avísales por WhatsApp.</span>` : ''}</span><button class="ibtn" data-a="delExc" data-iso="${x}" aria-label="Quitar día especial">${ic('trash')}</button></div>`; }).join('')}</div>` : ''}
      <button class="btn btn-s" data-a="excSheet">${ic('plus')}Agregar día especial</button></div></div>
      <div class="footer"><button class="btn btn-p" data-a="saveHours" ${dirty ? '' : 'disabled'}>Guardar cambios</button></div>`;
  },
};
function excSheetR() {
  const v = ST.sheetCal; const b = sbiz();
  const info = iso => diffDays(iso) < 0 ? { cls: 'off', off: true, a: 'noop' } : { a: 'excDate', cls: ST.draft.exc[iso] !== undefined ? 'has' : '' };
  const sel = (k, val) => `<select class="inp" data-exh="${k}" aria-label="${k ? 'Hasta' : 'Desde'}">${HOURS.map(t => `<option ${t === val ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `${sheetHead('Agregar día especial')}<div class="sheet-b">${calNav(v.y, v.m, 'sheetMonth')}${calGrid(v.y, v.m, info, v.iso)}
    ${v.iso ? `<p class="muted"><b style="color:var(--texto)">${fdl(v.iso)}</b> · horario normal: ${(b.week[dayOf(v.iso).getDay()] || ['Cerrado']).join(' a ')}</p>
    <label class="between card" style="cursor:pointer;padding:12px 14px"><span><b style="font-size:15px">${v.closed ? 'Cerrado ese día' : 'Atiendo ese día'}</b><span class="hint" style="display:block">${v.closed ? 'Nadie podrá pedir para ese día' : 'Elige a qué hora abres y cierras'}</span></span><span class="switch"><input type="checkbox" data-a="excOpen" ${v.closed ? '' : 'checked'} aria-label="Atiendo ese día"><span></span></span></label>
    ${!v.closed ? `<div class="grid2"><div class="field"><span class="flabel">Abre</span>${sel(0, v.h[0])}</div><div class="field"><span class="flabel">Cierra</span>${sel(1, v.h[1])}</div></div>${toMin(v.h[0]) >= toMin(v.h[1]) ? ferr('La hora de cierre debe ser después de la de apertura') : ''}` : ''}` : '<p class="hint">Elige el día en el calendario.</p>'}
    </div><div class="footer"><button class="btn btn-s" data-a="closeSheet">Cancelar</button><button class="btn btn-p" data-a="saveExc" ${v.iso && (v.closed || toMin(v.h[0]) < toMin(v.h[1])) ? '' : 'disabled'}>Guardar día</button></div>`;
}
const MAP = `<svg viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="62" fill="#F3ECE2"/><rect x="62" y="6" width="22" height="16" rx="2" fill="#D8E9CF"/><text x="73" y="16" font-size="3" text-anchor="middle" fill="#4E6B45">Parque</text><g stroke="#FFFFFF" stroke-width="4"><path d="M0 20H100M0 44H100M24 0V62M52 0V62M80 0V62"/></g><g stroke="#F2D9A8" stroke-width="5"><path d="M0 32H100"/></g><text x="4" y="30.5" font-size="2.6" fill="#7A5B2A">Av. América</text><text x="4" y="18.6" font-size="2.2" fill="#8C7A6E">Calle Jordán</text><text x="4" y="42.6" font-size="2.2" fill="#8C7A6E">Calle Sucre</text><text x="82" y="9" font-size="2.4" fill="#8C7A6E" transform="rotate(90 82 9)">Calle Oruro</text><text x="26" y="9" font-size="2.4" fill="#8C7A6E" transform="rotate(90 26 9)">Calle Beni</text><text x="54" y="9" font-size="2.4" fill="#8C7A6E" transform="rotate(90 54 9)">Calle Potosí</text></svg>`;
SCR.S04 = {
  name: 'Sucursales',
  r() { const b = sbiz();
    return `${hdr('Sucursales')}<div class="content"><p class="muted">Los clientes eligen en cuál recoger su pedido. Ponles un nombre fácil de reconocer.</p>${addrList(b.locs, 'v')}
      <button class="btn btn-s" data-go="A01" data-who="v">${ic('plus')}Agregar sucursal</button></div>`; },
};
SCR.S05 = {
  name: 'Datos del negocio', init() { const b = sbiz(); Object.assign(ST.f, { bname: b.name, rubro: b.rubro, bphone: b.phone, bart: b.art }); },
  r() { const b = sbiz(); const f = F(); const dirty = f.bname !== b.name || f.rubro !== b.rubro || f.bphone !== b.phone || f.bart !== b.art;
    return `${hdr('Datos del negocio')}<div class="content"><div class="field"><span class="flabel">Foto o logo del negocio</span><button class="hero biz-photo" data-a="pickBizPhoto" style="aspect-ratio:16/7" aria-label="Cambiar foto del negocio">${art(f.bart)}<span class="photo-btn">${ic('camera')}Cambiar foto</span></button><p class="hint">Es lo primero que ven los clientes en el inicio y en tu catálogo.</p></div>${field('bname', 'Nombre del negocio')}${selectF('rubro', 'Rubro', RUBROS)}${field('bphone', 'Celular con WhatsApp', { mode: 'numeric', max: 8, hint: `${ic('wa')}Desde este número coordinas el pago con tus clientes` })}</div>
      <div class="footer"><button class="btn btn-p" data-a="saveBizData" ${dirty ? '' : 'disabled'}>Guardar cambios</button></div>`; },
};

/* =====================================================================
   ACCIONES
   ===================================================================== */
const emailOk = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v);
const A = {
  back, noop() { }, closeSheet: () => closeSheet(), _confirmOk() { const f = A._confirm; closeSheet(); f && f(); }, _confirmNo() { const f = A._cancel; closeSheet(true); if (f) f(); else { $('#sheetLayer').hidden = true; } },
  toastAct(d) { const f = toastFns[d.id]; const t = document.getElementById(d.id); t && t.remove(); f && f(); },
  tab(d) { if (d.id === 'P16' || d.id === 'P28') ST.tabs[d.id] = d.id === 'P16' ? 'Todos' : 'Pendientes'; root(d.id); },
  eye(d) { F().passType = F().passType === 'password' ? 'text' : 'password'; rerender(); },
  forgot() { toast('Te enviamos un enlace a tu correo para cambiar tu contraseña.'); },
  login(d, btn) {
    const f = F(); const e = {};
    if (!f.email) e.email = 'Escribe tu correo electrónico'; else if (!emailOk(f.email)) e.email = 'Escribe un correo válido, por ejemplo nombre@correo.com';
    if (!f.pass) e.pass = 'Escribe tu contraseña';
    ST.err = e;
    if (Object.keys(e).length) { ST.banner = { title: 'No pudimos ingresar.', text: 'Revisa los campos marcados.' }; rerender(); return; }
    if (ST.offline) { ST.banner = { title: 'Sin conexión a internet.', text: 'Revisa tu wifi o tus datos móviles y vuelve a intentar.' }; rerender(); return; }
    loading(btn, 800, () => { ST.role = d.r; if (d.r === 'c') clientHome(); else root('P28'); });
  },
  regNext() { go(F().rol === 'v' ? 'P05' : 'P04'); },
  setF(d) { F()[d.k] = d.v; delete ST.err[d.k]; rerender(); },
  regClient(d, btn) {
    const f = F(), e = {};
    if (f.name.trim().split(/\s+/).length < 2) e.name = 'Escribe tu nombre y apellido';
    if (!emailOk(f.email)) e.email = 'Escribe un correo válido, por ejemplo nombre@correo.com';
    if (f.pass.length < 8) e.pass = 'Usa al menos 8 caracteres';
    if (!/^[67]\d{7}$/.test(f.phone)) e.phone = 'Escribe un celular de 8 dígitos que empiece con 6 o 7';
    ST.err = e; if (Object.keys(e).length) { rerender(); return; }
    loading(btn, 900, () => { const name = f.name.trim().replace(/\s+/g, ' '); ST.user = { name, first: name.split(' ')[0], email: f.email, phone: f.phone, zona: 'Centro' }; ST.clients[name] = f.phone; ST.cart.name = name; ST.cart.phone = f.phone; ST.role = 'c'; clientHome(); toast(`Tu cuenta está lista. ¡Bienvenida, ${ST.user.first}!`); });
  },
  regSeller(d, btn) {
    const f = F(), e = {};
    if (f.bname.trim().length < 3) e.bname = 'Escribe el nombre de tu negocio';
    if (!f.rubro) e.rubro = 'Elige el rubro de tu negocio';
    if (!/^[67]\d{7}$/.test(f.phone)) e.phone = 'Escribe un celular de 8 dígitos que empiece con 6 o 7';
    if (!emailOk(f.email)) e.email = 'Escribe un correo válido, por ejemplo negocio@correo.com';
    if (f.pass.length < 8) e.pass = 'Usa al menos 8 caracteres';
    ST.err = e; if (Object.keys(e).length) { rerender(); return; }
    loading(btn, 900, () => { makeNewBiz(f.bname.trim(), f.rubro, f.phone); ST.role = 'v'; root('P26'); toast('Tu cuenta está lista. Agrega tu primer producto.'); });
  },
  homeCat(d) { ST.homeCat = d.v; rerender(); },
  retryHome() { if (ST.offline) { toast('Seguimos sin conexión. Revisa tu wifi o tus datos.'); return; } ST.homeLoaded = false; rerender(); mount($('#vp .scr:not(.leaving)')); },
  clearQ() { F().q = ''; $('#f-q').value = ''; $('#sugg').innerHTML = suggestions(''); $('#clearQ').hidden = true; $('#f-q').focus(); },
  runSearch(d) { const q = d.q.trim(); if (!q) return; ST.recent = [q, ...ST.recent.filter(r => r !== q)].slice(0, 4); ST.search.type = Object.values(ST.biz).some(b => norm(b.name) === norm(q)) ? 'Negocios' : 'Productos'; if (cur().id === 'P07') replace('P09', { q }); else go('P09', { q }); },
  delRecent(d) { ST.recent.splice(+d.i, 1); $('#sugg').innerHTML = suggestions(F().q); },
  editSearch() { const q = ST.search.q; ST.stack.pop(); go('P07', { q }); },
  sType(d) { ST.search.type = d.v; rerender(); }, sMax() { ST.search.max = !ST.search.max; rerender(); },
  sortSheet() { openSheet(() => `${sheetHead('Ordenar por')}<div class="sheet-b"><div class="opt-list">${[['cercano', 'Más cercano'], ['barato', 'Menor precio'], ['caro', 'Mayor precio']].map(([k, l]) => `<label class="opt ${ST.search.sort === k ? 'sel' : ''}"><input type="radio" name="sort" data-a="setSort" value="${k}" ${ST.search.sort === k ? 'checked' : ''}><span class="grow">${l}</span></label>`).join('')}</div></div>`); },
  setSort(d, el) { ST.search.sort = el.value; closeSheet(); rerender(); },
  bizTab(d) { ST.tabs.P10 = d.v; rerender(); },
  qty(d) { F().qty = Math.max(1, Math.min(20, F().qty + +d.d)); rerender(); },
  quickAdd(d, btn) { const p = prod(d.id); if (p.sizes.length > 1) { go('P11', { id: p.id }); return; } addToCart(p, 0, 1, ''); },
  addCart(d) { addToCart(prod(d.id), F().size, F().qty, (F().note || '').trim()); },
  cartQty(d) {
    const c = ST.cart; const i = c.items[+d.id]; const nq = i.qty + +d.d; delete ST.err.cdate;
    if (nq <= 0) { const removed = c.items.splice(+d.id, 1)[0]; const idx = +d.id; const prevBiz = c.biz; if (!c.items.length) c.biz = null; rerender(); bumpCart(); toast(`Quitaste ${prod(removed.pid).name}`, { label: 'Deshacer', fn: () => { c.biz = prevBiz; c.items.splice(idx, 0, removed); if (cur().id === 'P12') rerender(); } }); return; }
    i.qty = Math.min(20, nq); rerender();
  },
  cartMode(d) { ST.cart.mode = d.v; rerender(); },
  dateSheet() { const c = ST.cart; const base = c.date ? dayOf(c.date) : dayOf(addDays(minAntic(c.items))); ST.sheetCal = { y: base.getFullYear(), m: base.getMonth(), why: null }; openSheet(dateSheetR); },
  sheetMonth(d) { const v = ST.sheetCal; v.m += +d.d; if (v.m < 0) { v.m = 11; v.y--; } if (v.m > 11) { v.m = 0; v.y++; } v.why = null; rerenderSheet(); },
  pickDateWhy(d) { ST.sheetCal.why = { iso: d.iso, t: dayCheck(ST.cart.biz, d.iso, ST.cart.items) }; rerenderSheet(); },
  pickDate(d) { const c = ST.cart; c.date = d.iso; if (c.time && !slotsFor(c.biz, c.date).includes(c.time)) c.time = null; delete ST.err.cdate; delete ST.err.ctime; closeSheet(); rerender(); if (!c.time) setTimeout(A.timeSheet, 260); },
  timeSheet() { if (!ST.cart.date) return; openSheet(timeSheetR); },
  pickTime(d) { ST.cart.time = d.v; delete ST.err.ctime; closeSheet(); rerender(); },
  reviewOrder() { const e = cartErrors(); ST.err = e; if (Object.keys(e).length) { rerender(); $('#vp .scr:not(.leaving) .content').scrollTo({ top: 400, behavior: 'smooth' }); return; } go('P14'); },
  sendOrder(d, btn) {
    if (ST.offline) { ST.banner = { title: 'No pudimos enviar tu pedido porque no hay conexión.', text: 'Tu carrito sigue guardado. Revisa tu wifi o tus datos móviles y toca Reintentar envío.' }; rerender(); return; }
    const e = cartErrors(); if (Object.keys(e).length) { ST.err = e; back(); return; }
    loading(btn, 1300, () => {
      const c = ST.cart; const o = { id: ST.nextId++, biz: c.biz, client: ST.user.name, items: c.items.map(i => ({ ...i })), date: c.date, time: c.time, mode: c.mode, loc: cartLoc().id, addr: c.mode === 'domicilio' ? `${cartAddr().addr}${cartAddr().ref ? ' (' + cartAddr().ref + ')' : ''}` : '', status: 'pendiente', sent: 'Hoy, ' + nowHM(), sentAt: Date.now(), unread: true };
      ST.clients[ST.user.name] = c.phone; ST.orders.push(o); ST.snotifs.unshift({ oid: o.id, kind: 'nuevo', when: 'Hoy, ' + nowHM(), read: false });
      ST.cart = { ...ST.cart, biz: null, items: [], date: null, time: null }; root('P15', { id: o.id });
    }, true);
  },
  ordTab(d) { ST.tabs.P16 = d.v; rerender(); }, sOrdTab(d) { ST.tabs.P28 = d.v; rerender(); },
  openNotif(d) { if (d.g === 'P07') go('P07', { q: prod(order(d.id).items[0].pid).name }); else go(d.g, { id: d.id }); },
  cancelOrder(d) { const o = order(d.id); confirmSheet({ title: '¿Cancelar esta solicitud?', text: `${esc(bizOf(o.biz).name)} todavía no la respondió, así que puedes cancelarla sin problema.`, ok: 'Sí, cancelar solicitud', cancel: 'No, mantenerla', fn: () => { o.status = 'cancelado'; ST.snotifs.unshift({ oid: o.id, kind: 'cancelado', when: 'Hoy, ' + nowHM(), read: false }); rerender(); toast(`Cancelaste el pedido N.° ${o.id}`, { label: 'Deshacer', fn: () => { o.status = 'pendiente'; ST.snotifs = ST.snotifs.filter(n => !(n.oid === o.id && n.kind === 'cancelado')); if (cur().id === 'P19') rerender(); } }); } }); },
  saveProfile(d, btn) { const f = F(); const e = {}; if (f.pname.trim().split(/\s+/).length < 2) e.pname = 'Escribe tu nombre y apellido'; if (!emailOk(f.pemail)) e.pemail = 'Escribe un correo válido, por ejemplo nombre@correo.com'; if (!/^[67]\d{7}$/.test(f.pphone)) e.pphone = 'Escribe un celular de 8 dígitos que empiece con 6 o 7'; ST.err = e; if (Object.keys(e).length) { rerender(); return; }
    loading(btn, 700, () => { const old = ST.user.name; Object.assign(ST.user, { name: f.pname.trim(), first: f.pname.trim().split(' ')[0], email: f.pemail, phone: f.pphone, zona: f.pzona }); ST.orders.forEach(o => { if (o.client === old) o.client = ST.user.name; }); ST.clients[ST.user.name] = f.pphone; ST.cart.name = ST.user.name; ST.cart.phone = f.pphone; rerender(); toast('Guardaste los cambios de tu perfil'); }); },
  logout() { confirmSheet({ title: '¿Cerrar sesión?', text: 'Tendrás que ingresar de nuevo con tu correo y contraseña.', ok: 'Cerrar sesión', okCls: 'btn-p', fn: () => { ST.role = null; root('P01'); } }); },
  acceptOrder(d, btn) {
    const o = order(d.id);
    if (ST.offline) { ST.banner = { title: 'No pudimos aceptar el pedido porque no hay conexión.', text: 'Revisa tu conexión y vuelve a intentar.' }; rerender(); return; }
    if (o.items.some(i => usesStockOn(i.pid, o.date) && avail(i.pid, o.date, o.id) < i.qty)) { ST.banner = { t: 'w', title: 'Ya no te alcanza el stock para este pedido.', text: 'Súbelo en Stock si sí lo tienes, o rechaza el pedido con el motivo.' }; rerender(); return; }
    loading(btn, 500, () => { o.status = 'aceptado'; o.accepted = 'Hoy, ' + nowHM(); o.unread = true; if (o.client === ST.user.name) ST.notifs.unshift({ oid: o.id, kind: 'aceptado', when: 'Hoy, ' + nowHM(), read: false });
    replace('P31', { id: o.id }); });
  },
  markReady(d, btn) { const o = order(d.id); loading(btn, 500, () => { o.status = 'listo'; o.ready = 'Hoy, ' + nowHM(); if (o.client === ST.user.name) ST.notifs.unshift({ oid: o.id, kind: 'listo', when: 'Hoy, ' + nowHM(), read: false }); rerender(); toast(`Le avisamos a ${o.client.split(' ')[0]} que su pedido está listo`, { label: 'Deshacer', fn: () => { o.status = 'aceptado'; ST.notifs = ST.notifs.filter(n => !(n.oid === o.id && n.kind === 'listo')); if (cur().id === 'P30') rerender(); } }); }); },
  markDone(d) { const o = order(d.id); o.status = 'entregado'; ST.tabs.P28 = 'Por entregar'; popTo('P28'); toast(`Entregaste el pedido N.° ${o.id}`, { label: 'Deshacer', fn: () => { o.status = 'listo'; if (cur().id === 'P28') rerender(); } }); },
  rejectOrder(d, btn) {
    const o = order(d.id); if (!F().motivo) { ST.err = { motivo: `Elige un motivo para que ${o.client.split(' ')[0]} sepa por qué` }; rerender(); return; }
    loading(btn, 600, () => { o.status = 'rechazado'; o.reason = F().motivo; o.msg = (F().rmsg || '').trim(); if (o.client === ST.user.name) { o.unread = true; ST.notifs.unshift({ oid: o.id, kind: 'rechazado', when: 'Hoy, ' + nowHM(), read: false }); }
      ST.tabs.P28 = 'Pendientes'; popTo('P28'); toast(`Rechazaste el pedido N.° ${o.id}`, { label: 'Deshacer', fn: () => { o.status = 'pendiente'; delete o.reason; ST.notifs = ST.notifs.filter(n => !(n.oid === o.id && n.kind === 'rechazado')); if (cur().id === 'P28') rerender(); } }); });
  },
  seeCal(d) { const dd = dayOf(d.iso); ST.cal = { y: dd.getFullYear(), m: dd.getMonth(), sel: d.iso }; const c = cur(); if (c.id === 'P30' || c.id === 'P31') go('P37', { back: c.p.id }); else root('P37'); },
  calMonth(d) { const c = ST.cal; c.m += +d.d; if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } rerender(); },
  calSel(d) { ST.cal.sel = d.iso; rerender(); },
  prodSheet(d) { const p = prod(d.id); openSheet(() => `${sheetHead(esc(p.name))}<div class="sheet-b"><div class="row" style="gap:12px"><span class="ph" style="width:72px;height:72px;border-radius:12px;overflow:hidden;flex:none">${art(p.art)}</span><div class="stack" style="gap:2px">${p.sizes.map(s => `<span class="muted">${esc(s[0])}: <b style="color:var(--texto)">${bs(s[1])}</b></span>`).join('')}<span class="muted">${esc(p.cat)} · ${kindLong(p)}</span></div></div>
    <button class="btn btn-p" data-a="editProduct" data-id="${p.id}">${ic('edit')}Editar producto</button>${p.listo ? `<button class="btn btn-s" data-a="goStock">${ic('stock')}Ver stock por día</button>` : ''}<button class="btn btn-do" data-a="delProduct" data-id="${p.id}">${ic('trash')}Eliminar producto</button></div>`); },
  editProduct(d) { closeSheet(true); go('P23', { id: d.id }); },
  goStock() { closeSheet(); root('S01'); },
  delProduct(d) { const p = prod(d.id); const hasOrders = ST.orders.some(o => active(o) && o.items.some(i => i.pid === p.id)); confirmSheet({ title: `¿Eliminar ${esc(p.name)}?`, text: hasOrders ? 'Tienes pedidos activos con este producto. Esos pedidos se mantienen, pero el producto ya no se podrá pedir.' : 'Los clientes ya no lo verán en tu catálogo.', ok: 'Eliminar producto', fn: () => { const idx = ST.products.indexOf(p); ST.products.splice(idx, 1); rerender(); toast(`Eliminaste ${p.name}`, { label: 'Deshacer', fn: () => { ST.products.splice(idx, 0, p); if (cur().id === 'P26') rerender(); } }); } }); },
  pickPhoto() { const f = F(); const opts = ['vainilla', 'choco', 'tresleches', 'cheesecake', 'brownie', 'juice', 'empanada', 'bday']; f.foto = f.foto ? opts[(opts.indexOf(f.foto) + 1) % opts.length] : FOTO[f.cat] || 'vainilla'; delete ST.err.foto; rerender(); },
  addSize() { F().sizes.push(['', '']); rerender(); $('#sz-' + (F().sizes.length - 1))?.focus(); },
  delSize(d) { F().sizes.splice(+d.i, 1); ST.err = {}; rerender(); },
  antic(d) { F().antic = Math.max(1, Math.min(15, F().antic + +d.d)); rerender(); },
  daily(d) { F().daily = Math.max(1, Math.min(200, F().daily + (+d.d) * (F().daily >= 20 ? 5 : 1))); rerender(); },
  togAlg(d) { const a = F().alg; const i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); rerender(); },
  cancelProduct() { const f = F(); if (prodSnap() !== f.snap) confirmSheet({ title: '¿Salir sin guardar?', text: 'Perderás los datos que escribiste de este producto.', ok: 'Salir sin guardar', cancel: 'Seguir editando', fn: back }); else back(); },
  saveProduct(d, btn) {
    const f = F(), e = {};
    if (!f.foto) e.foto = 'Sube una foto del producto';
    if (!f.cat) e.cat = 'Elige o crea una categoría';
    if (!f.pdesc.trim()) e.pdesc = 'Escribe una descripción: ingredientes, relleno o cobertura';
    if (!f.pname.trim()) e.pname = 'Escribe el nombre del producto';
    f.sizes.forEach((s, i) => { if (!s[0].trim()) e['sz' + i] = 'Escribe el tamaño'; if (!(+s[1] > 0)) e['pr' + i] = 'Escribe el precio'; });
    ST.err = e; if (Object.keys(e).length) { rerender(); $('#vp .scr:not(.leaving) .content').scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (f.editId) { loading(btn, 600, () => { const x = prod(f.editId); Object.assign(x, { cat: f.cat, name: f.pname.trim(), desc: f.pdesc.trim(), sizes: f.sizes.map(z => [z[0].trim(), +z[1]]), listo: f.listo, encargo: true, antic: f.antic, daily: f.listo ? f.daily : 0, alg: [...f.alg], art: f.foto, rec: f.rec }); back(); toast(`Guardaste los cambios de ${x.name}`); }); return; }
    loading(btn, 700, () => { const first = !ST.products.some(p => p.biz === ST.sellerBiz); const p = { id: 'n' + Date.now(), biz: ST.sellerBiz, cat: f.cat, name: f.pname.trim(), desc: f.pdesc.trim(), sizes: f.sizes.map(s => [s[0].trim(), +s[1]]), listo: f.listo, encargo: true, antic: f.antic, daily: f.listo ? f.daily : 0, alg: [...f.alg], art: f.foto, rec: f.rec }; ST.products.push(p);
      if (first) root('P25'); else { back(); toast(`Guardaste ${p.name} en ${p.cat}`); } });
  },
  copyLink(d, btn) { const done = () => { btn.innerHTML = ic('check') + 'Copiado'; setTimeout(() => { if (btn.isConnected) btn.innerHTML = ic('copy') + 'Copiar'; }, 2000); }; try { navigator.clipboard.writeText('https://' + d.v).then(done, done); } catch (e) { done(); } },
  stockDay(d) { ST.stockDay = d.iso; rerender(); },
  stockQty(d) { const iso = ST.stockDay; const t = stockTotal(d.id, iso); const nv = Math.max(reserved(d.id, iso), t + +d.d); (ST.stockOv[d.id] = ST.stockOv[d.id] || {})[iso] = nv; rerender(); },
  soldOut(d) { const iso = ST.stockDay; const prev = stockTotal(d.id, iso); (ST.stockOv[d.id] = ST.stockOv[d.id] || {})[iso] = reserved(d.id, iso); rerender(); toast(`${prod(d.id).name} quedó agotado para ${fd(iso).toLowerCase()}`, { label: 'Deshacer', fn: () => { ST.stockOv[d.id][iso] = prev; if (cur().id === 'S01') rerender(); } }); },
  restock(d) { const iso = ST.stockDay; (ST.stockOv[d.id] = ST.stockOv[d.id] || {})[iso] = Math.max(prod(d.id).daily, reserved(d.id, iso) + 1); rerender(); toast(`${prod(d.id).name} vuelve a estar disponible`); },
  togDay(d, el) { const w = ST.draft.week; w[d.day] = el.checked ? (sbiz().week[d.day] || ['08:00', '18:00']) : null; delete ST.err['wk' + d.day]; rerender(); },
  delExc(d) { delete ST.draft.exc[d.iso]; rerender(); },
  excSheet() { ST.sheetCal = { y: TODAY.getFullYear(), m: TODAY.getMonth(), iso: null, closed: false, h: ['09:00', '13:00'] }; openSheet(excSheetR); },
  excDate(d) { const v = ST.sheetCal; v.iso = d.iso; const nh = sbiz().week[dayOf(d.iso).getDay()]; if (nh) v.h = [...nh]; const ex = ST.draft.exc[d.iso]; if (ex !== undefined) { v.closed = !ex; if (ex) v.h = [...ex]; } rerenderSheet(); },
  excKind(d, el) { ST.sheetCal.closed = el.value === '1'; rerenderSheet(); },
  excOpen(d, el) { ST.sheetCal.closed = !el.checked; rerenderSheet(); },
  saveExc() { const v = ST.sheetCal; ST.draft.exc[v.iso] = v.closed ? null : [...v.h]; closeSheet(); rerender(); },
  saveHours(d, btn) { const w = ST.draft.week; const e = {}; for (const k in w) if (w[k] && toMin(w[k][0]) >= toMin(w[k][1])) e['wk' + k] = 'La hora de cierre debe ser después de la de apertura'; ST.err = e; if (Object.keys(e).length) { rerender(); return; }
    loading(btn, 600, () => { const b = sbiz(); b.week = clone(ST.draft.week); b.exc = clone(ST.draft.exc); rerender(); toast('Guardaste tu horario de atención'); }); },
  movePin(d, el, ev) { const r = el.getBoundingClientRect(); F().pin = [Math.round((ev.clientX - r.left) / r.width * 100), Math.round((ev.clientY - r.top) / r.height * 100)]; F().addr = addrFromPin(F().pin); rerender(); },
  pickName(d) { const f = F(); if (d.v === '+') { f.customName = !f.customName; f.aname = ''; rerender(); if (f.customName) $('#f-aname')?.focus(); return; } f.customName = false; f.aname = f.aname === d.v ? '' : d.v; rerender(); },
  saveAddr(d, btn) {
    const f = F(); const v = d.who === 'v'; if (v && !f.aname.trim()) { ST.err = { aname: 'Ponle un nombre a la sucursal, por ejemplo Sucursal Norte' }; rerender(); return; }
    loading(btn, 500, () => {
      const list = v ? sbiz().locs : ST.user.addrs; const data = { name: f.aname.trim(), addr: f.addr, zona: 'Centro', ref: f.ref.trim(), pin: [...f.pin] };
      let a = list.find(x => x.id === d.id); const isNew = !a; if (a) Object.assign(a, data); else { a = { id: (v ? 'l' : 'a') + Date.now(), ...data }; list.push(a); }
      if (v) syncMainLoc(); if (!v && cur().p.from === 'cart' && isNew) { ST.cart.addrId = a.id; delete ST.err.caddr; }
      back(); toast(isNew ? `Guardaste ${a.name || a.addr}` : `Guardaste los cambios de ${a.name || a.addr}`);
    });
  },
  delAddr(d) {
    const v = d.who === 'v'; const list = v ? sbiz().locs : ST.user.addrs; const i = list.findIndex(x => x.id === d.id); const a = list[i];
    confirmSheet({ title: `¿Eliminar ${esc(a.name || a.addr)}?`, text: v ? 'Los clientes ya no podrán elegir esta sucursal para recoger sus pedidos.' : 'Ya no aparecerá cuando elijas dónde recibir tu pedido.', ok: v ? 'Eliminar sucursal' : 'Eliminar dirección', fn: () => {
      list.splice(i, 1); if (!v && ST.cart.addrId === a.id) ST.cart.addrId = list[0].id; if (v) syncMainLoc(); back();
      toast(`Eliminaste ${a.name || a.addr}`, { label: 'Deshacer', fn: () => { list.splice(i, 0, a); if (v) syncMainLoc(); if (['P21', 'S04', 'P27'].includes(cur().id)) rerender(); } }); } });
  },
  togMyAlg(d) { const a = ST.user.alg; const i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); rerender(); },
  cartAddr(d, el) { ST.cart.addrId = el.value; delete ST.err.caddr; rerender(); },
  cartLoc(d, el) { ST.cart.loc = el.value; rerender(); },
  car(d) { const c = $('#car'); const card = c && c.querySelector('.slide-card'); if (card) c.scrollBy({ left: (card.offsetWidth + 12) * +d.d, behavior: 'smooth' }); },
  guestLogin() { guestTarget(); ST.role = null; root('P01'); },
  guestSignup() { guestTarget(); ST.role = null; root('P01'); go('P03'); },
  catSheet() { ST.catQ = ''; openSheet(catSheetR); setTimeout(() => $('#catQ')?.focus(), 80); },
  pickCat(d) { F().cat = d.v; delete ST.err.cat; if (!Object.keys(ST.err).length) ST.banner = null; closeSheet(); rerender(); },
  newCat(d) { const b = sbiz(); const name = d.v.charAt(0).toUpperCase() + d.v.slice(1); const ex = bizCats(b).find(c => norm(c) === norm(name)); if (!ex) b.cats.push(name); A.pickCat({ v: ex || name }); if (!ex) toast(`Creaste la categoría ${name}`); },
  dayHours(d) { const b = sbiz(); const h = hoursOn(b, d.iso) || b.week[dayOf(d.iso).getDay()] || ['09:00', '13:00']; ST.sheetCal = { iso: d.iso, h: [...h] }; openSheet(dayHoursR); },
  saveDayHours() { const v = ST.sheetCal; const b = sbiz(); const prev = v.iso in b.exc ? b.exc[v.iso] : undefined; const normal = b.week[dayOf(v.iso).getDay()]; if (normal && normal.join() === v.h.join()) delete b.exc[v.iso]; else b.exc[v.iso] = [...v.h]; closeSheet(); rerender(); toast(`${cap(fdA(v.iso))} atiendes de ${v.h[0]} a ${v.h[1]}`, { label: 'Deshacer', fn: () => restoreExc(b, v.iso, prev) }); },
  dayClose(d) {
    const b = sbiz(); const iso = d.iso; const prev = iso in b.exc ? b.exc[iso] : undefined; const n = ordersOn(b.id, iso);
    const doIt = () => { b.exc[iso] = null; rerender(); toast(`Cerraste ${fdA(iso)}. Ya no se puede pedir para ese día.`, { label: 'Deshacer', fn: () => restoreExc(b, iso, prev) }); };
    if (n) confirmSheet({ title: `¿Cerrar ${fdA(iso)}?`, text: `Ya tienes ${n} ${n === 1 ? 'pedido' : 'pedidos'} ese día. ${n === 1 ? 'Sigue' : 'Siguen'} en pie: si no podrás atender, avísale${n === 1 ? '' : 's'} por WhatsApp. Nadie más podrá pedir para ese día.`, ok: 'Cerrar el día', fn: doIt }); else doIt();
  },
  dayReset(d) { const b = sbiz(); const prev = b.exc[d.iso]; delete b.exc[d.iso]; rerender(); toast(`${cap(fdA(d.iso))} vuelves a tu horario normal`, { label: 'Deshacer', fn: () => restoreExc(b, d.iso, prev) }); },
  pickBizPhoto() { const opts = ['vainilla', 'choco', 'coffee', 'cheesecake', 'brownie', 'pizza', 'icecream', 'burger', 'juice', 'bday']; const f = F(); f.bart = opts[(opts.indexOf(f.bart) + 1) % opts.length]; rerender(); },
  saveBizData(d, btn) { const f = F(), e = {}; if (f.bname.trim().length < 3) e.bname = 'Escribe el nombre de tu negocio'; if (!/^[67]\d{7}$/.test(f.bphone)) e.bphone = 'Escribe un celular de 8 dígitos que empiece con 6 o 7'; ST.err = e; if (Object.keys(e).length) { rerender(); return; }
    loading(btn, 600, () => { Object.assign(sbiz(), { name: f.bname.trim(), rubro: f.rubro, phone: f.bphone, art: f.bart }); rerender(); toast('Guardaste los datos de tu negocio'); }); },
  /* panel del prototipo */
  demoRole(d) { ST.role = d.r; closePanel(); if (d.r === 'c') { ST.homeLoaded = true; root('P06'); } else root('P28'); },
  resetAll() { const off = ST.offline; ST = freshState(); ST.offline = off; $('#simNew').checked = false; closePanel(); root('P01'); toast('Volvimos a los datos de ejemplo'); },
  openPanel() { $('#panel').classList.add('open'); }, closePanel,
};
function closePanel() { $('#panel').classList.remove('open'); }
function syncMainLoc() { const b = sbiz(); const m = b.locs[0]; if (m) Object.assign(b, { addr: m.addr, zona: m.zona, ref: m.ref, pin: [...m.pin] }); }
function guestTarget() { const c = cur(); ST.pendingBiz = c.id === 'P10' ? c.p.id : c.id === 'P11' ? prod(c.p.id).biz : ST.pendingBiz; }
function clientHome() { ST.homeLoaded = false; root('P06'); if (ST.pendingBiz && ST.biz[ST.pendingBiz]) { const id = ST.pendingBiz; ST.pendingBiz = null; go('P10', { id }); } }
function catListH() {
  const raw = (ST.catQ || '').trim(); const q = norm(raw); const list = bizCats(sbiz()).filter(c => norm(c).includes(q)); const exact = list.some(c => norm(c) === q); const sel = F().cat;
  return `${list.length ? `<div class="opt-list">${list.map(c => `<button class="opt" data-a="pickCat" data-v="${esc(c)}"><span class="grow">${esc(c)}</span>${c === sel ? ic('check') : ''}</button>`).join('')}</div>` : `<p class="muted">No tenemos “${esc(raw)}” en la lista.</p>`}
    ${q && !exact ? `<button class="btn btn-s" data-a="newCat" data-v="${esc(raw)}">${ic('plus')}Crear la categoría “${esc(raw)}”</button>` : !q ? '<p class="hint">¿No encuentras la tuya? Escríbela arriba y créala.</p>' : ''}`;
}
function catSheetR() { return `${sheetHead('Categoría')}<div class="sheet-b"><div class="inp-wrap"><input class="inp" id="catQ" type="search" placeholder="Buscar, por ejemplo: Tortas" autocomplete="off" value="${esc(ST.catQ || '')}" aria-label="Buscar categoría"></div><div id="catList" class="stack">${catListH()}</div></div>`; }
function bumpCart() { const b = $('#cartBtn'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
function addToCart(p, sizeIdx, qty, note) {
  const c = ST.cart;
  const doAdd = () => { if (!c.biz) c.biz = p.biz; const s = p.sizes[sizeIdx]; const ex = c.items.find(i => i.pid === p.id && i.size === s[0] && i.note === note); if (ex) ex.qty = Math.min(20, ex.qty + qty); else c.items.push({ pid: p.id, size: s[0], qty, price: s[1], note }); if (c.date && dayCheck(c.biz, c.date, c.items)) { c.date = null; c.time = null; } rerender(); bumpCart(); toast(`Agregaste ${qty > 1 ? qty + ' × ' : ''}${p.name} al carrito`, { label: 'Ver carrito', fn: () => go('P12') }); };
  if (ST.role === 'g') { ST.pendingBiz = p.biz; openSheet(() => `${sheetHead('Para pedir necesitas una cuenta')}<div class="sheet-b"><p class="muted" style="font-size:15px;color:var(--texto)">Puedes ver el catálogo sin cuenta. Para enviar tu pedido a ${esc(bizOf(p.biz).name)} necesitamos tu nombre y tu WhatsApp, así el negocio te confirma. Al terminar, vuelves a este catálogo.</p></div><div class="footer"><button class="btn btn-s" data-a="guestLogin">Ya tengo cuenta</button><button class="btn btn-p" data-a="guestSignup">Crear cuenta</button></div>`); return; }
  const mine = myAlg(p);
  if (mine.length && !ST.algOk) { confirmSheet({ title: `${esc(p.name)} contiene ${esc(mine.join(' y ').toLowerCase())}`, text: 'Lo marcaste en tus alergias. Si tienes dudas sobre los ingredientes, consulta al negocio antes de pedir.', ok: 'Agregar igual', okCls: 'btn-p', cancel: 'No agregar', fn: () => { ST.algOk = true; try { addToCart(p, sizeIdx, qty, note); } finally { ST.algOk = false; } } }); return; }
  if (c.biz && c.biz !== p.biz && c.items.length) { confirmSheet({ title: '¿Empezar un carrito nuevo?', text: `Tu carrito tiene productos de <b>${esc(bizOf(c.biz).name)}</b>. Cada pedido es para un solo negocio. Si continúas, vaciaremos el carrito y agregaremos ${esc(p.name)}.`, ok: 'Vaciar y agregar', okCls: 'btn-p', cancel: 'Mantener mi carrito', fn: () => { c.items = []; c.biz = null; c.date = null; c.time = null; doAdd(); } }); return; }
  doAdd();
}
function makeNewBiz(name, rubro, phone) {
  const id = 'nuevo'; ST.biz[id] = { id, name, rubro, km: 1, addr: 'Sin dirección', zona: 'Centro', ref: '', pin: [50, 50], phone, slug: norm(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), art: rubro === 'Cafetería' ? 'coffee' : rubro === 'Pizzería' ? 'pizza' : 'vainilla', week: { 0: null, 1: ['08:00', '18:00'], 2: ['08:00', '18:00'], 3: ['08:00', '18:00'], 4: ['08:00', '18:00'], 5: ['08:00', '18:00'], 6: ['08:00', '13:00'] }, exc: {} };
  ST.products = ST.products.filter(p => p.biz !== id); ST.orders = ST.orders.filter(o => o.biz !== id); ST.sellerBiz = id;
}

/* ---------- eventos ---------- */
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a],[data-go]'); if (!t || t.closest('[aria-disabled="true"]') && !t.dataset.a?.endsWith('Why') || t.disabled) return;
  if (t.matches('input[type=radio],input[type=checkbox]') && t.dataset.a) return; /* lo maneja change */
  if (t.dataset.go) { const p = {}; if (t.dataset.id) p.id = isNaN(t.dataset.id) ? t.dataset.id : +t.dataset.id; if (t.dataset.cat) p.cat = t.dataset.cat; if (t.dataset.who) p.who = t.dataset.who; if (t.dataset.from) p.from = t.dataset.from; closePanel(); go(t.dataset.go, p); return; }
  const fn = A[t.dataset.a]; if (fn) { ev.preventDefault(); fn({ ...t.dataset }, t, ev); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'catQ') { ST.catQ = t.value; $('#catList').innerHTML = catListH(); return; }
  if (t.dataset.f) {
    const k = t.dataset.f; if ((k === 'listo' || k === 'encargo') && ST.err.kind) delete ST.err.kind; F()[k] = t.type === 'checkbox' ? t.checked : t.type === 'radio' ? (isNaN(t.value) || k === 'motivo' ? t.value : +t.value) : t.value;
    if (ST.err[k]) { delete ST.err[k]; if (!Object.keys(ST.err).length) ST.banner = null; rerender(); return; }
    if (k === 'q') { $('#sugg').innerHTML = suggestions(t.value.trim()); $('#clearQ').hidden = !t.value; return; }
    if (k === 'pass' && $('#pwm')) { $('#pwm').outerHTML = pwMeter(t.value); return; }
    if ($('#cnt-' + k)) { $('#cnt-' + k).textContent = `${t.value.length}/${t.maxLength}`; return; }
    if (t.type === 'radio' || t.type === 'checkbox' || t.tagName === 'SELECT' || ['bq', 'pname', 'pemail', 'pphone', 'bname', 'bphone'].includes(k) && ['P10', 'P21', 'S05'].includes(cur().id)) rerender();
    return;
  }
  if (t.dataset.c) { ST.cart[t.dataset.c] = t.value; const ek = 'c' + t.dataset.c; if (ST.err[ek]) { delete ST.err[ek]; rerender(); } return; }
  if (t.dataset.sz) { F().sizes[+t.dataset.sz][+t.dataset.k] = t.dataset.k === '1' ? t.value.replace(/\D/g, '') : t.value; const ek = (t.dataset.k === '1' ? 'pr' : 'sz') + t.dataset.sz; if (t.dataset.k === '1') t.value = F().sizes[+t.dataset.sz][1]; if (ST.err[ek]) { delete ST.err[ek]; rerender(); } return; }
  if (t.dataset.wk) { ST.draft.week[t.dataset.wk][+t.dataset.k] = t.value; delete ST.err['wk' + t.dataset.wk]; rerender(); return; }
  if (t.dataset.exh) { ST.sheetCal.h[+t.dataset.exh] = t.value; rerenderSheet(); return; }
});
document.addEventListener('change', ev => { const t = ev.target; if (t.dataset.a && A[t.dataset.a] && t.matches('input')) A[t.dataset.a]({ ...t.dataset }, t, ev); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && ev.target.id === 'f-q') { ev.preventDefault(); A.runSearch({ q: ev.target.value }); }
  if (ev.key === 'Enter' && ev.target.id === 'f-pass' && cur().id === 'P01') A.login({ r: 'c' }, document.querySelector('[data-a=login]'));
  if (ev.key === 'Enter' && ev.target.id === 'catQ') { ev.preventDefault(); const b = $('#catList [data-a=newCat]') || ($('#catList').querySelectorAll('[data-a=pickCat]').length === 1 && $('#catList [data-a=pickCat]')); if (b) b.click(); }
  if (ev.key === 'Escape' && !$('#sheetLayer').hidden) closeSheet();
});
$('#simOffline').addEventListener('change', e => { ST.offline = e.target.checked; $('#offline').hidden = !ST.offline; if (!ST.offline) ST.banner = null; rerender(); });
$('#simMorning').addEventListener('change', e => { SIM_HM = e.target.checked ? '10:00' : null; tick(); rerender(); });
$('#simNew').addEventListener('change', e => { if (e.target.checked) { makeNewBiz('Repostería Las Delicias', 'Repostería', '70044556'); } else { delete ST.biz.nuevo; ST.sellerBiz = 'dh'; } ST.role = 'v'; closePanel(); root('P28'); });

/* ---------- panel: lista de pantallas ---------- */
const JUMPS = [
  ['Acceso', [['P01', null], ['P03', null], ['P04', null], ['P05', null]]],
  ['Cliente', [['P06', 'c'], ['P07', 'c'], ['P09', 'c', { q: 'torta' }], ['P10', 'c', { id: 'dh' }], ['P11', 'c', { id: 'p1' }], ['P12', 'c'], ['P14', 'c'], ['P16', 'c'], ['P17', 'c'], ['P19', 'c', { id: 1038 }], ['P21', 'c'], ['A01', 'c', { who: 'c' }, 'Nueva dirección']]],
  ['Visitante', [['G01', 'g', { id: 'dh' }, 'Catálogo desde enlace (sin cuenta)']]],
  ['Vendedor', [['P28', 'v'], ['P30', 'v', { id: 1042 }], ['P35', 'v', { id: 1045 }], ['P37', 'v'], ['P26', 'v'], ['P23', 'v'], ['S01', 'v'], ['P27', 'v'], ['S02', 'v'], ['S04', 'v'], ['A01v', 'v', { who: 'v', id: 'l2' }, 'Editar sucursal'], ['S05', 'v'], ['P25', 'v'], ['C01', 'v', null, 'Calendario desde un pedido']]],
  ['Estados', [['E01', 'c', null, 'Inicio cargando'], ['E02', 'c', null, 'Sin conexión'], ['E03', 'c', null, 'Carrito vacío'], ['E04', 'c', null, 'Búsqueda sin resultados'], ['E05', 'c', null, 'Carrito: faltan datos'], ['E06', 'v', null, 'Vendedor sin pedidos'], ['E07', 'c', null, 'Pedido listo para recoger'], ['E08', 'c', null, 'Solicitud vencida'], ['E09', 'v', null, 'Pedido aceptado: marcar listo']]],
];
function jump(code) {
  closePanel(); const J = JUMPS.flatMap(g => g[1]).find(j => j[0] === code); if (!J) return; const [, role, p] = J; ST.role = role;
  const fillCart = () => { if (!ST.cart.items.length) { ST.cart.biz = 'dh'; ST.cart.items = [{ pid: 'p1', size: 'Mediana (12 porciones)', qty: 1, price: 80, note: 'Feliz cumple, Ana' }, { pid: 'p4', size: 'Unidad', qty: 2, price: 12, note: '' }]; } };
  if (role === 'v' && code !== 'E06' && ST.sellerBiz === 'nuevo') { ST.sellerBiz = 'dh'; $('#simNew').checked = false; }
  const stacks = {
    P01: [['P01']], P03: [['P01'], ['P03']], P04: [['P01'], ['P03'], ['P04']], P05: [['P01'], ['P03'], ['P05']],
    P06: [['P06']], P07: [['P06'], ['P07', { q: '' }]], P09: [['P06'], ['P07'], ['P09', p]], P10: [['P06'], ['P10', p]], P11: [['P06'], ['P10', { id: 'dh' }], ['P11', p]],
    P12: [['P06'], ['P10', { id: 'dh' }], ['P12']], P14: [['P06'], ['P10', { id: 'dh' }], ['P12'], ['P14']], P16: [['P16']], P17: [['P06'], ['P17']], P19: [['P16'], ['P19', p]], P21: [['P21']], A01: [['P21'], ['A01', p]], G01: [['P10', p]],
    P28: [['P28']], P30: [['P28'], ['P30', p]], P35: [['P28'], ['P30', p], ['P35', p]], P37: [['P37']], P26: [['P26']], P23: [['P26'], ['P23', {}]], S01: [['S01']], P27: [['P27']], S02: [['P27'], ['S02']], S04: [['P27'], ['S04']], A01v: [['P27'], ['S04'], ['A01', p]], C01: [['P28'], ['P30', { id: 1042 }], ['P37', { back: 1042 }]], S05: [['P27'], ['S05']], P25: [['P27'], ['P25']],
    E01: [['P06']], E02: [['P06']], E03: [['P06'], ['P12']], E04: [['P06'], ['P07'], ['P09', { q: 'torta de maracuyá' }]], E05: [['P06'], ['P10', { id: 'dh' }], ['P12']], E06: [['P28']],
    E07: [['P16'], ['P19', { id: 1044 }]], E08: [['P16'], ['P19', { id: 1036 }]], E09: [['P28'], ['P30', { id: 1047 }]],
  };
  if (['P12', 'P14', 'E05'].includes(code)) fillCart();
  if (code === 'P14') { ST.cart.date = ST.cart.date || addDays(3); ST.cart.time = ST.cart.time || slotsFor('dh', ST.cart.date)[8] || '16:30'; }
  if (code === 'E05') { ST.cart.date = null; ST.cart.time = null; }
  if (code === 'E03') { ST.cart.items = []; ST.cart.biz = null; }
  if (code === 'E01' || code === 'E02' || code === 'P06') ST.homeLoaded = code === 'P06';
  if (code === 'E02') { ST.offline = true; ST.offByJump = true; $('#simOffline').checked = true; $('#offline').hidden = false; }
  else if (ST.offByJump) { ST.offline = false; ST.offByJump = false; $('#simOffline').checked = false; $('#offline').hidden = true; }
  if (code === 'E09' && order(1047).status !== 'aceptado') order(1047).status = 'aceptado';
  if (code === 'E06') { makeNewBiz('Repostería Las Delicias', 'Repostería', '70044556'); $('#simNew').checked = true; }
  if ((code === 'P30' || code === 'C01') && order(1042).status !== 'pendiente') order(1042).status = 'pendiente';
  if (code === 'C01') { const dd = dayOf(order(1042).date); ST.cal = { y: dd.getFullYear(), m: dd.getMonth(), sel: order(1042).date }; }
  if (code === 'P35' && order(1045).status !== 'pendiente') order(1045).status = 'pendiente';
  if (code === 'P09' || code === 'E04') ST.search.type = 'Productos';
  ST.err = {}; ST.banner = null; ST.stack = [];
  stacks[code].forEach(([id, pp = {}]) => { SCR[id].init?.(pp || {}); ST.stack.push({ id, p: pp || {} }); });
  if (code === 'E05') ST.err = cartErrors();
  show('fade'); ST.jumped = code; syncPanel();
}
function syncPanel() {
  const id = cur().id; const list = $('#screenList');
  if (!list.dataset.built) { list.innerHTML = JUMPS.map(([g, items]) => `<h4>${g}</h4>` + items.map(([c, , , label]) => `<button data-a="jump" data-c="${c}"><code>${c}</code>${label || SCR[c].name}</button>`).join('')).join(''); list.dataset.built = 1; }
  list.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === ST.jumped && ['G01', 'A01v', 'C01'].includes(b.dataset.c) || b.dataset.c === id || (ST.jumped === b.dataset.c && b.dataset.c[0] === 'E' && ST.stack.length && ['P06', 'P12', 'P09', 'P28'].includes(id))));
  document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.r === ST.role));
}
A.jump = d => { ST.jumped = null; jump(d.c); };

/* ---------- inicio ---------- */
function tick() { $('#clock').textContent = nowHM(); }
tick(); setInterval(tick, 30000);
const h0 = (location.hash || '').slice(1).toUpperCase();
SCR.P01.init();
show('fade');
 if (h0 && JUMPS.flatMap(g => g[1]).some(j => j[0] === h0)) jump(h0);
