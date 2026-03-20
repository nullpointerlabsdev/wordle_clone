import Board from './components/Board'
import Keyboard from './components/Keyboard'
import useWordle from './hooks/useWordle'
import styles from './App.module.css'

export default function App() {
  const { board, handleKey, letterStates, status, message, shakeRow, flippingRow, flippingStates } = useWordle()

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>Wordle</h1>
      </header>

      {message && (
        <div className={`${styles.toast} ${status !== 'playing' ? styles.toastPersist : ''}`}>
          {status === 'lost' ? (
            <>Game over — the word was <strong>{message}</strong></>
          ) : (
            message
          )}
        </div>
      )}

      <main className={styles.main}>
        <Board
          board={board}
          shakeRow={shakeRow}
          flippingRow={flippingRow}
          flippingStates={flippingStates}
        />
      </main>

      <footer className={styles.footer}>
        <Keyboard onKey={handleKey} letterStates={letterStates} />
      </footer>
    </div>
  )
}
