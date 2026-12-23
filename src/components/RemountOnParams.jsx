import { Fragment, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'

/**
 * Wraps a detail page's route element so moving between two items on the
 * same route (e.g. tapping a "Similar …" item) starts the page fresh: no
 * carried-over "enquiry sent", notice or open composer from the previous
 * item. It also scrolls back to the top, instead of staying at the foot of
 * the page where the similar item was tapped.
 */
function RemountOnParams({ children }) {
  const params = useParams()
  const key = JSON.stringify(params)
  const previousKey = useRef(key)

  useEffect(() => {
    if (key !== previousKey.current) {
      previousKey.current = key
      window.scrollTo(0, 0)
    }
  }, [key])

  return <Fragment key={key}>{children}</Fragment>
}

export default RemountOnParams
