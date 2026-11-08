import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { anonClient, serviceRoleClient, signInClient } from './helpers/clients.js'
import { testUsers } from './helpers/testUsers.js'
import { ready } from './helpers/ready.js'
import { testTitle } from '../e2e/helpers/testData.js'

describe.skipIf(!ready)('enquiries RLS', () => {
  let user1, user2, admin, categoryId, listingId, enquiryId

  beforeAll(async () => {
    user1 = await signInClient(testUsers.primary.email, testUsers.primary.password)
    user2 = await signInClient(testUsers.secondary.email, testUsers.secondary.password)
    admin = serviceRoleClient()

    const { data: categories, error } = await user1.client
      .from('machine_categories')
      .select('id')
      .limit(1)
    if (error || !categories?.length) {
      throw new Error('RLS test setup: no machine_categories row found to reference')
    }
    categoryId = categories[0].id

    const { data: listing, error: listingError } = await user1.client
      .from('marketplace_listings')
      .insert({
        profile_id: user1.userId,
        machine_category_id: categoryId,
        intent: 'SELL',
        title: testTitle('rls-enquiry-target'),
        status: 'ACTIVE',
      })
      .select()
      .single()
    if (listingError) throw listingError
    listingId = listing.id

    const { data: enquiry, error: enquiryError } = await user2.client
      .from('enquiries')
      .insert({
        from_profile_id: user2.userId,
        to_profile_id: user1.userId,
        marketplace_listing_id: listingId,
        message: testTitle('rls-enquiry'),
      })
      .select()
      .single()
    if (enquiryError) throw enquiryError
    enquiryId = enquiry.id
  })

  afterAll(async () => {
    if (enquiryId) await admin.from('enquiries').delete().eq('id', enquiryId)
    if (listingId) await admin.from('marketplace_listings').delete().eq('id', listingId)
  })

  it('blocks impersonating another user as the sender', async () => {
    const { error } = await user1.client.from('enquiries').insert({
      from_profile_id: user2.userId,
      to_profile_id: user1.userId,
      marketplace_listing_id: listingId,
      message: 'impersonated',
    })
    expect(error).not.toBeNull()
  })

  it('lets both sender and recipient view the enquiry', async () => {
    const { data: asSender } = await user2.client.from('enquiries').select('id').eq('id', enquiryId)
    expect(asSender).toHaveLength(1)

    const { data: asRecipient } = await user1.client.from('enquiries').select('id').eq('id', enquiryId)
    expect(asRecipient).toHaveLength(1)
  })

  it('blocks anonymous reads', async () => {
    const anon = anonClient()
    const { data, error } = await anon.from('enquiries').select('id').eq('id', enquiryId)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('lets the recipient mark it read but blocks the sender from updating it', async () => {
    const { data: senderAttempt, error: senderError } = await user2.client
      .from('enquiries')
      .update({ is_read: true })
      .eq('id', enquiryId)
      .select()
    expect(senderError).toBeNull()
    expect(senderAttempt).toEqual([])

    const { error } = await user1.client.from('enquiries').update({ is_read: true }).eq('id', enquiryId)
    expect(error).toBeNull()

    const { data: check } = await admin.from('enquiries').select('is_read').eq('id', enquiryId).single()
    expect(check.is_read).toBe(true)
  })
})

describe.skipIf(!ready)('enquiries chk_exactly_one_reference', () => {
  let user1, user2, admin

  beforeAll(async () => {
    user1 = await signInClient(testUsers.primary.email, testUsers.primary.password)
    user2 = await signInClient(testUsers.secondary.email, testUsers.secondary.password)
    admin = serviceRoleClient()
  })

  it('rejects an enquiry with no reference column set', async () => {
    const { error } = await user2.client.from('enquiries').insert({
      from_profile_id: user2.userId,
      to_profile_id: user1.userId,
      message: testTitle('rls-enquiry-no-reference'),
    })
    expect(error).not.toBeNull()
    expect(error.message).toMatch(/chk_exactly_one_reference/)
  })

  it('rejects an enquiry with two reference columns set', async () => {
    const { data: bsRequirement, error: bsError } = await user1.client
      .from('business_service_requirements')
      .insert({
        profile_id: user1.userId,
        service_type: 'Audit',
        title: testTitle('rls-enquiry-two-refs-bs-requirement'),
      })
      .select()
      .single()
    expect(bsError).toBeNull()

    const { data: fundingRequirement, error: frError } = await user1.client
      .from('funding_requirements')
      .insert({
        profile_id: user1.userId,
        title: testTitle('rls-enquiry-two-refs-funding-requirement'),
      })
      .select()
      .single()
    expect(frError).toBeNull()

    const { error } = await user2.client.from('enquiries').insert({
      from_profile_id: user2.userId,
      to_profile_id: user1.userId,
      business_service_requirement_id: bsRequirement.id,
      funding_requirement_id: fundingRequirement.id,
      message: testTitle('rls-enquiry-two-references'),
    })
    expect(error).not.toBeNull()
    expect(error.message).toMatch(/chk_exactly_one_reference/)

    await admin.from('business_service_requirements').delete().eq('id', bsRequirement.id)
    await admin.from('funding_requirements').delete().eq('id', fundingRequirement.id)
  })

  const NEW_REFERENCE_SURFACES = [
    {
      label: 'business_service_requirement_id',
      setup: async (ownerId) => {
        const { data, error } = await user1.client
          .from('business_service_requirements')
          .insert({ profile_id: ownerId, service_type: 'Audit', title: testTitle('rls-enquiry-bs-requirement') })
          .select()
          .single()
        if (error) throw error
        return { table: 'business_service_requirements', id: data.id }
      },
    },
    {
      label: 'business_service_capability_profile_id',
      setup: async (ownerId) => {
        const { data, error } = await user1.client
          .from('business_service_capabilities')
          .insert({ profile_id: ownerId, title: testTitle('rls-enquiry-bs-capability'), service_types: ['Audit'] })
          .select()
          .single()
        if (error) throw error
        return { table: 'business_service_capabilities', id: data.profile_id, idColumn: 'profile_id' }
      },
    },
    {
      label: 'funding_requirement_id',
      setup: async (ownerId) => {
        const { data, error } = await user1.client
          .from('funding_requirements')
          .insert({ profile_id: ownerId, title: testTitle('rls-enquiry-funding-requirement') })
          .select()
          .single()
        if (error) throw error
        return { table: 'funding_requirements', id: data.id }
      },
    },
    {
      label: 'investor_capability_profile_id',
      setup: async (ownerId) => {
        const { data, error } = await user1.client
          .from('investor_capabilities')
          .insert({ profile_id: ownerId, title: testTitle('rls-enquiry-investor-capability'), sectors: ['Manufacturing'] })
          .select()
          .single()
        if (error) throw error
        return { table: 'investor_capabilities', id: data.profile_id, idColumn: 'profile_id' }
      },
    },
  ]

  for (const { label, setup } of NEW_REFERENCE_SURFACES) {
    it(`accepts an enquiry with exactly one reference: ${label}`, async () => {
      const target = await setup(user1.userId)

      const { data, error } = await user2.client
        .from('enquiries')
        .insert({
          from_profile_id: user2.userId,
          to_profile_id: user1.userId,
          [label]: target.id,
          message: testTitle(`rls-enquiry-${label}`),
        })
        .select()
        .single()
      expect(error).toBeNull()

      await admin.from('enquiries').delete().eq('id', data.id)
      await admin.from(target.table).delete().eq(target.idColumn || 'id', target.id)
    })
  }
})
