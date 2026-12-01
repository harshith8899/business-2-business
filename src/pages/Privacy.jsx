import LegalPage from '../components/LegalPage'

const SECTIONS = [
  {
    heading: '1. What this covers',
    body: [
      'This explains what information DID collects, how it’s used, and who can see it. It applies to everyone who creates an account.'
    ]
  },
  {
    heading: '2. Information we collect',
    body: [
      'Account information: your name, company name, email, and password (your password is handled by our authentication provider and never stored by us in plain text).',
      'Profile information: city, state, website, and anything you add to your "about" section, plus any capabilities you enable (such as offering repair services, job work, lifting services, business services, investing, or being a job seeker) and the details on those profiles.',
      'Listings and activity: anything you post — listings, requirements, job posts, photos, and the enquiries (messages) you send or receive through the app.',
      'Basic usage signals: which domains you’ve shown interest in or have activity on, used only to decide what order things appear in on your Home screen and Dashboard.'
    ]
  },
  {
    heading: '3. How we use it',
    body: [
      'To run the marketplace — showing your listings and profile to other users, letting you browse and search, and delivering enquiries between users.',
      'To personalize your own Home and Dashboard screens based on what you actually use the app for.',
      'We don’t use your information for advertising, and we don’t sell it to third parties.'
    ]
  },
  {
    heading: '4. What other users can see',
    body: [
      'Listings, requirements, job posts, and capability profiles you create are visible to other users browsing the marketplace — that’s the point of posting them.',
      'Your company name, location, and website (if you’ve added one) are shown alongside anything you post, and to anyone you exchange an enquiry with. Your email and password are never shown to other users.'
    ]
  },
  {
    heading: '5. Where your data is stored',
    body: [
      'Your account and listing data is stored in a managed Postgres database (via Supabase). Photos you upload are stored in Supabase’s file storage. Both run on infrastructure operated by our hosting providers under their own security practices.'
    ]
  },
  {
    heading: '6. Drafts saved on your device',
    body: [
      'If you’re partway through posting a listing or requirement and navigate away before finishing, the app may temporarily save a draft of the text you’ve typed in your browser’s local session storage, so you don’t lose your work. This draft never leaves your device, isn’t sent to us, and is cleared automatically once you submit or cancel the form.'
    ]
  },
  {
    heading: '7. How long we keep it, and deleting your data',
    body: [
      'We keep your account and listing data for as long as your account is active. You can edit or remove your own listings, requirements, and profiles at any time from Dashboard or Profile.',
      'To delete your account entirely, contact us from the Help section — we’ll remove your account and associated data, except where we’re required to keep records for legal reasons.'
    ]
  },
  {
    heading: '8. Security',
    body: [
      'We rely on access controls at the database level (so you can only see and change what you’re allowed to) and industry-standard practices from our infrastructure providers. No system is completely secure, so we can’t guarantee absolute protection against every possible breach.'
    ]
  },
  {
    heading: '9. Children’s privacy',
    body: [
      'DID is a business-to-business platform and isn’t intended for anyone under 18.'
    ]
  },
  {
    heading: '10. Changes to this policy',
    body: [
      'If we change how we handle your data in a meaningful way, we’ll do our best to let you know inside the app.'
    ]
  },
  {
    heading: '11. Contact',
    body: [
      'Questions about your data? Reach us from the Help section in the app.'
    ]
  }
]

function Privacy() {
  return <LegalPage title="Privacy Policy" updated="November 2026" sections={SECTIONS} />
}

export default Privacy
