import { useEffect, useInsertionEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Scootch from '../src/index.jsx'
import '../src/scootch.css'
import '../src/fork/layers.css'
// The theme is the one file for visual styling. Imported as CSS (not ?inline) so Vite's
// stylesheet HMR updates the open page while a value is edited; theme.css uses :root:root
// and doubled attribute selectors to win over the upstream copy that useStyles injects.
import '../src/fork/theme.css'
import inputsCss from '../src/fork/inputs.css?inline'
import './inputs-before.css'
import './demo.css'

// Demo only: the demo imports the source CSS, but Scootch injects the upstream stylesheet at runtime
// (useStyles), so a normal import would come before it. Append the fork's input layer after that
// stylesheet instead. The package build joins the files in the right order; this is only for the demo.
function InputStyles() {
  const append = () => {
    const el = document.getElementById('scootch-styles')
    if (!el || el.dataset.inputs) return
    el.textContent += `\n${inputsCss}`
    el.dataset.inputs = ''
  }
  useInsertionEffect(append, [])
  useEffect(() => {
    append()
    const t = setTimeout(append, 0)
    return () => clearTimeout(t)
  }, [])
  return null
}

// Temporary demo-only before/after switch. Default after. `?inputs=before` opens on the before side.
// It is deliberately outside the package and is removed after review.
const startInputs = new URLSearchParams(location.search).get('inputs') === 'before' ? 'before' : 'after'
function InputsSwitch() {
  const [mode, setMode] = useState(startInputs)
  useEffect(() => {
    document.documentElement.dataset.inputs = mode
  }, [mode])
  return (
    <button type="button" data-scootch className="demo-inputs-switch" onClick={() => setMode((m) => (m === 'after' ? 'before' : 'after'))}>
      Inputs: {mode}
    </button>
  )
}

// Demo only: `?theme` opens the side panel, the surface the theme file is edited against.
// Without it the demo keeps its usual bar layout, so the existing UI tests are unchanged.
const themeLab = new URLSearchParams(location.search).has('theme')

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Scootch startOpen layout={themeLab ? 'panel' : undefined} />
    <InputStyles />
    <InputsSwitch />
  </>,
)
