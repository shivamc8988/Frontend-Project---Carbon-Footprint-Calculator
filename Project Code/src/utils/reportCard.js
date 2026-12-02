// reportCard.js - draws a 1080 x 1350 PNG report card with the Canvas API (F14, FR-26).
import { fmt, tonnes } from './calc.js'

const W = 1080
const H = 1350

function wrap(ctx, text, x, y, maxWidth, lineHeight) {
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y)
      line = word
      y += lineHeight
    } else line = test
  }
  ctx.fillText(line, x, y)
  return y + lineHeight
}

export function drawReportCard(canvas, { result, range, grade, hotspotText, tips, date }) {
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const ink = '#16241c'
  const muted = '#5b6b61'
  ctx.fillStyle = '#f5f3ec'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#1f5c3f'
  ctx.fillRect(0, 0, W, 16)

  ctx.fillStyle = ink
  ctx.font = '700 44px system-ui, sans-serif'
  ctx.fillText('CarbonLens report card', 72, 110)
  ctx.fillStyle = muted
  ctx.font = '28px system-ui, sans-serif'
  ctx.fillText(date, 72, 156)

  ctx.fillStyle = ink
  ctx.font = '800 150px system-ui, sans-serif'
  ctx.fillText(tonnes(result.total), 72, 330)
  const numW = ctx.measureText(tonnes(result.total)).width
  ctx.font = '500 40px system-ui, sans-serif'
  ctx.fillText('tonnes CO₂e / year', 92 + numW, 330)
  ctx.fillStyle = muted
  ctx.font = '28px system-ui, sans-serif'
  ctx.fillText(`Estimated range ${tonnes(range.low)} to ${tonnes(range.high)} t`, 72, 384)

  // grade badge
  ctx.fillStyle = '#1f5c3f'
  ctx.beginPath()
  ctx.arc(930, 270, 86, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 96px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(grade.grade, 930, 304)
  ctx.font = '600 24px system-ui, sans-serif'
  ctx.fillStyle = ink
  ctx.fillText('Eco-grade', 930, 392)
  ctx.textAlign = 'left'

  // category bars
  let y = 470
  ctx.font = '700 32px system-ui, sans-serif'
  ctx.fillText('Where it comes from', 72, y)
  y += 30
  const max = Math.max(...result.byCategory.map((c) => c.kg), 1)
  for (const c of result.byCategory) {
    y += 52
    ctx.fillStyle = ink
    ctx.font = '26px system-ui, sans-serif'
    ctx.fillText(c.label, 72, y)
    ctx.fillStyle = '#e3e0d6'
    ctx.fillRect(400, y - 24, 480, 28)
    ctx.fillStyle = c.color
    ctx.fillRect(400, y - 24, (480 * c.kg) / max, 28)
    ctx.fillStyle = ink
    ctx.fillText(`${fmt(c.kg)} kg`, 900, y)
  }

  y += 80
  ctx.fillStyle = ink
  ctx.font = '600 30px system-ui, sans-serif'
  y = wrap(ctx, hotspotText, 72, y, W - 144, 40)

  y += 30
  ctx.font = '700 32px system-ui, sans-serif'
  ctx.fillText('My top actions', 72, y)
  ctx.font = '26px system-ui, sans-serif'
  for (const t of tips.slice(0, 3)) {
    y += 50
    ctx.fillStyle = '#1f5c3f'
    ctx.fillText('●', 72, y)
    ctx.fillStyle = ink
    ctx.fillText(`${t.title}: −${fmt(t.kg)} kg, ₹${fmt(Math.max(0, t.rupees))} / yr`, 110, y)
  }

  ctx.fillStyle = muted
  ctx.font = '22px system-ui, sans-serif'
  ctx.fillText('Estimate made with CarbonLens. Data never left this device.', 72, H - 60)
}

// toBlob uses a callback; wrapping it in a Promise lets the caller simply await it.
export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))), 'image/png')
  })
}
