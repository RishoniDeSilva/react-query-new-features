// Turns the newest Playwright recording into docs/demo.mp4 and docs/demo.gif.
import { execFileSync } from 'node:child_process'
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import ffmpeg from 'ffmpeg-static'

function findVideos(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return findVideos(path)
    return entry.name.endsWith('.webm') ? [path] : []
  })
}

const [video] = findVideos('test-results-video').sort(
  (a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs,
)
if (!video) throw new Error('No recording found. Run the video config first.')

const run = args => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' })

run([
  '-i', video,
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow',
  '-movflags', '+faststart', '-an',
  'docs/demo.mp4',
])

run([
  '-i', video,
  '-vf',
  'fps=6,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
  'docs/demo.gif',
])

for (const file of ['docs/demo.mp4', 'docs/demo.gif']) {
  console.log(`${file}: ${(statSync(file).size / 1024 / 1024).toFixed(1)} MB`)
}
