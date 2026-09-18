import React from 'react'
import { AppShell } from './components/layout/AppShell'
import { SplashScreen } from './components/common/SplashScreen'

export const App: React.FC = () => {
  return (
    <>
      <SplashScreen />
      <AppShell />
    </>
  )
}

export default App
