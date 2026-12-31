import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getPackersMoversVendor, getSimilarPackersMoversVendors } from '../api/packersMoversCapabilities'
import { createEnquiry } from '../../../lib/api/enquiries'
import { formatLocation, getInitials } from '../../../lib/format'
import EnquiryComposer from '../../../components/EnquiryComposer'
import SimilarItems from '../../../components/SimilarItems'
import ProviderCard from '../../../components/ProviderCard'
import EntityDetailSkeleton from '../../../pages/EntityDetailSkeleton'
import '../../../pages/EntityDetail.css'
import { writeErrorMessage } from '../../../lib/writeError'

function PackersMoversVendorDetail() {
  const { profileId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [vendor, setVendor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendingEnquiry, setSendingEnquiry] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')

  useEffect(() => {
    loadVendor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  const loadVendor = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getPackersMoversVendor(profileId)
      setVendor(data)
    } catch (err) {
      console.error('Error loading vendor:', err)
      setError('Failed to load vendor')
    } finally {
      setLoading(false)
    }
  }

  const handleSendEnquiry = async (message) => {
    setSendingEnquiry(true)
    setEnquiryError('')

    try {
      await createEnquiry({
        fromProfileId: user.id,
        toProfileId: profileId,
        packersMoversCapabilityProfileId: profileId,
        message
      })
      setEnquirySent(true)
    } catch (err) {
      console.error('Error sending enquiry:', err)
      setEnquiryError(writeErrorMessage(err, 'Failed to send enquiry. Please try again.'))
    } finally {
      setSendingEnquiry(false)
    }
  }

  if (loading) {
    return <EntityDetailSkeleton />
  }

  if (error || !vendor) {
    return (
      <div className="entity-detail__state">
        <p className="banner">{error || 'Vendor not found'}</p>
        <button className="btn btn--primary" onClick={() => navigate('/packers-movers')}>Back to movers</button>
      </div>
    )
  }

  const isOwner = user?.id === vendor.profile_id
  const categories = (vendor.packers_movers_capability_categories || []).map(c => c.machine_categories?.name).filter(Boolean)

  return (
    <div className="entity-detail">
      <div className="entity-detail__content">
        <div className="entity-detail__header">
          <span className="entity-detail__avatar">{getInitials(vendor.title)}</span>
          <div className="entity-detail__heading">
            <span className="stamp stamp--solid stamp--packersmovers">Packers &amp; Movers</span>
            <h1 className="entity-detail__title">{vendor.title}</h1>
            <p className="entity-detail__location">{formatLocation(vendor)}</p>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">Machines they can lift</h2>
            <ul className="checklist">
              {categories.map(name => (
                <li key={name}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {vendor.description && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">About</h2>
            <p className="entity-detail__description">{vendor.description}</p>
          </div>
        )}

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Business</h2>
          <div className="entity-detail__contact">
            <p className="entity-detail__contact-name">{vendor.profiles?.company_name || 'Business account'}</p>
            {vendor.profiles?.website && (
              <a href={vendor.profiles.website} target="_blank" rel="noreferrer">{vendor.profiles.website}</a>
            )}
          </div>
        </div>

        {!isOwner && (
          <SimilarItems
            title="Similar movers"
            item={vendor}
            getSimilar={getSimilarPackersMoversVendors}
            excludeProfileId={user?.id}
            renderItem={row => <ProviderCard provider={row} />}
            getItemPath={row => `/packers-movers/vendors/${row.profile_id}`}
            getItemKey={row => row.profile_id}
          />
        )}
      </div>

      <div className="sticky-bar">
        {isOwner ? (
          <div className="entity-detail__owner-actions">
            <button className="btn btn--ghost btn--block" onClick={() => navigate('/packers-movers/vendor/setup')}>
              Edit your vendor profile
            </button>
          </div>
        ) : (
          <EnquiryComposer
            placeholder="Hi, I need something moved. Please share more details…"
            ctaLabel="Contact mover"
            sendLabel="Send message"
            onSubmit={handleSendEnquiry}
            sending={sendingEnquiry}
            sent={enquirySent}
            sentMessage="Message sent — the mover will get in touch."
            error={enquiryError}
            autoOpen={!!location.state?.openEnquiry}
          />
        )}
      </div>
    </div>
  )
}

export default PackersMoversVendorDetail
