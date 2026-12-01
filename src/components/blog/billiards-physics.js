export const ballRadius = 10

export function createBalls(
  count,
  width,
  height,
  [minSpeed, maxSpeed] = [500, 800],
) {
  const balls = []
  while (balls.length < count) {
    const x = ballRadius + Math.random() * (width - 2 * ballRadius)
    const y = ballRadius + Math.random() * (height - 2 * ballRadius)
    if (
      balls.some((ball) => Math.hypot(x - ball.x, y - ball.y) < 2 * ballRadius)
    ) {
      continue
    }
    const angle = Math.random() * 2 * Math.PI
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed)
    balls.push({
      x,
      y,
      vx: speed * Math.cos(angle),
      vy: speed * Math.sin(angle),
    })
  }
  return balls
}

function bounceOffRails(ball, width, height) {
  if (ball.x <= ballRadius) {
    ball.x = ballRadius
    ball.vx = Math.abs(ball.vx)
  } else if (ball.x >= width - ballRadius) {
    ball.x = width - ballRadius
    ball.vx = -Math.abs(ball.vx)
  }
  if (ball.y <= ballRadius) {
    ball.y = ballRadius
    ball.vy = Math.abs(ball.vy)
  } else if (ball.y >= height - ballRadius) {
    ball.y = height - ballRadius
    ball.vy = -Math.abs(ball.vy)
  }
}

function bounceOffBall(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  const overlap = 2 * ballRadius - distance
  if (overlap < 0) return

  const nx = distance ? dx / distance : 1
  const ny = distance ? dy / distance : 0

  a.x -= (overlap / 2) * nx
  a.y -= (overlap / 2) * ny
  b.x += (overlap / 2) * nx
  b.y += (overlap / 2) * ny

  // Equal-mass balls exchange their velocity along the contact normal.
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (approach <= 0) return
  a.vx -= approach * nx
  a.vy -= approach * ny
  b.vx += approach * nx
  b.vy += approach * ny
}

export function advanceBalls(balls, width, height, seconds) {
  for (const ball of balls) {
    ball.x += ball.vx * seconds
    ball.y += ball.vy * seconds
    bounceOffRails(ball, width, height)
  }

  // A second pass resolves contact pushed into a neighbouring ball or rail.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        bounceOffBall(balls[i], balls[j])
      }
    }
    for (const ball of balls) bounceOffRails(ball, width, height)
  }
}
