import Skeleton from './Skeleton'
import './FormSkeleton.css'

/**
 * Generic placeholder for "load an existing record, then show its edit/setup
 * form" screens — a loose field-shaped stand-in rather than a pixel-accurate
 * copy of each form, so one component covers every Setup/Edit screen.
 */
function FormSkeleton() {
  return (
    <div className="form-skeleton" aria-hidden="true">
      <Skeleton className="form-skeleton__title" />
      <Skeleton className="form-skeleton__field" />
      <Skeleton className="form-skeleton__field" />
      <Skeleton className="form-skeleton__field form-skeleton__field--tall" />
      <Skeleton className="form-skeleton__field" />
    </div>
  )
}

export default FormSkeleton
