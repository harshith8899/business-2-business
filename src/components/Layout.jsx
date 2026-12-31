import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PageSearchProvider } from '../context/PageSearchContext'
import TopBar from './TopBar'
import BottomNav from './BottomNav'
import SectionPanel from './SectionPanel'
import DesktopTopBar from './DesktopTopBar'
import OnboardingModal from './OnboardingModal'
import ErrorBoundary from './ErrorBoundary'
import NewEnquiryToast from './NewEnquiryToast'
import './Layout.css'

function Layout() {
  const { profile } = useAuth()
  const { pathname } = useLocation()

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
              {/* Keyed by path: a crashed screen recovers when the user navigates away. */}
              <ErrorBoundary resetKey={pathname}>
                <Outlet />
              </ErrorBoundary>
            </main>
          </div>
        </div>
        <NewEnquiryToast />
        {profile && !profile.onboarded_at && <OnboardingModal />}
      </div>
    </PageSearchProvider>
  )
}

export default Layout
