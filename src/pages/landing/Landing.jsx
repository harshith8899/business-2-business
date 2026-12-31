import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SignInSheet from './SignInSheet'
import { Icon, HeroIllustration } from './LandingIcons'
import { MachinesSection, JobWorkSection, JobsSection } from './PreviewSections'
import './Landing.css'

const HOW_IT_WORKS = [
  { icon: 'search', title: '1. Search', text: 'Machines, job work, jobs and more.' },
  { icon: 'plus', title: '2. Nothing matching? Post it', text: 'Write what you need and where.' },
  { icon: 'message', title: '3. Businesses contact you', text: 'Interested ones reach out to you.' }
]

const FAQ = [
  ['Is DID free?', 'Yes, DID is free.'],
  ['Who can see my phone number?', 'Your phone number is not shared with others.'],
  ['Do I need to sign in to look?', 'No. You can look and search. Sign in to see full details, contact a business or post.'],
  ['What if I cannot find what I need?', 'Post your requirement. Say what you need and where. Interested businesses contact you.'],
  ['What can I search for?', 'Machines to buy, job work, repair experts, jobs and movers.']
]

const OLD_WAY = ['Ask around and wait', 'One contact for buying, another for repairs', 'Idle machines earn nothing']
const WITH_DID = ['Post once, businesses reply to you', 'Buying, repairs, workers and movers in one app', 'Sell machines or take job work']

function StartButton({ onClick, buttonRef }) {
  return (
    <button type="button" className="btn btn--block lp-cta" onClick={onClick} ref={buttonRef}>
      Let’s get started
      <Icon name="arrow" className="lp-nudge" />
    </button>
  )
}

