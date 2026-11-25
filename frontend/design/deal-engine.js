(function(){
const MK = {
  'Poconos': { state: 'PA', towns: ['East Stroudsburg', 'Lake Harmony'], setting: 'lake_mountain', traveler: 'families driving from NYC and Philadelphia', growth: 0.032 },
  'Smokies': { state: 'TN', towns: ['Gatlinburg', 'Pigeon Forge', 'Sevierville'], setting: 'lake_mountain', traveler: 'families and groups on drive-in trips', growth: 0.045 },
  'Blue Ridge': { state: 'GA', towns: ['Blue Ridge', 'Ellijay'], setting: 'lake_mountain', traveler: 'couples and families from Atlanta', growth: 0.041 },
  'Catskills': { state: 'NY', towns: ['Hunter', 'Windham'], setting: 'lake_mountain', traveler: 'NYC weekenders and ski groups', growth: 0.035 },
  'Lake of the Ozarks': { state: 'MO', towns: ['Osage Beach'], setting: 'lake_mountain', traveler: 'Midwest families and boaters', growth: 0.028 },
  'Gulf Shores': { state: 'AL', towns: ['Gulf Shores', 'Orange Beach'], setting: 'beach_coastal', traveler: 'Southeast families, spring break', growth: 0.038 },
  '30A': { state: 'FL', towns: ['Santa Rosa Beach'], setting: 'beach_coastal', traveler: 'upscale multi-family groups', growth: 0.052 },
  'Outer Banks': { state: 'NC', towns: ['Kill Devil Hills'], setting: 'beach_coastal', traveler: 'multi-generational summer groups', growth: 0.03 },
  'Charlotte': { state: 'NC', towns: ['Charlotte'], setting: 'urban_hybrid', traveler: 'business travel and events', growth: 0.046 }
};
const SET = { lake_mountain: 'Lake / mountain', beach_coastal: 'Beach / coastal', urban_hybrid: 'Urban / hybrid' };
const FOCUS = { cash_flow: 'Cash flow', tax_savings: 'Tax savings', appreciation: 'Appreciation', lifestyle: 'Lifestyle' };
const dl = (id, city, state, market, price, beds, baths, lot, turnkey, built, rate, cc, setup, opex, rev, tax, features, highlights, notes) =>
  ({ id, city, state, market, price, beds, baths, lot, turnkey, built, rate, cc, setup: setup.map(([item, cost]) => ({ item, cost })), opex, rev: { low: rev[0], mid: rev[1], high: rev[2] }, tax, features, highlights, notes,
     comps: [{ revenue: Math.round(rev[1] * 0.96 / 100) * 100, bedrooms: beds, sleeps: beds * 2 + 2 }, { revenue: Math.round(rev[1] * 1.05 / 100) * 100, bedrooms: beds, sleeps: beds * 2 + 4 }] });
const DEALS = [
  dl('D-101','East Stroudsburg','PA','Poconos',469000,4,3,0.6,false,1978,0.07,0.03,[['Hot tub',16250],['Game room',25000],['Furniture and decor',55000]],38500,[98000,112000,124000],61000,['lake access','hot tub','game room'],['Short walk to lake access','Flat backyard with room for a sauna'],'Interior dated; budgeted paint and fixtures.'),
  dl('D-102','Gatlinburg','TN','Smokies',389000,3,2,0.4,true,2006,0.068,0.03,[['Furniture and decor',38000],['Hot tub',12000]],30000,[74000,86000,97000],48000,['views','hot tub'],['Long-range mountain views','Five minutes to downtown'],'Steep driveway; winter access can be tricky.'),
  dl('D-103','Sevierville','TN','Smokies',615000,5,4,1.1,false,2021,0.07,0.03,[['Pool',65000],['Furniture and decor',70000],['Theater room',18000]],52000,[138000,158000,176000],92000,['pool','views','seclusion'],['Built 2021, wooded lot','Room for a heated pool'],'Pool permit timeline is about four months.'),
  dl('D-104','Blue Ridge','GA','Blue Ridge',525000,4,3,2.3,true,2019,0.069,0.025,[['Furniture and decor',52000],['Barrel sauna',9000]],41000,[92000,104000,118000],66000,['views','seclusion'],['Ridge-top views on 2.3 acres','New roof and HVAC'],'Built 2019; minimal deferred maintenance.'),
  dl('D-105','Orange Beach','AL','Gulf Shores',720000,5,4,0.2,true,2012,0.071,0.03,[['Furniture and decor',60000]],64000,[142000,165000,185000],84000,['beach access','walkable'],['Two blocks to public beach access'],'HOA allows STR; confirm rental cap before offer.'),
  dl('D-106','Santa Rosa Beach','FL','30A',899000,5,5,0.18,false,1998,0.07,0.03,[['Pool',85000],['Furniture and decor',80000],['Design fee',15000]],78000,[160000,190000,215000],120000,['pool','beach access'],['Bikeable to the beach'],'Kitchen and baths need full refresh.'),
  dl('D-107','Charlotte','NC','Charlotte',410000,4,3,0.25,true,2016,0.069,0.03,[['Furniture and decor',40000]],33000,[68000,78000,88000],40000,['walkable'],['Ten minutes to uptown'],'City STR permit required.'),
  dl('D-108','Hunter','NY','Catskills',445000,4,2,3.0,false,1965,0.072,0.035,[['Hot tub',15000],['Bathroom addition',45000],['Furniture and decor',50000]],36000,[82000,96000,108000],58000,['views','hot tub','seclusion'],['Three acres near Hunter Mountain'],'Bathroom addition needed to reach 4 bd / 3 ba revenue.'),
  dl('D-109','Osage Beach','MO','Lake of the Ozarks',335000,4,3,0.5,true,2004,0.068,0.03,[['Dock repair',14000],['Furniture and decor',42000]],28000,[70000,80000,90000],41000,['lake access','dock'],['Private dock on a quiet cove'],'Dock needs board replacement.'),
  dl('D-110','Kill Devil Hills','NC','Outer Banks',610000,6,4,0.3,false,1994,0.07,0.03,[['Pool',70000],['Furniture and decor',65000]],58000,[120000,138000,152000],79000,['pool','beach access'],['Sleeps 16; ocean-side of the bypass'],'Flood zone AE; insurance quote pending.'),
  dl('D-111','Lake Harmony','PA','Poconos',359000,3,2,0.4,true,2015,0.07,0.03,[['Furniture and decor',35000],['Fire pit',4000]],29000,[62000,71000,80000],39000,['lake access','fire pit'],['Walk to Lake Harmony'],'Move-in ready.'),
  dl('D-112','Pigeon Forge','TN','Smokies',499000,4,4,0.7,true,2018,0.069,0.03,[['Furniture and decor',50000],['Game room',18000]],39000,[104000,118000,132000],63000,['views','game room','hot tub'],['Every bedroom has an en-suite'],'Strong comps; two similar listings above $121k.'),
  dl('D-113','Ellijay','GA','Blue Ridge',289000,3,2,1.8,false,1989,0.071,0.03,[['Hot tub',12000],['Deck rebuild',22000],['Furniture and decor',32000]],25000,[52000,61000,70000],33000,['seclusion','hot tub'],['Creek frontage'],'Deck must be rebuilt before listing.'),
  dl('D-114','Gulf Shores','AL','Gulf Shores',465000,4,3,0.15,true,2009,0.07,0.03,[['Furniture and decor',45000]],42000,[88000,100000,112000],52000,['beach access'],['Across the street from the beach'],'Elevated build; good wind mitigation.')
];
const S = (lake, beach, urban) => ({ lake_mountain: lake, beach_coastal: beach, urban_hybrid: urban });
const CLIENTS = [
  { id: 'C-01', name: 'Marcus T.', budget: 250000, flex: 'strict', dp: 0.2, cohost: 0.15, focus: 'cash_flow', prefs: ['Smokies', 'Poconos'], avoid: ['Gulf Shores'], setting: S(1, 2, 3), reno: 'low', wow: ['hot tub', 'views'], minBeds: 3, notes: 'Works in finance in Atlanta. Wants something fully hands-off.' },
  { id: 'C-02', name: 'Dana & Lee K.', budget: 450000, flex: 'flexible', dp: 0.25, cohost: 0, focus: 'tax_savings', prefs: ['30A', 'Gulf Shores'], avoid: ['Charlotte'], setting: S(2, 1, 3), reno: 'high', wow: ['pool'], minBeds: 4, notes: 'High W-2 income; main goal is the cost-segregation tax benefit. Will self-manage.' },
  { id: 'C-03', name: 'Priya S.', budget: 300000, flex: 'flexible', dp: 0.2, cohost: 0.12, focus: 'cash_flow', prefs: ['Poconos', 'Blue Ridge', '30A'], avoid: ['Charlotte'], setting: S(1, 2, 3), reno: 'medium', wow: ['views', 'seclusion'], minBeds: 4, notes: 'Lives in NJ, wants something within a drive. Prefers newer cabins.' },
  { id: 'C-04', name: 'Owen R.', budget: 200000, flex: 'strict', dp: 0.15, cohost: 0.2, focus: 'appreciation', prefs: [], avoid: [], setting: S(2, 1, 3), reno: 'low', wow: [], minBeds: 3, notes: 'First STR. No location preference yet.' },
  { id: 'C-05', name: 'Hannah W.', budget: 350000, flex: 'strict', dp: 0.2, cohost: 0.15, focus: 'lifestyle', prefs: ['Lake of the Ozarks', 'Catskills'], avoid: [], setting: S(1, 3, 2), reno: 'medium', wow: ['lake access', 'fire pit'], minBeds: 3, notes: 'Plans to use it 6–8 weeks a year with family.' },
  { id: 'C-06', name: 'Javier M.', budget: 500000, flex: 'flexible', dp: 0.25, cohost: 0.12, focus: 'cash_flow', prefs: [], avoid: ['Catskills'], setting: S(2, 1, 3), reno: 'high', wow: ['pool', 'game room'], minBeds: 5, notes: 'Open to anywhere with strong numbers.' },
  { id: 'C-07', name: 'Beth A.', budget: 280000, flex: 'strict', dp: 0.2, cohost: 0.1, focus: 'tax_savings', prefs: ['Smokies'], avoid: ['Outer Banks'], setting: S(1, 2, 3), reno: 'low', wow: ['hot tub'], minBeds: 4, notes: 'Physician; wants the tax benefit this year.' },
  { id: 'C-08', name: 'Sam & Ari N.', budget: 320000, flex: 'flexible', dp: 0.2, cohost: 0.15, focus: 'appreciation', prefs: ['Charlotte', 'Blue Ridge'], avoid: [], setting: S(2, 3, 1), reno: 'medium', wow: ['walkable'], minBeds: 3, notes: 'Long hold; may move into it in ten years.' },
  { id: 'C-09', name: 'Grace L.', budget: 230000, flex: 'strict', dp: 0.2, cohost: 0.12, focus: 'lifestyle', prefs: [], avoid: ['Charlotte'], setting: S(2, 1, 3), reno: 'low', wow: ['beach access'], minBeds: 3, notes: 'Knows she wants the beach, not sure which coast.' },
  { id: 'C-10', name: 'Tom H.', budget: 260000, flex: 'flexible', dp: 0.25, cohost: 0.15, focus: 'cash_flow', prefs: ['Lake of the Ozarks', 'Smokies'], avoid: [], setting: S(1, 2, 3), reno: 'medium', wow: ['lake access', 'dock'], minBeds: 4, notes: 'Boats most summer weekends.' }
];
const FEEDBACK = {
  'C-01': [{ deal: 'D-083', reaction: 'down', comment: "Too much work, I don't have time for a project.", date: '2026-10-11' }, { deal: 'D-102', reaction: 'up', comment: 'Like the views.', date: '2026-10-18' }],
  'C-02': [{ deal: 'D-075', reaction: 'up', comment: 'The tax numbers here are what we want.', date: '2026-10-03' }],
  'C-03': [{ deal: 'D-079', reaction: 'up', comment: 'Love the view deck, this is the vibe', date: '2026-10-02' }, { deal: 'D-088', reaction: 'down', comment: "Backyard feels too small for what we'd want to add", date: '2026-10-06' }, { deal: 'D-091', reaction: 'down', comment: 'Too much renovation for us', date: '2026-10-09' }],
  'C-05': [{ deal: 'D-060', reaction: 'up', comment: 'The dock is perfect.', date: '2026-09-21' }, { deal: 'D-066', reaction: 'down', comment: '', date: '2026-09-28' }],
  'C-06': [{ deal: 'D-070', reaction: 'down', comment: 'Not enough to do nearby for the kids.', date: '2026-10-15' }],
  'C-09': [{ deal: 'D-072', reaction: 'down', comment: 'Water is too cold up there.', date: '2026-10-20' }]
};
const CALLS = {
  'C-03': [{ date: '2026-09-29', summary: 'Wants something low-maintenance for family trips. Mentioned the Smokies but open to a lake. Could stretch the budget if returns are strong.' }],
  'C-04': [{ date: '2026-10-14', summary: "Grew up going to the Gulf Coast. Doesn't mind which state. Wants something he could resell in five to seven years." }],
  'C-05': [{ date: '2026-09-12', summary: 'Wants a fire pit and space for the kids to run around. Lake is the priority over mountains.' }],
  'C-06': [{ date: '2026-10-08', summary: 'Hosts big family reunions and needs room for 14 or more. A pool is a must for summer.' }],
  'C-09': [{ date: '2026-10-17', summary: 'Grew up in Florida and wants white sand. Would rather avoid hurricane-heavy stretches of coast if possible.' }],
  'C-10': [{ date: '2026-09-30', summary: 'Boats every weekend in summer; dock access would be ideal.' }]
};
const src = (type, date, quote, ref) => ({ type, date, quote, ref });
const SIGNALS = {
  'C-01': [{ label: 'Prefers turnkey homes', short: 'turnkey homes', test: { k: 'turnkey' }, pts: 6, applies: 'turnkey deals', sources: [src('feedback', '2026-10-11', "Too much work, I don't have time for a project.", 'D-083')] }],
  'C-03': [
    { label: 'Wants low-maintenance, turnkey homes', short: 'low-maintenance homes', test: { k: 'turnkey' }, pts: 6, applies: 'turnkey deals', sources: [src('call', '2026-09-29', 'Wants something low-maintenance for family trips.'), src('feedback', '2026-10-09', 'Too much renovation for us', 'D-091')] },
    { label: 'Open to the Smokies', short: 'the Smokies', test: { k: 'market', v: 'Smokies' }, pts: 5, applies: 'deals in the Smokies', sources: [src('call', '2026-09-29', 'Mentioned the Smokies but open to a lake.')] },
    { label: 'Prefers newer homes', short: 'newer homes', test: { k: 'built', min: 2010 }, pts: 4, applies: 'homes built 2010 or later', sources: [src('notes', null, 'Prefers newer cabins.')] },
    { label: 'Wants usable outdoor space', short: 'outdoor space', test: { k: 'lot', min: 0.5 }, pts: 4, applies: 'lots of 0.5 acres or more', sources: [src('feedback', '2026-10-06', "Backyard feels too small for what we'd want to add", 'D-088')] },
    { label: 'Willing to stretch budget', short: '', test: null, pts: 0, applies: '', sources: [src('call', '2026-09-29', 'Could stretch the budget if returns are strong.')] }
  ],
  'C-04': [{ label: 'Leans toward the Gulf Coast', short: 'the Gulf Coast', test: { k: 'markets', v: ['Gulf Shores', '30A'] }, pts: 5, applies: 'Gulf Shores and 30A deals', sources: [src('call', '2026-10-14', 'Grew up going to the Gulf Coast.')] }],
  'C-05': [{ label: 'Wants space for kids outdoors', short: 'outdoor space', test: { k: 'lot', min: 0.5 }, pts: 4, applies: 'lots of 0.5 acres or more', sources: [src('call', '2026-09-12', 'Wants a fire pit and space for the kids to run around.')] }, { label: 'Values a private dock', short: 'a dock', test: { k: 'feature', v: 'dock' }, pts: 5, applies: 'deals with a dock', sources: [src('feedback', '2026-09-21', 'The dock is perfect.', 'D-060')] }],
  'C-06': [{ label: 'Pool is a must', short: 'a pool', test: { k: 'feature', v: 'pool' }, pts: 7, applies: 'deals with a pool', sources: [src('call', '2026-10-08', 'A pool is a must for summer.')] }],
  'C-09': [{ label: 'Wants white-sand Gulf beaches', short: 'Gulf beaches', test: { k: 'markets', v: ['Gulf Shores', '30A'] }, pts: 6, applies: 'Gulf Shores and 30A deals', sources: [src('call', '2026-10-17', 'Grew up in Florida and wants white sand.'), src('feedback', '2026-10-20', 'Water is too cold up there.', 'D-072')] }, { label: 'Avoid hurricane-heavy coast', short: 'less storm exposure', test: { k: 'market', v: 'Outer Banks' }, pts: -5, applies: 'Outer Banks deals', sources: [src('call', '2026-10-17', 'Would rather avoid hurricane-heavy stretches of coast if possible.')] }],
  'C-10': [{ label: 'Wants dock access', short: 'dock access', test: { k: 'feature', v: 'dock' }, pts: 5, applies: 'deals with a dock', sources: [src('call', '2026-09-30', 'Boats every weekend in summer; dock access would be ideal.')] }]
};
const KEYWORDS = [
  [/yard|outdoor|lot\b|space|acre/i, { k: 'lot', min: 0.5 }, 'Wants usable outdoor space', 'outdoor space', 'lots of 0.5 acres or more'],
  [/renovat|dated|too much work|fixer|project/i, { k: 'turnkey' }, 'Prefers turnkey homes', 'turnkey homes', 'turnkey deals'],
  [/pool/i, { k: 'feature', v: 'pool' }, 'Interested in a pool', 'a pool', 'deals with a pool'],
  [/view/i, { k: 'feature', v: 'views' }, 'Values views', 'views', 'deals with views'],
  [/lake|dock|water/i, { k: 'feature', v: 'lake access' }, 'Wants water access', 'water access', 'deals with lake access'],
  [/old|newer|new build|modern/i, { k: 'built', min: 2010 }, 'Prefers newer homes', 'newer homes', 'homes built 2010 or later']
];
const TODAY = '2026-11-23';
const $ = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const pct = (x, d = 1) => (x * 100).toFixed(d) + '%';
const clamp = x => Math.max(0, Math.min(1, x));
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fd = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${MON[+m - 1]} ${+d}, ${y}`; };
const first = c => c.name.split(' ')[0];
const dealById = id => DEALS.find(d => d.id === id);

function calc(d, c) {
  const setup = d.setup.reduce((a, s) => a + s.cost, 0);
  const down = d.price * c.dp, closing = d.price * d.cc, setupB = setup * 1.1;
  const cash = down + closing + setupB;
  const loan = d.price * (1 - c.dp), i = d.rate / 12;
  const ds = 12 * loan * i / (1 - Math.pow(1 + i, -360));
  const rows = ['low', 'mid', 'high'].map(k => { const rev = d.rev[k], co = rev * c.cohost, cf = rev - d.opex - co - ds; return { k, rev, co, cf, coc: cf / cash }; });
  return { setup, down, closing, setupB, cash, loan, ds, rows };
}
function rules(d, c, m) {
  const r = [], low = m.rows[0], cap = c.budget * (c.flex === 'flexible' ? 1.1 : 1);
  if (m.cash > cap) r.push({ code: 'budget', label: 'Over budget', detail: c.flex === 'flexible' ? `Cash needed ${$(m.cash)} is above the flexible limit of ${$(cap)} (budget ${$(c.budget)} + 10%).` : `Cash needed ${$(m.cash)} is above the strict budget of ${$(c.budget)}.` });
  if (c.avoid.includes(d.market)) r.push({ code: 'market', label: 'Avoided market', detail: `${d.market} is on ${first(c)}'s avoid list.` });
  if (d.beds < c.minBeds) r.push({ code: 'beds', label: 'Too few bedrooms', detail: `${d.beds} bedrooms; ${first(c)}'s minimum is ${c.minBeds}.` });
  if (c.focus === 'lifestyle') { if (low.cf < 0) r.push({ code: 'pencil', label: "Doesn't pencil", detail: `Cash flow on low revenue is ${$(low.cf)}/yr; lifestyle clients need $0 or more.` }); }
  else if (low.coc < 0.03) r.push({ code: 'pencil', label: "Doesn't pencil", detail: `CoC on low revenue is ${pct(low.coc, 2)}; the minimum is 3.00%.` });
  return r;
}
function hit(t, d) {
  if (!t) return false;
  switch (t.k) {
    case 'turnkey': return d.turnkey;
    case 'lot': return d.lot >= t.min;
    case 'built': return d.built >= t.min;
    case 'market': return d.market === t.v;
    case 'markets': return t.v.includes(d.market);
    case 'feature': return d.features.includes(t.v);
  }
  return false;
}
const srcLabel = s => s.type === 'call' ? `call, ${fd(s.date)}` : s.type === 'feedback' ? `feedback on ${s.ref}, ${fd(s.date)}` : s.type === 'new' ? `new feedback on ${s.ref}` : 'onboarding notes';

function score(d, c, m, sigs, adj) {
  const f = [], low = m.rows[0], mid = m.rows[1], mk = MK[d.market], sr = c.setting[mk.setting];
  let p;
  if (c.focus === 'cash_flow') { p = Math.round(40 * clamp(mid.coc / 0.2) + 15 * clamp(low.coc / 0.12)); f.push({ t: `${pct(mid.coc)} mid CoC`, p, k: 'focus' }); }
  else if (c.focus === 'tax_savings') { const ratio = d.tax / m.cash; p = Math.round(55 * clamp(ratio / 0.5)); f.push({ t: `${$(d.tax)} est. tax savings`, p, k: 'focus' }); }
  else if (c.focus === 'appreciation') { p = Math.round(40 * clamp(mk.growth / 0.055) + 15 * clamp(low.coc / 0.1)); f.push({ t: `${pct(mk.growth)} yearly price growth`, p, k: 'focus' }); }
  else { const wm = d.features.filter(x => c.wow.includes(x)); p = Math.round(30 * [0, 1, 0.5, 0][sr] + 25 * clamp(wm.length / 2)); f.push({ t: `${SET[mk.setting]} setting (#${sr})${wm.length ? ' + ' + wm.join(', ') : ''}`, p, k: 'focus' }); }
  if (c.prefs.includes(d.market)) f.push({ t: `Preferred market`, p: 10, k: 'fact', why: `a preferred market (${d.market})` });
  if (c.focus !== 'lifestyle') {
    const sp = sr === 1 ? 6 : sr === 2 ? 3 : 0;
    if (sp) f.push({ t: `${SET[mk.setting]} is setting #${sr}`, p: sp, k: 'fact', why: `a #${sr}-ranked ${SET[mk.setting].toLowerCase()} setting` });
    d.features.filter(x => c.wow.includes(x)).forEach(w => f.push({ t: `Wow factor: ${w}`, p: 4, k: 'fact', why: `the ${w} wow factor` }));
  }
  if (c.reno === 'low' && !d.turnkey) f.push({ t: 'Needs setup work', p: -6, k: 'fact', why: 'needs setup work against a low renovation appetite' });
  if (m.cash > c.budget) f.push({ t: `Uses flexible budget (+${pct(m.cash / c.budget - 1, 0)})`, p: -4, k: 'fact', why: `uses ${pct(m.cash / c.budget - 1, 0)} of the flexible budget allowance` });
  sigs.forEach(sg => { if (sg.pts && hit(sg.test, d)) f.push({ t: sg.label, p: sg.pts, k: sg.isNew ? 'new' : 'inferred', why: `${sg.short} (inferred from ${srcLabel(sg.sources[0])})`, title: sg.sources.map(s => `“${s.quote}” — ${srcLabel(s)}`).join('\n') }); });
  if (adj) f.push({ t: adj > 0 ? 'Client liked this deal' : 'Client passed on this deal', p: adj, k: 'new', why: adj > 0 ? 'a thumbs up from the client' : 'a thumbs down from the client' });
  return { total: f.reduce((a, x) => a + x.p, 0), factors: f };
}
function explain(d, c, m, sc) {
  const low = m.rows[0], mid = m.rows[1], mk = MK[d.market], n = first(c);
  let s;
  if (c.focus === 'cash_flow') s = `${pct(mid.coc)} cash-on-cash at mid revenue on ${$(m.cash)} cash needed, and ${pct(low.coc)} if revenue comes in low.`;
  else if (c.focus === 'tax_savings') s = `Estimated ${$(d.tax)} in year-one tax savings against ${$(m.cash)} cash needed, while still returning ${pct(low.coc)} CoC on low revenue.`;
  else if (c.focus === 'appreciation') s = `${d.market} homes are expected to gain ${pct(mk.growth)} a year, and ${pct(low.coc)} CoC on low revenue keeps the property self-funding.`;
  else s = `${SET[mk.setting]} is ${n}'s #${c.setting[mk.setting]} setting, and cash flow stays at ${$(low.cf)}/yr even on low revenue.`;
  const pos = sc.factors.filter(f => f.k !== 'focus' && f.p > 0 && f.why).sort((a, b) => b.p - a.p).slice(0, 2).map(f => f.why);
  const neg = sc.factors.filter(f => f.p < 0 && f.why).sort((a, b) => a.p - b.p)[0];
  if (pos.length) s += ` Matches ${pos.join(' and ')}.`;
  if (neg) s += ` Trade-off: ${neg.why}.`;
  return s;
}


window.DealEngine = { MK, SET, FOCUS, DEALS, CLIENTS, FEEDBACK, CALLS, SIGNALS, KEYWORDS, TODAY, $, pct, fd, first, dealById, calc, rules, hit, srcLabel, score, explain };
})();
