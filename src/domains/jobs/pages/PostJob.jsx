import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrefillTitle } from '../../../lib/usePrefillTitle'
import { createJobPost } from '../api/jobPosts'
import { useAuth } from '../../../context/AuthContext'
import { JOB_CATEGORIES } from '../../../lib/constants'
import EntityRequirementForm from '../../../components/EntityRequirementForm'
import '../../../pages/Post.css'

const COPY = {
  intro: 'Post a vacancy — no setup needed, any account can post a job.',
  titleLabel: 'Job title *',
  titlePlaceholder: 'e.g. CNC Machine Operator',
  descriptionLabel: 'Role details',
  descriptionPlaceholder: 'Responsibilities, experience needed, pay, shift…',
  savingLabel: 'Posting…'
}

function PostJob() {
  const navigate = useNavigate()
  const prefillTitle = usePrefillTitle()
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [jobCategory, setJobCategory] = useState('')

  const handleSubmit = async (data) => {
    setSaving(true)
    setError('')

    try {
      const jobPost = await createJobPost({ ...data, job_category: jobCategory || null, profile_id: user.id })
      navigate(`/jobs/${jobPost.id}`)
    } catch (err) {
      console.error('Error posting job:', err)
      setError(err.message || 'Failed to post job')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="post">
      <div className="post__container">
        <span className="eyebrow">JC · Jobs &amp; Careers</span>
        <h1 className="post__title">Post a job</h1>

        <button className="post__market-link" onClick={() => navigate('/jobs/seekers')}>
          Check if a candidate is already listed — browse job seekers &rsaquo;
        </button>

        <EntityRequirementForm
          prefillTitle={prefillTitle}
          categoryRequired={false}
          copy={COPY}
          onSubmit={handleSubmit}
          submitLabel="Post job"
          saving={saving}
          error={error}
          extraFields={
            <div className="field">
              <span className="field__label">Role type</span>
              <div className="entity-form__chip-toggle">
                {JOB_CATEGORIES.map(category => (
                  <button
                    key={category}
                    type="button"
                    className={`entity-form__chip ${jobCategory === category ? 'entity-form__chip--active' : ''}`}
                    onClick={() => setJobCategory(prev => prev === category ? '' : category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          }
        />
      </div>
    </div>
  )
}

export default PostJob
