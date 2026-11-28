/* Ñam Ñam · datos de ejemplo e ilustraciones.
   Las fechas se calculan desde el día de hoy para que el prototipo siempre tenga pedidos futuros. */

const pad = n => String(n).padStart(2, '0');
const TODAY = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = n => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return isoOf(d); };
const diffDays = s => Math.round((dayOf(s) - TODAY) / 864e5);

/* ---------- ilustraciones (SVG en línea, sin imágenes externas) ---------- */
function art(kind) {
  const W = (bg, inner) => `<svg viewBox="0 0 160 120" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="160" height="120" fill="${bg}"/><ellipse cx="80" cy="104" rx="58" ry="9" fill="#fff" opacity=".85"/>${inner}</svg>`;
  const cake = (body, fill, top, deco = '') => `<rect x="38" y="54" width="84" height="46" rx="8" fill="${body}"/><rect x="38" y="74" width="84" height="6" fill="${fill}"/><path d="M38 62q0-10 10-10h64q10 0 10 10v4q-5 7-10 0-5 8-10 0-5 7-10 0-5 8-10 0-5 7-10 0-5 8-10 0-5 7-10 0-6 7-14 0z" fill="${top}"/>${deco}`;
  const cherry = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#8E1B2C"/><path d="M${x} ${y - 6}q3-8 9-9" stroke="#3E5B2A" stroke-width="2" fill="none"/>`;
  switch (kind) {
    case 'choco': return W('#F3DCCB', cake('#5A2E1A', '#C88A4A', '#3B1C10', cherry(80, 46)));
    case 'tresleches': return W('#F7EBD3', cake('#F2D49B', '#FFF6E3', '#FFFDF8', `<circle cx="64" cy="50" r="3" fill="#E2A33C"/><circle cx="80" cy="48" r="3" fill="#E2A33C"/><circle cx="96" cy="50" r="3" fill="#E2A33C"/>`));
    case 'selva': return W('#EAD7D3', cake('#4A2414', '#FFF3EA', '#FFFDFB', cherry(62, 46) + cherry(80, 44) + cherry(98, 46)));
    case 'vainilla': return W('#F6EED9', cake('#F4DDA6', '#FFFFFF', '#FFF8EC', `<circle cx="80" cy="46" r="5" fill="#E58FA0"/>`));
    case 'bday': return W('#F3E1EE', cake('#F7C6D4', '#FFFFFF', '#FFFFFF', `<rect x="62" y="34" width="5" height="18" rx="2" fill="#5B8BD6"/><rect x="78" y="30" width="5" height="22" rx="2" fill="#E2A33C"/><rect x="94" y="34" width="5" height="18" rx="2" fill="#5BB08A"/><path d="M64.5 27q3 4 0 7-3-3 0-7zM80.5 23q3 4 0 7-3-3 0-7zM96.5 27q3 4 0 7-3-3 0-7z" fill="#F29A38"/>`));
    case 'brownie': return W('#EBDDCF', `<rect x="34" y="62" width="44" height="34" rx="5" fill="#4A2616"/><rect x="34" y="62" width="44" height="8" rx="4" fill="#5E3420"/><rect x="82" y="62" width="44" height="34" rx="5" fill="#4A2616"/><rect x="82" y="62" width="44" height="8" rx="4" fill="#5E3420"/><rect x="58" y="34" width="44" height="30" rx="5" fill="#55301C"/><rect x="58" y="34" width="44" height="8" rx="4" fill="#6A3B24"/><circle cx="70" cy="50" r="3" fill="#C89A63"/><circle cx="88" cy="54" r="3" fill="#C89A63"/>`);
    case 'cheesecake': return W('#F8E1E1', `<path d="M36 96 L124 96 L124 62 L36 78 Z" fill="#F7E3B5"/><path d="M36 78 L124 62 L124 54 L36 72 Z" fill="#C0392B" opacity=".85"/><path d="M36 96 L124 96 L124 90 L36 90 Z" fill="#C98E4E"/><circle cx="104" cy="52" r="7" fill="#C0392B"/>`);
    case 'alfajor': return W('#F4E8D6', `<ellipse cx="80" cy="84" rx="40" ry="12" fill="#E9C98F"/><rect x="40" y="70" width="80" height="14" fill="#8A4B1E"/><ellipse cx="80" cy="70" rx="40" ry="12" fill="#F1D7A6"/><ellipse cx="80" cy="68" rx="30" ry="7" fill="#FFFFFF" opacity=".7"/>`);
    case 'cocoa': return W('#EADBD0', `<path d="M50 50h52l-6 48H56z" fill="#FFFFFF"/><path d="M102 60q16 2 12 16-3 10-16 8" stroke="#FFFFFF" stroke-width="7" fill="none"/><ellipse cx="76" cy="50" rx="26" ry="6" fill="#5A2E1A"/><path d="M66 38q4-8 0-14M80 38q4-8 0-14" stroke="#B9A79B" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    case 'coffee': return W('#EADFD3', `<ellipse cx="80" cy="96" rx="40" ry="7" fill="#D8C3B0"/><path d="M52 54h52l-5 40H57z" fill="#FFFFFF"/><path d="M104 62q14 2 10 14-3 8-13 6" stroke="#FFFFFF" stroke-width="6" fill="none"/><ellipse cx="78" cy="54" rx="26" ry="6" fill="#8A5A3A"/><path d="M70 50q8-6 16 0" stroke="#F1E0CF" stroke-width="3" fill="none"/>`);
    case 'juice': return W('#FBE0E4', `<path d="M58 34h44l-6 64H64z" fill="#FFFFFF" opacity=".9"/><path d="M60 50h40l-5 46H65z" fill="#E7637A"/><rect x="84" y="22" width="5" height="40" rx="2" fill="#4E9C7A" transform="rotate(12 86 42)"/><circle cx="104" cy="40" r="8" fill="#D8344F"/>`);
    case 'empanada': return W('#F6E6C9', `<path d="M34 90q46-70 92 0z" fill="#E2A54F"/><path d="M38 88q42-60 84 0" stroke="#C17F2C" stroke-width="3" fill="none" stroke-dasharray="6 5"/><circle cx="70" cy="70" r="2" fill="#B86E21"/><circle cx="90" cy="66" r="2" fill="#B86E21"/>`);
    case 'sandwich': return W('#EEF0DA', `<path d="M40 92 L120 92 L80 40 Z" fill="#F4D9A7"/><path d="M44 86 L116 86" stroke="#6BAE4F" stroke-width="6"/><path d="M48 80 L112 80" stroke="#E6B85C" stroke-width="5"/><path d="M54 74 L106 74" stroke="#D9534F" stroke-width="4"/>`);
    case 'pizza': return W('#F8E3CF', `<circle cx="80" cy="70" r="38" fill="#E6A851"/><circle cx="80" cy="70" r="32" fill="#E9573F"/><circle cx="80" cy="70" r="30" fill="#F4C66B" opacity=".75"/><circle cx="68" cy="58" r="6" fill="#B23A2B"/><circle cx="92" cy="62" r="6" fill="#B23A2B"/><circle cx="76" cy="82" r="6" fill="#B23A2B"/><circle cx="96" cy="84" r="5" fill="#B23A2B"/>`);
    case 'capuchino': return W('#E9DDD0', `<ellipse cx="80" cy="96" rx="40" ry="7" fill="#D8C3B0"/><path d="M50 50h60l-6 44H56z" fill="#FFFFFF"/><ellipse cx="80" cy="50" rx="30" ry="7" fill="#D7B48E"/><path d="M72 49q8-6 16 0q-8 5-16 0" fill="#FFF7EE"/>`);
    case 'icecream': return W('#E3F1F4', `<path d="M64 66 L80 104 L96 66 Z" fill="#E2A54F"/><path d="M66 70 L94 70 M70 80 L90 80 M74 90 L86 90" stroke="#C17F2C" stroke-width="2"/><circle cx="72" cy="58" r="14" fill="#F7C6D4"/><circle cx="88" cy="58" r="14" fill="#FFF3D6"/><circle cx="80" cy="44" r="14" fill="#8A4B2A"/><circle cx="80" cy="30" r="4" fill="#C0392B"/>`);
    case 'burger': return W('#F6E7D2', `<path d="M44 64q0-26 36-26t36 26z" fill="#E0A456"/><circle cx="66" cy="50" r="1.6" fill="#FFF3D6"/><circle cx="80" cy="46" r="1.6" fill="#FFF3D6"/><circle cx="94" cy="50" r="1.6" fill="#FFF3D6"/><rect x="42" y="64" width="76" height="6" rx="3" fill="#6BAE4F"/><rect x="44" y="70" width="72" height="6" rx="3" fill="#F2C94C"/><rect x="42" y="76" width="76" height="10" rx="5" fill="#6B3A22"/><path d="M44 88h72q0 12-12 12H56q-12 0-12-12z" fill="#E0A456"/>`);
    case 'fries': return W('#FBE7D6', `<g fill="#F2C94C"><rect x="62" y="34" width="7" height="44" rx="2"/><rect x="72" y="28" width="7" height="50" rx="2"/><rect x="82" y="32" width="7" height="46" rx="2"/><rect x="92" y="38" width="7" height="40" rx="2"/></g><path d="M56 60h48l-6 40H62z" fill="#C0392B"/>`);
    default: return W('#F3E6DA', `<circle cx="80" cy="64" r="26" fill="#E7CDB5"/>`);
  }
}

/* ---------- negocios ---------- */
const WEEK_DH = { 0: null, 1: ['08:00', '20:00'], 2: ['08:00', '20:00'], 3: ['08:00', '20:00'], 4: ['08:00', '20:00'], 5: ['08:00', '20:00'], 6: ['09:00', '18:00'] };
const SEED_BIZ = {
  dh: { id: 'dh', name: 'Pastelería Dulce Hogar', rubro: 'Repostería', km: 1.2, addr: 'Av. América 456', zona: 'Queru Queru', ref: 'Portón café, al lado de la farmacia Bolivia', pin: [52, 46], phone: '70098765', slug: 'dulce-hogar', art: 'choco', week: WEEK_DH, exc: { [addDays(9)]: null },
    locs: [{ id: 'l1', name: 'Sucursal Queru Queru', addr: 'Av. América 456', zona: 'Queru Queru', ref: 'Portón café, al lado de la farmacia Bolivia', pin: [52, 46] }, { id: 'l2', name: 'Sucursal Centro', addr: 'Calle Sucre 340', zona: 'Centro', ref: 'Galería Central, local 5', pin: [34, 58] }] },
  ca: { id: 'ca', name: 'Café Aroma', rubro: 'Cafetería', km: 0.8, addr: 'Calle España 210', zona: 'Centro', ref: 'Frente a la plaza Colón', pin: [40, 60], phone: '70011223', slug: 'cafe-aroma', art: 'capuchino', week: { 0: ['08:00', '21:00'], 1: ['07:30', '21:00'], 2: ['07:30', '21:00'], 3: ['07:30', '21:00'], 4: ['07:30', '21:00'], 5: ['07:30', '21:00'], 6: ['08:00', '21:00'] }, exc: {} },
  pn: { id: 'pn', name: 'Pizzería Napoli', rubro: 'Comida rápida', km: 2, addr: 'Av. Pando 1120', zona: 'Cala Cala', ref: 'Esquina con calle Beni', pin: [60, 30], phone: '70055667', slug: 'napoli', art: 'pizza', week: { 0: ['12:00', '23:00'], 1: null, 2: ['12:00', '23:00'], 3: ['12:00', '23:00'], 4: ['12:00', '23:00'], 5: ['12:00', '23:00'], 6: ['12:00', '23:00'] }, exc: {} },
  bda: { id: 'bda', name: 'Brownies Doña Ana', rubro: 'Repostería', km: 3, addr: 'Calle Jordán 880', zona: 'Centro', ref: 'Casa de dos pisos, timbre 2', pin: [30, 52], phone: '70033445', slug: 'dona-ana', art: 'brownie', week: { 0: null, 1: ['09:00', '19:00'], 2: ['09:00', '19:00'], 3: ['09:00', '19:00'], 4: ['09:00', '19:00'], 5: ['09:00', '19:00'], 6: ['09:00', '14:00'] }, exc: {} },
  hfr: { id: 'hfr', name: 'Heladería Frío Rico', rubro: 'Heladería', km: 1.6, addr: 'Av. Pando 620', zona: 'Cala Cala', ref: 'Frente al parque Lincoln', pin: [56, 36], phone: '70066778', slug: 'frio-rico', art: 'icecream', week: { 0: ['10:00', '21:00'], 1: ['10:00', '21:00'], 2: ['10:00', '21:00'], 3: ['10:00', '21:00'], 4: ['10:00', '21:00'], 5: ['10:00', '22:00'], 6: ['10:00', '22:00'] }, exc: {} },
  bt: { id: 'bt', name: 'Burger Town', rubro: 'Comida rápida', km: 1.9, addr: 'Calle Ecuador 455', zona: 'Centro', ref: 'Al lado del cine Center', pin: [44, 40], phone: '70088990', slug: 'burger-town', art: 'burger', week: { 0: ['12:00', '23:00'], 1: ['12:00', '23:00'], 2: ['12:00', '23:00'], 3: ['12:00', '23:00'], 4: ['12:00', '23:00'], 5: ['12:00', '23:30'], 6: ['12:00', '23:30'] }, exc: {} },
  tml: { id: 'tml', name: 'Tortas Mamá Lucía', rubro: 'Repostería', km: 2.5, addr: 'Av. Blanco Galindo km 2', zona: 'Vinto', ref: 'Al frente del surtidor', pin: [70, 64], phone: '70077889', slug: 'mama-lucia', art: 'bday', week: { 0: null, 1: ['09:00', '18:00'], 2: ['09:00', '18:00'], 3: ['09:00', '18:00'], 4: ['09:00', '18:00'], 5: ['09:00', '18:00'], 6: ['09:00', '18:00'] }, exc: {} },
};
const RUBROS = ['Repostería', 'Panadería', 'Cafetería', 'Heladería', 'Comida rápida', 'Restaurante', 'Otro'];
const RUBRO_PL = { 'Repostería': 'Reposterías', 'Panadería': 'Panaderías', 'Cafetería': 'Cafeterías', 'Heladería': 'Heladerías', 'Juguería': 'Juguerías', 'Pizzería': 'Pizzerías', 'Comida rápida': 'Comida rápida', 'Restaurante': 'Restaurantes' };
const ZONAS = ['Centro', 'Queru Queru', 'Cala Cala', 'Sarco', 'Tupuraya', 'Vinto', 'Sacaba', 'Otra'];
/* Categorías sugeridas para el catálogo; cada negocio puede crear las suyas. */
const CATS = ['Tortas', 'Postres', 'Galletas y alfajores', 'Panes', 'Bebidas', 'Jugos y licuados', 'Helados', 'Salados', 'Sándwiches', 'Pizzas', 'Hamburguesas', 'Platos'];
const ALG = ['Gluten', 'Lactosa', 'Huevo', 'Maní', 'Frutos secos', 'Soya', 'Pescado', 'Mariscos', 'Sésamo', 'Mostaza', 'Apio', 'Sulfitos'];

/* ---------- productos ----------
   kind 'listo': producto ya preparado, con stock diario (daily).
   kind 'encargo': se prepara cuando lo piden, con anticipación mínima en días (antic). */
const SEED_PRODUCTS = [
  { id: 'p1', biz: 'dh', cat: 'Tortas', name: 'Torta de chocolate', desc: 'Bizcocho de chocolate con relleno de dulce de leche y cobertura de ganache.', sizes: [['Mediana (12 porciones)', 80], ['Grande (20 porciones)', 120]], listo: true, encargo: true, antic: 2, daily: 4, alg: ['Gluten', 'Lactosa', 'Huevo'], art: 'choco', rec: true },
  { id: 'p2', biz: 'dh', cat: 'Tortas', name: 'Torta tres leches', desc: 'Bizcocho esponjoso bañado en tres leches, con merengue.', sizes: [['Mediana (12 porciones)', 95], ['Grande (20 porciones)', 140]], antic: 2, daily: 3, alg: ['Lactosa', 'Huevo'], art: 'tresleches', rec: true },
  { id: 'p3', biz: 'dh', cat: 'Tortas', name: 'Selva negra', desc: 'Bizcocho de chocolate, crema chantilly y cerezas.', sizes: [['Mediana (12 porciones)', 110], ['Grande (20 porciones)', 160]], antic: 3, daily: 2, alg: ['Gluten', 'Lactosa', 'Huevo'], art: 'selva' },
  { id: 'p4', biz: 'dh', cat: 'Postres', name: 'Brownie clásico', desc: 'Brownie húmedo de chocolate semiamargo con nueces.', sizes: [['Unidad', 12]], antic: 0, daily: 30, alg: ['Gluten', 'Huevo', 'Maní'], art: 'brownie', rec: true },
  { id: 'p5', biz: 'dh', cat: 'Postres', name: 'Cheesecake de frutilla', desc: 'Porción de cheesecake horneado con salsa de frutilla.', sizes: [['Porción', 18]], antic: 0, daily: 12, alg: ['Gluten', 'Lactosa', 'Huevo'], art: 'cheesecake' },
  { id: 'p6', biz: 'dh', cat: 'Postres', name: 'Alfajor de maicena', desc: 'Relleno de dulce de leche y coco rallado.', sizes: [['Unidad', 5], ['Caja de 6', 28]], antic: 0, daily: 40, alg: ['Gluten', 'Lactosa'], art: 'alfajor' },
  { id: 'p7', biz: 'dh', cat: 'Bebidas', name: 'Chocolate caliente', desc: 'Chocolate de taza con leche entera.', sizes: [['Vaso de 300 ml', 14]], antic: 0, daily: 25, alg: ['Lactosa'], art: 'cocoa' },
  { id: 'p8', biz: 'dh', cat: 'Bebidas', name: 'Jugo de frutilla', desc: 'Frutilla natural licuada con leche o agua.', sizes: [['Vaso de 400 ml', 12]], antic: 0, daily: 20, alg: [], art: 'juice' },
  { id: 'p9', biz: 'dh', cat: 'Salados', name: 'Empanada de queso', desc: 'Empanada horneada rellena de queso criollo.', sizes: [['Unidad', 7]], antic: 0, daily: 36, alg: ['Gluten', 'Lactosa'], art: 'empanada' },
  { id: 'p10', biz: 'dh', cat: 'Salados', name: 'Sándwich de pollo', desc: 'Pan de molde, pollo desmenuzado, lechuga y tomate.', sizes: [['Unidad', 18]], antic: 0, daily: 10, alg: ['Gluten', 'Huevo'], art: 'sandwich' },
  { id: 'p11', biz: 'ca', cat: 'Tortas', name: 'Torta tres leches', desc: 'La receta de la casa, con canela.', sizes: [['Mediana (12 porciones)', 95]], antic: 2, daily: 2, alg: ['Lactosa', 'Huevo'], art: 'tresleches', rec: true },
  { id: 'p12', biz: 'ca', cat: 'Postres', name: 'Cheesecake', desc: 'Cheesecake de maracuyá.', sizes: [['Porción', 18]], antic: 0, daily: 10, alg: ['Gluten', 'Lactosa', 'Huevo'], art: 'cheesecake' },
  { id: 'p13', biz: 'ca', cat: 'Bebidas', name: 'Capuchino', desc: 'Espresso con leche espumada.', sizes: [['Taza de 250 ml', 15]], antic: 0, daily: 60, alg: ['Lactosa'], art: 'capuchino' },
  { id: 'p14', biz: 'ca', cat: 'Bebidas', name: 'Café americano', desc: 'Café de Caranavi.', sizes: [['Taza de 250 ml', 10]], antic: 0, daily: 60, alg: [], art: 'coffee' },
  { id: 'p15', biz: 'pn', cat: 'Salados', name: 'Pizza familiar', desc: 'Mozzarella, salsa de tomate y pepperoni. 8 porciones.', sizes: [['Familiar (8 porciones)', 85], ['Mediana (6 porciones)', 60]], antic: 0, daily: 20, alg: ['Gluten', 'Lactosa'], art: 'pizza', rec: true },
  { id: 'p16', biz: 'bda', cat: 'Postres', name: 'Brownie clásico', desc: 'El brownie de siempre.', sizes: [['Unidad', 12]], antic: 1, daily: 24, alg: ['Gluten', 'Huevo'], art: 'brownie', rec: true },
  { id: 'p17', biz: 'bda', cat: 'Postres', name: 'Caja de 6 brownies', desc: 'Seis brownies surtidos para regalar.', sizes: [['Caja', 68]], antic: 1, daily: 6, alg: ['Gluten', 'Huevo', 'Maní'], art: 'brownie' },
  { id: 'p18', biz: 'tml', cat: 'Tortas', name: 'Torta de cumpleaños personalizada', desc: 'Con el nombre y los colores que elijas.', sizes: [['Mediana (15 porciones)', 140], ['Grande (25 porciones)', 200]], antic: 3, daily: 2, alg: ['Gluten', 'Lactosa', 'Huevo'], art: 'bday', rec: true },
  { id: 'p19', biz: 'hfr', cat: 'Helados', name: 'Helado de dos bolas', desc: 'Elige dos sabores: chocolate, frutilla, vainilla o canela.', sizes: [['Cono', 14], ['Vaso', 15]], antic: 0, daily: 60, alg: ['Lactosa'], art: 'icecream', rec: true },
  { id: 'p20', biz: 'hfr', cat: 'Helados', name: 'Balde de helado 1 litro', desc: 'Para compartir. Un sabor por balde.', sizes: [['1 litro', 45]], antic: 0, daily: 12, alg: ['Lactosa'], art: 'icecream' },
  { id: 'p21', biz: 'bt', cat: 'Hamburguesas', name: 'Hamburguesa clásica', desc: 'Carne a la parrilla, queso, lechuga, tomate y salsa de la casa.', sizes: [['Simple', 25], ['Doble', 35]], antic: 0, daily: 40, alg: ['Gluten', 'Lactosa', 'Sésamo', 'Mostaza'], art: 'burger', rec: true },
  { id: 'p22', biz: 'bt', cat: 'Salados', name: 'Papas fritas', desc: 'Papas crocantes con sal de mar.', sizes: [['Porción', 12]], antic: 0, daily: 50, alg: [], art: 'fries' },
];

/* ---------- pedidos ---------- */
const it = (pid, size, qty, price, note) => ({ pid, size, qty, price, note: note || '' });
const SEED_ORDERS = [
  { id: 1043, biz: 'ca', client: 'Mayra Jaldin', items: [it('p11', 'Mediana (12 porciones)', 1, 95)], date: addDays(4), time: '10:00', mode: 'local', status: 'pendiente', sent: 'Hoy, 11:20', unread: false },
  { id: 1042, biz: 'dh', client: 'Mayra Jaldin', items: [it('p1', 'Mediana (12 porciones)', 1, 80, 'Feliz cumple, Ana'), it('p4', 'Unidad', 1, 12)], date: addDays(2), time: '16:30', mode: 'local', status: 'pendiente', sent: 'Hoy, 10:10', unread: true },
  { id: 1038, biz: 'bda', client: 'Mayra Jaldin', items: [it('p16', 'Unidad', 6, 12)], date: addDays(1), time: '15:00', mode: 'local', status: 'aceptado', sent: 'Ayer, 18:10', accepted: 'Ayer, 19:02', unread: false,
    chat: [{ f: 'v', t: '¡Hola Mayra! Acepté tu pedido. ¿Cómo prefieres pagar: QR, transferencia o al recoger?', h: '19:03' }, { f: 'c', t: 'Por QR, por favor. ¿Me lo pasas?', h: '19:10' }, { f: 'v', t: 'Claro, te lo envío por aquí. ¡Nos vemos mañana!', h: '19:12' }] },
  { id: 1031, biz: 'pn', client: 'Mayra Jaldin', items: [it('p15', 'Familiar (8 porciones)', 1, 85)], date: addDays(-2), time: '20:00', mode: 'local', status: 'rechazado', reason: 'No puedo atender ese día', msg: 'Ese día cerramos temprano por inventario. ¡Disculpa!', sent: 'Hace 3 días', unread: false },
  { id: 1045, biz: 'dh', client: 'Jorge Rojas', items: [it('p3', 'Grande (20 porciones)', 1, 160)], date: addDays(5), time: '11:00', mode: 'local', status: 'pendiente', sent: 'Hoy, 09:45', unread: true },
  { id: 1046, biz: 'dh', client: 'Luis Mendoza', items: [it('p2', 'Mediana (12 porciones)', 1, 95), it('p6', 'Caja de 6', 1, 28)], date: addDays(2), time: '16:30', mode: 'local', status: 'aceptado', sent: 'Ayer, 15:30', accepted: 'Ayer, 16:00', unread: false, chat: [] },
  { id: 1039, biz: 'dh', client: 'Carla Paz', items: [it('p4', 'Unidad', 12, 12)], date: addDays(2), time: '14:00', mode: 'local', status: 'aceptado', sent: 'Ayer, 12:00', accepted: 'Ayer, 12:30', unread: false, chat: [] },
  { id: 1040, biz: 'dh', client: 'Gabriel Ríos', items: [it('p1', 'Grande (20 porciones)', 1, 120)], date: addDays(3), time: '17:00', mode: 'local', status: 'aceptado', sent: 'Ayer, 10:00', accepted: 'Ayer, 10:20', unread: false, chat: [] },
  { id: 1041, biz: 'dh', client: 'Rocío Fernández', items: [it('p2', 'Grande (20 porciones)', 1, 140)], date: addDays(2), time: '18:00', mode: 'local', status: 'aceptado', sent: 'Ayer, 09:00', accepted: 'Ayer, 09:15', unread: false, chat: [] },
  { id: 1047, biz: 'dh', client: 'Daniela Soto', items: [it('p9', 'Unidad', 10, 7)], date: addDays(0), time: '17:30', mode: 'local', status: 'aceptado', sent: 'Hoy, 08:00', accepted: 'Hoy, 08:10', unread: false, chat: [] },
  { id: 1044, biz: 'ca', client: 'Mayra Jaldin', items: [it('p13', 'Taza de 250 ml', 2, 15), it('p12', 'Porción', 2, 18)], date: addDays(0), time: '19:00', mode: 'local', status: 'listo', sent: 'Hoy, 16:40', accepted: 'Hoy, 16:52', ready: 'Hoy, 17:20', unread: false },
  { id: 1036, biz: 'tml', client: 'Mayra Jaldin', items: [it('p18', 'Mediana (15 porciones)', 1, 140, 'Feliz día, mamá')], date: addDays(3), time: '11:00', mode: 'local', status: 'vencido', sent: 'Hace 2 días', unread: false },
  { id: 1030, biz: 'ca', client: 'Mayra Jaldin', items: [it('p11', 'Mediana (12 porciones)', 1, 95)], date: addDays(-6), time: '17:00', mode: 'local', status: 'entregado', sent: 'Hace 8 días', accepted: 'Hace 8 días', unread: false },
  { id: 1037, biz: 'dh', client: 'Carla Paz', items: [it('p1', 'Grande (20 porciones)', 1, 120)], date: addDays(-1), time: '16:00', mode: 'local', status: 'entregado', sent: 'Hace 4 días', accepted: 'Hace 4 días', unread: false },
  { id: 1034, biz: 'dh', client: 'Gabriel Ríos', items: [it('p4', 'Unidad', 6, 12)], date: addDays(-2), time: '11:00', mode: 'local', status: 'entregado', sent: 'Hace 3 días', accepted: 'Hace 3 días', unread: false },
  { id: 1035, biz: 'dh', client: 'Ana Vargas', items: [it('p5', 'Porción', 10, 18)], date: addDays(-1), time: '12:00', mode: 'local', status: 'rechazado', reason: 'Ya no tengo stock de ese producto', msg: '', sent: 'Hace 3 días', unread: false },
];
const MOTIVOS = ['Ya no tengo stock de ese producto', 'No puedo atender ese día', 'Fuera del horario de atención', 'Otro motivo'];
