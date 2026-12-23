import { useNavigateToPost } from '../../../lib/usePrefillTitle'
import MarketplaceGrid from '../components/MarketplaceGrid'
import { SECTION_LABELS, SECTION_PATH } from '../../../lib/constants'
import '../../../pages/Browse.css'

function Browse({ section = 'MACHINERY' }) {
  const goToPost = useNavigateToPost()
  const requirementsNewPath = `/marketplace${SECTION_PATH[section]}/requirements/new`

  return (
    <div className="browse">
      <div className="browse__header">
        <div className="browse__title-row">
          <div>
            <span className="eyebrow">MP · Marketplace</span>
            <h1 className="browse__title">Browse {SECTION_LABELS[section]}</h1>
          </div>
          <button
            className="browse__quick-post"
            onClick={() => goToPost(requirementsNewPath)}
            aria-label="Post a requirement"
            title="Post a requirement"
          >
            +
          </button>
        </div>
      </div>

      <MarketplaceGrid key={section} section={section} intent="SELL" />

      <div className="browse__cta">
        <p className="browse__cta-title">Didn't find what you're looking for?</p>
        <p className="browse__cta-desc">Post your requirement — sellers will reach out to you directly.</p>
        <button className="btn btn--primary" onClick={() => goToPost(requirementsNewPath)}>
          Post your requirement
        </button>
      </div>
    </div>
  )
}

export default Browse
