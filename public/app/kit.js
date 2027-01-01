/* Shared engine: saved state, navigation, sheets, chat, people, dates.
   Each app supplies its own screens (V), actions (A), delayed events (E) and starting data. */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const gbp = n => (n < 0 ? '−' : '') + '£' + Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(+n.toFixed(2)) ? 0 : 2, maximumFractionDigits: 2 });
const plural = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`;
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/* dates are kept as local yyyy-mm-dd strings */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const today = () => iso(new Date());
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const day = n => plus(today(), n);
const fmt = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => D(s).toLocaleDateString('en-GB', o).replace(',', '');
const nice = s => s === today() ? 'Today' : s === day(1) ? 'Tomorrow' : fmt(s);
const dow = s => (D(s).getDay() + 6) % 7;               // Monday = 0
const weekOf = s => plus(s, -dow(s));
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = m => { m = (m + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'Now' : m < 60 ? m + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd'; };

/* people: a small flat portrait built from a few choices */
const SKIN = ['#f6d3b8', '#eab98f', '#cf9466', '#a86d43', '#7a4a2c', '#553120'];
const HAIR = { k: '#1d1a1e', b: '#4a2e20', c: '#8a5630', g: '#d9a552', r: '#b5482a', s: '#b9b6b4' };
const hairBack = {
  long: 'M28 50C25 20 38 15 50 15s25 6 22 35c0 14 4 24 3 34H25c-1-10 3-20 3-34Z',
  bob: 'M28 48C26 20 39 15 50 15s24 6 22 33l1 17c-5 5-11 3-12-3H39c-1 6-7 8-12 3Z',
  afro: 'M50 9c18 0 29 13 27 30 1 13-6 22-13 22H36c-7 0-14-9-13-22C21 22 32 9 50 9Z',
  bun: 'M42 13a9 9 0 1 1 17 0 9 9 0 0 1-17 0Z', pony: 'M66 26c13 1 17 16 12 32-3 7-9 5-9-1Z'
};
const hairFront = {
  long: 'M33 45c-1-18 7-24 18-24s18 7 16 24c-3-8-8-13-15-15-5 5-13 8-19 15Z',
  bob: 'M32 43c0-16 8-22 18-22s18 6 18 22c-4-6-6-9-7-12-9 3-21 3-24 2-2 3-4 6-5 10Z',
  afro: 'M33 40c1-11 8-15 17-15s16 4 17 15c-5-6-10-7-17-7s-12 1-17 7Z',
  bun: 'M32 44c-2-18 8-25 18-25s20 7 18 25c-3-9-8-13-18-13s-15 4-18 13Z',
  pony: 'M32 44c-2-18 8-25 18-25s20 7 18 25c-4-7-7-12-12-14-6 4-17 5-24 14Z',
  short: 'M32 45c-4-19 6-28 20-28 13 0 20 10 16 28-1-6-3-9-6-12-8 2-17 1-23-2-3 4-6 8-7 14Z',
  crop: 'M33 40c0-14 7-19 17-19s17 5 17 19c-3-6-5-8-8-9H41c-3 1-5 3-8 9Z',
  quiff: 'M33 43c-3-12 0-17 5-20-1-5 9-9 18-7 10 2 14 11 11 27-2-6-4-9-7-11-8 1-16 0-21-2-3 3-5 7-6 13Z',
  curly: 'M32 43c-5-4-3-11 1-12-2-7 5-11 9-9 3-6 12-6 15-1 6-2 11 3 9 8 5 2 5 10 1 14-1-6-3-9-6-11-8 2-15 2-22 0-3 3-5 6-7 11Z', bald: ''
};
function face(p, size = 44) {
  const [sk, hc, hs, top, bg, ex = ''] = p.split(' '); const skin = SKIN[+sk], hair = HAIR[hc] || hc;
  const lip = +sk > 3 ? '#2a1410' : '#8d4a3c', hij = hs === 'hijab';
  return `<span class="av" style="width:${size}px;height:${size}px;background:${bg}" aria-hidden="true"><svg viewBox="0 0 100 100">
  ${hij ? `<path d="M26 50C24 22 36 14 50 14s26 8 24 36c0 16 8 24 10 34H16c2-10 10-18 10-34Z" fill="${hair}"/>` : hairBack[hs] ? `<path d="${hairBack[hs]}" fill="${hair}"/>` : ''}
  <path d="M8 102c1-20 18-27 42-27s41 7 42 27Z" fill="${top}"/><path d="M42 60h16v13c0 5-4 8-8 8s-8-3-8-8Z" fill="${skin}"/><path d="M42 64c5 5 11 5 16 0v5c-5 4-11 4-16 0Z" fill="#000" opacity=".13"/>
  <path d="M33 42c0-14 7-20 17-20s17 6 17 20c0 16-8 26-17 26S33 58 33 42Z" fill="${skin}"/>${hij ? '' : `<circle cx="32.500" cy="47" r="4" fill="${skin}"/><circle cx="67.500" cy="47" r="4" fill="${skin}"/>`}
  ${ex.includes('b') ? `<path d="M33.500 47c0 15 7 24 16.500 24s16.500-9 16.500-24c-2 8-5 10-9 9.500-4-1.500-11-1.500-15 0-4 .5-7-1.500-9-9.500Z" fill="${hair}"/>` : ''}
  <circle cx="43" cy="46" r="2" fill="#1c1418"/><circle cx="57" cy="46" r="2" fill="#1c1418"/><path d="M39.500 40.500q3.500-2 6.500 0M54 40.500q3-2 6.500 0" stroke="${hair}" stroke-width="1.800" fill="none" stroke-linecap="round"/>
  <path d="M50 47l-1.500 5.500h2.500" stroke="#000" opacity=".22" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M44 57.500q6 5 12 0" stroke="${ex.includes('b') ? '#f3e4da' : lip}" stroke-width="2.200" fill="none" stroke-linecap="round"/>
  ${hij ? `<path d="M31 48c-1-20 8-27 19-27s20 7 19 27c0-12-7-19-19-19s-19 7-19 19Z" fill="${hair}"/><path d="M32 56c4 12 10 17 18 17s14-5 18-17c4 14 6 20 2 26H30c-4-6-2-12 2-26Z" fill="${hair}"/>` : hairFront[hs] ? `<path d="${hairFront[hs]}" fill="${hair}"/>` : ''}
  ${ex.includes('g') ? `<g fill="none" stroke="#1d1a22" stroke-width="1.700"><circle cx="42.500" cy="46.500" r="6"/><circle cx="57.500" cy="46.500" r="6"/><path d="M48.500 46h3"/></g>` : ''}
  ${ex.includes('h') ? `<path d="M32 36c10-6 26-6 36 0v-6c-10-6-26-6-36 0Z" fill="#fff"/>` : ''}</svg></span>`;
}
const faces = (l, size = 30, max = 4) => `<span class="avs">${l.slice(0, max).map(f => face(f, size)).join('')}</span>`;

/* ---------- app state ---------- */
let S, UI = { sheet: null, toast: null, draft: '' }, V = {}, A = {}, E = {}, CFG, lastKey = '', dir = '';
const save = () => { try { localStorage.setItem(CFG.key, JSON.stringify(S)); } catch { } };
const get = p => p.split('.').reduce((o, k) => o?.[k], { S, UI });
const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], { S, UI })[l] = v; };
const cur = () => S.nav[S.nav.length - 1];
const go = (n, p) => { dir = 'push'; UI.sheet = null; S.nav.push({ n, p }); };
const swap = (n, p) => { dir = 'push'; UI.sheet = null; S.nav[S.nav.length - 1] = { n, p }; };
const back = () => { dir = 'pop'; UI.sheet = null; if (S.nav.length > 1) S.nav.pop(); };
const tab = n => { UI.sheet = null; dir = ''; S.nav = [{ n }]; };
const sheet = f => { UI.sheet = f; };
let toastT; const toast = (m, i = 'check') => { UI.toast = `${ic(i, 's')}<span>${esc(m)}</span>`; clearTimeout(toastT); toastT = setTimeout(() => { UI.toast = null; $('#toast').innerHTML = ''; }, 2800); };
const later = (ms, fn, arg) => S.q.push({ at: Date.now() + ms, fn, arg });

/* ---------- small building blocks ---------- */
const at = (a, v) => `data-a="${a}"${v === undefined ? '' : ` data-v="${esc(v)}"`}`;
const chip = (label, on, a, v, i) => `<button class="chip" aria-pressed="${!!on}" ${at(a, v)}>${i ? ic(i, 's') : ''}${label}</button>`;
const sw = (on, a, v, label) => `<button class="sw" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" ${at(a, v)}></button>`;
const head = (title, o = {}) => `<header class="top">${o.root ? '' : `<button class="ib" ${at(o.close || '_back')} aria-label="Back">${ic(o.x ? 'x' : 'arrow-left')}</button>`}<h1>${title}</h1>${o.right || ''}</header>`;
const shHead = (t, s = '') => `<div class="sh"><div><h2>${t}</h2>${s ? `<p class="mute mt" style="margin-top:6px">${s}</p>` : ''}</div><button class="ib" ${at('_close')} aria-label="Close">${ic('x')}</button></div>`;
const field = (label, m, o = {}) => `<label class="fld"><span>${label}</span><input id="f-${m.replace(/\W/g, '-')}" data-m="${m}" ${o.r ? 'data-r' : ''} type="${o.type || 'text'}" ${o.type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(get(m))}" placeholder="${esc(o.ph || '')}" ${o.attr || ''}></label>`;
const pick = (label, m, opts, o = {}) => `<label class="fld"><span>${label}</span><select id="f-${m.replace(/\W/g, '-')}" data-m="${m}" ${o.r ? 'data-r' : ''}>${opts.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(get(m)) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
const area = (label, m, o = {}) => `<label class="fld"><span>${label}</span><textarea id="f-${m.replace(/\W/g, '-')}" data-m="${m}" rows="${o.rows || 3}" placeholder="${esc(o.ph || '')}">${esc(get(m))}</textarea></label>`;
const empty = (i, t, p, btn = '') => `<div class="empty">${ic(i)}<h2>${t}</h2><p>${p}</p>${btn}</div>`;
const bill = (lines, total) => `<div class="bill">${lines.map(([l, v]) => `<div><span class="mute">${l}</span><span class="num nw">${typeof v === 'number' ? gbp(v) : v}</span></div>`).join('')}<div class="tot"><span>Total</span><span class="num">${gbp(total)}</span></div></div>`;

/* payment is simulated: no card details are asked for or sent anywhere */
const pay = (title, lines, total, then, arg, note = '') => sheet(() => UI.payS === 2
  ? `<div class="c" style="padding-bottom:40px"><div class="tick">${ic('check')}</div><h2>${total ? 'Payment complete' : 'All booked'}</h2></div>`
  : `${shHead(title)}${bill(lines, total)}${note ? `<p class="sm mute mt">${note}</p>` : ''}
    ${total ? `<div class="li mt" style="border-top:1px solid var(--line);border-bottom:0">${ic('wallet')}<span class="g">Demo card ending 4242</span><span class="xs mute">No money moves</span></div>` : ''}
    <button class="btn mt" ${at('_pay', then)} ${UI.payS ? 'disabled' : ''}>${UI.payS === 1 ? '<span class="spin"></span>' : total ? `Pay ${gbp(total)}` : 'Confirm'}</button>`) || (UI.payArg = arg, UI.payS = 0);

/* chat */
const chatBy = id => S.chats.find(c => c.id === id);
const sys = (id, t) => { const c = chatBy(id); if (c) c.msgs.push({ sys: 1, t, at: Date.now() }); };
const say = (id, t, unread = true) => { const c = chatBy(id); if (!c) return; c.msgs.push({ t, at: Date.now() }); c.typing = 0; const open = cur().n === 'chat' && cur().p === id; if (unread && !open) c.unread = (c.unread || 0) + 1; };
const ensureChat = (id, name, f, sub, first) => { if (!chatBy(id)) S.chats.unshift({ id, name, f, sub, msgs: first ? [{ t: first, at: Date.now() }] : [], unread: 0 }); return id; };
const unread = () => S.chats.reduce((n, c) => n + (c.unread || 0), 0);
const chatFace = (c, s) => Array.isArray(c.f) ? `<span class="row" style="width:${s}px;gap:0">${face(c.f[0], s * .7)}<span style="margin-left:-${s * .3}px;margin-top:${s * .3}px">${face(c.f[1], s * .7)}</span></span>` : face(c.f, s);
const chatList = () => { const l = [...S.chats].sort((a, b) => (b.msgs.at(-1)?.at || 0) - (a.msgs.at(-1)?.at || 0)); return l.length ? l.map(c => `<button class="li" ${at('_chat', c.id)}>${chatFace(c, 52)}<span class="g"><span class="row sp"><b>${esc(c.name)}</b><span class="xs mute nw">${c.msgs.length ? ago(c.msgs.at(-1).at) : ''}</span></span><span class="sm ${c.unread ? 'b' : 'mute'}" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.typing ? 'Typing…' : c.msgs.at(-1)?.t || c.sub)}</span></span>${c.unread ? '<span class="dot"></span>' : ''}</button>`).join('') : empty('message-circle', 'No messages yet', CFG.noChats || 'Conversations will show up here.'); };
const chatScreen = id => { const c = chatBy(id); if (!c) return head('Chat'); c.unread = 0;
  return `<header class="top"><button class="ib" ${at('_back')} aria-label="Back">${ic('arrow-left')}</button>${chatFace(c, 40)}<div style="flex:1"><h1>${esc(c.name)}</h1><p class="xs mute">${esc(c.sub || '')}</p></div></header>
  <div class="body" data-end><div class="msgs">${c.msgs.map(m => `<div class="msg ${m.me ? 'me' : ''} ${m.sys ? 'sys' : ''}">${m.who ? `<b class="xs">${esc(m.who)}</b><br>` : ''}${esc(m.t)}</div>`).join('')}${c.typing ? '<div class="msg typing"><i></i><i></i><i></i></div>' : ''}</div></div>
  <div class="foot">${c.quick?.length && c.msgs.length < 9 ? `<div class="hs" style="margin-bottom:10px">${c.quick.map(q => `<button class="chip" ${at('_quick', q)}>${esc(q)}</button>`).join('')}</div>` : ''}<form class="cmp" data-f="_send"><input id="draft" data-m="UI.draft" value="${esc(UI.draft)}" placeholder="Message" aria-label="Message" autocomplete="off"><button class="ib" aria-label="Send">${ic('send')}</button></form></div>`; };
const sendMsg = t => { const c = chatBy(cur().p); if (!c || !t.trim()) return;  c.msgs.push({ me: 1, t: t.trim(), at: Date.now() }); UI.draft = ''; if (!c.typing) { c.typing = 1; later(1500 + Math.random() * 900, '_reply', { id: c.id, t }); } };
const answer = (t, rules, fall) => (rules.find(([r]) => r.test(t)) || [0, fall[t.length % fall.length]])[1];

const shareRow = () => `<claude-share hidden><button class="li"><span class="ib">${ic('share-2')}</span><span class="g b">Share this prototype</span>${ic('chevron-right', 's')}</button></claude-share>`;
const resetRow = `<button class="li" ${at('_reset')}><span class="ib">${ic('refresh-cw')}</span><span class="g"><b>Start again</b><span class="sm mute" style="display:block">Clears everything you've done here</span></span></button>`;

