import { createRoot } from 'react-dom/client'
import App from './App'
import Scootch from '../src/index.jsx'
import '../src/scootch.css'
import '../src/fork/layers.css'
import './demo.css'

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Scootch startOpen />
  </>,
)
