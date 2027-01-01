/* Nobody just turns up. You ask to join, and whoever is hosting says yes or no. It works the other way round when you host.
   S.ask holds what you have asked for: { id: { st: 'wait' | 'ok' | 'no', m } }. Games and squads you run keep a list of who is asking in .rq */
const asks = () => S.ask ||= {}, askOf = id => asks()[id]?.st, gm = id => S.games.find(x => x.id === id), sq = id => S.squads.find(x => x.id === id);
const hostN = g => who(g.host).n, capt = q => P[q.m[0]]?.n || 'The captain', costT = g => g.cost ? gbp(g.cost) : 'free';
const wq = { join: A.join, joined: A.joined, joinQ: A.joinQ, plus2: A.plus2, plus3: A.plus3, mkSq: A.mkSq, pubG: A.pubG, fill: E.fill, qj: E.qj, play: V.play, game: V.game, squad: V.squad, you: V.you, card: gameCard, sqc: sqCard };

/* what the main button says at each point */
const askLbl = g => { const s = askOf(g.id); return s === 'wait' ? `Asked. Waiting for ${hostN(g)}` : s === 'ok' ? `${hostN(g)} said yes. Pay ${gbp(g.cost + .5)}` : s === 'no' ? 'Not this time' : `Ask to join${g.cost ? ', ' + gbp(g.cost) : ''}`; };
const askBtn = g => `<button class="btn ${askOf(g.id) === 'wait' || askOf(g.id) === 'no' ? 'alt' : ''}" ${askOf(g.id) === 'no' ? 'disabled' : at('join', g.id)}>${askLbl(g)}</button>`;
const swapBtns = h => h.replace(/<button class="btn" data-a="join" data-v="([^"]+)">I'm in, [^<]+<\/button>/g, (m, id) => gm(id) ? askBtn(gm(id)) : m);
const askRow = (k, s, yes, no, full) => { const x = P[k]; return `<div class="li rqr"><button class="rqp" ${at('person', k)}>${faceL(k, 46)}<span class="g"><b>${x.n}</b><span class="sm mute" style="display:block">${s in x.s ? SPORT[s].lv[x.s[s]] : 'First go at this'}. Shows up ${x.rel}%</span></span></button><button class="btn sm alt" ${no} aria-label="Turn down ${x.n}">No</button><button class="btn sm" ${yes} ${full ? 'disabled' : ''} aria-label="Let ${x.n} in">Let in</button></div>`; };
const askPan = (l, s, id, a, full) => l?.length ? `<h2 class="mt3">${plural(l.length, 'person wants', 'people want')} to join</h2><div class="pan" style="margin-bottom:18px">${l.map(k => askRow(k, s, at(a + 'Y', id + '|' + k), at(a + 'N', id + '|' + k), full)).join('')}</div>${full ? '<p class="sm dim" style="margin-top:8px">You have a full game. Anyone still here is on your reserve list.</p>' : ''}` : '';
/* something that happens while you are on another screen must not move you */
const stay = f => { const nav = JSON.stringify(S.nav), sh = UI.sheet; f(); S.nav = JSON.parse(nav); UI.sheet = sh; };

