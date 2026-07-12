import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './styles.css'

const updateSW = registerSW({ onNeedRefresh() { window.dispatchEvent(new Event('kindly-update')) } })
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App updateSW={updateSW} /></React.StrictMode>)
