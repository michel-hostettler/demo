import React, { useState, useCallback, useEffect } from 'react'

export default function TabNavigation({ tabs, defaultActiveTab = 0, onTabChange }) {
  const [activeTab, setActiveTab] = useState(defaultActiveTab)

  const handleTabClick = useCallback((index) => {
    setActiveTab(index)
    if (onTabChange) {
      onTabChange(index)
    }
  }, [onTabChange])

  const handleKeyDown = useCallback((e, index) => {
    let newIndex = index

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault()
        newIndex = index > 0 ? index - 1 : tabs.length - 1
        break
      case 'ArrowRight':
        e.preventDefault()
        newIndex = index < tabs.length - 1 ? index + 1 : 0
        break
      case 'Home':
        e.preventDefault()
        newIndex = 0
        break
      case 'End':
        e.preventDefault()
        newIndex = tabs.length - 1
        break
      default:
        return
    }

    setActiveTab(newIndex)
    if (onTabChange) {
      onTabChange(newIndex)
    }
    // Focus the new tab button
    const tabButtons = document.querySelectorAll('[role="tab"]')
    if (tabButtons[newIndex]) {
      tabButtons[newIndex].focus()
    }
  }, [tabs.length, onTabChange])

  return (
    <div className="tab-navigation" data-testid="tab-navigation">
      <div
        className="tab-list"
        role="tablist"
        aria-label="Content tabs"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            aria-selected={activeTab === index}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === index ? 0 : -1}
            className={`tab-button ${activeTab === index ? 'active' : ''}`}
            onClick={() => handleTabClick(index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {tabs.map((tab, index) => (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            className={`tab-panel ${activeTab === index ? 'active' : ''}`}
            hidden={activeTab !== index}
            tabIndex={0}
            data-testid={`panel-${tab.id}`}
          >
            {activeTab === index && tab.content}
          </div>
        ))}
      </div>
    </div>
  )
}
