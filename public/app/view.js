/* On a computer: one small button to see the app as it looks on a phone. It opens the same app, with the same saved data, at phone size. */
(() => {
  if (self !== top) return;
  const big = matchMedia('(min-width:880px) and (min-height:540px) and (hover:hover) and (pointer:fine)'), b = document.createElement('button');
  const ICON = { p: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>', d: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' };
  const face = (i, t) => { b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[i]}</svg><span>${t}</span>`; b.setAttribute('aria-label', t); };
  const css = document.createElement('style');
  css.textContent = `#vw{position:fixed;left:14px;bottom:14px;z-index:99999;display:none;align-items:center;height:42px;padding:0 12px;border:0;border-radius:99px;background:rgba(21,23,28,.82);color:#fff;font:600 14px/1 system-ui,sans-serif;letter-spacing:0;cursor:pointer}#vw span{max-width:0;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .25s,opacity .2s,margin .25s}#vw:hover span,#vw:focus-visible span,html.vw #vw span{max-width:110px;opacity:1;margin:0 4px 0 7px}#vw:hover{background:#15171c}#vw:focus-visible{outline:3px solid #ffb52e;outline-offset:2px}@media(min-width:880px) and (min-height:540px) and (hover:hover) and (pointer:fine){#vw{display:inline-flex}}
  html.vw body>*:not(#vw):not(#vf){display:none!important}html.vw,html.vw body{background:#e4e6e9!important;height:100%;overflow:hidden}#vf{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:393px;height:min(852px,calc(100vh - 32px));border:0;border-radius:30px;background:#fff}`;
  document.head.append(css); b.id = 'vw'; b.type = 'button'; face('p', 'Phone view'); document.body.append(b);
  b.onclick = () => {
    if (document.documentElement.classList.contains('vw')) return location.reload();
    const f = document.createElement('iframe'); f.id = 'vf'; f.title = 'The app at phone size'; f.src = location.pathname;
    document.documentElement.classList.add('vw'); document.body.append(f); face('d', 'Full size');
  };
  big.addEventListener('change', () => { if (!big.matches && document.documentElement.classList.contains('vw')) location.reload(); });
})();
