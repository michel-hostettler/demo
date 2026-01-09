import React, { useState, useEffect, useCallback } from 'react'

const GRID_SIZE = 4
const WINNING_TILE = 2048

const createEmptyGrid = () => {
  return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0))
}

const getEmptyCells = (grid) => {
  const emptyCells = []
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) {
        emptyCells.push({ row: i, col: j })
      }
    }
  }
  return emptyCells
}

const addRandomTile = (grid) => {
  const emptyCells = getEmptyCells(grid)
  if (emptyCells.length === 0) return grid

  const newGrid = grid.map(row => [...row])
  const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)]
  newGrid[row][col] = Math.random() < 0.9 ? 2 : 4
  return newGrid
}

const initializeGrid = () => {
  let grid = createEmptyGrid()
  grid = addRandomTile(grid)
  grid = addRandomTile(grid)
  return grid
}

const rotateGrid = (grid) => {
  const newGrid = createEmptyGrid()
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      newGrid[i][j] = grid[GRID_SIZE - j - 1][i]
    }
  }
  return newGrid
}

const slideRow = (row) => {
  // Filter out zeros
  let newRow = row.filter(cell => cell !== 0)

  // Merge adjacent equal cells
  for (let i = 0; i < newRow.length - 1; i++) {
    if (newRow[i] === newRow[i + 1]) {
      newRow[i] *= 2
      newRow[i + 1] = 0
    }
  }

  // Filter zeros again after merging
  newRow = newRow.filter(cell => cell !== 0)

  // Pad with zeros to maintain size
  while (newRow.length < GRID_SIZE) {
    newRow.push(0)
  }

  return newRow
}

const moveLeft = (grid) => {
  return grid.map(row => slideRow(row))
}

const moveRight = (grid) => {
  return grid.map(row => slideRow([...row].reverse()).reverse())
}

const moveUp = (grid) => {
  let rotated = rotateGrid(rotateGrid(rotateGrid(grid)))
  rotated = moveLeft(rotated)
  return rotateGrid(rotated)
}

const moveDown = (grid) => {
  let rotated = rotateGrid(grid)
  rotated = moveLeft(rotated)
  return rotateGrid(rotateGrid(rotateGrid(rotated)))
}

const gridsEqual = (grid1, grid2) => {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid1[i][j] !== grid2[i][j]) return false
    }
  }
  return true
}

const calculateScore = (grid) => {
  let score = 0
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      score += grid[i][j]
    }
  }
  return score
}

const hasWon = (grid) => {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] >= WINNING_TILE) return true
    }
  }
  return false
}

const canMove = (grid) => {
  // Check for empty cells
  if (getEmptyCells(grid).length > 0) return true

  // Check for possible merges horizontally and vertically
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      // Check right neighbor
      if (j < GRID_SIZE - 1 && grid[i][j] === grid[i][j + 1]) return true
      // Check bottom neighbor
      if (i < GRID_SIZE - 1 && grid[i][j] === grid[i + 1][j]) return true
    }
  }

  return false
}

const getTileColor = (value) => {
  const colors = {
    0: '#cdc1b4',
    2: '#eee4da',
    4: '#ede0c8',
    8: '#f2b179',
    16: '#f59563',
    32: '#f67c5f',
    64: '#f65e3b',
    128: '#edcf72',
    256: '#edcc61',
    512: '#edc850',
    1024: '#edc53f',
    2048: '#edc22e',
  }
  return colors[value] || '#3c3a32'
}

const getTileTextColor = (value) => {
  return value <= 4 ? '#776e65' : '#f9f6f2'
}

const getTileFontSize = (value) => {
  if (value >= 1000) return '1.5rem'
  if (value >= 100) return '1.8rem'
  return '2rem'
}

export default function Game2048({ isActive }) {
  const [grid, setGrid] = useState(initializeGrid)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [continueAfterWin, setContinueAfterWin] = useState(false)

  // Reset game when tab becomes active
  useEffect(() => {
    if (isActive) {
      resetGame()
    }
  }, [isActive])

  const resetGame = useCallback(() => {
    setGrid(initializeGrid())
    setScore(0)
    setGameOver(false)
    setWon(false)
    setContinueAfterWin(false)
  }, [])

  const handleMove = useCallback((direction) => {
    if (gameOver || (won && !continueAfterWin)) return

    let newGrid
    switch (direction) {
      case 'up':
        newGrid = moveUp(grid)
        break
      case 'down':
        newGrid = moveDown(grid)
        break
      case 'left':
        newGrid = moveLeft(grid)
        break
      case 'right':
        newGrid = moveRight(grid)
        break
      default:
        return
    }

    // Only update if the grid actually changed
    if (!gridsEqual(grid, newGrid)) {
      newGrid = addRandomTile(newGrid)
      setGrid(newGrid)

      const newScore = calculateScore(newGrid)
      setScore(newScore)
      setBestScore(prev => Math.max(prev, newScore))

      // Check win condition
      if (!won && hasWon(newGrid)) {
        setWon(true)
      }

      // Check game over condition
      if (!canMove(newGrid)) {
        setGameOver(true)
      }
    }
  }, [grid, gameOver, won, continueAfterWin])

  // Handle keyboard input
  useEffect(() => {
    if (!isActive) return

    const handleKeyDown = (e) => {
      const keyMap = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        s: 'down',
        a: 'left',
        d: 'right',
      }

      if (keyMap[e.key]) {
        e.preventDefault()
        handleMove(keyMap[e.key])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isActive, handleMove])

  const handleContinue = () => {
    setContinueAfterWin(true)
  }

  return (
    <div className="game-2048 card" data-testid="game-2048">
      <h2>2048</h2>

      <div className="game-info">
        <span className="score">Score: {score}</span>
        <span className="high-score">Best: {bestScore}</span>
      </div>

      <div className="game-board game-2048-board">
        <div className="grid-2048">
          {grid.map((row, rowIndex) => (
            <div key={rowIndex} className="grid-row">
              {row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`tile ${cell > 0 ? 'tile-filled' : ''}`}
                  style={{
                    backgroundColor: getTileColor(cell),
                    color: getTileTextColor(cell),
                    fontSize: getTileFontSize(cell),
                  }}
                  data-value={cell}
                >
                  {cell > 0 ? cell : ''}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Win overlay */}
        {won && !continueAfterWin && (
          <div className="game-overlay game-won">
            <p>You Win!</p>
            <p>Score: {score}</p>
            <button onClick={handleContinue} className="game-button">
              Continue
            </button>
            <button onClick={resetGame} className="game-button">
              New Game
            </button>
          </div>
        )}

        {/* Game over overlay */}
        {gameOver && (
          <div className="game-overlay game-over">
            <p>Game Over!</p>
            <p>Final Score: {score}</p>
            <button onClick={resetGame} className="game-button">
              Try Again
            </button>
          </div>
        )}
      </div>

      <div className="game-controls">
        <p>Use arrow keys or WASD to move tiles</p>
        <p>Combine tiles with the same number to reach 2048!</p>
        <button onClick={resetGame} className="game-button reset-button">
          New Game
        </button>
      </div>
    </div>
  )
}
