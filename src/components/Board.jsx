import Tile from './Tile'
import styles from './Board.module.css'

const FLIP_STAGGER = 300 // must match useWordle

export default function Board({ board, shakeRow, flippingRow, flippingStates }) {
  return (
    <div className={styles.board}>
      {board.map((row, r) => (
        <div
          key={r}
          className={`${styles.row} ${shakeRow === r ? styles.shake : ''}`}
        >
          {row.map((tile, c) => (
            <Tile
              key={c}
              letter={tile.letter}
              state={tile.state}
              flipping={flippingRow === r}
              flipDelay={c * FLIP_STAGGER}
              flipState={flippingStates[c]?.state}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
