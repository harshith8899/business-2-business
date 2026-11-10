import { useState, useEffect } from 'react'
import CategoryPicker from './CategoryPicker'
import LocationFields from './LocationFields'
import { getMachineCategories } from '../lib/api/categories'
import {
  PACKERS_MOVERS_WEIGHT_UNITS,
  PACKERS_MOVERS_WEIGHT_UNIT_LABELS,
  PACKERS_MOVERS_URGENCIES,
  PACKERS_MOVERS_URGENCY_LABELS
} from '../lib/constants'
import { loadDraft, saveDraft, clearDraft } from '../lib/formDraft'
import './EntityForm.css'

const EMPTY_FORM = {
  machine_category_id: '',
  title: '',
  description: '',
  pickup_city: '',
  pickup_state: '',
  drop_city: '',
  drop_state: '',
  quantity: 1,
  approximate_weight: '',
  weight_unit: 'TONNE',
  urgency: ''
}

/**
 * Packers & Movers requirement form — a dedicated shape rather than a reuse
 * of EntityRequirementForm, since a move needs a from-location and a
 * to-location (not one city/state pair), and Machine Lifting needs an actual
 * machine_category_id while Shop Shifting has none. `requestType` is fixed by
 * which page renders this form (see PostMachineLifting.jsx/PostShopLifting.jsx)
 * rather than a picker inside the form, per the app's "dedicated form per
 * intent" convention.
 *
 * Machine Lifting has no free-text title input — the title is derived from
 * the selected machine category ("<Category> lifting") rather than typed, so
 * the category picker doubles as the title source. Shop Lifting keeps a
 * manual title since it has no category to derive one from.
 */
export function packersMoversDraftKey(requestType) {
  return `draft:packersmovers:${requestType}`
}

