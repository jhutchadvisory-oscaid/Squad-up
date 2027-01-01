/* Finding one person to play with gets the same room as finding a game: people on the front page, a tab of their own, and a session for two in a couple of taps */
const WITH = { run: ['run', 'run with'], cycle: ['ride', 'ride with'], climb: ['climb', 'climb with'], hike: ['walk', 'walk with'], hyrox: ['session', 'train with'], tennis: ['hit', 'play tennis with'], golf: ['round', 'play golf with'], padel: ['game', 'play padel with'], netball: ['game', 'play netball with'], football: ['game', 'play football with'] };
['cycle', 'golf'].forEach(s => { if (!SPORT[s].cap.includes(2)) SPORT[s].cap.unshift(2); });
const wants = () => S.me.want || 'b', WANT = [['p', 'People'], ['g', 'Games'], ['b', 'Both']];
const wantSeg = () => `<div class="fld" style="margin-bottom:24px"><span>What are you looking for?</span><div class="seg">${WANT.map(([k, t]) => `<button aria-pressed="${wants() === k}" ${at('_set', 'S.me.want=' + k)}>${t}</button>`).join('')}</div><p class="sm mute">${{ p: 'Somebody near you to run, ride or climb with', g: 'Games near you that are short of a player', b: 'A bit of both, and you can change it any time' }[wants()]}</p></div>`;
/* the sport you'd do together, starting with the ones that only take two */
const SAYS = { run: /\brun|10k|marathon|ironman/i, cycle: /cycl|bike|ride\b|hill/i, climb: /climb/i, hike: /hik|walk/i, hyrox: /hyrox|doubles in/i, tennis: /tennis/i, golf: /golf/i, padel: /padel/i, netball: /netball/i, football: /football|goal/i };
const ours = p => { const l = Object.keys(WITH).filter(s => s in p.s && s in S.me.s); return l.find(s => SAYS[s].test(p.g)) || l[0] || Object.keys(p.s)[0]; };
const slotTx = a => { const [d, t] = a.split('-'); return `${DAYF[d]} ${['mornings', 'lunchtimes', 'evenings'][t]}`; };
const perFd = (k, p) => { const s = ours(p), b = both(p); return `<article class="fd pf" style="--fl:${SC[s][1]}"><div class="sc">${pit(s, 1, 2, { lazy: 1 })}</div><div class="tx"><span class="pfh">${faceL(k, 64)}<b class="wide">${p.n}</b></span><button ${at('person', k)}><h1>Wants someone to ${WITH[s][1]}</h1><p>${SPORT[s].lv[p.s[s]]}, ${dkm(p.km)} away in ${p.area}.${b.length ? ` You're both free ${slotTx(b[0])}` : ''}</p></button><div class="row"><button class="btn" ${at('like', 'y|' + k)}>Ask ${p.n}</button><button class="fcs gl pno" ${at('like', 'n|' + k)} aria-label="Not for me">${ic('x')}</button></div></div></article>`; };
const feedPpl = () => wants() === 'g' ? [] : deck();
V.play = (was => () => { const ppl = feedPpl(); let h = was(); if (!ppl.length) return h;
  const [head, ...gs] = h.split('<article class="fd" '), END = '<article class="fd end"', per = wants() === 'p' ? 2 : 1, out = []; let left = [...ppl], tail = '', n = 0;
  const people = k => left.splice(0, k).map(([id, p]) => perFd(id, p)).join('');
  let top = head; if (!gs.length) { const i = head.indexOf(END); top = head.slice(0, i); tail = head.slice(i); } else { const l = gs.at(-1), i = l.indexOf(END); gs[gs.length - 1] = l.slice(0, i); tail = l.slice(i); }
  if (per === 2) out.push(people(2)); gs.forEach(g => { out.push('<article class="fd" ' + g, people(per)); }); if (!gs.length || per === 2) out.push(people(99));
  h = top + out.join('') + tail; n = h.split('<article class="fd').length - 1;
  return h.replace(/<div class="vd"[\s\S]*?<\/div>/, '').concat(`<div class="vd" aria-hidden="true" data-n="${n}"><i style="height:${100 / n}%;top:${(UI.fi || 0) * 100 / n}%"></i></div>`).replace("Nobody needs you yet", "That's everyone for now"); })(V.play);
V.ob1 = (was => () => was().replace('<div class="two">', wantSeg() + '<div class="two">'))(V.ob1);
V.edit = (was => () => was().replace('<div><h2 style="margin-bottom:12px">Sports and levels', wantSeg() + '<div><h2 style="margin-bottom:12px">Sports and levels'))(V.edit);
V.welcome = (was => () => was().replace('We need<br>one more', 'Somebody<br>to play with').replace("Someone near you has a court, a time and three players. All that's missing is you.", 'A running partner at your pace, someone to ride with on Sundays, or the game down the road that needs one more.').replace(">I'm in<", '>Get started<'))(V.welcome);
/* when somebody says yes: plan it for the two of you, at a time you can both do */
V.match = (was => k => { const p = P[k], s = ours(p); return was(k).replace(/<button class="btn alt"[^>]*>Set something up<\/button>/, `<button class="btn alt" ${at('plan2', k)}>Plan a ${WITH[s][0]} with ${p.n}</button>`); })(V.match);
V.make = (was => () => { const k = UI.ng?.with; return k ? was().replace('Host a game', `Plan a ${WITH[UI.ng.s][0]} with ${P[k].n}`).replace('One more for doubles', `${cap1(WITH[UI.ng.s][0])} with ${P[k].n}`).replace('Publish game', `Send to ${P[k].n}`) : was(); })(V.make);
V.game = (was => id => was(id).replace('All two of you are in', "You're both in"))(V.game);
Object.assign(A, {
  plan2: k => { const p = P[k], s = ours(p), b = both(p)[0]; A.newG(s); if (SPORT[s].cap.includes(2)) UI.ng.cap = 2; UI.ng.with = k; UI.ng.title = `${cap1(WITH[s][0])} with ${p.n}`; if (b) { const [d, t] = b.split('-').map(Number); UI.ng.d = [1, 2, 3, 4, 5, 6, 7].map(day).find(x => (D(x).getDay() + 6) % 7 === d); UI.ng.t = ['07:00', '12:30', '18:30'][t]; } },
  ngS: (was => s => { const k = UI.ng?.with, v = was(s); if (k && UI.ng) { UI.ng.with = k; if (!(s in P[k].s)) delete UI.ng.with; } return v; })(A.ngS),
  pubG: (was => v => { const k = UI.ng?.with, n = S.games.length; const r = was(v); if (k && S.games.length > n) S.games.slice(n).forEach(g => { delete g.with; if (g.note === 'Come and join in.') g.note = `Just ${g.cap === 2 ? 'the two of you' : `you and ${P[k].n} so far`}`; if (!g.pl.includes(k)) g.pl.splice(1, 0, k); }); if (k && S.games.length > n) toast(`You and ${P[k].n} are on`, 'check'); return r; })(A.pubG),
  person: (was => k => { was(k); if (S.matches.includes(k) || !P[k]) return; const f = UI.sheet, asked = S.liked.includes(k); sheet(() => f().replace('<button class="btn bad"', `${asked ? `<button class="btn alt mt" disabled>You've asked ${P[k].n}</button>` : `<button class="btn mt" ${at('ask', k)}>Ask ${P[k].n} to ${WITH[ours(P[k])][1].replace(/ with$/, '')}</button>`}<button class="btn bad"`)); })(A.person),
  ask: k => { UI.sheet = null; S.seen = S.seen.filter(x => x !== k); A.like('y|' + k); }
});
