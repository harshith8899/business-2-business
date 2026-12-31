import { useState } from 'react'
import Skeleton from '../../components/Skeleton'
import { MARKETPLACE_SECTION_ICONS } from '../../lib/domains'
import { formatListingPrice, formatLocation, formatRelativeDate } from '../../lib/format'
import { PUBLIC_KINDS, publicItemPath } from '../../lib/api/publicBrowse'
import { usePublicItems } from './usePublicItems'
import { Icon } from './LandingIcons'

const CONDITION_LABELS = { NEW: 'New', USED: 'Used' }

// Shared loading / error / empty handling for a preview list.
function PreviewState({ state, empty, skeletonClass, children }) {
  if (state.loading) {
    return (
      <div className="lp-list" aria-busy="true" aria-label="Loading">
        <Skeleton className={skeletonClass} />
        <Skeleton className={skeletonClass} />
      </div>
    )
  }
  if (state.error) {
    return (
      <div className="lp-state" role="alert">
        <p>We couldn’t load these right now.</p>
        <button type="button" className="btn btn--sm" onClick={state.retry}>Try again</button>
      </div>
    )
  }
  if (state.items.length === 0) return <div className="lp-state"><p>{empty}</p></div>
  return children
}

function SaleCard({ item, onAsk }) {
  return (
    <button type="button" className="lp-pc" onClick={() => onAsk(publicItemPath(item))}>
      <span className="lp-pc__ph">
        <span className="lp-badge">{MARKETPLACE_SECTION_ICONS[item.section] || <Icon name="cog" />}</span>
        {CONDITION_LABELS[item.condition] && <span className="lp-pc__tag">{CONDITION_LABELS[item.condition]}</span>}
      </span>
      <span className="lp-pc__body">
        <span className="lp-lt">{item.title}</span>
        <span className="lp-price">{formatListingPrice({ ...item, intent: 'SELL' })}</span>
        <span className="lp-meta"><Icon name="pin" size={16} />{formatLocation(item)}</span>
        <span className="lp-act">View details</span>
      </span>
    </button>
  )
}

function WantedCard({ item, onAsk }) {
  return (
    <div className="lp-wc">
      <span className="lp-wc__top">
        <span className="lp-kind">Wants to buy</span>
        <span className="lp-meta">{formatRelativeDate(item.created_at)}</span>
      </span>
      <span className="lp-wt">{item.title}</span>
      <span className="lp-meta">{[item.category_name, formatLocation(item)].filter(Boolean).join(' · ')}</span>
      <button type="button" className="btn btn--primary btn--block lp-wc__btn" onClick={() => onAsk(publicItemPath(item))}>
        I have this
      </button>
    </div>
  )
}

export function MachinesSection({ onAsk, sectionRef }) {
  const [tab, setTab] = useState('sale')
  const sale = usePublicItems(PUBLIC_KINDS.SALE, 3, 'MACHINERY')
  const wanted = usePublicItems(PUBLIC_KINDS.WANTED, 3, 'MACHINERY')

  return (
    <section className="lp-sect" id="lp-machines" ref={sectionRef}>
      <span className="lp-tag">Latest on DID</span>
      <h2>Machines near you</h2>
      <div className="lp-seg" role="group" aria-label="Machines">
        <button type="button" className={tab === 'sale' ? 'on' : ''} aria-pressed={tab === 'sale'} onClick={() => setTab('sale')}>For sale</button>
        <button type="button" className={tab === 'want' ? 'on' : ''} aria-pressed={tab === 'want'} onClick={() => setTab('want')}>Wanted</button>
      </div>
      {tab === 'sale' ? (
        <PreviewState state={sale} empty="No machines for sale yet. Be the first to post one." skeletonClass="lp-skel-card">
          <div className="lp-hsc">
            {sale.items.map(item => <SaleCard key={item.id} item={item} onAsk={onAsk} />)}
          </div>
        </PreviewState>
      ) : (
        <PreviewState state={wanted} empty="No one is looking for a machine right now." skeletonClass="lp-skel-row">
          <div className="lp-list">
            {wanted.items.map(item => <WantedCard key={item.id} item={item} onAsk={onAsk} />)}
          </div>
        </PreviewState>
      )}
      <button type="button" className="btn btn--block lp-more" onClick={() => onAsk(tab === 'sale' ? '/marketplace' : '/marketplace/requirements')}>
        See all machines
      </button>
    </section>
  )
}

export function JobWorkSection({ onAsk, sectionRef }) {
  const state = usePublicItems(PUBLIC_KINDS.JOB_WORK, 3)
  return (
    <section className="lp-sect" id="lp-jobwork" ref={sectionRef}>
      <span className="lp-tag">Work and services</span>
      <h2>Keep your machines busy</h2>
      <p className="lp-sub">Job work waiting for a vendor.</p>
      <PreviewState state={state} empty="No job work posted yet." skeletonClass="lp-skel-row">
        <div className="lp-list">
          {state.items.map(item => (
            <button type="button" key={item.id} className="lp-jc" onClick={() => onAsk(publicItemPath(item))}>
              <span className="lp-jc__icon"><Icon name="cog" size={26} /></span>
              <span className="lp-grow">
                <span className="lp-lt">{item.title}</span>
                <span className="lp-meta">{[item.city || item.state, formatRelativeDate(item.created_at)].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="lp-quote">Quote</span>
            </button>
          ))}
        </div>
      </PreviewState>
      <button type="button" className="btn btn--block lp-more" onClick={() => onAsk('/job-work/requirements')}>
        See all job work
      </button>
    </section>
  )
}

export function JobsSection({ onAsk, sectionRef }) {
  const state = usePublicItems(PUBLIC_KINDS.JOB, 2)
  return (
    <section className="lp-sect" id="lp-jobs" ref={sectionRef}>
      <h2>Jobs &amp; hiring</h2>
      <p className="lp-sub">Find work, or find workers.</p>
      <PreviewState state={state} empty="No jobs posted yet." skeletonClass="lp-skel-tile">
        <div className="lp-duo">
          {state.items.map(item => (
            <button type="button" key={item.id} className="lp-sv" onClick={() => onAsk(publicItemPath(item))}>
              <span className="lp-sv__ph lp-tint-jobs"><span className="lp-badge"><Icon name="hardhat" size={26} /></span></span>
              <span className="lp-pc__body">
                <span className="lp-lt">{item.title}</span>
                <span className="lp-meta">{[item.category_name, item.city || item.state].filter(Boolean).join(' · ')}</span>
                <span className="lp-act">Apply</span>
              </span>
            </button>
          ))}
        </div>
      </PreviewState>
    </section>
  )
}
