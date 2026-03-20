import styles from './Keyboard.module.css'

const ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['Enter','Z','X','C','V','B','N','M','Backspace'],
]

export default function Keyboard({ onKey, letterStates }) {
  return (
    <div className={styles.keyboard}>
      {ROWS.map((row, i) => (
        <div key={i} className={styles.row}>
          {row.map((key) => {
            const state = letterStates[key] // undefined | 'correct' | 'present' | 'absent'
            const isWide = key === 'Enter' || key === 'Backspace'
            return (
              <button
                key={key}
                className={[
                  styles.key,
                  isWide ? styles.wide : '',
                  state ? styles[state] : '',
                ].join(' ')}
                onClick={() => onKey(key)}
              >
                {key === 'Backspace' ? '⌫' : key}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
