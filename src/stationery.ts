import { pi, randomSource } from './model'

type Pen = CanvasRenderingContext2D
export const script = '"Dancing Script", cursive'

function holly(c: Pen, x: number, y: number) {
  c.save()
  c.translate(x, y)
  for (const angle of [-0.45, -1.28, -2.26]) {
    c.save()
    c.rotate(angle)
    c.fillStyle = '#195541'
    c.fill(new Path2D('M0 0 Q25 -5 25 -23 Q45 -9 64 -21 Q65 -4 94 0 Q67 6 65 22 Q44 10 26 23 Q25 7 0 0'))
    c.strokeStyle = '#b39246'
    c.lineWidth = 2
    c.stroke(new Path2D('M0 0 Q31 -4 80 0'))
    c.restore()
  }
  for (const [dx, dy] of [[-11, -8], [15, -14], [7, 10]]) {
    const berry = c.createRadialGradient(dx - 5, dy - 6, 1, dx, dy, 15)
    berry.addColorStop(0, '#ffac89')
    berry.addColorStop(0.3, '#df2a25')
    berry.addColorStop(1, '#8b0e1c')
    c.fillStyle = berry
    c.beginPath()
    c.arc(dx, dy, 14, 0, 2 * pi)
    c.fill()
  }
  c.restore()
}

function postmark(c: Pen) {
  c.save()
  c.translate(620, 166)
  c.rotate(0.22)
  c.strokeStyle = c.fillStyle = '#a43125'
  c.globalAlpha = 0.87
  for (const r of [83, 76, 49]) {
    c.lineWidth = r === 83 ? 4 : 2
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * pi)
    c.stroke()
  }
  c.textAlign = 'center'
  c.font = 'bold 18px Georgia, serif'
  for (const [text, direction] of [['NORTH POLE', 1], ['24 DEC', -1]] as const) {
    for (const [i, char] of [...text].entries()) {
      c.save()
      c.rotate((i - (text.length - 1) / 2) * 0.23 * direction)
      c.fillText(char, 0, 6 - direction * 62)
      c.restore()
    }
  }
  c.fill(new Path2D('M0 -38 L-17 -11 H-9 L-23 9 H-13 L-30 26 H-4 V35 H4 V26 H30 L13 9 H23 L9 -11 H17 Z'))
  for (const y of [-15, 0, 15]) {
    c.translate(0, y)
    c.stroke(new Path2D('M-38 0 C-84 -19 -101 24 -153 6'))
    c.translate(0, -y)
  }
  c.restore()
}

export function parchment(c: Pen) {
  const grain = randomSource(2412)
  const paper = c.createLinearGradient(0, 0, 800, 0)
  for (const [stop, colour] of [
    [0, '#c08641'], [0.035, '#ebbc78'], [0.14, '#ffe3a6'], [0.55, '#fff1ca'],
    [0.8, '#ffe8b1'], [0.97, '#e5b46f'], [1, '#bb7735'],
  ] as const) paper.addColorStop(stop, colour)
  c.fillStyle = paper
  c.fillRect(0, 0, 800, 900)
  const fold = c.createLinearGradient(0, 0, 0, 900)
  for (const t of [0, 0.04, 0.16, 0.84, 0.96, 1])
    fold.addColorStop(t, t === 0 || t === 1 ? '#fff9d8' : t < 0.1 || t > 0.9 ? '#86420b66' : '#ffe09400')
  c.fillStyle = fold
  c.fillRect(0, 0, 800, 900)
  for (let i = 0; i < 32000; i++) {
    c.fillStyle = grain() < 0.5 ? '#8e501315' : '#fffbe536'
    c.fillRect(800 * grain(), 900 * grain(), 1 + grain() ** 5 * 12, 1 + grain() * 2)
  }
  c.strokeStyle = '#b17a38'
  c.lineWidth = 3
  c.strokeRect(31, 32, 738, 836)
  c.lineWidth = 1
  c.strokeRect(40, 40, 720, 820)
  for (const x of [40, 760]) {
    for (const y of [96, 804]) {
      c.save()
      c.translate(x, y)
      c.scale(x === 40 ? 1 : -1, y === 96 ? 1 : -1)
      c.stroke(new Path2D('M0 52 Q12 0 74 0 H0 V52 M0 10 C37 54 46 -19 9 3 Q-2 12 18 14'))
      c.restore()
    }
  }
  postmark(c)
  holly(c, 653, 747)
}

export function writeWish(c: Pen, wish: string) {
  c.fillStyle = '#971c26'
  c.font = '600 84px ' + script
  c.fillText('Dear Santa,', 80, 193)
  c.fillStyle = '#402519'
  c.font = '600 64px ' + script
  c.fillText('With love', 80, 749)
  c.fillStyle = '#a71d24'
  c.font = '48px Georgia, serif'
  c.fillText('♥', 339, 745)
  c.fillStyle = '#402519'
  c.font = '600 52px ' + script
  const lines: string[] = []
  let line = ''
  for (const word of wish.trim().split(/\s+/)) {
    if (line && c.measureText(line + ' ' + word).width > 640) {
      lines.push(line)
      line = ''
    }
    line += (line ? ' ' : '') + word
  }
  lines.push(line)
  const spacing = Math.min(72, 360 / lines.length)
  c.font = '600 ' + spacing * 0.72 + 'px ' + script
  lines.forEach((text, i) => c.fillText(text, 80, 334 + i * spacing, 640))
}

export function envelopeFace(c: Pen) {
  c.fillStyle = '#ffe7af'
  c.fillRect(0, 0, 640, 420)
  c.lineWidth = 22
  c.setLineDash([39, 39])
  for (const [i, colour] of ['#b6252c', '#135440'].entries()) {
    c.strokeStyle = colour
    c.lineDashOffset = i * 39
    c.strokeRect(16, 16, 608, 388)
  }
  c.setLineDash([])
  c.lineWidth = 6
  c.strokeStyle = '#b8793c'
  c.stroke(new Path2D('M25 395 L320 174 L615 395'))
  c.fillStyle = '#fff2cf'
  const flap = new Path2D('M26 26 H614 V98 L320 283 L26 98 Z')
  c.fill(flap)
  c.stroke(flap)
  c.fillStyle = '#7a1820'
  c.textAlign = 'center'
  c.font = '600 119px ' + script
  c.fillText('To Santa', 320, 155, 455)
}
