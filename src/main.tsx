import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton/400.css'
import './index.css'
import './styles/article-editor.css'
import App from './App.tsx'
import './i18n/config'
import { Toaster } from 'sonner'
import { SubscriptionTierProvider } from '@/context/SubscriptionTierContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SubscriptionTierProvider>
      <App />
    </SubscriptionTierProvider>
    <Toaster position="top-center" richColors closeButton />
  </StrictMode>,
)
