import { useRef, useState } from 'react'

import BilliardsVisualisation from './billiards-visualisation'
import styles from './billiards-container.module.css'
import tableStyles from './billiards-visualisation.module.css'

export default function BilliardsContainer() {
  const [data, setData] = useState(null)
  const [running, setRunning] = useState(false)
  const canvas = useRef(null)
  const visualisation = useRef(null)

  function play(ball) {
    if (!visualisation.current) {
      visualisation.current = new BilliardsVisualisation(
        canvas.current,
        (result) => {
          setData(result)
          setRunning(false)
        },
      )
    }
    setRunning(true)
    if (ball === 'white') visualisation.current.addWhiteBall()
    else visualisation.current.addRedBalls()
  }

  const summary = data
    ? `White ball location: ${data.white.toFixed(2)}`
    : "Click 'Add white ball' to start"

  return (
    <div>
      <div className={styles.canvasContainer}>
        <canvas
          ref={canvas}
          width={600}
          height={330}
          className={tableStyles.canvas}
          aria-label="Billiards table"
        />
      </div>
      <div className={styles.data} aria-live="polite">
        {summary}
        {data?.reds &&
          `, Red balls to left: ${data.reds.filter((red) => red < data.white).length}`}
      </div>
      <div className={styles.buttonContainer}>
        <button
          type="button"
          className={styles.button}
          onClick={() => play('white')}
          disabled={running}
        >
          Add white ball
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => play('red')}
          disabled={running || !data}
        >
          Add red balls
        </button>
      </div>
    </div>
  )
}
