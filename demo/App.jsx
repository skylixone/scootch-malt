import { useState } from 'react'

const Icon = ({ d, size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
    <path d={d} />
  </svg>
)

const ICONS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  route: 'M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 13V8a3 3 0 0 1 3-3h6M18 11v5a3 3 0 0 1-3 3H9',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  users: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm9 18 6-6-6-6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
}

const NAV = [
  { icon: 'grid', label: 'Overview' },
  { icon: 'box', label: 'Shipments', active: true, count: '12' },
  { icon: 'route', label: 'Routes' },
  { icon: 'receipt', label: 'Invoices', count: '3' },
  { icon: 'users', label: 'Partners' },
  { icon: 'chart', label: 'Reports' },
]

const SHIPMENTS = [
  { id: 'SH-40218', from: 'Rotterdam', to: 'Kyiv', carrier: 'DHL Freight', mode: 'Road', eta: '12 Dec', value: '€ 18,420', status: 'In transit' },
  { id: 'SH-40217', from: 'Gdańsk', to: 'Lviv', carrier: 'Raben', mode: 'Road', eta: '13 Dec', value: '€ 6,940', status: 'In transit' },
  { id: 'SH-40214', from: 'Hamburg', to: 'Odesa', carrier: 'Maersk', mode: 'Sea', eta: '21 Dec', value: '€ 42,180', status: 'Delayed' },
  { id: 'SH-40211', from: 'Vilnius', to: 'Kyiv', carrier: 'Girteka', mode: 'Road', eta: '10 Dec', value: '€ 3,260', status: 'Delivered' },
  { id: 'SH-40208', from: 'Istanbul', to: 'Odesa', carrier: 'UkrFerry', mode: 'Sea', eta: '18 Dec', value: '€ 27,900', status: 'In transit' },
  { id: 'SH-40202', from: 'Warsaw', to: 'Dnipro', carrier: 'DSV', mode: 'Road', eta: '—', value: '€ 11,750', status: 'On hold' },
]

const STATUS = { 'In transit': 'transit', Delayed: 'delayed', Delivered: 'delivered', 'On hold': 'hold' }

const NavItem = ({ item }) => (
  <li>
    <a className={'nav-item' + (item.active ? ' is-active' : '')} href="#" onClick={(e) => e.preventDefault()}>
      <span className="nav-icon">
        <Icon d={ICONS[item.icon]} />
      </span>
      <span className="nav-label">{item.label}</span>
      {item.count && <span className="nav-count">{item.count}</span>}
    </a>
  </li>
)

const Stat = ({ label, value, delta, note, spark }) => (
  <article className="stat">
    <div className="stat-top">
      <span className="stat-label">{label}</span>
      <span className={'stat-delta' + (delta.startsWith('-') ? ' is-down' : '')}>{delta}</span>
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-note">{note}</div>
    <svg className="spark" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden>
      <polyline points={spark} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  </article>
)

const Status = ({ children }) => <span className={'pill pill-' + STATUS[children]}>{children}</span>

const TableRow = ({ s }) => (
  <tr>
    <td>
      <div className="cell-id">{s.id}</div>
      <div className="cell-sub">{s.mode} freight</div>
    </td>
    <td>
      <div className="route">
        <span>{s.from}</span>
        <Icon d={ICONS.arrow} size={13} className="route-arrow" />
        <span>{s.to}</span>
      </div>
    </td>
    <td className="cell-carrier">{s.carrier}</td>
    <td>
      <Status>{s.status}</Status>
    </td>
    <td className="cell-eta">{s.eta}</td>
    <td className="cell-value">{s.value}</td>
    <td className="cell-more">
      <button className="icon-btn" aria-label={'Open ' + s.id} onClick={(e) => e.preventDefault()}>
        <Icon d={ICONS.chevron} size={14} />
      </button>
    </td>
  </tr>
)