function Landing() {
  const [sheet, setSheet] = useState(null)
  const [showBar, setShowBar] = useState(false)
  const topCtaRef = useRef(null)
  const sectionRefs = {
    machines: useRef(null),
    jobwork: useRef(null),
    repair: useRef(null),
    jobs: useRef(null),
    movers: useRef(null)
  }

  const start = useCallback(() => setSheet({ variant: 'start', returnTo: null }), [])
  const ask = useCallback((returnTo, variant = 'more') => setSheet({ variant, returnTo }), [])
  const closeSheet = useCallback(() => setSheet(null), [])

  // The bottom bar appears only once the top button has scrolled out of view.
  useEffect(() => {
    const el = topCtaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scrollTo = (key) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    sectionRefs[key].current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const tiles = [
    { key: 'machines', title: 'Buy', small: 'machines', icon: 'cart', tint: 'lp-tint-mp' },
    { key: 'jobwork', title: 'Job work', small: 'give or take', icon: 'cog', tint: 'lp-tint-amber' },
    { key: 'jobs', title: 'Jobs', small: 'work & hiring', icon: 'users', tint: 'lp-tint-jw' },
    { key: 'repair', title: 'Repair', small: 'find experts', icon: 'wrench', tint: 'lp-tint-jobs' },
    { key: 'movers', title: 'Movers', small: 'shift machines', icon: 'truck', tint: 'lp-tint-orange', wide: true }
  ]

  return (
    <div className="lp">
      <div className="lp-dark">
        <div className="lp-col">
          <header className="lp-hd">
            <img className="lp-logo" src="/pwa-192x192.png" alt="DID - Digitally Industries Development" width="52" height="52" />
            <Link className="btn btn--sm lp-ghost" to="/login">Sign in</Link>
          </header>
          <h1 className="lp-h1">Sell it. Fix it.<br />Move it.<br /><em>All in one app.</em></h1>
          <p className="lp-lead">Machines, job work, repairs, jobs and movers for your business.</p>
          <div className="lp-hero-cta">
            <StartButton onClick={start} buttonRef={topCtaRef} />
          </div>
          <Link to="/register" className="lp-textlink">Create account with email</Link>
          <div className="lp-scene"><HeroIllustration /></div>
        </div>
      </div>

      <div className="lp-zone lp-zt lp-z1">
        <div className="lp-col">
          <section className="lp-sect">
            <span className="lp-tag">Explore</span>
            <h2>What do you want to do?</h2>
            <div className="lp-bento">
              {tiles.map(tile => (
                <button
                  type="button"
                  key={tile.key}
                  className={`lp-tl ${tile.tint}${tile.wide ? ' lp-tl--wide' : ''}`}
                  onClick={() => scrollTo(tile.key)}
                >
                  <span className="lp-tt">{tile.title}<small>{tile.small}</small></span>
                  <span className="lp-badge"><Icon name={tile.icon} size={26} /></span>
                </button>
              ))}
            </div>
          </section>

          <MachinesSection onAsk={ask} sectionRef={sectionRefs.machines} />

          <section className="lp-sell">
            <h2>Old machine lying idle?</h2>
            <p>Turn it into money. Sell it on DID.</p>
            <button type="button" className="btn btn--block lp-cta lp-cta--plain" onClick={() => ask('/marketplace/sell/new', 'start')}>
              Post my machine
            </button>
          </section>
        </div>
      </div>

      <div className="lp-zone lp-zw">
        <div className="lp-col lp-services">
          <JobWorkSection onAsk={ask} sectionRef={sectionRefs.jobwork} />

          <JobsSection onAsk={ask} sectionRef={sectionRefs.jobs} />

          <section className="lp-sect" id="lp-repair" ref={sectionRefs.repair}>
            <h2>Machine stopped?</h2>
            <p className="lp-sub">Call in a repair expert.</p>
            <div className="lp-duo">
              <button type="button" className="lp-sv" onClick={() => ask('/services/requirements/new', 'post')}>
                <span className="lp-sv__ph lp-tint-jobs"><span className="lp-badge"><Icon name="wrench" size={26} /></span></span>
                <span className="lp-pc__body"><span className="lp-lt">Tell experts what broke</span><span className="lp-act">Ask for help</span></span>
              </button>
              <button type="button" className="lp-sv" onClick={() => ask('/services')}>
                <span className="lp-sv__ph lp-tint-sv"><span className="lp-badge"><Icon name="search" size={26} /></span></span>
                <span className="lp-pc__body"><span className="lp-lt">Browse repair experts</span><span className="lp-act">See experts</span></span>
              </button>
            </div>
          </section>

          <section className="lp-sect" id="lp-movers" ref={sectionRefs.movers}>
            <h2>Shifting a machine?</h2>
            <p className="lp-sub">Book people who lift and move it safely.</p>
            <div className="lp-duo">
              <button type="button" className="lp-sv" onClick={() => ask('/packers-movers/requirements/machine-lifting/new', 'post')}>
                <span className="lp-sv__ph lp-tint-orange"><span className="lp-badge"><Icon name="truck" size={26} /></span></span>
                <span className="lp-pc__body"><span className="lp-lt">Machine lifting</span><span className="lp-act">Get a quote</span></span>
              </button>
              <button type="button" className="lp-sv" onClick={() => ask('/packers-movers/requirements/shop-lifting/new', 'post')}>
                <span className="lp-sv__ph lp-tint-mp"><span className="lp-badge"><Icon name="forklift" size={26} /></span></span>
                <span className="lp-pc__body"><span className="lp-lt">Workshop shifting</span><span className="lp-act">Get a quote</span></span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <div className="lp-zone lp-zt lp-zsearch">
        <div className="lp-col">
          <Link className="lp-sbox" to="/find">
            <span className="lp-grow">What do you need?</span>
            <span className="lp-go"><Icon name="search" /></span>
          </Link>
          <section className="lp-sect">
            <h2>How it works</h2>
            <ol className="lp-how">
              {HOW_IT_WORKS.map(step => (
                <li key={step.title}>
                  <span className="lp-hi"><Icon name={step.icon} size={24} /></span>
                  <span><b>{step.title}</b><small>{step.text}</small></span>
                </li>
              ))}
            </ol>
            <Link className="btn btn--block lp-more" to="/find">Try a search</Link>
          </section>
        </div>
      </div>

      <div className="lp-zone lp-zw">
        <div className="lp-col lp-why">
          <section className="lp-sect">
            <h2>Why use DID?</h2>
            <div className="lp-vs">
              <div className="lp-vs__old">
                <b>The old way</b>
                <ul>{OLD_WAY.map(t => <li key={t}><span className="lp-no"><Icon name="x" size={18} /></span><span>{t}</span></li>)}</ul>
              </div>
              <div className="lp-vs__new">
                <b>With DID</b>
                <ul>{WITH_DID.map(t => <li key={t}><span className="lp-yes"><Icon name="check" size={18} /></span><span>{t}</span></li>)}</ul>
              </div>
            </div>
          </section>
          <section className="lp-sect">
            <h2>Common questions</h2>
            <div className="lp-faq">
              {FAQ.map(([q, a]) => (
                <details key={q}>
                  <summary><span>{q}</span><Icon name="chevronDown" size={18} /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="lp-zone lp-zn">
        <footer className="lp-col lp-ft">
          <span>DID · Digitally Industries Development</span>
          <Link to="/terms">Terms of Use</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </footer>
      </div>

      {showBar && (
        <div className="lp-stickb">
          <div className="lp-stickb__inner"><StartButton onClick={start} /></div>
        </div>
      )}

      {sheet && <SignInSheet variant={sheet.variant} returnTo={sheet.returnTo} onClose={closeSheet} />}
    </div>
  )
}

export default Landing
