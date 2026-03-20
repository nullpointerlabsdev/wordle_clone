import { useState, useEffect, useCallback, useRef } from 'react'
import { WORDS, pickWord } from '../words'

const ROWS = 6
const COLS = 5

// ms per tile stagger + single-tile flip duration
const FLIP_STAGGER  = 300
const FLIP_DURATION = 500
const FLIP_TOTAL    = COLS * FLIP_STAGGER + FLIP_DURATION

function makeBoard() {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ letter: '', state: 'empty' }))
  )
}

function evaluateGuess(guess, answer) {
  const result = Array.from({ length: COLS }, (_, i) => ({
    letter: guess[i],
    state: 'absent',
  }))
  const answerPool = answer.split('')

  for (let i = 0; i < COLS; i++) {
    if (guess[i] === answer[i]) {
      result[i].state = 'correct'
      answerPool[i] = null
    }
  }
  for (let i = 0; i < COLS; i++) {
    if (result[i].state === 'correct') continue
    const idx = answerPool.indexOf(guess[i])
    if (idx !== -1) {
      result[i].state = 'present'
      answerPool[idx] = null
    }
  }
  return result
}

const STATE_PRIORITY = { correct: 3, present: 2, absent: 1 }

export default function useWordle() {
  const [answer]        = useState(pickWord)
  const [board, setBoard]           = useState(makeBoard)
  const [currentRow, setCurrentRow] = useState(0)
  const [currentCol, setCurrentCol] = useState(0)
  const [letterStates, setLetterStates] = useState({})
  const [status, setStatus]         = useState('playing')
  const [message, setMessage]       = useState('')

  // Animation state
  const [shakeRow, setShakeRow]         = useState(null)
  const [flippingRow, setFlippingRow]   = useState(null)
  const [flippingStates, setFlippingStates] = useState([])
  const isAnimating = useRef(false)

  const showMessage = useCallback((msg, duration = 2000) => {
    setMessage(msg)
    if (duration) setTimeout(() => setMessage(''), duration)
  }, [])

  const handleKey = useCallback((key) => {
    if (status !== 'playing') return
    if (isAnimating.current) return

    // ── Backspace ──────────────────────────────────────────────────────────
    if (key === 'Backspace') {
      if (currentCol === 0) return
      setBoard(prev => {
        const next = prev.map(r => r.map(t => ({ ...t })))
        next[currentRow][currentCol - 1] = { letter: '', state: 'empty' }
        return next
      })
      setCurrentCol(c => c - 1)
      return
    }

    // ── Enter ──────────────────────────────────────────────────────────────
    if (key === 'Enter') {
      if (currentCol < COLS) {
        triggerShake(currentRow)
        showMessage('Not enough letters')
        return
      }

      const guess = board[currentRow].map(t => t.letter).join('')

      if (!WORDS.includes(guess)) {
        triggerShake(currentRow)
        showMessage('Not in word list')
        return
      }

      const evaluated = evaluateGuess(guess, answer)
      const row = currentRow

      // Start flip — keep board as tbd, store evaluated for back-face rendering
      setFlippingRow(row)
      setFlippingStates(evaluated)
      isAnimating.current = true

      setTimeout(() => {
        // Commit evaluated states to board
        setBoard(prev => {
          const next = prev.map(r => r.map(t => ({ ...t })))
          next[row] = evaluated
          return next
        })

        // Update keyboard colors
        setLetterStates(prev => {
          const next = { ...prev }
          for (const { letter, state } of evaluated) {
            if ((STATE_PRIORITY[state] ?? 0) > (STATE_PRIORITY[next[letter]] ?? 0)) {
              next[letter] = state
            }
          }
          return next
        })

        setFlippingRow(null)
        setFlippingStates([])
        isAnimating.current = false

        const won = guess === answer
        if (won) {
          setStatus('won')
          showMessage('Brilliant!', 0)
          return
        }
        if (row + 1 >= ROWS) {
          setStatus('lost')
          showMessage(answer, 0)
          return
        }
        setCurrentRow(row + 1)
        setCurrentCol(0)
      }, FLIP_TOTAL)

      return
    }

    // ── Letter ─────────────────────────────────────────────────────────────
    if (/^[a-zA-Z]$/.test(key)) {
      if (currentCol >= COLS) return
      setBoard(prev => {
        const next = prev.map(r => r.map(t => ({ ...t })))
        next[currentRow][currentCol] = { letter: key.toUpperCase(), state: 'tbd' }
        return next
      })
      setCurrentCol(c => c + 1)
    }
  }, [status, currentRow, currentCol, board, answer, showMessage])

  function triggerShake(row) {
    setShakeRow(row)
    setTimeout(() => setShakeRow(null), 600)
  }

  useEffect(() => {
    const onKeyDown = (e) => handleKey(e.key)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKey])

  return { board, handleKey, letterStates, status, message, shakeRow, flippingRow, flippingStates }
}