Object.assign(A, {
  _back: () => UI.payS ? false : back(), _close: () => { if (UI.payS) return false; UI.sheet = null; }, _tab: tab, _go: v => { const [n, p] = v.split('|'); go(n, p); },
  _chat: id => { UI.draft = ''; go('chat', id); }, _quick: q => sendMsg(q), _send: () => sendMsg(UI.draft),
  _toggle: p => set(p, !get(p)), _set: v => { const i = v.indexOf('='); set(v.slice(0, i), v.slice(i + 1)); }, _num: v => { const [p, d, lo, hi] = v.split('|'); set(p, clamp(+get(p) + +d, +lo, +hi)); },
  _pay: then => { if (UI.payS) return false; UI.payS = 1; const u = UI.sheet, n = cur(); setTimeout(() => { if (UI.sheet !== u || cur() !== n) return UI.payS = 0; UI.payS = 2; draw(); setTimeout(() => { if (UI.sheet !== u || cur() !== n) return UI.payS = 0; UI.payS = 0; UI.sheet = null; A[then](UI.payArg); save(); draw(); }, 950); }, 850); },
  _reset: () => sheet(() => `${shHead('Start again?', "This clears everything you've done in this prototype and takes you back to the welcome screen.")}<button class="btn" ${at('_reset2')}>Clear and restart</button>`),
  _reset2: () => { S = fresh(); UI.sheet = null; dir = ''; }
});
E._reply = ({ id, t }) => { const c = chatBy(id); if (c) { const r = CFG.reply(c, t); Array.isArray(r) ? (c.msgs.push({ who: r[0], t: r[1], at: Date.now() }), c.typing = 0, cur().p !== id && (c.unread = (c.unread || 0) + 1)) : say(id, r); } };

