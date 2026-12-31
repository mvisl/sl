// Three direct children: controls, preview, code. Keep smaller layouts page-specific.
function constructorPanels(root, key) {
  const style = document.createElement('style');
  style.textContent = `
    .cp-grid{position:relative;grid-template-columns:var(--cp-left) minmax(0,1fr) var(--cp-right)}
    .cp-grip{position:absolute;top:0;bottom:0;width:18px;cursor:col-resize;touch-action:none;z-index:5;display:grid;place-items:center;outline:none}
    .cp-grip::before{content:"";position:absolute;inset:0 auto;width:1px;background:#ffffff12}
    .cp-grip svg{position:relative;opacity:0;border-radius:10px;background:#36383b;color:white;transition:opacity .12s}
    .cp-grip:is(:hover,:focus-visible,.active) svg{opacity:1}
    .cp-grip:is(:hover,:focus-visible,.active)::before{background:#ff6633;width:2px}
    .cp-grip[hidden]{display:none}`;
  document.head.append(style);
  let saved = {}, drag;
  try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
  const sides = ['left','right'];
  const handles = sides.map(side => {
    const handle = document.createElement('div');
    handle.className = 'cp-grip';
    handle.tabIndex = 0;
    handle.setAttribute('role','separator');
    handle.setAttribute('aria-orientation','vertical');
    handle.setAttribute('aria-label','Resize '+side+' panel');
    handle.title = 'Drag or use arrow keys. Double-click to reset both panels.';
    handle.style[side] = 'calc(var(--cp-'+side+') - 9px)';
    handle.innerHTML = '<svg aria-hidden="true" width="18" height="34"><path d="M6 13l-4 4 4 4m6-8 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    const sign = side === 'left' ? 1 : -1;
    handle.onpointerdown = e => {
      if (e.button || drag) return;
      handle.setPointerCapture(e.pointerId);
      handle.classList.add('active');
      drag = {id:e.pointerId, x:e.clientX, start:+handle.ariaValueNow};
      e.preventDefault();
    };
    handle.onpointermove = e => {
      if (drag?.id === e.pointerId && handle.hasPointerCapture(e.pointerId))
        change(drag.start + sign*(e.clientX-drag.x));
    };
    handle.onlostpointercapture = () => {
      handle.classList.remove('active');
      drag = null;
      persist();
    };
    function change(value) {
      saved[side] = Math.round(Math.max(+handle.ariaValueMin,Math.min(+handle.ariaValueMax,value)));
      layout();
    }
    handle.ondblclick = () => { saved = {}; layout(); persist() };
    handle.onkeydown = e => {
      if(e.key === 'Home') return handle.ondblclick();
      if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      change(+handle.ariaValueNow + sign*(e.key==='ArrowLeft'?-10:10));
      persist();
    };
    root.append(handle);
    return handle;
  });
  function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
  function layout(){
    const width = root.clientWidth;
    const desktop = width > 1010;
    root.classList.toggle('cp-grid',desktop);
    handles.forEach(h=>h.hidden=!desktop);
    if(!desktop) return;
    const budget = width-390, min = 300;
    const initial = Math.min(400, Math.round(width*.30), Math.floor(budget/2));
    const widths = sides.map(s=>Math.max(min,Number.isFinite(saved[s])?saved[s]:initial));
    widths[0] = Math.min(widths[0],budget-min);
    widths[1] = Math.min(widths[1],budget-widths[0]);
    handles.forEach((h,i)=>{
      root.style.setProperty('--cp-'+sides[i],widths[i]+'px');
      h.ariaValueMin = min;
      h.ariaValueMax = budget-widths[1-i];
      h.ariaValueNow = widths[i];
    });
  }
  layout();
  new ResizeObserver(layout).observe(root);
}
