import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import './i18n.js'
import App from './App.jsx'

// List pages must not wait forever if Neon is waking or the API is reloading.
// Investigate / OCR set their own longer timeouts on those calls.
axios.defaults.timeout = 15000

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
