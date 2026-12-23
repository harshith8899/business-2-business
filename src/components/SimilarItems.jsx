import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SkeletonCard from './SkeletonCard'
import './SimilarItems.css'

const SKELETON_COUNT = 2

/**
 * "Similar …" section at the foot of a requirement or provider detail page
 * (the marketplace listing page has its own photo strip, SimilarListings),
 * so a user who isn't sold on this one has somewhere relevant to go next.
 *
 * `getSimilar(item, { excludeProfileId })` is the domain API's similar
 * query (createRequirementApi/createCapabilityApi getSimilar). A secondary
 * block: skeletons while loading, and it hides itself when there is
 * nothing to show or the fetch fails, rather than putting an error banner
 * under the item the user actually opened.
 */
function SimilarItems({ title, item, getSimilar, excludeProfileId, renderItem, getItemPath, getItemKey = row => row.id }) {
  const navigate = useNavigate()
  const [state, setState] = useState({ items: [], loading: true })

  useEffect(() => {
    let cancelled = false
    setState({ items: [], loading: true })
    getSimilar(item, { excludeProfileId })
      .then(items => { if (!cancelled) setState({ items, loading: false }) })
      .catch(err => {
        console.error('Error loading similar items:', err)
        if (!cancelled) setState({ items: [], loading: false })
      })
    return () => { cancelled = true }
  }, [item, getSimilar, excludeProfileId])

  if (!state.loading && state.items.length === 0) return null

  return (
    <section className="entity-detail__section similar-items" aria-label={title}>
      <h2 className="entity-detail__section-title">{title}</h2>
      <div className="similar-items__list" aria-busy={state.loading}>
        {state.loading
          ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <div key={i} className="similar-items__item similar-items__item--skeleton" aria-hidden="true">
              <SkeletonCard />
            </div>
          ))
          : state.items.map(row => (
            <article
              key={getItemKey(row)}
              className="similar-items__item"
              role="link"
              tabIndex={0}
              onClick={() => navigate(getItemPath(row))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(getItemPath(row))
              }}
            >
              {renderItem(row)}
            </article>
          ))}
      </div>
    </section>
  )
}

export default SimilarItems
