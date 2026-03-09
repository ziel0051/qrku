import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster 
      position="top-center" 
      richColors 
      theme="dark"
      toastOptions={{
        style: {
          background: '#1a1a1a',
          border: '1px solid #2a2a2a',
          color: '#f1f5fb',
        },
      }}
    />
  </StrictMode>,
)
