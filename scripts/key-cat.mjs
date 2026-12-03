// Keys the green screen out of the kitten clip and writes transparent WebM (VP9) and HEVC (Safari) files.
// Usage: node scripts/key-cat.mjs src/utils/cat_walk.mp4 public/cat/cat.webm public/cat/cat.mov  (needs ffmpeg)
// Same rules as the old in-browser shader: key + despill, lift the board to cream, thin the edge,
// and stop once the kitten has sat down.
import { spawn } from 'child_process'

const [src, outWebm, outMov] = process.argv.slice(2)
// Only the walk and the sit are kept (DUR seconds): the clip's board comes after, and the page draws its own.
const W = 960, H = 484, FPS = 30, DUR = 3.2
const BOARD_FROM = 3.3, FADE = 0.5
const N = W * H * 4

const dec = spawn('ffmpeg', ['-v', 'error', '-t', `${DUR}`, '-i', src, '-vf', `crop=1920:970:0:40,scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])
const enc = (args) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-', ...args], { stdio: ['pipe', 'inherit', 'inherit'] })
const webm = enc(['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-deadline', 'good', '-auto-alt-ref', '0', outWebm])
const mov = enc(['-pix_fmt', 'bgra', '-c:v', 'hevc_videotoolbox', '-alpha_quality', '0.8', '-q:v', '60', '-tag:v', 'hvc1', '-allow_sw', '1', outMov])

const opacity = (r, g, b) => Math.min(1, Math.max(0, (46 - (g - Math.max(r, b))) / 38))
const boardLike = (r, g, b) => { const m = Math.max(r, b); return g - m < 8 && m - Math.min(r, g, b) < 30 && m < 215 && m > 120 }

let pending = Buffer.alloc(0), frame = 0
function keyFrame(d) {
  const t = frame / FPS
  let boardLeft = Infinity
  if (t >= BOARD_FROM) {
    const row = Math.floor(H * 0.88) * W
    let run = 0
    for (let x = W - 1; x >= 0; x--) {
      const i = (row + x) * 4
      if (boardLike(d[i], d[i + 1], d[i + 2])) run++
      else if (run >= 25) break
      else run = 0
      if (run >= 25) boardLeft = x
    }
  }
  const show = 0 // the clip's board is removed entirely; the page's puzzle piece stands in for it
  const a = new Float32Array(W * H)
  for (let p = 0; p < W * H; p++) { const i = p * 4; a[p] = opacity(d[i], d[i + 1], d[i + 2]) }
  const out = Buffer.alloc(N)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, i = p * 4
    let r = d[i], g = d[i + 1], b = d[i + 2], al = a[p]
    const m = Math.max(r, b)
    if (x >= boardLeft && boardLike(r, g, b)) { r += (243 - r) * 0.6; g += (240 - g) * 0.6; b += (232 - b) * 0.6; al *= show }
    if (g - m > 8) g = m
    if (al > 0 && x > 0 && y > 0 && x < W - 1 && y < H - 1 && Math.min(a[p - 1], a[p + 1], a[p - W], a[p + W]) < 0.16) al *= 0.25
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = Math.round(al * 255)
  }
  frame++
  return out
}

let wait = Promise.resolve()
dec.stdout.on('data', (chunk) => {
  pending = Buffer.concat([pending, chunk])
  while (pending.length >= N) {
    const f = keyFrame(pending.subarray(0, N))
    pending = pending.subarray(N)
    const okA = webm.stdin.write(f), okB = mov.stdin.write(f)
    if (!okA || !okB) dec.stdout.pause(), Promise.all([!okA && new Promise((r) => webm.stdin.once('drain', r)), !okB && new Promise((r) => mov.stdin.once('drain', r))]).then(() => dec.stdout.resume())
  }
})
dec.on('close', () => { webm.stdin.end(); mov.stdin.end(); console.log('frames', frame) })
