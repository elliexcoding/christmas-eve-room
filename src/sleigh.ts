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

export function drawSleigh(c: CanvasRenderingContext2D) {
  c.scale(2, 2)
  c.fillStyle = c.strokeStyle = '#04081c'
  c.lineCap = c.lineJoin = 'round'
  function stroke(width: number, path: string) {
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }

  // Santa's hat, beard, mittens and sack.
  c.fill(new Path2D(`
    M54 79 Q48 57 64 45 L61 33 L55 34 Q52 30 56 26
    Q48 24 42 33 Q41 13 62 10 Q77 8 82 21 Q90 20 88 27
    L86 29 Q98 35 89 38 Q95 49 83 57 L101 62
    Q110 51 114 60 Q119 71 101 73 L94 84 Z
    M17 78 Q11 55 32 46 L26 37 L43 41 L39 47 Q60 54 56 80 Z
  `))
  c.beginPath()
  c.arc(41, 33, 6, 0, Math.PI * 2)
  c.fill()

  // Swept back, curled prow and runner.
  c.fill(new Path2D(`
    M5 58 Q25 54 51 70 Q93 84 120 70
    C113 50 147 48 140 66 Q132 73 132 63 Q121 61 129 75
    Q136 96 107 99 L42 99 Q23 98 18 76 Q15 65 5 58
  `))
  stroke(6, 'M48 96L41 110 M99 96L107 110')
  stroke(5, 'M14 110H116 C153 110 153 84 139 91')
  stroke(2.8, 'M110 63 Q162 91 229 53 Q279 74 341 40')

  for (const [x, y] of [[152, 17], [264, 4]]) {
    c.save()
    c.translate(x, y)
    // Leaping reindeer with a raised muzzle and branching antlers.
    c.fill(new Path2D(`
      M20 47 Q10 44 11 34 L26 39 C44 32 56 48 68 29
      L62 20 L75 24 Q82 18 90 25 L105 25 Q109 35 98 36
      L86 36 Q79 39 75 54 Q68 65 42 57 Q23 64 20 47
    `))
    stroke(4, 'M80 25Q63 18 55 3 M62 13L50 11 M71 19L69 7 M79 23Q91 14 86 3 M87 12L96 7')
    stroke(5, 'M30 51L20 66L3 72 M36 54L30 69L19 82 M63 53L83 55L102 48 M60 54L78 64L90 78')
    c.restore()
  }
}
