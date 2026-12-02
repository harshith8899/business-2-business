// Text for the Terms of Use and Privacy Policy. Shared by the full pages
// (/terms, /privacy) and the in-place dialog on Register.

export const LEGAL_UPDATED = 'November 2026'

export const TERMS_SECTIONS = [
  {
    heading: '1. Acceptance of these terms',
    body: [
      'By creating an account or using DID, you agree to these Terms of Use. If you don’t agree, please don’t use the app.',
      'DID is intended for business use — buying, selling, hiring, offering services or job work, and similar commercial activity.'
    ]
  },
  {
    heading: '2. What DID is',
    body: [
      'DID is a listing and enquiry platform. It lets businesses post and browse machinery, tools, scrap, and industrial property; find or offer repair services, job work, and jobs; find or offer packers & movers, business services, and investment connections.',
      'DID does not itself buy, sell, hire, lend, invest, or provide any of these services. It is not a party to any deal, payment, or agreement made between users — it only helps people find each other.'
    ]
  },
  {
    heading: '3. Your account',
    body: [
      'One account covers everything — there’s no separate buyer, seller, or provider account type. You can enable extra capabilities (offering repair services, job work, lifting services, business services, becoming an investor, or a job seeker) from your Profile at any time.',
      'You’re responsible for keeping your account credentials secure and for all activity that happens under your account. Give accurate information about your business when you register or set up a profile.'
    ]
  },
  {
    heading: '4. Listings, requirements, and profiles',
    body: [
      'You’re responsible for everything you post — listings, requirements, job posts, capability profiles, and any photos or descriptions. Make sure it’s accurate, that you have the right to sell or offer whatever you’re posting, and that it isn’t illegal, stolen, counterfeit, or otherwise prohibited.',
      'Don’t post anything misleading, and keep your listings up to date — remove or mark as inactive anything that’s no longer available.'
    ]
  },
  {
    heading: '5. Contacting other users',
    body: [
      'Enquiries are how you reach other users on DID. Use them to ask genuine questions or make genuine offers — not to spam, harass, or send unrelated marketing.',
      'Any conversation, price, deal, or agreement you reach with another user happens directly between you and them. DID isn’t involved in that deal and doesn’t guarantee either side will follow through.'
    ]
  },
  {
    heading: '6. No verification, no guarantee',
    body: [
      'DID does not verify the identity, credentials, licenses, or qualifications of any user, and does not verify that listings, requirements, or profiles are accurate or genuine. It does not give business, legal, financial, or investment advice.',
      'Do your own checks before agreeing to anything, paying anyone, or committing to a deal — especially for services, job work, and investment connections, where DID has no way to confirm who you’re dealing with.'
    ]
  },
  {
    heading: '7. Things you shouldn’t do',
    body: [
      'Don’t use DID for anything illegal, to impersonate someone else, to scrape or copy data from the app, to post false information, or to try to bypass or interfere with how the app works.'
    ]
  },
  {
    heading: '8. Content removal and account action',
    body: [
      'We can remove a listing, requirement, or profile, or suspend or close an account, if we reasonably believe it breaks these terms or puts other users at risk.'
    ]
  },
  {
    heading: '9. No liability for deals between users',
    body: [
      'DID is provided “as is.” We don’t guarantee the app will always be available or error-free, and we aren’t liable for losses arising from a deal, payment, or interaction you have with another user — those are between you and them.'
    ]
  },
  {
    heading: '10. Changes to these terms',
    body: [
      'We may update these terms as the app changes. If we make a material change, we’ll do our best to let you know inside the app.'
    ]
  },
  {
    heading: '11. Contact',
    body: [
      'Questions about these terms? Reach us from the Help section in the app.'
    ]
  }
]

export const PRIVACY_SECTIONS = [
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

export const LEGAL_DOCS = {
  terms: { title: 'Terms of Use', sections: TERMS_SECTIONS },
  privacy: { title: 'Privacy Policy', sections: PRIVACY_SECTIONS }
}