/* alerts: anything that happens while you're elsewhere is kept here */
const note = (t, i = 'bell', to = '') => { S.alerts.unshift({ id: uid(), t, i, to, at: Date.now(), n: 1 }); S.alerts.length = Math.min(S.alerts.length, 30); toast(t, i); };
const bell = (cls = 'ib') => { const n = S.alerts.filter(a => a.n).length; return `<button class="${cls}" ${at('_alerts')} aria-label="Alerts${n ? ', ' + n + ' new' : ''}" style="position:relative">${ic('bell', cls ? '' : 's')}${n ? '<span class="dot" style="position:absolute;right:10px;top:10px"></span>' : ''}</button>`; };
V.alerts = () => `${head('Alerts')}<div class="body">${S.alerts.length ? S.alerts.map(a => `<button class="li" ${a.to ? at('_go', a.to) : 'disabled'}><span class="ib">${ic(a.i)}</span><span class="g"><span class="${UI.newA?.includes(a.id) ? 'b' : ''}">${esc(a.t)}</span></span><span class="xs mute nw">${ago(a.at)}</span></button>`).join('') : empty('bell', 'All quiet', "You'll see it here when something changes.")}</div>`;
Object.assign(A, {
  _alerts: () => { UI.newA = S.alerts.filter(a => a.n).map(a => a.id); S.alerts.forEach(a => a.n = 0); go('alerts'); },
  /* reporting and blocking */
  _rep: v => { const [id, n] = v.split('|'); UI.rp = ''; sheet(() => `${shHead(`Report or block ${esc(n)}`, "They won't be told it was you.")}${['Made me uncomfortable', "Didn't turn up", 'Not who they say they are', 'Something else'].map(r => `<button class="li" role="radio" aria-checked="${UI.rp === r}" ${at('_set', 'UI.rp=' + r)}><b class="g">${r}</b>${UI.rp === r ? ic('circle-check') : ''}</button>`).join('')}<p class="sm mute mt">If you're in danger, call 999.</p><button class="btn mt" ${at('_repOk', v)} ${UI.rp ? '' : 'disabled'}>Report and block</button><button class="btn alt mt" ${at('_block', v)}>Just block</button>`); },
  _repOk: v => { A._block(v); toast('Reported. Our team will look at it today', 'shield-check'); },
  _block: v => { const [id, n] = v.split('|'); if (!S.blocked.some(b => b[0] === id)) S.blocked.push([id, n]); UI.sheet = null; CFG.onBlock?.(id); toast(`${n} is blocked`, 'ban'); },
  _unblock: id => { S.blocked = S.blocked.filter(b => b[0] !== id); toast('Unblocked'); },
  /* tell someone where you'll be */
  _plans: t => { sheet(() => `${shHead('Tell someone where you are', 'Copy this and send it to a person you trust.')}${field('Who is it for?', 'S.trust', { ph: 'Mum, a flatmate, a friend' })}<div class="card mt" style="white-space:pre-line">${esc(t)}</div><button class="btn mt" ${at('_copy', t)}>${ic('copy', 's')}Copy message</button>`); },
  _copy: t => { navigator.clipboard?.writeText(t).then(() => { toast('Copied'); draw(); }, () => { toast('Copying was blocked. Press and hold the text instead', 'info'); draw(); }); return false; },
  /* identity check is simulated: nothing is asked for or stored */
  _ver: then => { UI.vs = 0; UI.vt = then; sheet(() => UI.vs === 2 ? `<div class="c" style="padding-bottom:40px"><div class="tick">${ic('badge-check')}</div><h2>You're verified</h2></div>` : `${shHead('First, check it’s really you', 'Everyone does this before they meet anyone. It takes a minute, once.')}${[['user', 'A photo of your ID', 'Passport or driving licence'], ['eye', 'A short video selfie', 'To show the ID is really yours'], ['ban', 'One person, one account', "Anyone we remove can't sign up again"]].map(([i, t, d]) => `<div class="li"><span class="ib">${ic(i)}</span><span class="g"><b>${t}</b><span class="sm mute" style="display:block">${d}</span></span></div>`).join('')}<p class="sm mute mt">This is a demo, so nothing is photographed or collected.</p><button class="btn mt" ${at('_ver2')} ${UI.vs ? 'disabled' : ''}>${UI.vs ? '<span class="spin"></span>' : 'Run the demo check'}</button>`); },
  _ver2: () => { UI.vs = 1; setTimeout(() => { UI.vs = 2; S.me.ver = 1; save(); draw(); setTimeout(() => { UI.sheet = null; UI.vs = 0; if (UI.vt && A[UI.vt]) A[UI.vt](UI.va); save(); draw(); }, 900); }, 1000); }
});
/* a pause before messages that tend to go wrong */
const risky = t => /\+?\d(?:[\s-]?\d){8,}/.test(t) ? 'That looks like a phone number. Keeping the chat here means we can help if something goes wrong.' : /whats ?app|telegram|snapchat|\binsta/i.test(t) ? "Moving to another app early is a common warning sign, and we can't help you there." : /come alone|on your own\?|where do you live|your address|home alone/i.test(t) ? 'This could make someone uneasy before they know you.' : /\b(idiot|stupid|shut up|sexy|moron)\b/i.test(t) ? 'This might come across badly.' : '';
const rowSw = (t, d, on, a, v) => `<div class="li"><span class="g"><b>${t}</b>${d ? `<span class="sm mute" style="display:block">${d}</span>` : ''}</span>${sw(on, a, v, t)}</div>`;
/* help is one tap away whenever you're with someone */
const helpBtn = v => `<button class="ib" style="background:var(--helpbg,#17130f);color:#fff" ${at('_help', v)} aria-label="Get help">${ic('life-buoy')}</button>`;
Object.assign(A, {
  _send: () => { const w = risky(UI.draft); if (w) return sheet(() => `${shHead('Send this?', w)}<div class="card">${esc(UI.draft)}</div><button class="btn mt" ${at('_close')}>Change it</button><button class="btn alt mt" ${at('_sendOk')}>Send anyway</button>`); sendMsg(UI.draft); }, _sendOk: () => { UI.sheet = null; sendMsg(UI.draft); },
  _help: v => { UI.hp = v; sheet(() => `${shHead('What do you need?', 'Nobody you are with gets told.')}<a class="btn" style="background:#c4161c;color:#fff;text-decoration:none" href="tel:999">${ic('phone', 's')}Call 999</a><p class="xs mute" style="margin:8px 0 6px">Can't speak? Call from a mobile and press 55 when asked.</p>${[['door-open', 'Leave quietly', "We say something came up. It never counts against you", '_quiet'], ['phone', 'Call me with an excuse', 'A pretend call in ten seconds', '_fake'], ['map-pin', `Tell ${esc(S.trust || 'my person')} where I am`, 'We write the message for you', '_plans2'], ['flag', 'Report someone', 'We look at these first', '_who'], ['message-circle', 'Talk to our safety team', 'Any time, day or night', '_team']].map(([i, t, d, a]) => `<button class="li" ${at(a, v)}><span class="ib">${ic(i)}</span><span class="g"><b>${t}</b><span class="sm mute" style="display:block">${d}</span></span></button>`).join('')}<p class="xs mute mt">The safety team is pretend in this demo. 999 is real.</p>`); },
  _quiet: v => { CFG.exit(v); toast('You can go. We told them something came up', 'door-open'); },
  _who: v => sheet(() => `${shHead('Who is it about?', 'Only our safety team sees this.')}${CFG.people(v).map(([id, n, f]) => `<button class="li" ${at('_rep', id + '|' + n)}>${face(f, 46)}<b class="g">${esc(n)}</b>${ic('chevron-right', 's')}</button>`).join('') || '<p class="mute">Nobody else is here.</p>'}`),
  _plans2: () => A._plans(CFG.plan(UI.hp)), _fake: () => { UI.sheet = null; later(10000, '_ring'); toast('Your phone will ring in ten seconds', 'phone'); },
  _team: () => { ensureChat('safety', 'Safety team', '3 k bob #17181a #d9dcde g', 'Always here', "Hi, you're through to the safety team. Are you somewhere safe right now?"); A._chat('safety'); },
  _answer: () => { UI.sheet = null; toast('Off you go'); }, _wom: () => { if (!S.me.ver) { UI.va = ''; return A._ver('_wom'); } S.me.w = S.me.w ? 0 : 1; CFG.onWom?.(); }
});
E._ring = () => sheet(() => `<div class="c" style="padding:26px 0 18px"><p class="mute">Incoming call</p><h1 style="margin:10px 0 26px">${esc(S.trust || 'Home')}</h1><p style="margin:0 auto 26px;max-width:270px">"Sorry, something's come up and I need you back. Can you leave now?"</p><button class="btn" ${at('_answer')}>${ic('phone', 's')}Answer and leave</button></div>`);
const SAFE_R = 'Thank you for telling us. A person is reading this now. If you want to leave, go, and we will sort the rest out.';
V.safe = () => `${head('Safety and trust')}<div class="body"><div class="card row" style="display:flex">${ic('badge-check', 'l')}<span class="g"><b>${S.me.ver ? "You're ID checked" : 'Get your ID checked'}</b><span class="sm mute" style="display:block">${S.me.ver ? 'Like everyone else you will meet here' : 'You need this before you meet anyone'}</span></span>${S.me.ver ? '' : `<button class="btn sm" ${at('_ver', '')}>Start</button>`}</div>
  <div class="mt2">${rowSw("I'm a woman", CFG.safe.wom, S.me.w, '_wom')}</div><div class="mt">${field('Who should know your plans?', 'S.trust', { ph: 'A friend or someone at home' })}</div>
  <div class="sec"><h2>How it works here</h2></div>${[['badge-check', 'Everybody is checked', 'Photo ID and a video selfie, before a first meeting'], ['ban', 'Removed means removed', "One account per person, so they can't come back as someone new"], ['circle-help', 'We ask how it felt', 'Privately, after every meeting'], ['eye', 'People read your reports', 'Serious ones pause the account straight away'], ...CFG.safe.how].map(([i, t, d]) => `<div class="li"><span class="ib">${ic(i)}</span><span class="g"><b>${t}</b><span class="sm mute" style="display:block">${d}</span></span></div>`).join('')}
  <div class="sec"><h2>Blocked</h2></div>${S.blocked.length ? S.blocked.map(([k, n]) => `<div class="li"><b class="g">${esc(n)}</b><button class="btn sm alt" ${at('_unblock', k)}>Unblock</button></div>`).join('') : '<p class="mute">Nobody. You can block someone from their profile.</p>'}<p class="xs mute mt2">This is how the real app would work. In the prototype the checks and safety team are pretend.</p></div>`;
