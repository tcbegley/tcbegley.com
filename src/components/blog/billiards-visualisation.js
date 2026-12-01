import { advanceBalls, ballRadius, createBalls } from './billiards-physics'

const duration = 4
// At launch speed a ball moves only a few pixels per physics step.
const maxStep = 1 / 240
const whitePalette = ['#ffffff', '#eeeae2', '#9b9893', '#535257']
const redPalette = ['#ff9e94', '#e62b38', '#a0081c', '#460713']

function drawBall(ctx, { x, y }, palette) {
  const r = ballRadius
  const body = ctx.createRadialGradient(
    x - r * 0.38,
    y - r * 0.48,
    0,
    x - r * 0.2,
    y - r * 0.24,
    r * 1.27,
  )
  body.addColorStop(0, palette[0])
  body.addColorStop(0.4, palette[1])
  body.addColorStop(0.75, palette[2])
  body.addColorStop(1, palette[3])

  ctx.save()
  ctx.shadowColor = 'rgb(0 0 0 / 45%)'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 2
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
  ctx.restore()

  const glintX = x - r * 0.35
  const glintY = y - r * 0.48
  const glint = ctx.createRadialGradient(
    glintX,
    glintY,
    0,
    glintX,
    glintY,
    r * 0.32,
  )
  glint.addColorStop(0, 'rgb(255 255 255 / 95%)')
  glint.addColorStop(1, 'rgb(255 255 255 / 0%)')
  ctx.fillStyle = glint
  ctx.beginPath()
  ctx.ellipse(glintX, glintY, r * 0.32, r * 0.2, -0.4, 0, 2 * Math.PI)
  ctx.fill()
}

export default class BilliardsVisualisation {
  constructor(canvas, setData) {
    this.width = canvas.width
    this.height = canvas.height
    this.ctx = canvas.getContext('2d')
    this.setData = setData
    this.whiteX = null
  }

  drawTable() {
    const { ctx, width, height, whiteX } = this
    ctx.clearRect(0, 0, width, height)
    if (whiteX === null) return
    ctx.beginPath()
    ctx.moveTo(whiteX, 0)
    ctx.lineTo(whiteX, height)
    ctx.strokeStyle = 'white'
    ctx.stroke()
  }

  animate(balls, palette, onStop) {
    const { ctx, width, height } = this
    let elapsed = 0
    const start = performance.now()
    const tick = (now) => {
      const end = Math.min(duration, (now - start) / 1000)
      while (elapsed < end) {
        const step = Math.min(maxStep, end - elapsed)
        const speed = 1 - (elapsed + step / 2) / duration
        advanceBalls(balls, width, height, step * speed)
        elapsed += step
      }

      this.drawTable()
      for (const ball of balls) drawBall(ctx, ball, palette)
      if (elapsed < duration) requestAnimationFrame(tick)
      else onStop()
    }
    requestAnimationFrame(tick)
  }

  addWhiteBall() {
    this.whiteX = null
    const balls = createBalls(1, this.width, this.height, [900, 1100])
    this.animate(balls, whitePalette, () => {
      this.whiteX = balls[0].x
      this.drawTable()
      this.setData({ white: this.whiteX / this.width })
    })
  }

  addRedBalls() {
    const balls = createBalls(5, this.width, this.height)
    this.animate(balls, redPalette, () => {
      this.setData({
        white: this.whiteX / this.width,
        reds: balls.map((ball) => ball.x / this.width),
      })
    })
  }
}
