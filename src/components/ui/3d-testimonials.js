const styles = `
.t3d-root {
  --t3d-bg: #0a0a0a;
  --t3d-card: #171717;
  --t3d-card-hover: #232323;
  --t3d-fg: #fafafa;
  --t3d-muted: #a1a1a1;
  --t3d-border: rgba(255, 255, 255, 0.1);
  --t3d-border-hover: rgba(255, 255, 255, 0.3);
  --t3d-avatar: #262626;
  --t3d-ring: rgba(255, 255, 255, 0.4);
  --t3d-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}
.t3d-root[data-theme="light"] {
  --t3d-bg: #ffffff;
  --t3d-card: #ffffff;
  --t3d-card-hover: #f5f5f5;
  --t3d-fg: #0a0a0a;
  --t3d-muted: #737373;
  --t3d-border: #e5e5e5;
  --t3d-border-hover: #a3a3a3;
  --t3d-avatar: #f5f5f5;
  --t3d-ring: rgba(10, 10, 10, 0.35);
  --t3d-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* tamanho, posição, margem, borda e fundo ficam numa camada, para as classes do projeto vencerem */
@layer base {
  .t3d-root {
    position: relative;
    width: 100%;
    height: 384px;
    margin: 0;
    border: 1px solid var(--t3d-border);
    border-radius: 8px;
    background: var(--t3d-bg);
  }
}
.t3d-root {
  overflow: hidden;
  isolation: isolate;
  box-sizing: border-box;
  color: var(--t3d-fg);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji";
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: normal;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  outline: none;
}
.t3d-root *, .t3d-root *::before, .t3d-root *::after { box-sizing: border-box; }
.t3d-root:focus-visible { box-shadow: 0 0 0 2px var(--t3d-bg), 0 0 0 4px var(--t3d-ring); }

.t3d-scene { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.t3d-plane { display: flex; flex-direction: row; align-items: center; gap: 16px; }

.t3d-fade { position: absolute; z-index: 1; pointer-events: none; }
.t3d-fade--top { inset: 0 0 auto; height: 25%; background: linear-gradient(to bottom, var(--t3d-bg), transparent); }
.t3d-fade--bottom { inset: auto 0 0; height: 25%; background: linear-gradient(to top, var(--t3d-bg), transparent); }
.t3d-fade--left { inset: 0 auto 0 0; width: 25%; background: linear-gradient(to right, var(--t3d-bg), transparent); }
.t3d-fade--right { inset: 0 0 0 auto; width: 25%; background: linear-gradient(to left, var(--t3d-bg), transparent); }

.t3d-marquee {
  display: flex;
  flex-direction: row;
  gap: var(--t3d-gap, 16px);
  overflow: hidden;
  padding: 8px;
  outline: none;
}
.t3d-marquee[data-vertical] { flex-direction: column; }
.t3d-group {
  display: flex;
  flex-direction: row;
  flex-shrink: 0;
  justify-content: space-around;
  gap: var(--t3d-gap, 16px);
  animation: t3d-marquee var(--t3d-duration, 40s) linear infinite;
}
.t3d-marquee[data-vertical] > .t3d-group { flex-direction: column; animation-name: t3d-marquee-vertical; }
.t3d-marquee[data-reverse] > .t3d-group { animation-direction: reverse; }
.t3d-marquee[data-pause-on-hover]:hover > .t3d-group,
.t3d-marquee:focus-visible > .t3d-group,
.t3d-marquee:has(:focus-visible) > .t3d-group,
.t3d-root:focus-visible .t3d-group { animation-play-state: paused; }

@keyframes t3d-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100% - var(--t3d-gap, 16px))); }
}
@keyframes t3d-marquee-vertical {
  from { transform: translateY(0); }
  to { transform: translateY(calc(-100% - var(--t3d-gap, 16px))); }
}

.t3d-card {
  width: 200px;
  margin: 0;
  padding: 20px;
  border: 1px solid var(--t3d-border);
  border-radius: 12px;
  background: var(--t3d-card);
  color: var(--t3d-fg);
  box-shadow: var(--t3d-shadow);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.t3d-card:hover { border-color: var(--t3d-border-hover); background: var(--t3d-card-hover); }
.t3d-card__head { display: flex; align-items: center; gap: 10px; }
.t3d-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 9999px;
  background: var(--t3d-avatar);
  font-size: 14px;
  font-weight: 500;
}
.t3d-avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
.t3d-card__who { display: flex; flex-direction: column; min-width: 0; }
.t3d-card__name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 4px;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
}
.t3d-card__country { font-size: 12px; line-height: 16px; font-weight: 400; color: var(--t3d-muted); white-space: nowrap; }
.t3d-card__user { margin: 0; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--t3d-muted); }
.t3d-card__body { margin: 12px 0 0; padding: 0; border: 0; font-size: 14px; line-height: 20px; quotes: none; }

@media (prefers-reduced-motion: reduce) {
  .t3d-group { animation: none; }
}
`;

function node(tag, css, value) {
  const el = document.createElement(tag);
  el.className = 't3d-' + css;
  if (value) el.textContent = value;
  return el;
}

export function Marquee(render, {vertical=false,reverse=false,repeat=3,duration=40,gap=16,pauseOnHover=true}={}) {
  if (!document.getElementById('styles-t3d')) {
    const css = document.createElement('style');
    css.id = 'styles-t3d';
    css.textContent = styles;
    document.head.append(css);
  }
  const track = node('div','marquee');
  track.toggleAttribute('data-vertical',vertical);
  track.toggleAttribute('data-reverse',reverse);
  track.toggleAttribute('data-pause-on-hover',pauseOnHover);
  track.style.setProperty('--t3d-gap',gap+'px');
  track.style.setProperty('--t3d-duration',duration+'s');
  track.setAttribute('aria-live','off');
  for(let i=0;i<repeat;i++){
    const group = node('div','group');
    if(i) group.setAttribute('aria-hidden','true');
    group.append(...render());
    track.append(group);
  }
  return track;
}

// A lista HTML é a fonte de leitura. As cópias animadas são apenas visuais.
export function Testimonials3D(root, items, {columns=4}={}) {
  const scene = node('div','scene');
  scene.setAttribute('aria-hidden','true');
  scene.style.perspective = '300px';
  const plane = node('div','plane');
  plane.style.transform = 'translateX(-100px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg)';
  for(let c=0;c<columns;c++){
    const list = items.filter((_,i)=>i % columns === c);
    const track = Marquee(()=>list.map(card=>card.cloneNode(true)), {
      vertical:true, reverse:c%2===1, duration:list.length*11
    });
    plane.append(track);
  }
  scene.append(plane);
  root.append(scene,...['top','bottom','left','right'].map(side=>node('div','fade t3d-fade--'+side)));
}
