import LegalPage from '../components/LegalPage'
import { LEGAL_DOCS, LEGAL_UPDATED } from '../lib/legalContent'

function Terms() {
  const doc = LEGAL_DOCS.terms
  return <LegalPage title={doc.title} updated={LEGAL_UPDATED} sections={doc.sections} />
}

export default Terms
