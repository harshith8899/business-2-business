import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrefillTitle } from '../../../lib/usePrefillTitle'
import { createPackersMoversRequirement } from '../api/packersMoversRequirements'
import { useAuth } from '../../../context/AuthContext'
import PackersMoversRequirementForm, { packersMoversDraftKey } from '../../../components/PackersMoversRequirementForm'
import { clearDraft } from '../../../lib/formDraft'
import '../../../pages/Post.css'

const COPY = {
  intro: 'Tell movers which machine needs lifting — they’ll reach out with an offer.',
  descriptionLabel: 'Notes (optional)',
  descriptionPlaceholder: 'Floor level, access width, crane needed…',
  savingLabel: 'Posting…'
}

function PostMachineLifting() {
  const navigate = useNavigate()
  const prefillTitle = usePrefillTitle()
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (data) => {
    setSaving(true)
    setError('')

    try {
      const requirement = await createPackersMoversRequirement({ ...data, request_type: 'MACHINE_LIFTING', profile_id: user.id })
      clearDraft(packersMoversDraftKey('MACHINE_LIFTING'))
      navigate(`/packers-movers/requirements/${requirement.id}`)
    } catch (err) {
      console.error('Error posting requirement:', err)
      setError(err.message || 'Failed to post requirement')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="post">
      <div className="post__container">
        <span className="eyebrow">PM · Packers &amp; Movers</span>
        <h1 className="post__title">Request machine lifting</h1>

        <PackersMoversRequirementForm
          prefillTitle={prefillTitle}
          requestType="MACHINE_LIFTING"
          copy={COPY}
          onSubmit={handleSubmit}
          submitLabel="Post requirement"
          saving={saving}
          error={error}
        />
      </div>
    </div>
  )
}

export default PostMachineLifting