/* asked after every meeting, and never shown to anyone else */
const okQ = (m, v) => `<div class="card mt2"><b>Just between us: did you feel comfortable?</b><p class="sm mute" style="margin:4px 0 12px">Nobody you met will ever see this.</p><div class="two"><button class="chip" style="background:${get(m) === 'y' ? '' : 'var(--bg)'}" aria-pressed="${get(m) === 'y'}" ${at('_set', m + '=y')}>Yes</button><button class="chip" style="background:var(--bg)" ${at('_who', v)}>Not really</button></div></div>`;
const vTick = on => on ? `<span title="ID checked" style="display:inline-block;vertical-align:-3px;color:var(--vt,var(--acc))">${ic('badge-check', 's')}</span>` : '';
const isBlocked = id => S.blocked.some(b => b[0] === id);

/* ---------- drawing ---------- */
function draw() {
  const c = cur(), key = c.n + '|' + (typeof c.p === 'object' ? JSON.stringify(c.p) : c.p ?? ''), same = key === lastKey, v = $('#view'), a = document.activeElement;
  const mem = same && { y: $('.body', v)?.scrollTop, x: [...v.querySelectorAll('.hs')].map(e => e.scrollLeft), sy: $('#sheet')?.scrollTop }, f = a?.id && a.matches('input,textarea,select') ? { id: a.id, s: a.type === 'number' || a.type === 'date' || a.type === 'time' ? null : a.selectionStart } : a?.dataset?.a ? { a: a.dataset.a, v: a.dataset.v } : null;
  v.innerHTML = `<section class="scr ${same ? '' : dir}">${V[c.n](c.p)}</section>`;
  const b = $('.body', v); if (b) b.scrollTop = b.dataset.end !== undefined ? 1e9 : mem ? mem.y : 0;
  if (mem) v.querySelectorAll('.hs').forEach((e, i) => e.scrollLeft = mem.x[i] || 0); else v.querySelectorAll('.hs [aria-pressed=true]').forEach(e => { const h = e.closest('.hs'); if (e.offsetLeft > h.clientWidth - 90) h.scrollLeft = e.offsetLeft - 60; });
  const root = CFG.tabs().some(t => t[0] === c.n) && S.nav.length === 1, n = $('#nav');
  n.hidden = !root; if (root) n.innerHTML = CFG.nav ? CFG.nav(c.n) : CFG.tabs().map(([k, l, i, bd]) => `<button ${at('_tab', k)} ${k === c.n ? 'aria-current="page"' : ''}>${ic(i)}${l}${bd ? `<em>${bd}</em>` : ''}</button>`).join('');
  n.style.display = root ? '' : 'none';
  let sh = $('#shade');
  if (UI.sheet) { const html = UI.sheet(); if (!sh) { $('#app').insertAdjacentHTML('beforeend', '<div id="shade"><div id="sheet" role="dialog" aria-modal="true" tabindex="-1"></div></div>'); sh = $('#shade'); $('#sheet').innerHTML = html; $('#sheet').focus({ preventScroll: true }); } else { const y = $('#sheet').scrollTop; $('#sheet').innerHTML = html; $('#sheet').scrollTop = UI.sheet === draw.sheet ? y : 0; } } else sh?.remove();
  draw.sheet = UI.sheet;
  if ($('#toast').innerHTML !== (UI.toast ? `<div>${UI.toast}</div>` : '')) $('#toast').innerHTML = UI.toast ? `<div>${UI.toast}</div>` : '';
  if (f) { const e = f.id ? document.getElementById(f.id) : [...document.querySelectorAll('[data-a]')].find(e => e.dataset.a === f.a && e.dataset.v === f.v); if (e) { e.focus({ preventScroll: true }); if (f.s != null) try { e.setSelectionRange(f.s, f.s); } catch { } } }
  lastKey = key; dir = ''; document.body.dataset.scr = c.n; CFG.after?.(c.n, c.p, same);
}
const act = (name, v, el, ev) => { if (!A[name]) return; if (A[name](v, el, ev) !== false) { save(); draw(); } };
const fresh = () => ({ q: [], chats: [], alerts: [], blocked: [], trust: '', ...CFG.data(), v: CFG.v || 1, nav: [{ n: 'welcome' }] });

