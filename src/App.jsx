import React, { useState, useMemo } from 'react'
import Header from './components/Header'
import Counter from './components/Counter'
import TodoList from './components/TodoList'
import Footer from './components/Footer'
import TabNavigation from './components/TabNavigation'
import SnakeGame from './components/SnakeGame'
import Game2048 from './components/Game2048'

export default function App() {
  const [activeTabIndex, setActiveTabIndex] = useState(0)

  const tabs = useMemo(() => [
    {
      id: 'home',
      label: 'Home',
      content: (
        <div className="home-content">
          <Counter />
          <TodoList />
        </div>
      ),
    },
    {
      id: 'snake',
      label: 'Snake Game',
      content: <SnakeGame isActive={activeTabIndex === 1} />,
    },
    {
      id: '2048',
      label: '2048',
      content: <Game2048 isActive={activeTabIndex === 2} />,
    },
  ], [activeTabIndex])

  return (
    <div className="app">
      <Header />
      <main>
        <TabNavigation
          tabs={tabs}
          defaultActiveTab={0}
          onTabChange={setActiveTabIndex}
        />
      </main>
      <Footer />
    </div>
  )
}
