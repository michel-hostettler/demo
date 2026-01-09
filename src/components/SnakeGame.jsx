import React, { useState, useEffect, useCallback, useRef } from 'react'

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
}

const getRandomPosition = (snake) => {
  let position
  do {
    position = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    }
  } while (snake.some(segment => segment.x === position.x && segment.y === position.y))
  return position
}

const initialSnake = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
]

export default function SnakeGame({ isActive }) {
  const [snake, setSnake] = useState(initialSnake)
  const [food, setFood] = useState({ x: 15, y: 10 })
  const [direction, setDirection] = useState({ x: 1, y: 0 })
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)

  const directionRef = useRef(direction)
  const gameLoopRef = useRef(null)

  // Update direction ref when direction changes
  useEffect(() => {
    directionRef.current = direction
  }, [direction])

  // Reset game when tab becomes active
  useEffect(() => {
    if (isActive) {
      resetGame()
    } else {
      // Pause game when tab is not active
      setIsPaused(true)
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
        gameLoopRef.current = null
      }
    }
  }, [isActive])

  const resetGame = useCallback(() => {
    setSnake(initialSnake)
    setFood({ x: 15, y: 10 })
    setDirection({ x: 1, y: 0 })
    directionRef.current = { x: 1, y: 0 }
    setGameOver(false)
    setScore(0)
    setIsPaused(false)
    setGameStarted(false)
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current)
      gameLoopRef.current = null
    }
  }, [])

  const checkCollision = useCallback((head, snakeBody) => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true
    }
    // Self collision (check against all but the tail which will move)
    for (let i = 0; i < snakeBody.length - 1; i++) {
      if (head.x === snakeBody[i].x && head.y === snakeBody[i].y) {
        return true
      }
    }
    return false
  }, [])

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !gameStarted) return

    setSnake(prevSnake => {
      const currentDirection = directionRef.current
      const head = prevSnake[0]
      const newHead = {
        x: head.x + currentDirection.x,
        y: head.y + currentDirection.y,
      }

      if (checkCollision(newHead, prevSnake)) {
        setGameOver(true)
        setHighScore(prev => Math.max(prev, score))
        return prevSnake
      }

      const newSnake = [newHead, ...prevSnake]

      // Check if food eaten
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(prev => prev + 10)
        setFood(getRandomPosition(newSnake))
      } else {
        newSnake.pop()
      }

      return newSnake
    })
  }, [gameOver, isPaused, gameStarted, food, score, checkCollision])

  // Game loop
  useEffect(() => {
    if (gameStarted && !gameOver && !isPaused && isActive) {
      gameLoopRef.current = setInterval(moveSnake, INITIAL_SPEED)
      return () => {
        if (gameLoopRef.current) {
          clearInterval(gameLoopRef.current)
        }
      }
    }
  }, [gameStarted, gameOver, isPaused, isActive, moveSnake])

  // Handle keyboard input
  useEffect(() => {
    if (!isActive) return

    const handleKeyDown = (e) => {
      if (DIRECTIONS[e.key]) {
        e.preventDefault()

        // Start game on first movement key
        if (!gameStarted && !gameOver) {
          setGameStarted(true)
        }

        const newDirection = DIRECTIONS[e.key]
        const currentDirection = directionRef.current

        // Prevent 180 degree turns
        if (newDirection.x !== -currentDirection.x || newDirection.y !== -currentDirection.y) {
          setDirection(newDirection)
          directionRef.current = newDirection
        }
      }

      if (e.key === ' ') {
        e.preventDefault()
        if (gameOver) {
          resetGame()
        } else if (gameStarted) {
          setIsPaused(prev => !prev)
        }
      }

      if (e.key === 'Escape') {
        e.preventDefault()
        setIsPaused(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isActive, gameOver, gameStarted, resetGame])

  return (
    <div className="snake-game card" data-testid="snake-game">
      <h2>Snake Game</h2>

      <div className="game-info">
        <span className="score">Score: {score}</span>
        <span className="high-score">High Score: {highScore}</span>
      </div>

      <div
        className="game-board snake-board"
        style={{
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
        }}
      >
        {/* Snake */}
        {snake.map((segment, index) => (
          <div
            key={index}
            className={`snake-segment ${index === 0 ? 'snake-head' : ''}`}
            style={{
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              width: CELL_SIZE - 2,
              height: CELL_SIZE - 2,
            }}
          />
        ))}

        {/* Food */}
        <div
          className="snake-food"
          style={{
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
            width: CELL_SIZE - 2,
            height: CELL_SIZE - 2,
          }}
        />

        {/* Game overlays */}
        {!gameStarted && !gameOver && (
          <div className="game-overlay">
            <p>Press arrow keys or WASD to start</p>
          </div>
        )}

        {gameOver && (
          <div className="game-overlay game-over">
            <p>Game Over!</p>
            <p>Final Score: {score}</p>
            <button onClick={resetGame} className="game-button">
              Play Again
            </button>
          </div>
        )}

        {isPaused && !gameOver && gameStarted && (
          <div className="game-overlay">
            <p>Paused</p>
            <p>Press Space or Escape to resume</p>
          </div>
        )}
      </div>

      <div className="game-controls">
        <p>Controls: Arrow keys or WASD to move</p>
        <p>Space: Pause/Resume | Escape: Pause</p>
        <button onClick={resetGame} className="game-button reset-button">
          Reset Game
        </button>
      </div>
    </div>
  )
}
