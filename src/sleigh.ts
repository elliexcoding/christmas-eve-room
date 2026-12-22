// The room supplies elapsed seconds, or zero when reduced motion is on.
export function sleighFlight(random = Math.random) {
  const duration = 6
  let start: number | undefined
  return (seconds: number) => {
    if (seconds === 0) {
      start = undefined
      return
    }
    start ??= seconds + 7 + random() * 7
    if (seconds < start) return
    if (seconds >= start + duration) {
      start = seconds + 20 + random() * 15
      return
    }
    return (seconds - start) / duration
  }
}

export const sleighSheet = { columns: 4, rows: 6, width: 384, height: 128 }
const frames = sleighSheet.columns * sleighSheet.rows

// Each six-second crossing has five waves, with two strides per wave.
export function sleighFrame(progress: number) {
  return Math.floor(progress * 5 * frames) % frames
}

export function drawSleigh(c: CanvasRenderingContext2D) {
  const { columns, width, height } = sleighSheet
  for (let i = 0; i < frames; i++) {
    c.save()
    c.translate((i % columns) * width, Math.floor(i / columns) * height)
    drawPose(c, 2 * Math.PI * i / frames)
    c.restore()
  }
}

function drawPose(c: CanvasRenderingContext2D, wave: number) {
  const ink = '#04081c'
  const gold = '#ffcb69'
  c.fillStyle = c.strokeStyle = ink
  c.lineCap = c.lineJoin = 'round'
  function stroke(width: number, path: string, colour = ink) {
    c.strokeStyle = colour
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }
  function dot(x: number, y: number, radius: number, colour = ink) {
    c.fillStyle = colour
    c.beginPath()
    c.arc(x, y, radius, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = ink
  }

  // One mitten holds the reins. The other swings from the elbow.
  c.fill(new Path2D(`
    M54 79 Q48 57 64 45 L61 33 L55 34 Q52 30 56 26
    Q48 24 42 33 Q41 13 62 10 Q77 8 82 21 Q90 20 88 27
    L86 29 Q98 35 89 38 Q95 49 83 57 L101 62
    Q110 51 114 60 Q119 71 101 73 L94 84 Z
    M17 78 Q11 55 32 46 L26 37 L43 41 L39 47 Q60 54 56 80 Z
  `))
  dot(41, 33, 6)
  stroke(5, 'M57 30Q69 23 85 24', '#fff1d0')
  stroke(14, 'M77 62 Q94 66 107 52')
  c.save()
  c.translate(107, 52)
  c.rotate(0.56 + 0.51 * Math.sin(wave))
  stroke(13, 'M0 0V-23')
  c.fill(new Path2D('M-7 -23 Q-18 -32 -12 -34 L-8 -32 C-10 -49 11 -48 8 -31 L6 -22 Z'))
  stroke(5, 'M-7 -21H7', '#fff1d0')
  c.restore()

  // Swept back, curled prow and runner.
  c.fill(new Path2D(`
    M5 58 Q25 54 51 70 Q93 84 120 70
    C113 50 147 48 140 66 Q132 73 132 63 Q121 61 129 75
    Q136 96 107 99 L42 99 Q23 98 18 76 Q15 65 5 58
  `))
  stroke(3, 'M24 66 Q74 94 121 76', gold)
  stroke(6, 'M48 96L41 110 M99 96L107 110')
  stroke(5, 'M14 110H116 C153 110 153 84 139 91')

  // Bend each leg at the knee or hock as the hoof sweeps under the body.
  function leg(x: number, upper: number, lower: number) {
    c.save()
    c.translate(x, 50)
    c.rotate(-upper)
    stroke(7, 'M0 0V18')
    c.translate(0, 18)
    c.rotate(upper - lower)
    stroke(4, 'M0 0V14')
    stroke(6, 'M0 13V17')
    c.restore()
  }

  let reinX = 110, reinY = 63
  function reindeer(x: number, y: number, stride: number, leader: boolean) {
    const lift = 6 * Math.cos(stride)
    const collarX = x + 70, collarY = y + 40 - lift
    stroke(3, `M${reinX} ${reinY} q55 ${leader ? 6 : 14} ${collarX - reinX} ${collarY - reinY}`)
    reinX = collarX
    reinY = collarY

    c.save()
    c.translate(collarX, collarY)
    c.rotate(0.075 * Math.sin(stride))
    c.translate(-70, -40)
    c.fill(new Path2D(`
      M20 47 Q10 44 11 34 L26 39 C44 32 56 48 68 29
      L62 20 L75 24 Q82 18 90 25 L105 25 Q109 35 98 36
      L86 36 Q79 39 75 54 Q68 65 42 57 Q23 64 20 47
    `))
    stroke(4, 'M80 25Q63 18 55 3 M62 13L50 11 M71 19L69 7 M79 23Q91 14 86 3 M87 12L96 7')
    stroke(4, 'M65 35L77 44', gold)
    dot(78, 48, 3.5, gold)
    if (leader) {
      c.shadowColor = '#ff3926'
      c.shadowBlur = 8
      dot(104, 28, 5, '#ff3926')
      dot(105, 27, 2, '#fff4bd')
      c.shadowBlur = 0
    }

    // Stagger the two sides so the hooves do not move in lockstep.
    for (const side of [-1, 1]) {
      const phase = stride + side * 0.58
      const reach = Math.cos(phase), swing = Math.sin(phase)
      leg(32 + side * 3, -0.18 - 0.79 * reach, -0.85 - 0.58 * reach + 0.32 * swing)
      leg(60 + side * 3, 0.78 + 0.52 * reach - 0.24 * swing, 0.19 + 1.31 * reach + 0.36 * swing)
    }
    c.restore()
  }
  reindeer(154, 22, wave * 2 - 1.2, false)
  reindeer(265, 14, wave * 2, true)
}
