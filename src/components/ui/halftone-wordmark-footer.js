import { comercial } from '../../comercial.js'

const PRESETS = {
  night: { background: "#0c0c0b", ink: "#e9e4da", warm: "#1f66e5" },
  paper: { background: "#efebe3", ink: "#17150f", warm: "#c2361c" },
  ember: { background: "#160a06", ink: "#f2c48c", warm: "#ff5a1f" },
  cobalt: { background: "#0d1b4d", ink: "#dfe7ff", warm: "#ffcd3c" },
}

// #region retícula
// Funções puras, fora do componente: dá para testar cada uma sozinha.

/** Hex → [r, g, b] de 0 a 255, ou null para o que não for #rgb ou #rrggbb. */
export function hwfHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** O raio do ponto para a cobertura da célula, de 0 a 1: fiel à área, para o tom ficar uniforme. */
export function hwfRadius(coverage, gap) {
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage
  return Math.sqrt(c) * gap * 0.56
}

/**
 * Um passo da mola que leva o ponto de volta para casa, mais o empurrão de um ponteiro em (px, py) dentro do raio r.
 * Devolve [x, y, vx, vy]. Longe do ponteiro, um ponto fora do lugar sempre volta para casa e para.
 */
export function hwfStep(
  x, y, vx, vy,
  hx, hy, px, py, r,
) {
  const dx = x - px
  const dy = y - py
  const d2 = dx * dx + dy * dy
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001
    const f = (1 - d / r) * 2.6
    vx += (dx / d) * f
    vy += (dy / d) * f
  }
  vx = (vx + (hx - x) * 0.05) * 0.84
  vy = (vy + (hy - y) * 0.05) * 0.84
  return [x + vx, y + vy, vx, vy]
}

/** O quanto o ponto esquenta: 0 em casa, 1 a partir de `span` px de distância. */
export function hwfWarmth(x, y, hx, hy, span) {
  const d = Math.hypot(x - hx, y - hy)
  return span > 0 ? Math.min(1, d / span) : 0
}

/** O tamanho de fonte em que `measured` (a largura a 100px) preenche `width` exatamente. */
export function hwfFitSize(measured, width) {
  return measured > 0 ? (width / measured) * 100 : 0
}
// #endregion