function start(cfg) {
  CFG = cfg;
  document.body.insertAdjacentHTML('afterbegin', '<div id="app"><div id="view"></div><nav class="nav" id="nav" aria-label="Main"></nav><div id="toast" role="status"></div></div>');
  let old; try { old = JSON.parse(localStorage.getItem(cfg.key)); } catch { }
  S = old && old.v === (cfg.v || 1) ? { ...fresh(), ...old } : fresh();
  CFG.boot?.();
  document.addEventListener('click', e => { if (e.target.id === 'shade') return act('_close'); const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v, b, e); });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.f; if (f) act(f, e.target.dataset.v, e.target, e); });
  const bind = e => { const m = e.target.dataset?.m; if (!m) return; set(m, e.target.type === 'number' || e.target.type === 'range' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value); save(); };
  document.addEventListener('input', e => { bind(e); if (e.target.type === 'range' || e.target.dataset?.live !== undefined) draw(); });
  document.addEventListener('change', e => { bind(e); if (e.target.dataset?.r !== undefined) draw(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (UI.sheet) act('_close'); else if (S.nav.length > 1) act('_back'); } });
  setInterval(() => { const now = Date.now(), due = S.q.filter(x => x.at <= now); if (due.length) { S.q = S.q.filter(x => x.at > now); due.forEach(x => E[x.fn]?.(x.arg)); save(); draw(); } }, 400);
  /* a half-filled form cannot be redrawn after a reload, so step back to a screen that can: never lose what was saved */
  let ok = false;
  while (!ok) try { draw(); ok = true; } catch (err) { if (S.nav.length > 1) S.nav.pop(); else if (S.nav[0].n !== CFG.tabs()[0][0]) S.nav = [{ n: CFG.tabs()[0][0] }]; else { console.error(err); S = fresh(); draw(); ok = true; } }
  document.body.dataset.ready = 1;
}
