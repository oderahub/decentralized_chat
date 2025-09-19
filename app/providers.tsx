'use client'

import type React from 'react'
import { useState, useEffect } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { WalletProviders } from './wallet-providers' // Import the new client component

// MUI theme configuration
const lightMuiTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' }
  }
})

const darkMuiTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#90caf9' },
    secondary: { main: '#f48fb1' }
  }
})

export function Providers({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      setIsDarkMode(savedTheme === 'dark')
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = !isDarkMode
    setIsDarkMode(newTheme)
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme ? 'dark' : 'light')
    }
  }

  // ✅ Prevent SSR crash: render only safe MUI wrapper until mounted
  if (!mounted) {
    return (
      <ThemeProvider theme={lightMuiTheme}>
        <CssBaseline />
        <div>Loading...</div>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={isDarkMode ? darkMuiTheme : lightMuiTheme}>
      <CssBaseline />
      <WalletProviders>
        {' '}
        {/* Render the new WalletProviders component */}
        <div className={isDarkMode ? 'dark' : ''}>{children}</div>
      </WalletProviders>
    </ThemeProvider>
  )
}
