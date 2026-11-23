import { useSearchParams } from 'react-router-dom'
import MetricsTab from './admin/MetricsTab'
import UsersTab from './admin/UsersTab'
import AttentionTab from './admin/AttentionTab'
import BoostsTab from './admin/BoostsTab'
import ModerationSection from './admin/ModerationSection'
import { MODERATION_SECTIONS } from './admin/moderationSections'
import './Admin.css'

const TABS = [
  { id: 'metrics', label: 'Metrics' },
  { id: 'users', label: 'Users' },
  { id: 'attention', label: 'Needs attention' },
  { id: 'boosts', label: 'Boosts' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'services', label: 'Repair & Services' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'jobwork', label: 'Job work' }
]

function Admin() {
  // Tab (and the open user, on the Users tab) live in the URL so refresh and
  // back/forward keep the admin where they were.
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const activeTab = TABS.some(tab => tab.id === requestedTab) ? requestedTab : TABS[0].id
  const openUserId = activeTab === 'users' ? searchParams.get('user') : null

  const goTo = (tab, params = {}) => setSearchParams({ tab, ...params })
  const openUser = userId => goTo('users', { user: userId })

  const renderTab = () => {
    switch (activeTab) {
      case 'metrics':
        return <MetricsTab />
      case 'users':
        return <UsersTab openUserId={openUserId} onOpenUser={openUser} onCloseUser={() => goTo('users')} />
      case 'attention':
        return <AttentionTab onOpenUser={openUser} />
      case 'boosts':
        return <BoostsTab />
      default:
        return MODERATION_SECTIONS
          .filter(section => section.tab === activeTab)
          .map(section => <ModerationSection key={section.id} section={section} />)
    }
  }

  return (
    <div className="admin">
      <div className="admin__container">
        <span className="eyebrow">Admin</span>
        <h1 className="admin__title">Admin panel</h1>

        <div className="admin__tabs" role="tablist">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`admin__tab ${activeTab === tab.id ? 'admin__tab--active' : ''}`}
              onClick={() => goTo(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {renderTab()}
      </div>
    </div>
  )
}

export default Admin
