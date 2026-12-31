import { useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { EnquiryNotificationsProvider } from './context/EnquiryNotificationsContext'
import Layout from './components/Layout'
import RemountOnParams from './components/RemountOnParams'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import Home from './pages/Home'
import Landing from './pages/landing/Landing'
import PublicSearch from './pages/landing/PublicSearch'
import { saveReturnPath, peekReturnPath, clearReturnPath } from './lib/authReturn'
import BrowseHub from './pages/BrowseHub'
import Browse from './domains/marketplace/pages/Browse'
import BrowseRequirements from './domains/marketplace/pages/BrowseRequirements'
import Post from './domains/marketplace/pages/Post'
import PostRequirement from './domains/marketplace/pages/PostRequirement'
import EditListing from './domains/marketplace/pages/EditListing'
import SellDone from './domains/marketplace/pages/SellDone'
import Featured from './domains/marketplace/pages/Featured'
import Categories from './domains/marketplace/pages/Categories'
import CategoryDetail from './domains/marketplace/pages/CategoryDetail'
import Dashboard from './pages/Dashboard'
import Enquiries from './pages/Enquiries'
import Profile from './pages/Profile'
import Help from './pages/Help'
import SearchPage from './pages/SearchPage'
import Admin from './pages/Admin'
import ListingDetail from './domains/marketplace/pages/ListingDetail'
import ServiceProviders from './domains/services/pages/ServiceProviders'
import ServiceProviderDetail from './domains/services/pages/ServiceProviderDetail'
import ServiceProviderSetup from './domains/services/pages/ServiceProviderSetup'
import ServiceRequirements from './domains/services/pages/ServiceRequirements'
import ServiceRequirementDetail from './domains/services/pages/ServiceRequirementDetail'
import PostServiceRequirement from './domains/services/pages/PostServiceRequirement'
import EditServiceRequirement from './domains/services/pages/EditServiceRequirement'
import Jobs from './domains/jobs/pages/Jobs'
import JobPostDetail from './domains/jobs/pages/JobPostDetail'
import PostJob from './domains/jobs/pages/PostJob'
import EditJobPost from './domains/jobs/pages/EditJobPost'
import JobSeekers from './domains/jobs/pages/JobSeekers'
import JobSeekerDetail from './domains/jobs/pages/JobSeekerDetail'
import JobSeekerProfileSetup from './domains/jobs/pages/JobSeekerProfileSetup'
import JobWorkVendors from './domains/jobwork/pages/JobWorkVendors'
import JobWorkVendorDetail from './domains/jobwork/pages/JobWorkVendorDetail'
import JobWorkVendorSetup from './domains/jobwork/pages/JobWorkVendorSetup'
import JobWorkRequirements from './domains/jobwork/pages/JobWorkRequirements'
import JobWorkRequirementDetail from './domains/jobwork/pages/JobWorkRequirementDetail'
import PostJobWorkRequirement from './domains/jobwork/pages/PostJobWorkRequirement'
import EditJobWorkRequirement from './domains/jobwork/pages/EditJobWorkRequirement'
import PackersMoversVendors from './domains/packersmovers/pages/PackersMoversVendors'
import PackersMoversVendorDetail from './domains/packersmovers/pages/PackersMoversVendorDetail'
import PackersMoversVendorSetup from './domains/packersmovers/pages/PackersMoversVendorSetup'
import PackersMoversRequirements from './domains/packersmovers/pages/PackersMoversRequirements'
import PackersMoversRequirementDetail from './domains/packersmovers/pages/PackersMoversRequirementDetail'
import PostMachineLifting from './domains/packersmovers/pages/PostMachineLifting'
import PostShopLifting from './domains/packersmovers/pages/PostShopLifting'
import EditPackersMoversRequirement from './domains/packersmovers/pages/EditPackersMoversRequirement'
import BusinessProviders from './domains/businessservices/pages/BusinessProviders'
import BusinessProviderDetail from './domains/businessservices/pages/BusinessProviderDetail'
import BusinessProviderSetup from './domains/businessservices/pages/BusinessProviderSetup'
import BusinessRequirements from './domains/businessservices/pages/BusinessRequirements'
import BusinessRequirementDetail from './domains/businessservices/pages/BusinessRequirementDetail'
import PostBusinessRequirement from './domains/businessservices/pages/PostBusinessRequirement'
import EditBusinessRequirement from './domains/businessservices/pages/EditBusinessRequirement'
import Investors from './domains/investors/pages/Investors'
import InvestorDetail from './domains/investors/pages/InvestorDetail'
import InvestorSetup from './domains/investors/pages/InvestorSetup'
import FundingRequirements from './domains/investors/pages/FundingRequirements'
import FundingRequirementDetail from './domains/investors/pages/FundingRequirementDetail'
import PostFundingRequirement from './domains/investors/pages/PostFundingRequirement'
import EditFundingRequirement from './domains/investors/pages/EditFundingRequirement'
import InstallButton from './components/InstallButton'
import { withRouteTracing } from './lib/sentry'
import './App.css'

// Names performance traces by route pattern (e.g. /listing/:id), not raw URL.
const TracedRoutes = withRouteTracing(Routes)

function PrivateRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (user) return children
  // Remember the deep link so sign-in can bring the visitor back to it.
  saveReturnPath(location.pathname + location.search)
  return <Navigate to="/login" />
}

