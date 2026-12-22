import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PageSearchProvider } from '../context/PageSearchContext'
import BrowseGrid from './BrowseGrid'

function deferred() {
  let resolve
  const promise = new Promise(r => { resolve = r })
  return { promise, resolve }
}

function renderGrid(props) {
  const ui = extraFilters => (
    <MemoryRouter>
      <PageSearchProvider>
        <BrowseGrid
          showCategoryFilter={false}
          emptyMessage="No listings match these filters."
          onItemClick={() => {}}
          renderItem={item => <span>{item.title}</span>}
          extraFilters={extraFilters}
          {...props}
        />
      </PageSearchProvider>
    </MemoryRouter>
  )
  const result = render(ui({ section: 'A' }))
  return { rerenderWith: extraFilters => result.rerender(ui(extraFilters)) }
}

describe('BrowseGrid', () => {
  it('ignores a slow earlier response that resolves after a newer one', async () => {
    const first = deferred()
    const second = deferred()
    const fetchItems = vi.fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    const { rerenderWith } = renderGrid({ fetchItems })
    rerenderWith({ section: 'B' })
    expect(fetchItems).toHaveBeenCalledTimes(2)

    // Newer request finishes first with no results…
    await act(async () => { second.resolve([]) })
    // …then the stale, unfiltered request finishes last.
    await act(async () => { first.resolve([{ id: '1', title: 'Stale listing' }]) })

    expect(screen.getByText('No listings match these filters.')).toBeInTheDocument()
    expect(screen.queryByText('Stale listing')).not.toBeInTheDocument()
  })
})