export default function App() {
  const [tab, setTab] = useState('All')
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">M</span>
          <span className="brand-name">Meridian</span>
        </div>
        <button className="workspace">
          <span className="workspace-meta">
            <span className="workspace-label">Workspace</span>
            <span className="workspace-name">Northwind ops</span>
          </span>
          <Icon d={ICONS.chevron} size={14} />
        </button>
        <nav className="nav" aria-label="Main">
          <div className="nav-group">Operations</div>
          <ul className="nav-list">
            {NAV.map((item) => (
              <NavItem key={item.label} item={item} />
            ))}
          </ul>
          <div className="nav-group">Account</div>
          <ul className="nav-list">
            <NavItem item={{ icon: 'settings', label: 'Settings' }} />
          </ul>
        </nav>
        <div className="sidebar-foot">
          <div className="user">
            <span className="avatar">IK</span>
            <span className="user-meta">
              <span className="user-name">Iryna Kornii</span>
              <span className="user-role">Design lead</span>
            </span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumbs">
            <span>Operations</span>
            <Icon d={ICONS.chevron} size={12} />
            <span className="crumbs-here">Shipments</span>
          </div>
          <label className="search">
            <Icon d={ICONS.search} size={15} />
            <input type="search" placeholder="Search shipments, partners…" />
            <kbd>⌘ K</kbd>
          </label>
          <div className="topbar-actions">
            <button className="icon-btn" aria-label="Notifications">
              <Icon d={ICONS.bell} size={17} />
              <span className="dot" />
            </button>
            <span className="topbar-sep" />
            <span className="avatar small">IK</span>
          </div>
        </header>

        <div className="content">
          <div className="page-head">
            <div>
              <h1 className="text-display">Shipments</h1>
              <p className="page-sub">42 active loads across 9 corridors. Two need attention before Friday.</p>
            </div>
            <div className="page-actions">
              <button className="btn btn-ghost">Export</button>
              <button className="btn btn-primary">
                <Icon d={ICONS.plus} size={15} />
                New shipment
              </button>
            </div>
          </div>

          <section className="stats" aria-label="Summary">
            <Stat label="In transit" value="26" delta="+8%" note="vs. last week" spark="0,22 12,18 24,20 36,12 48,14 60,8 72,11 84,6 96,9 108,3 120,5" />
            <Stat label="On time" value="94.2%" delta="+1.4%" note="rolling 30 days" spark="0,18 12,16 24,17 36,13 48,10 60,12 72,7 84,8 96,5 108,6 120,4" />
            <Stat label="Delayed" value="3" delta="-2" note="one at the border" spark="0,6 12,9 24,8 36,14 48,11 60,16 72,15 84,19 96,18 108,21 120,20" />
            <Stat label="Open value" value="€ 412k" delta="+12%" note="unbilled freight" spark="0,24 12,20 24,21 36,17 48,18 60,13 72,14 84,10 96,11 108,7 120,6" />
          </section>

          <section className="panel">
            <div className="panel-head">
              <div className="tabs" role="tablist" aria-label="Filter shipments">
                {['All', 'In transit', 'Delayed', 'Delivered'].map((t) => (
                  <button key={t} className="tab" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                    {t}
                    {t === 'All' && <span className="tab-count">42</span>}
                  </button>
                ))}
              </div>
              <div className="panel-tools">
                <button className="select">
                  All carriers
                  <Icon d={ICONS.chevron} size={13} />
                </button>
                <button className="select">
                  This month
                  <Icon d={ICONS.chevron} size={13} />
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Shipment</th>
                    <th>Route</th>
                    <th>Carrier</th>
                    <th>Status</th>
                    <th>ETA</th>
                    <th className="num">Value</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {SHIPMENTS.map((s) => (
                    <TableRow key={s.id} s={s} />
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="panel-foot">
              <span className="foot-note">Showing 6 of 42 shipments</span>
              <div className="pager">
                <button className="btn btn-ghost small" disabled>
                  Previous
                </button>
                <button className="btn btn-ghost small">Next</button>
              </div>
            </footer>
          </section>
        </div>
      </main>
    </div>
  )
}
