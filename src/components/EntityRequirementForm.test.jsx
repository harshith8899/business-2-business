import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import EntityRequirementForm from './EntityRequirementForm'

vi.mock('./CategoryPicker', () => ({ default: () => null }))
vi.mock('./LocationFields', () => ({ default: () => null }))

const COPY = { titleLabel: 'What needs repair? *', titlePlaceholder: '', descriptionLabel: 'Details', descriptionPlaceholder: '' }

function renderForm(props) {
  render(<EntityRequirementForm copy={COPY} onSubmit={() => {}} submitLabel="Post" {...props} />)
  return screen.getByLabelText('What needs repair? *')
}

describe('EntityRequirementForm prefillTitle', () => {
  it('starts with the searched term as the title', () => {
    expect(renderForm({ prefillTitle: 'spindle motor' })).toHaveValue('spindle motor')
  })

  it('lets saved values win over the prefill when editing', () => {
    expect(renderForm({ prefillTitle: 'spindle motor', initialValues: { title: 'Gearbox repair' } })).toHaveValue('Gearbox repair')
  })
})
