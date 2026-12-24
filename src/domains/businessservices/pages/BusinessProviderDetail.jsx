import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getBusinessServiceProvider, getSimilarBusinessServiceProviders } from '../api/businessServicesCapabilities'
import { createEnquiry } from '../../../lib/api/enquiries'
import { formatLocation, getInitials } from '../../../lib/format'
import { BUSINESS_SERVICES_DISCLAIMER } from '../../../lib/constants'
import EnquiryComposer from '../../../components/EnquiryComposer'
import SimilarItems from '../../../components/SimilarItems'
import ProviderCard from '../../../components/ProviderCard'
import EntityDetailSkeleton from '../../../pages/EntityDetailSkeleton'
import '../../../pages/EntityDetail.css'
import { writeErrorMessage } from '../../../lib/writeError'

function BusinessProviderDetail() {
  const { profileId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendingEnquiry, setSendingEnquiry] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')

  useEffect(() => {
    loadProvider()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  const loadProvider = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getBusinessServiceProvider(profileId)
      setProvider(data)
    } catch (err) {
      console.error('Error loading provider:', err)
      setError('Failed to load provider')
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
        businessServiceCapabilityProfileId: profileId,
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

  if (error || !provider) {
    return (
      <div className="entity-detail__state">
        <p className="banner">{error || 'Provider not found'}</p>
        <button className="btn btn--primary" onClick={() => navigate('/business-services')}>Back to providers</button>
      </div>
    )
  }

  const isOwner = user?.id === provider.profile_id

  return (
    <div className="entity-detail">
      <div className="entity-detail__content">
        <div className="entity-detail__header">
          <span className="entity-detail__avatar">{getInitials(provider.title)}</span>
          <div className="entity-detail__heading">
            <span className="stamp stamp--solid stamp--businessservices">Business Services</span>
            <h1 className="entity-detail__title">{provider.title}</h1>
            <p className="entity-detail__location">{formatLocation(provider)}</p>
          </div>
        </div>

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Services offered</h2>
          <ul className="checklist">
            {provider.service_types.map(type => (
              <li key={type}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                {type}
              </li>
            ))}
          </ul>
        </div>

        {provider.description && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">About</h2>
            <p className="entity-detail__description">{provider.description}</p>
          </div>
        )}

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Business</h2>
          <div className="entity-detail__contact">
            <p className="entity-detail__contact-name">{provider.profiles?.company_name || 'Business account'}</p>
            {provider.profiles?.website && (
              <a href={provider.profiles.website} target="_blank" rel="noreferrer">{provider.profiles.website}</a>
            )}
          </div>
        </div>

        <p className="entity-form__intro">{BUSINESS_SERVICES_DISCLAIMER}</p>

        {!isOwner && (
          <SimilarItems
            title="Similar providers"
            item={provider}
            getSimilar={getSimilarBusinessServiceProviders}
            excludeProfileId={user?.id}
            renderItem={row => <ProviderCard provider={row} />}
            getItemPath={row => `/business-services/providers/${row.profile_id}`}
            getItemKey={row => row.profile_id}
          />
        )}
      </div>

      <div className="sticky-bar">
        {isOwner ? (
          <div className="entity-detail__owner-actions">
            <button className="btn btn--ghost btn--block" onClick={() => navigate('/business-services/provider/setup')}>
              Edit your provider profile
            </button>
          </div>
        ) : (
          <EnquiryComposer
            placeholder="Hi, I'd like your help with…"
            ctaLabel="Contact provider"
            sendLabel="Send message"
            onSubmit={handleSendEnquiry}
            sending={sendingEnquiry}
            sent={enquirySent}
            sentMessage="Message sent — the provider will get in touch."
            error={enquiryError}
            autoOpen={!!location.state?.openEnquiry}
          />
        )}
      </div>
    </div>
  )
}

export default BusinessProviderDetail
