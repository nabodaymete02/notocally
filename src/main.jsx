import { StrictMode } from 'react'
import './data/storage.js' // must run before any component reads localStorage
import { createRoot } from 'react-dom/client'
// Styles come before App so component stylesheets can override the globals.
import './styles/app.css'
import './styles/theme.css'
import './styles/global.css'
import './styles/paper.css'
import './styles/stationery.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
