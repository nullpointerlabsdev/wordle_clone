import { useEffect, useRef } from 'react'
import styles from './Tile.module.css'

export default function Tile({ letter = '', state = 'empty', flipping = false, flipDelay = 0, flipState }) {
  const innerRef = useRef(null)
  const prevLetter = useRef('')

  // Re-trigger pop animation every time a new letter lands
  useEffect(() => {
    if (letter && letter !== prevLetter.current && innerRef.current) {
      innerRef.current.classList.remove(styles.pop)
      void innerRef.current.offsetWidth // force reflow
      innerRef.current.classList.add(styles.pop)
    }
    prevLetter.current = letter
  }, [letter])

  if (flipping) {
    return (
      <div className={styles.tileOuter}>
        <div
          className={styles.tileInner}
          style={{
            animationDelay: `${flipDelay}ms`,
          }}
        >
          <div className={`${styles.face} ${styles.front} ${styles.tbd}`}>
            {letter}
          </div>
          <div className={`${styles.face} ${styles.back} ${styles[flipState]}`}>
            {letter}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={innerRef} className={`${styles.tile} ${styles[state]}`}>
      {letter}
    </div>
  )
}