export function HalftoneWordmarkFooter(root, {
  wordmark = 'nexar', preset = 'night', palette = {},
  dotGap = 6, radius = 80, crop = .2, grain = .5, interactive = true,
  fontFamily = '"Schibsted Grotesk Variable", Arial, sans-serif', fontWeight = 850
} = {}) {
  const colors = { ...(PRESETS[preset] || PRESETS.night), ...palette }
  const opts = { colors, dotGap, radius, crop, grain, interactive, fontFamily, fontWeight, wordmark }
  const canvas = root.querySelector('canvas')
  root.style.setProperty('--hwf-bg', colors.background)
  root.style.setProperty('--hwf-ink', colors.ink)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motion.matches
  const ctx = canvas.getContext("2d")
  if (!ctx) return


  let w = 0
  let h = 0
  let dpr = 1
  let px = -1e5
  let py = -1e5
  let raf = 0
  let visible = false
  let awake = true
  let ring = { x: 0, y: 0, t: -1 }
  // Vetores planos: x, y, vx, vy, hx, hy, r de cada ponto.
  let dots = new Float32Array(0)
  let count = 0
  let grainTile = null
  const ink = hwfHex(opts.colors.ink) || [233, 228, 218]
  const warm = hwfHex(opts.colors.warm) || [31, 102, 229]

  const layout = () => {
    const o = opts
    // O tamanho do layout, não o da tela: dentro de um transform: scale o rodapé continua com os mesmos pontos.
    w = Math.max(1, root.clientWidth)
    h = Math.max(1, root.clientHeight)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)

    // A palavra entra uma vez, no tamanho que preenche a largura, numa máscara de 1x.
    const mask = document.createElement("canvas")
    mask.width = w
    mask.height = h
    const m = mask.getContext("2d", { willReadFrequently: true })
    if (!m) return
    const face = o.fontWeight + " 100px " + o.fontFamily
    m.font = face
    const word = o.wordmark || " "
    const fit = hwfFitSize(m.measureText(word).width, w * 1.02)
    m.font = o.fontWeight + " " + fit + "px " + o.fontFamily
    const box = m.measureText(word)
    const cap = box.actualBoundingBoxAscent || fit * 0.72
    const c = Math.max(0, Math.min(0.6, o.crop))
    m.fillStyle = "#000"
    m.textBaseline = "alphabetic"
    m.fillText(word, (w - box.width) / 2, h + cap * c)
    const img = m.getImageData(0, 0, w, h).data

    const gap = Math.max(3, Math.min(o.dotGap, w / 135))
    const cols = Math.ceil(w / gap)
    const rows = Math.ceil(h / gap)
    const tmp = []
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        // A cobertura: a média do alfa numa amostra de 3×3 da célula.
        let sum = 0
        for (let sy = 0; sy < 3; sy++) {
          for (let sx = 0; sx < 3; sx++) {
            const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3))
            const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3))
            sum += img[(y * w + x) * 4 + 3]
          }
        }
        const cov = sum / (9 * 255)
        if (cov < 0.06) continue
        const hx = gx * gap + gap / 2
        const hy = gy * gap + gap / 2
        tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap))
      }
    }
    dots = new Float32Array(tmp)
    count = tmp.length / 7

    // Um ladrilho fixo de grão de impressão, desenhado uma vez e posto por cima de cada quadro.
    if (grainTile) return
    grainTile = document.createElement("canvas")
    grainTile.width = 256
    grainTile.height = 256
    const g = grainTile.getContext("2d")
    if (g) {
      const id = g.createImageData(256, 256)
      for (let i = 0; i < id.data.length; i += 4) {
        const v = Math.random() * 255
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v
        id.data[i + 3] = Math.random() < 0.5 ? 0 : 255
      }
      g.putImageData(id, 0, 0)
    }
    awake = true
  }

  const draw = (now) => {
    const o = opts
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = o.colors.background
    ctx.fillRect(0, 0, w, h)

    const r = o.interactive && !reduced ? Math.max(0, o.radius) : 0
    const ringAge = ring.t < 0 ? 1e9 : now - ring.t
    const ringR = ringAge * 0.9
    let moving = false
    for (let i = 0; i < count; i++) {
      const j = i * 7
      let x = dots[j]
      let y = dots[j + 1]
      let vx = dots[j + 2]
      let vy = dots[j + 3]
      const hx = dots[j + 4]
      const hy = dots[j + 5]
      if (!reduced) {
        if (ringAge < 900) {
          const dx = hx - ring.x
          const dy = hy - ring.y
          const d = Math.sqrt(dx * dx + dy * dy) + 0.001
          const band = 1 - Math.min(1, Math.abs(d - ringR) / 26)
          if (band > 0) {
            const f = band * 3.2 * (1 - ringAge / 900)
            vx += (dx / d) * f
            vy += (dy / d) * f
          }
        }
        const s = hwfStep(x, y, vx, vy, hx, hy, px, py, r)
        x = s[0]
        y = s[1]
        vx = s[2]
        vy = s[3]
        if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true
        else {
          x = hx
          y = hy
          vx = 0
          vy = 0
        }
        dots[j] = x
        dots[j + 1] = y
        dots[j + 2] = vx
        dots[j + 3] = vy
      }
      const k = hwfWarmth(x, y, hx, hy, 28)
      ctx.fillStyle =
        k > 0.02
          ? "rgb(" +
            Math.round(ink[0] + (warm[0] - ink[0]) * k) + "," +
            Math.round(ink[1] + (warm[1] - ink[1]) * k) + "," +
            Math.round(ink[2] + (warm[2] - ink[2]) * k) + ")"
          : o.colors.ink
      ctx.beginPath()
      ctx.arc(x, y, dots[j + 6], 0, 6.2832)
      ctx.fill()
    }

    if (grainTile && o.grain > 0) {
      ctx.globalAlpha = Math.min(1, o.grain) * 0.09
      ctx.globalCompositeOperation = "overlay"
      const pattern = ctx.createPattern(grainTile, "repeat")
      if (pattern) {
        ctx.fillStyle = pattern
        ctx.fillRect(0, 0, w, h)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = "source-over"
    }
    // Dorme quando todos os pontos estão em casa e nada empurra.
    awake = moving || ringAge < 900 || px > -1e4
  }

  const loop = (now) => {
    raf = 0
    if (!visible) return
    draw(now)
    if (awake) raf = requestAnimationFrame(loop)
  }
  const wake = () => {
    awake = true
    if (!raf && visible) raf = requestAnimationFrame(loop)
  }

  // Da tela para o layout: com o rodapé dentro de um transform: scale, a caixa na tela é menor que a do layout.
  const toLocal = (e) => {
    const b = canvas.getBoundingClientRect()
    return [((e.clientX - b.left) * w) / (b.width || w), ((e.clientY - b.top) * h) / (b.height || h)]
  }
  const onMove = (e) => {
    if (!opts.interactive || reduced || e.pointerType === "touch") return
    const p = toLocal(e)
    px = p[0]
    py = p[1]
    wake()
  }
  const onLeave = () => {
    if (reduced) return
    px = -1e5
    py = -1e5
    wake()
  }
  const onDown = (e) => {
    if (!opts.interactive || reduced) return
    if (e.target.closest("a,button")) return
    const p = toLocal(e)
    ring = { x: p[0], y: p[1], t: performance.now() }
    wake()
  }

  const onMotion = () => {
    reduced = motion.matches
    px = py = -1e5
    ring.t = -1
    layout()
    wake()
  }
  motion.addEventListener('change', onMotion)

  root.addEventListener("pointermove", onMove)
  root.addEventListener("pointerleave", onLeave)
  root.addEventListener("pointerdown", onDown)
  const ro = new ResizeObserver(() => {
    layout()
    wake()
  })
  ro.observe(root)
  const io = new IntersectionObserver((entries) => {
    visible = entries[0] ? entries[0].isIntersecting : true
    if (visible) wake()
    else {
      px = py = -1e5
      ring.t = -1
      cancelAnimationFrame(raf)
      raf = 0
    }
  })
  io.observe(root)
  // Uma fonte da web que chega depois refaz a palavra na fonte certa.
  let alive = true
  if (document.fonts && document.fonts.ready) {
    document.fonts.load(fontWeight + ' 100px ' + fontFamily, wordmark).catch(() => []).then(() => {
      if (!alive) return
      layout()
      wake()
    })
  }

  return () => {
    motion.removeEventListener('change', onMotion)
    alive = false
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    root.removeEventListener("pointermove", onMove)
    root.removeEventListener("pointerleave", onLeave)
    root.removeEventListener("pointerdown", onDown)
  }
}

export function iniciarRodape(lenis) {
  const el = id => document.getElementById(id)
  const root = el('rodape')
  const { whatsapp, email } = comercial
  el('ano').textContent = new Date().getFullYear();
  const contato = el('contato');
  if (whatsapp || email) {
    contato.href = whatsapp ? 'https://wa.me/'+whatsapp : 'mailto:'+email;
    contato.textContent = whatsapp ? 'WhatsApp ' + whatsapp.replace(/^55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : email;
  } else contato.remove();

  const button = root.querySelector('.hwf-up')
  const up = () => {
    const heading = document.querySelector('h1')
    heading.tabIndex = -1
    heading.focus({preventScroll:true})
    history.replaceState(null, '', location.pathname + location.search)
    if (lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis.scrollTo(0, { duration: 1.1, force: true })
    } else {
      window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
    }
  }
  button.addEventListener('click', up)
  let dispose
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    near.disconnect()
    dispose = HalftoneWordmarkFooter(root)
  }, {rootMargin:'75% 0px'})
  near.observe(root)
  if (import.meta.hot) import.meta.hot.dispose(() => {
    near.disconnect()
    dispose?.()
    button.removeEventListener('click', up)
  })
}
