import { useState } from 'react'
import CategoryTagPicker from './CategoryTagPicker'
import './EntityForm.css'
import LocationFields from './LocationFields'

const EMPTY_FORM = {
  title: '',
  description: '',
  city: '',
  state: '',
  is_active: true,
  categoryIds: []
}

/**
 * One-time-setup, editable-anytime capability profile form — shared by
 * Services (provider) and Job Work (vendor) capability setup. A capability
 * profile can cover multiple machine categories, unlike a listing's single
 * category, so this uses CategoryTagPicker rather than CategoryPicker.
 */
function CapabilityProfileForm({ copy, initialValues, onSubmit, onCancel, submitLabel, saving, error }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initialValues })
  const [categoryError, setCategoryError] = useState('')
  const [titleError, setTitleError] = useState('')

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (field === 'title' && titleError && e.target.value.trim()) setTitleError('')
  }

  const handleTitleBlur = () => {
    setTitleError(form.title.trim() ? '' : 'Enter a name.')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.title.trim()) {
      setTitleError('Enter a name.')
      return
    }
    setTitleError('')

    if (form.categoryIds.length === 0) {
      setCategoryError('Select at least one category.')
      return
    }
    setCategoryError('')

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      isActive: form.is_active,
      categoryIds: form.categoryIds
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

      <div className="field">
        <span className="field__label">{copy.categoryFieldLabel || 'Categories you cover *'}</span>
        <CategoryTagPicker
          value={form.categoryIds}
          onChange={(categoryIds) => setForm(prev => ({ ...prev, categoryIds }))}
        />
        {categoryError && <p className="field__error">{categoryError}</p>}
      </div>

      <label className="entity-form__toggle">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
        />
        {copy.activeLabel || 'Visible to other businesses'}
      </label>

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

export default CapabilityProfileForm
