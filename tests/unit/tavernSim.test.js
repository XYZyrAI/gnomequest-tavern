import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { TavernSimulator } from '../../src/simulator/tavernSim.js'

const PATRON = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5'
const BUILDER = 'g1us8428u2a5satrlxzagqqa5m6vmuze025anjlj'

describe('TavernSimulator (Mirrors realms/tavern/tavern.gno)', () => {
  it('enforces escrow lock, claim, proof, payout, XP award, and GnoWeb Render', () => {
    const sim = new TavernSimulator({ chainHeight: 1000 })
    sim.creditAccount(PATRON, 5_000_000)

    const q = sim.postQuest({
      caller: PATRON,
      sendUgnot: 2_500_000,
      title: 'GnoWeb RSS Feed',
      description: 'Atom feed renderer',
      tags: 'gnoweb',
      deadlineHeight: 1100
    })
    assert.equal(q.status, 'OPEN')
    assert.equal(sim.escrowBalanceUgnot, 2_500_000)
    assert.equal(sim.getBalance(PATRON), 2_500_000)

    assert.throws(() => sim.claimQuest({ caller: PATRON, questID: q.id }), /patron cannot claim own quest/)
    sim.claimQuest({ caller: BUILDER, questID: q.id, pitch: 'Shipping today' })
    assert.throws(() => sim.cancelExpiredQuest({ caller: PATRON, questID: q.id }), /before deadline/)

    sim.submitProof({ caller: BUILDER, questID: q.id, repoURL: 'https://github.com/ex/repo', commitHash: 'abc123' })
    sim.approveAndPayout({ caller: PATRON, questID: q.id })

    assert.equal(sim.escrowBalanceUgnot, 0)
    assert.equal(sim.getBalance(BUILDER), 2_500_000)
    assert.ok(sim.getQuestSummary(q.id).includes('status=PAID'))
    assert.ok(sim.getReputation(BUILDER).includes('completed=1|earned=2500000|xp=350'))
    assert.ok(sim.render('').includes('GnoWeb RSS Feed'))
    assert.ok(sim.render('leaderboard').includes(BUILDER))
  })

  it('refunds patron on cancellation when open or expired', () => {
    const sim = new TavernSimulator({ chainHeight: 1000 })
    sim.creditAccount(PATRON, 1_000_000)
    const q = sim.postQuest({ caller: PATRON, sendUgnot: 1_000_000, title: 'Docs', deadlineHeight: 1010 })
    sim.cancelExpiredQuest({ caller: PATRON, questID: q.id })
    assert.equal(sim.escrowBalanceUgnot, 0)
    assert.equal(sim.getBalance(PATRON), 1_000_000)
    assert.ok(sim.getQuestSummary(q.id).includes('status=CANCELLED'))
  })
})
