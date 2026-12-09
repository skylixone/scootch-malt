import { createRoot } from 'react-dom/client'
import App from './App'
import Scootch from '../src/index.jsx'
import '../src/scootch.css'
import '../src/fork/layers.css'
import '../src/fork/inspector.css'
import './demo.css'

// `?tabs` gives the panel an app tab, so a Playwright spec can check that a fold hides the tab row
const tabs = new URLSearchParams(location.search).has('tabs')
  ? [{ id: 'demo-tab', label: 'Demo', render: () => <p className="demo-tab">A tab from the demo app.</p> }]
  : []

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <Scootch startOpen tabs={tabs} />
  </>,
)