function PackersMoversRequirementForm({ requestType, copy, initialValues, onSubmit, onCancel, submitLabel, saving, error }) {
  const isNewEntry = !initialValues
  const draftKey = packersMoversDraftKey(requestType)

  const [form, setForm] = useState(() => {
    const merged = { ...EMPTY_FORM, ...initialValues }
    if (isNewEntry) Object.assign(merged, loadDraft(draftKey))
    return merged
  })
  const [categories, setCategories] = useState([])
  const [titleError, setTitleError] = useState('')

  useEffect(() => {
    if (requestType !== 'MACHINE_LIFTING') return
    getMachineCategories()
      .then(setCategories)
      .catch(err => console.error('Error loading categories:', err))
  }, [requestType])

  useEffect(() => {
    if (!isNewEntry) return
    saveDraft(draftKey, form)
  }, [isNewEntry, draftKey, form])

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (field === 'title' && titleError && e.target.value.trim()) setTitleError('')
  }

  const handleTitleBlur = () => {
    setTitleError(form.title.trim() ? '' : 'Enter a title.')
  }

  const adjustQuantity = (delta) => {
    setForm(prev => ({ ...prev, quantity: Math.max(1, prev.quantity + delta) }))
  }

  const toggleUrgency = (value) => {
    setForm(prev => ({ ...prev, urgency: prev.urgency === value ? '' : value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (requestType === 'SHOP_LIFTING' && !form.title.trim()) {
      setTitleError('Enter a title.')
      return
    }
    setTitleError('')

    const hasWeight = requestType === 'MACHINE_LIFTING' && form.approximate_weight !== ''
    const categoryName = categories.find(c => c.id === form.machine_category_id)?.name
    const title = requestType === 'MACHINE_LIFTING'
      ? (categoryName ? `${categoryName} lifting` : form.title.trim())
      : form.title.trim()

    onSubmit({
      machine_category_id: requestType === 'MACHINE_LIFTING' ? (form.machine_category_id || null) : null,
      title,
      description: form.description.trim() || null,
      pickup_city: form.pickup_city.trim() || null,
      pickup_state: form.pickup_state.trim() || null,
      drop_city: form.drop_city.trim() || null,
      drop_state: form.drop_state.trim() || null,
      quantity: form.quantity,
      approximate_weight: hasWeight ? Number(form.approximate_weight) : null,
      weight_unit: hasWeight ? form.weight_unit : null,
      urgency: form.urgency || null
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

      <div className="entity-form__route">
        <div className="entity-form__route-track" aria-hidden="true">
          <span className="entity-form__route-dot" />
          <span className="entity-form__route-line" />
          <span className="entity-form__route-dot entity-form__route-dot--end" />
        </div>
        <div className="entity-form__route-fields">
          <LocationFields
            idPrefix="pickup-"
            labelPrefix="Pickup"
            city={form.pickup_city}
            state={form.pickup_state}
            onChange={({ city, state }) => setForm(prev => ({ ...prev, pickup_city: city, pickup_state: state }))}
          />

          <LocationFields
            idPrefix="drop-"
            labelPrefix="Drop"
            city={form.drop_city}
            state={form.drop_state}
            cityPlaceholder="e.g. Chennai"
            onChange={({ city, state }) => setForm(prev => ({ ...prev, drop_city: city, drop_state: state }))}
          />
        </div>
      </div>

      {requestType === 'MACHINE_LIFTING' && (
        <CategoryPicker
          value={form.machine_category_id}
          onChange={(id) => setForm(prev => ({ ...prev, machine_category_id: id }))}
          label="Machine"
          required
        />
      )}

      {requestType === 'SHOP_LIFTING' && (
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
      )}

      {requestType === 'MACHINE_LIFTING' && (
        <div className="field">
          <label className="field__label" htmlFor="approxWeight">Approximate weight</label>
          <div className="entity-form__weight-row">
            <input
              id="approxWeight"
              type="number"
              min="0"
              step="0.01"
              value={form.approximate_weight}
              onChange={handleChange('approximate_weight')}
              placeholder="e.g. 6"
            />
            <div className="entity-form__chip-toggle">
              {PACKERS_MOVERS_WEIGHT_UNITS.map(unit => (
                <button
                  type="button"
                  key={unit}
                  className={`entity-form__chip ${form.weight_unit === unit ? 'entity-form__chip--active' : ''}`}
                  onClick={() => setForm(prev => ({ ...prev, weight_unit: unit }))}
                >
                  {PACKERS_MOVERS_WEIGHT_UNIT_LABELS[unit]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="field">
        <span className="field__label">{requestType === 'MACHINE_LIFTING' ? 'Number of machines' : 'Number of items'}</span>
        <div className="entity-form__stepper">
          <button type="button" className="entity-form__stepper-btn" onClick={() => adjustQuantity(-1)} disabled={form.quantity <= 1} aria-label={requestType === 'MACHINE_LIFTING' ? 'Decrease number of machines' : 'Decrease number of items'}>
            &minus;
          </button>
          <span className="entity-form__stepper-value">{form.quantity}</span>
          <button type="button" className="entity-form__stepper-btn" onClick={() => adjustQuantity(1)} aria-label={requestType === 'MACHINE_LIFTING' ? 'Increase number of machines' : 'Increase number of items'}>
            +
          </button>
        </div>
      </div>

      <div className="field">
        <span className="field__label">When do you need it?</span>
        <div className="entity-form__chip-toggle">
          {PACKERS_MOVERS_URGENCIES.map(value => (
            <button
              type="button"
              key={value}
              className={`entity-form__chip ${form.urgency === value ? 'entity-form__chip--active' : ''}`}
              onClick={() => toggleUrgency(value)}
            >
              {PACKERS_MOVERS_URGENCY_LABELS[value]}
            </button>
          ))}
        </div>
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

      <div className="entity-form__actions entity-form__actions--divided">
        <button
          type="button"
          className="btn btn--ghost btn--block"
          onClick={() => { if (isNewEntry) clearDraft(draftKey); onCancel() }}
          disabled={saving}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn--primary btn--block" disabled={saving}>
          {saving ? (copy.savingLabel || 'Saving…') : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default PackersMoversRequirementForm
