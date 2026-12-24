import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getPackersMoversRequirement, deletePackersMoversRequirement, getSimilarPackersMoversRequirements } from '../api/packersMoversRequirements'
import { createEnquiry } from '../../../lib/api/enquiries'
import { getInitials } from '../../../lib/format'
import {
  PACKERS_MOVERS_REQUEST_TYPE_LABELS,
  PACKERS_MOVERS_WEIGHT_UNIT_LABELS,
  PACKERS_MOVERS_URGENCY_LABELS
} from '../../../lib/constants'
import EnquiryComposer from '../../../components/EnquiryComposer'
import SimilarItems from '../../../components/SimilarItems'
import RequirementCard from '../../../components/RequirementCard'
import EntityDetailSkeleton from '../../../pages/EntityDetailSkeleton'
import '../../../pages/EntityDetail.css'
import { writeErrorMessage } from '../../../lib/writeError'

function formatLocationPair(city, state) {
  return [city, state].filter(Boolean).join(', ') || 'Not specified'
}

function PackersMoversRequirementDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const routerLocation = useLocation()
  const { user } = useAuth()
  const [requirement, setRequirement] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendingEnquiry, setSendingEnquiry] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadRequirement()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const loadRequirement = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getPackersMoversRequirement(id)
      setRequirement(data)
    } catch (err) {
      console.error('Error loading requirement:', err)
      setError('Failed to load requirement')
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
        toProfileId: requirement.profile_id,
        packersMoversRequirementId: id,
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

  const handleDelete = async () => {
    const confirmed = window.confirm(`Delete "${requirement.title}"? This cannot be undone.`)
    if (!confirmed) return

    setDeleteError('')
    setDeleting(true)
    try {
      await deletePackersMoversRequirement(id)
      navigate('/packers-movers/requirements')
    } catch (err) {
      console.error('Error deleting requirement:', err)
      setDeleteError('Failed to delete requirement. Please try again.')
      setDeleting(false)
    }
  }

  if (loading) {
    return <EntityDetailSkeleton />
  }

  if (error || !requirement) {
    return (
      <div className="entity-detail__state">
        <p className="banner">{error || 'Requirement not found'}</p>
        <button className="btn btn--primary" onClick={() => navigate('/packers-movers/requirements')}>Back to requirements</button>
      </div>
    )
  }

  const isOwner = user?.id === requirement.profile_id

  return (
    <div className="entity-detail">
      <div className="entity-detail__content">
        <div className="entity-detail__header">
          <span className="entity-detail__avatar">{getInitials(requirement.title)}</span>
          <div className="entity-detail__heading">
            <span className="stamp stamp--solid stamp--packersmovers">{PACKERS_MOVERS_REQUEST_TYPE_LABELS[requirement.request_type]}</span>
            {requirement.machine_categories?.name && (
              <span className="entity-detail__category mono">{requirement.machine_categories.name}</span>
            )}
            <h1 className="entity-detail__title">{requirement.title}</h1>
          </div>
        </div>

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Route</h2>
          <p className="entity-detail__description">
            Pickup: {formatLocationPair(requirement.pickup_city, requirement.pickup_state)}
            <br />
            Drop: {formatLocationPair(requirement.drop_city, requirement.drop_state)}
          </p>
        </div>

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Details</h2>
          <p className="entity-detail__description">
            {requirement.quantity > 1 ? `${requirement.quantity} machines` : '1 machine'}
            {requirement.approximate_weight && (
              <>, approx. {requirement.approximate_weight} {PACKERS_MOVERS_WEIGHT_UNIT_LABELS[requirement.weight_unit]}</>
            )}
            {requirement.urgency && (
              <><br />Needed: {PACKERS_MOVERS_URGENCY_LABELS[requirement.urgency]}</>
            )}
          </p>
        </div>

        {requirement.description && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">Description</h2>
            <p className="entity-detail__description">{requirement.description}</p>
          </div>
        )}

        <div className="entity-detail__section">
          <h2 className="entity-detail__section-title">Posted by</h2>
          <div className="entity-detail__contact">
            <p className="entity-detail__contact-name">{requirement.profiles?.company_name || 'Business account'}</p>
            <p className="entity-detail__contact-meta">{formatLocationPair(requirement.profiles?.city, requirement.profiles?.state)}</p>
          </div>
        </div>


        {!isOwner && (
          <SimilarItems
            title="Similar requirements"
            item={requirement}
            getSimilar={getSimilarPackersMoversRequirements}
            excludeProfileId={user?.id}
            renderItem={row => <RequirementCard item={row} />}
            getItemPath={row => `/packers-movers/requirements/${row.id}`}
          />
        )}
      </div>

      <div className="sticky-bar">
        {!isOwner && (
          <EnquiryComposer
            placeholder="Hi, I can help move this. Here's what I'd suggest…"
            ctaLabel="I can help"
            sendLabel="Send offer"
            onSubmit={handleSendEnquiry}
            sending={sendingEnquiry}
            sent={enquirySent}
            sentMessage="Response sent — they'll get in touch."
            error={enquiryError}
            autoOpen={!!routerLocation.state?.openEnquiry}
          />
        )}

        {isOwner && (
          <div className="entity-detail__owner-actions">
            {deleteError && <div className="banner">{deleteError}</div>}
            <button className="btn btn--ghost btn--block" onClick={() => navigate(`/packers-movers/requirements/edit/${id}`)} disabled={deleting}>
              Edit requirement
            </button>
            <button className="btn btn--danger btn--block" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default PackersMoversRequirementDetail