// `/`: signed-out visitors get the landing page; signed-in users get Home,
// or the place they were headed before signing in (see authReturn.js).
function RootRoute() {
  const { user } = useAuth()
  const returnTo = user ? peekReturnPath() : null
  // Cleared after render, not during it, so StrictMode's double render
  // still sees the path.
  useEffect(() => {
    if (returnTo) clearReturnPath()
  }, [returnTo])
  if (!user) return <Landing />
  if (returnTo) return <Navigate to={returnTo} replace />
  return <Layout />
}

// Public pages that only make sense before sign-in.
function GuestRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/" replace /> : children
}

function AdminRoute({ children }) {
  const { user, profile } = useAuth()
  // The profile loads after the session, so on a direct visit/refresh of
  // /admin wait for it instead of redirecting before is_admin is known.
  if (user && !profile) return <div className="admin__loading">Loading…</div>
  return profile?.is_admin ? children : <Navigate to="/dashboard" />
}

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <EnquiryNotificationsProvider>
          <HashRouter>
            <InstallButton />
            <TracedRoutes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />

              <Route path="/find" element={<GuestRoute><PublicSearch /></GuestRoute>} />

              <Route path="/" element={<RootRoute />}>
                <Route index element={<Home />} />
              </Route>

              <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route path="/browse" element={<BrowseHub />} />

                <Route path="/marketplace" element={<Browse section="MACHINERY" />} />
                <Route path="/marketplace/tools-accessories" element={<Browse section="TOOLS_ACCESSORIES" />} />
                <Route path="/marketplace/scrap" element={<Browse section="SCRAP" />} />
                <Route path="/marketplace/property" element={<Browse section="PROPERTY" />} />

                <Route path="/marketplace/requirements" element={<BrowseRequirements section="MACHINERY" />} />
                <Route path="/marketplace/tools-accessories/requirements" element={<BrowseRequirements section="TOOLS_ACCESSORIES" />} />
                <Route path="/marketplace/scrap/requirements" element={<BrowseRequirements section="SCRAP" />} />
                <Route path="/marketplace/property/requirements" element={<BrowseRequirements section="PROPERTY" />} />

                <Route path="/marketplace/requirements/new" element={<PostRequirement section="MACHINERY" />} />
                <Route path="/marketplace/tools-accessories/requirements/new" element={<PostRequirement section="TOOLS_ACCESSORIES" />} />
                <Route path="/marketplace/scrap/requirements/new" element={<PostRequirement section="SCRAP" />} />
                <Route path="/marketplace/property/requirements/new" element={<PostRequirement section="PROPERTY" />} />

                <Route path="/marketplace/sell/new" element={<Post section="MACHINERY" />} />
                <Route path="/marketplace/tools-accessories/sell/new" element={<Post section="TOOLS_ACCESSORIES" />} />
                <Route path="/marketplace/scrap/sell/new" element={<Post section="SCRAP" />} />
                <Route path="/marketplace/property/sell/new" element={<Post section="PROPERTY" />} />
                <Route path="/marketplace/sell/done/:id" element={<SellDone />} />
                <Route path="/marketplace/featured" element={<Featured />} />

                <Route path="/marketplace/categories" element={<Categories />} />
                <Route path="/marketplace/categories/:categoryId" element={<CategoryDetail />} />

                <Route path="/marketplace/post/edit/:id" element={<EditListing />} />
                <Route path="/marketplace/:id" element={<RemountOnParams><ListingDetail /></RemountOnParams>} />

                <Route path="/services" element={<ServiceProviders />} />
                <Route path="/services/providers/:profileId" element={<RemountOnParams><ServiceProviderDetail /></RemountOnParams>} />
                <Route path="/services/provider/setup" element={<ServiceProviderSetup />} />
                <Route path="/services/requirements" element={<ServiceRequirements />} />
                <Route path="/services/requirements/new" element={<PostServiceRequirement />} />
                <Route path="/services/requirements/edit/:id" element={<EditServiceRequirement />} />
                <Route path="/services/requirements/:id" element={<RemountOnParams><ServiceRequirementDetail /></RemountOnParams>} />

                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/new" element={<PostJob />} />
                <Route path="/jobs/edit/:id" element={<EditJobPost />} />
                <Route path="/jobs/seekers" element={<JobSeekers />} />
                <Route path="/jobs/seeker/setup" element={<JobSeekerProfileSetup />} />
                <Route path="/jobs/seekers/:profileId" element={<RemountOnParams><JobSeekerDetail /></RemountOnParams>} />
                <Route path="/jobs/:id" element={<RemountOnParams><JobPostDetail /></RemountOnParams>} />

                <Route path="/job-work" element={<JobWorkVendors />} />
                <Route path="/job-work/vendors/:profileId" element={<RemountOnParams><JobWorkVendorDetail /></RemountOnParams>} />
                <Route path="/job-work/vendor/setup" element={<JobWorkVendorSetup />} />
                <Route path="/job-work/requirements" element={<JobWorkRequirements />} />
                <Route path="/job-work/requirements/new" element={<PostJobWorkRequirement />} />
                <Route path="/job-work/requirements/edit/:id" element={<EditJobWorkRequirement />} />
                <Route path="/job-work/requirements/:id" element={<RemountOnParams><JobWorkRequirementDetail /></RemountOnParams>} />

                <Route path="/packers-movers" element={<PackersMoversVendors />} />
                <Route path="/packers-movers/vendors/:profileId" element={<RemountOnParams><PackersMoversVendorDetail /></RemountOnParams>} />
                <Route path="/packers-movers/vendor/setup" element={<PackersMoversVendorSetup />} />
                <Route path="/packers-movers/requirements" element={<PackersMoversRequirements />} />
                <Route path="/packers-movers/requirements/machine-lifting/new" element={<PostMachineLifting />} />
                <Route path="/packers-movers/requirements/shop-lifting/new" element={<PostShopLifting />} />
                <Route path="/packers-movers/requirements/edit/:id" element={<EditPackersMoversRequirement />} />
                <Route path="/packers-movers/requirements/:id" element={<RemountOnParams><PackersMoversRequirementDetail /></RemountOnParams>} />

                <Route path="/business-services" element={<BusinessProviders />} />
                <Route path="/business-services/providers/:profileId" element={<RemountOnParams><BusinessProviderDetail /></RemountOnParams>} />
                <Route path="/business-services/provider/setup" element={<BusinessProviderSetup />} />
                <Route path="/business-services/requirements" element={<BusinessRequirements />} />
                <Route path="/business-services/requirements/new" element={<PostBusinessRequirement />} />
                <Route path="/business-services/requirements/edit/:id" element={<EditBusinessRequirement />} />
                <Route path="/business-services/requirements/:id" element={<RemountOnParams><BusinessRequirementDetail /></RemountOnParams>} />

                <Route path="/investors" element={<Investors />} />
                <Route path="/investors/profiles/:profileId" element={<RemountOnParams><InvestorDetail /></RemountOnParams>} />
                <Route path="/investors/profile/setup" element={<InvestorSetup />} />
                <Route path="/investors/requirements" element={<FundingRequirements />} />
                <Route path="/investors/requirements/new" element={<PostFundingRequirement />} />
                <Route path="/investors/requirements/edit/:id" element={<EditFundingRequirement />} />
                <Route path="/investors/requirements/:id" element={<RemountOnParams><FundingRequirementDetail /></RemountOnParams>} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/enquiries" element={<Enquiries />} />
                <Route path="/enquiries/:id" element={<Enquiries />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/help" element={<Help />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
              </Route>
            </TracedRoutes>
          </HashRouter>
        </EnquiryNotificationsProvider>
      </FavoritesProvider>
    </AuthProvider>
  )
}

export default App
