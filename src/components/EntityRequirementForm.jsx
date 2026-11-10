import { useState } from 'react'
import CategoryPicker from './CategoryPicker'
import './EntityForm.css'
import LocationFields from './LocationFields'

const EMPTY_FORM = {
  machine_category_id: '',
  title: '',
  description: '',
  city: '',
  state: ''
}

function EntityRequirementForm({ categoryRequired = true, copy, initialValues, onSubmit, onCancel, submitLabel, saving, error, extraFields }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues })
  const [titleError, setTitleError] = useState('')

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (field === 'title' && titleError && e.target.value.trim()) setTitleError('')
  }

  const handleTitleBlur = () => {
    setTitleError(form.title.trim() ? '' : 'Enter a title.')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.title.trim()) {
      setTitleError('Enter a title.')
      return
    }
    setTitleError('')

    onSubmit({
      machine_category_id: form.machine_category_id || null,
      title: form.title.trim(),
      description: form.description.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim() || null
    })
  }

  return (
    <form onSubmit={handleSubmit} className="entity-form">
      {error && <div className="banner">{error}</div>}

      {copy.intro && (
        <div className="note">
          <span className="note__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
          </span>
          <p className="note__body">{copy.intro}</p>
        </div>
      )}

      <CategoryPicker
        value={form.machine_category_id}
        onChange={(id) => setForm(prev => ({ ...prev, machine_category_id: id }))}
        required={categoryRequired}
      />

      <div className="field">
        <label className="field__label" htmlFor="title">{copy.titleLabel}</label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={handleChange('title')}
          onBlur={handleTitleBlur}
          placeholder={copy.titlePlaceholder}
          maxLength={255}
          aria-invalid={!!titleError}
        />
        {titleError && <p className="field__error">{titleError}</p>}
      </div>

      {extraFields}

      <div className="field">
        <label className="field__label" htmlFor="description">{copy.descriptionLabel}</label>
        <textarea
          id="description"
          value={form.description}
          onChange={handleChange('description')}
          placeholder={copy.descriptionPlaceholder}
          rows={5}
        />
      </div>

      <LocationFields
        city={form.city}
        state={form.state}
        onChange={({ city, state }) => setForm(prev => ({ ...prev, city, state }))}
      />

      <div className="entity-form__actions">
        <button type="button" className="btn btn--ghost btn--block" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary btn--block" disabled={saving}>
          {saving ? (copy.savingLabel || 'Saving…') : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default EntityRequirementForm
