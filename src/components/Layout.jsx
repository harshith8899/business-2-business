import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PageSearchProvider } from '../context/PageSearchContext'
import TopBar from './TopBar'
import BottomNav from './BottomNav'
import SectionPanel from './SectionPanel'
import DesktopTopBar from './DesktopTopBar'
import OnboardingModal from './OnboardingModal'
import './Layout.css'

function Layout() {
  const { profile } = useAuth()

  return (
    <PageSearchProvider>
      <div className="layout">
        <BottomNav />
        <div className="layout__main">
          <DesktopTopBar />
          <TopBar />
          <div className="layout__body">
            <SectionPanel />
            <main className="layout__content">
              <Outlet />
            </main>
          </div>
        </div>
        {profile && !profile.onboarded_at && <OnboardingModal />}
      </div>
    </PageSearchProvider>
  )
}

export default Layout
