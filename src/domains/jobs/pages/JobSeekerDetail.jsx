import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getJobSeeker, getSimilarJobSeekers } from '../api/jobSeekerProfiles'
import { createEnquiry } from '../../../lib/api/enquiries'
import { formatLocation, getInitials } from '../../../lib/format'
import EnquiryComposer from '../../../components/EnquiryComposer'
import SimilarItems from '../../../components/SimilarItems'
import SeekerCard from '../components/SeekerCard'
import EntityDetailSkeleton from '../../../pages/EntityDetailSkeleton'
import '../../../pages/EntityDetail.css'
import { writeErrorMessage } from '../../../lib/writeError'

function JobSeekerDetail() {
  const { profileId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [seeker, setSeeker] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendingEnquiry, setSendingEnquiry] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')

  useEffect(() => {
    loadSeeker()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  const loadSeeker = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getJobSeeker(profileId)
      setSeeker(data)
    } catch (err) {
      console.error('Error loading job seeker:', err)
      setError('Failed to load job seeker')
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
        jobSeekerProfileId: profileId,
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

  if (error || !seeker) {
    return (
      <div className="entity-detail__state">
        <p className="banner">{error || 'Job seeker not found'}</p>
        <button className="btn btn--primary" onClick={() => navigate('/jobs/seekers')}>Back to job seekers</button>
      </div>
    )
  }

  const isOwner = user?.id === seeker.profile_id
  const categories = (seeker.job_seeker_categories || []).map(c => c.machine_categories?.name).filter(Boolean)

  return (
    <div className="entity-detail">
      <div className="entity-detail__content">
        <div className="entity-detail__header">
          <span className="entity-detail__avatar">{getInitials(seeker.headline)}</span>
          <div className="entity-detail__heading">
            <span className="stamp stamp--solid stamp--jobs">Job Seeker</span>
            <h1 className="entity-detail__title">{seeker.headline}</h1>
            <p className="entity-detail__location">
              {formatLocation(seeker)}
              {seeker.experience_years > 0 && ` · ${seeker.experience_years} yr${seeker.experience_years === 1 ? '' : 's'} experience`}
            </p>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">Skills / categories</h2>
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

        {seeker.about && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">About</h2>
            <p className="entity-detail__description">{seeker.about}</p>
          </div>
        )}

        {seeker.resume_url && (
          <div className="entity-detail__section">
            <h2 className="entity-detail__section-title">Resume</h2>
            <a href={seeker.resume_url} target="_blank" rel="noreferrer">{seeker.resume_url}</a>
          </div>
        )}

        {!isOwner && (
          <SimilarItems
            title="Similar job seekers"
            item={seeker}
            getSimilar={getSimilarJobSeekers}
            excludeProfileId={user?.id}
            renderItem={row => <SeekerCard seeker={row} />}
            getItemPath={row => `/jobs/seekers/${row.profile_id}`}
            getItemKey={row => row.profile_id}
          />
        )}
      </div>

      <div className="sticky-bar">
        {isOwner ? (
          <div className="entity-detail__owner-actions">
            <button className="btn btn--ghost btn--block" onClick={() => navigate('/jobs/seeker/setup')}>
              Edit your job seeker profile
            </button>
          </div>
        ) : (
          <EnquiryComposer
            placeholder="Hi, we have a role that might suit you. Here are the details…"
            ctaLabel="Contact candidate"
            sendLabel="Send message"
            onSubmit={handleSendEnquiry}
            sending={sendingEnquiry}
            sent={enquirySent}
            sentMessage="Message sent — the candidate will get in touch."
            error={enquiryError}
            autoOpen={!!location.state?.openEnquiry}
          />
        )}
      </div>
    </div>
  )
}

export default JobSeekerDetail