V.play = p => swapBtns(wq.play(p));
V.game = id => { const g = gm(id), h = swapBtns(wq.game(id)); if (!g) return h; const s = askOf(id);
  const top = g.host === 'me' ? askPan(g.rq, g.s, id, 'rq', !left(g)) : inG(g) ? '' : s === 'wait' ? `<p class="b now">${hostN(g)} decides who plays. We'll tell you as soon as they answer.</p>` : s === 'ok' ? `<p class="b now">${hostN(g)} is holding your spot for two hours.</p>` : s === 'no' ? `<p class="b now">${hostN(g)} is after ${low(lvR(g))} for this one. There are more games near you.</p>` : '';
  return top ? h.replace(/(<div class="pad gm [^>]*>[\s\S]*?<p class="lead">[\s\S]*?<\/p>)/, (m) => m + top) : h; };
V.squad = id => { const q = sq(id), j = S.myS.includes(id), s = askOf('q-' + id); let h = wq.squad(id); if (!j) h = h.replace(/(<button class="btn)(" data-a="joinQ"[^>]*>)Join</, (m, a, b) => `${a}${s ? ' alt' : ''}${b}${s ? `Asked. Waiting for ${capt(q)}` : 'Ask to join'}<`);
  return q.own && q.rq?.length ? h.replace(/(<div class="pad gm in">[\s\S]*?<p class="lead">[\s\S]*?<\/p>)/, m => m + askPan(q.rq, q.s, id, 'qr')) : h; };
V.you = () => { const out = Object.entries(asks()).filter(([, a]) => a.st !== 'no').map(([id, a]) => { const g = gm(id), q = id.startsWith('q-') && sq(id.slice(2)); return g ? lk(a.st === 'ok' ? `${hostN(g)} said yes to ${esc(g.title)}` : `Waiting for ${hostN(g)}, ${esc(g.title)}`, '_go', 'game|' + id, a.st === 'ok' ? 'zap' : 'clock') : q ? lk(`Waiting for ${capt(q)}, ${esc(q.n)}`, '_go', 'squad|' + q.id, 'clock') : ''; });
  const inn = [...S.games.filter(g => g.host === 'me' && g.rq?.length && left(g)).map(g => lk(`${plural(g.rq.length, 'person wants', 'people want')} to join ${esc(g.title)}`, '_go', 'game|' + g.id, 'users')), ...S.squads.filter(q => q.own && q.rq?.length).map(q => lk(`${plural(q.rq.length, 'person wants', 'people want')} to join ${esc(q.n)}`, '_go', 'squad|' + q.id, 'users'))];
  const l = [...inn, ...out].filter(Boolean); return l.length ? wq.you().replace('<div class="c2">', `<div class="c2"><h2 class="hh">Requests</h2><div class="pan" style="margin-bottom:22px">${l.join('')}</div>`) : wq.you(); };
gameCard = g => { const s = askOf(g.id), n = g.host === 'me' && left(g) ? g.rq?.length : 0, h = wq.card(g), t = n ? `${n} asking to join` : inG(g) ? '' : { wait: 'asked', ok: 'they said yes', no: 'not this time' }[s]; return t ? h.replace(/(<span class="s">[^<]*), [^,<]*<\/span>/, `$1, ${t}</span>`) : h; };

Object.assign(A, {
  join: id => { const g = gm(id), s = askOf(id); if (!g || inG(g) || !left(g) || s === 'no') return; if (locked(g) || g.host === 'me') return wq.join(id);
    if (s === 'ok') return pay('Take your spot', [[esc(g.title), g.cost], ['Booking fee', .5]], g.cost + .5, 'joined', id, 'Full refund if you leave more than 24 hours before.');
    if (s === 'wait') return sheet(() => `${shHead(`Waiting for ${hostN(g)}`, "Most hosts answer within the hour. You haven't paid anything.")}<button class="btn" ${at('_close')}>Keep waiting</button><button class="btn alt mt" ${at('unask', id)}>Take it back</button>`);
    if (!S.me.ver) { UI.va = id; return A._ver('join'); }
    UI.am = ''; sheet(() => `${shHead(`Ask ${hostN(g)} to join`, `${esc(g.title)}, ${low(nice(g.d))} at ${g.t}`)}<div class="li">${faceL(g.host, 50)}<span class="g"><b>${hostN(g)} decides who plays</b><span class="sm mute" style="display:block">They'll see your level, your photo and how often you turn up</span></span></div><div class="hs mt" style="margin-bottom:12px">${["I'm usually free then", 'First time, go easy', 'Happy to bring kit'].map(t => chip(t, UI.am === t, '_set', 'UI.am=' + t)).join('')}</div>${field('Add a note if you like', 'UI.am', { ph: 'Say hello', attr: 'maxlength="90"' })}<button class="btn mt2" ${at('askGo', id)}>Send request</button><p class="sm mute c mt">${g.cost ? `You only pay ${gbp(g.cost)} if ${hostN(g)} says yes.` : "It's free, and you can take it back."}</p>`); },
  askGo: id => { const g = gm(id); asks()[id] = { st: 'wait', m: (UI.am || '').trim() }; UI.sheet = null; later(6000, 'ans', id); toast(`Asked ${hostN(g)}`); },
  unask: id => { delete asks()[id]; UI.sheet = null; toast('Request taken back'); },
  joined: id => { delete asks()[id]; wq.joined(id); },
  joinQ: id => { const q = sq(id), k = 'q-' + id; if (asks()[k]) return sheet(() => `${shHead(`Waiting for ${capt(q)}`, `They look after who joins ${esc(q.n)}.`)}<button class="btn" ${at('_close')}>Keep waiting</button><button class="btn alt mt" ${at('unask', k)}>Take it back</button>`);
    if (!S.me.ver) { UI.va = id; return A._ver('joinQ'); }
    UI.am = ''; sheet(() => `${shHead(`Ask to join ${esc(q.n)}`, `${capt(q)} looks after who joins.`)}${field('Add a note if you like', 'UI.am', { ph: 'What you play and when you are free', attr: 'maxlength="90"' })}<button class="btn mt2" ${at('askQ', id)}>Send request</button>`); },
  askQ: id => { asks()['q-' + id] = { st: 'wait', m: (UI.am || '').trim() }; UI.sheet = null; later(6000, 'ansQ', id); toast(`Asked ${capt(sq(id))}`); },
  /* when you are the host */
  rqY: v => { const [id, k] = v.split('|'), g = gm(id); if (!left(g)) return toast('Your game is full', 'info'); g.rq = g.rq.filter(x => x !== k); wq.fill({ id, k }); },
  rqN: v => { const [id, k] = v.split('|'), g = gm(id); g.rq = g.rq.filter(x => x !== k); toast(`We'll let ${P[k].n} know, kindly`); },
  qrY: v => { const [id, k] = v.split('|'), q = sq(id); q.rq = q.rq.filter(x => x !== k); wq.qj({ id, k }); },
  qrN: v => { const [id, k] = v.split('|'), q = sq(id); q.rq = q.rq.filter(x => x !== k); toast(`We'll let ${P[k].n} know, kindly`); },
  mkSq: v => { const n = S.squads.length, r = wq.mkSq(v); if (S.squads.length > n) S.squads[0].own = 1; return r; },
  /* bringing a mate to somebody else's game goes through the host too */
  plus2: id => { const g = gm(id); if (g.host === 'me') return wq.plus2(id); UI.gn = UI.g1.trim(); g.cost ? pay('Bring a mate', [[`Place for ${esc(UI.gn)}`, g.cost]], g.cost, 'plus3', id, `You get this straight back if ${hostN(g)} says no.`) : A.plus3(id); },
  plus3: id => { const g = gm(id); if (g.host === 'me') return wq.plus3(id); UI.sheet = null; later(6000, 'mate', { id, n: UI.gn }); toast(`Asked ${hostN(g)} if ${UI.gn} can come`); }
});
Object.assign(E, {
  ans: id => { const g = gm(id), a = asks()[id]; if (!g || a?.st !== 'wait' || inG(g)) return; const ok = lvOk(g) || (g.lo === 0 && !(g.s in S.me.s));
    if (!left(g)) { delete asks()[id]; return note(`${g.title} filled up. You can go on the reserve list`, 'bell', 'game|' + id); }
    if (!ok) { a.st = 'no'; return note(`Not this time for ${g.title}`, 'info', 'game|' + id); }
    if (g.cost) { a.st = 'ok'; return note(`${hostN(g)} said yes. Pay to take your spot`, 'zap', 'game|' + id); }
    stay(() => A.joined(id)); note(`${hostN(g)} said yes. You're in`, 'zap', 'game|' + id); },
  ansQ: id => { const q = sq(id); if (!q || !asks()['q-' + id]) return; delete asks()['q-' + id]; stay(() => wq.joinQ(id)); note(`${capt(q)} said yes. Welcome to ${q.n}`, 'zap', 'squad|' + id); },
  mate: ({ id, n }) => { const g = gm(id); if (!g || !inG(g)) return; if (!left(g)) return note(`No room left for ${n}, so you've been refunded`, 'info', 'game|' + id); UI.gn = n; stay(() => wq.plus3(id)); note(`${hostN(g)} said yes. ${n} can come`, 'zap', 'game|' + id); },
  fill: v => { const g = gm(v.id); if (g?.host !== 'me' || g.asked?.includes(v.k)) return wq.fill(v); if (g.pl.includes(v.k) || isBlocked(v.k) || (g.rq ||= []).includes(v.k)) return; g.rq.push(v.k); note(`${P[v.k].n} wants to join ${g.title}`, 'users', 'game|' + g.id); },
  qj: v => { const q = sq(v.id); if (!q?.own) return wq.qj(v); if (q.m.includes(v.k) || (q.rq ||= []).includes(v.k)) return; q.rq.push(v.k); note(`${P[v.k].n} wants to join ${q.n}`, 'users', 'squad|' + q.id); }
});
