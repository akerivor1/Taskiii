import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fredoka/500.css'
import '@fontsource/fredoka/600.css'
import App from './App'
import AuthGate from './AuthGate'
import './index.css'
import { readStored } from './useStoredTasks'

// Applied here so the sign-in screen already uses the chosen colors.
document.documentElement.dataset.theme = readStored('taskiii.theme') ?? 'sage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>{(user) => <App key={user.id} user={user} />}</AuthGate>
  </StrictMode>,
)
