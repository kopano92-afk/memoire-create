if (window.location.hostname === "memoire-de221.web.app" || window.location.hostname === "memoire-de221.firebaseapp.com") {
  window.location.href = "https://memoirecreate.co.za";
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App.jsx'
import './design/theme.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)