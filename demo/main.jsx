import { createRoot } from 'react-dom/client'
import App from './App'
import Scootch from '../src/index.jsx'
import '../src/scootch.css'
import '../src/fork/layers.css'
// The theme is the one file for visual styling. Imported as CSS (not ?inline) so Vite's
// stylesheet HMR updates the open page while a value is edited; theme.css uses :root:root
// and doubled attribute selectors to win over the upstream copy that useStyles injects.
import '../src/fork/theme.css'
import './demo.css'

// Demo only: `?theme` opens the side panel, the surface the theme file is edited against.
// Without it the demo keeps its usual bar layout, so the existing UI tests are unchanged.
const themeLab = new URLSearchParams(location.search).has('theme')

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Scootch startOpen layout={themeLab ? 'panel' : undefined} />
  </>,
)
