// Bakes a sheet of real paper for the record in Kdo jsem (public/textures/*-paper.webp).
//
//   node scripts/bake-paper.cjs <Color.jpg> <NormalGL.jpg> <out.webp> <width> <height> <seed> [tint]
//
// The source is a photographed, crumpled paper (ambientCG "Paper003", CC0: free to use, no
// attribution needed — https://ambientcg.com/view?id=Paper003), its colour map and its normal map.
//  1. cut a piece of the photo to the sheet's proportions
//  2. relight it from the top-left with its normal map, so the real creases show in light and shade
//  3. warm it to an aged off-white, with soft ageing blotches and darker yellowed edges
//  4. tear the left and right sides: a ragged edge (alpha), with the white fibres a tear exposes
const sharp = require('sharp')

const [, , colorPath, normalPath, out, Ws, Hs, seedS, tint = '#efe6d2'] = process.argv
const W = +Ws, H = +Hs, seed = +seedS
let r = seed * 7919 + 104729
const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

;(async () => {
  const meta = await sharp(colorPath).metadata()
  // the piece of the photo: the sheet's proportions, as large as fits, offset by the seed
  const ratio = W / H
  let cw = meta.width, ch = Math.round(cw / ratio)
  if (ch > meta.height) { ch = meta.height; cw = Math.round(ch * ratio) }
  const left = Math.floor(rnd() * (meta.width - cw)), top = Math.floor(rnd() * (meta.height - ch))
  const piece = (p) => sharp(p).extract({ left, top, width: cw, height: ch }).resize(W, H).removeAlpha().raw().toBuffer()
  const col = await piece(colorPath)
  const nrm = await piece(normalPath)

  // light from the top-left, a little above (GL normals: +y is up)
  const L = (() => { const v = [-0.55, 0.55, 0.62]; const n = Math.hypot(...v); return v.map((x) => x / n) })()
  const [tr, tg, tb] = hex(tint)

  // the torn sides: a ragged line per row, made of a slow wander, a medium jag and a fine fray
  const edge = (amp) => {
    const a = [], p1 = rnd() * 9, p2 = rnd() * 9, p3 = rnd() * 9
    let walk = 0
    for (let y = 0; y < H; y++) {
      walk += (rnd() - 0.5) * 1.6
      walk *= 0.96
      a.push(amp * (0.5 + 0.25 * Math.sin(y / 97 + p1) + 0.2 * Math.sin(y / 23 + p2) + 0.1 * Math.sin(y / 6 + p3)) + walk)
    }
    return a
  }
  const tearL = edge(20), tearR = edge(20)
  const fringeL = Array.from({ length: H }, () => 3 + rnd() * 4), fringeR = Array.from({ length: H }, () => 3 + rnd() * 4)

  const px = Buffer.alloc(W * H * 4)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3, o = (y * W + x) * 4
      // relight: how much this bit of the photographed paper faces the light (flat = 1)
      const nx = nrm[i] / 127.5 - 1, ny = nrm[i + 1] / 127.5 - 1, nz = nrm[i + 2] / 127.5 - 1
      const nl = Math.hypot(nx, ny, nz) || 1
      let lit = (nx * L[0] + ny * L[1] + nz * L[2]) / nl / L[2]
      lit = 1 + (lit - 1) * 0.6
      // the photo's own tone (it is white paper), warmed to the tint
      const base = (col[i] + col[i + 1] + col[i + 2]) / 3 / 235
      // yellowed edges: darker toward the sides and the corners
      const ex = Math.min(x, W - 1 - x) / W, ey = Math.min(y, H - 1 - y) / H
      const edgeAge = 1 - 0.1 * Math.max(0, 1 - Math.min(ex, ey) * 9)
      let R = tr * base * lit * edgeAge, G = tg * base * lit * edgeAge, B = tb * base * lit * (edgeAge - 0.02)

      // the tear: inside distance from each torn side
      const dL = x - tearL[y], dR = W - 1 - tearR[y] - x
      const d = Math.min(dL, dR)
      const fr = dL < dR ? fringeL[y] : fringeR[y]
      let A = 255
      if (d < 0) {
        // past the tear: gone, but for a stray fibre now and then
        A = d > -3 && rnd() < 0.22 ? 150 : 0
        R = G = B = 246
      } else if (d < fr) {
        // the fibres a tear exposes: whiter, a little rough, the very edge a touch soft
        const t = 1 - d / fr
        const w = 0.75 * t * (0.6 + 0.4 * rnd())
        R = R + (250 - R) * w
        G = G + (248 - G) * w
        B = B + (242 - B) * w
        if (d < 1) A = Math.round(255 * (0.55 + 0.45 * d))
      }
      px[o] = Math.max(0, Math.min(255, R))
      px[o + 1] = Math.max(0, Math.min(255, G))
      px[o + 2] = Math.max(0, Math.min(255, B))
      px[o + 3] = A
    }
  }

  // ageing on top: soft brownish blotches and a few rust specks (kept inside the paper's alpha)
  const age = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>
<filter id='a' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.0045' numOctaves='4' seed='${seed + 13}'/><feColorMatrix values='0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.24  0 0 0 1.1 -0.5'/></filter>
<filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.045' numOctaves='2' seed='${seed + 21}'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.32  0 0 0 0 0.15  0 0 0 9 -7.6'/><feGaussianBlur stdDeviation='0.7'/></filter>
<rect width='100%' height='100%' filter='url(#a)' opacity='0.35'/>
<rect width='100%' height='100%' filter='url(#f)' opacity='0.35'/></svg>`

  await sharp(px, { raw: { width: W, height: H, channels: 4 } })
    .composite([{ input: Buffer.from(age), blend: 'atop' }])
    .webp({ quality: 86, alphaQuality: 100 })
    .toFile(out)
    .then((i) => console.log(out, i.width, i.height, (i.size / 1024) | 0, 'KB'))
})()
