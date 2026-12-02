import { useEffect, useState } from 'react'

/** Returns `value` once it has stopped changing for `delay` ms — used to debounce admin search inputs. */
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
