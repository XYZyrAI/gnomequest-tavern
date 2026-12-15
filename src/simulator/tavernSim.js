import { isValidGnoAddress } from '../gno/rpcClient.js'

/**
 * Pure-JS state simulator mirroring `realms/tavern/tavern.gno` invariants,
 * escrow accounting, access control, and GnoWeb `Render(path)` output.
 */
export class TavernSimulator {
  constructor ({ chainHeight = 1000 } = {}) {
    this.chainHeight = chainHeight
    this.nextId = 1
    this.quests = new Map()
    this.profiles = new Map()
    this.escrowBalanceUgnot = 0
    this.balancesUgnot = new Map()
  }

  creditAccount (addr, ugnot) {
    this.balancesUgnot.set(addr, (this.balancesUgnot.get(addr) || 0) + ugnot)
  }

  getBalance (addr) {
    return this.balancesUgnot.get(addr) || 0
  }

  postQuest ({ caller, sendUgnot, title, description = '', tags = '', deadlineHeight }) {
    if (!isValidGnoAddress(caller)) throw new Error('invalid caller address')
    if (!Number.isInteger(sendUgnot) || sendUgnot <= 0) throw new Error('must attach positive ugnot reward')
    if (!String(title || '').trim()) throw new Error('quest title is required')
    if (deadlineHeight <= this.chainHeight) throw new Error('deadlineHeight must be in the future')
    if (this.getBalance(caller) < sendUgnot) throw new Error('insufficient ugnot balance')

    this.balancesUgnot.set(caller, this.getBalance(caller) - sendUgnot)
    this.escrowBalanceUgnot += sendUgnot

    const id = this.nextId++
    const quest = {
      id,
      patron: caller,
      title: String(title).trim(),
      description: String(description).trim(),
      tags: String(tags).trim(),
      rewardUgnot: sendUgnot,
      deadlineHeight,
      status: 'OPEN',
      builder: '',
      claimPitch: '',
      repoURL: '',
      commitHash: '',
      createdHeight: this.chainHeight
    }
    this.quests.set(id, quest)
    return quest
  }

  claimQuest ({ caller, questID, pitch = '' }) {
    const q = this._mustGetQuest(questID)
    if (q.status !== 'OPEN') throw new Error('quest is not open for claiming')
    if (this.chainHeight > q.deadlineHeight) throw new Error('quest deadline has passed')
    if (caller === q.patron) throw new Error('patron cannot claim own quest')
    q.builder = caller
    q.claimPitch = String(pitch).trim()
    q.status = 'CLAIMED'
    return q
  }

  submitProof ({ caller, questID, repoURL, commitHash }) {
    const q = this._mustGetQuest(questID)
    if (q.status !== 'CLAIMED') throw new Error('quest must be in CLAIMED state')
    if (caller !== q.builder) throw new Error('only assigned builder can submit proof')
    if (!String(repoURL || '').trim() || !String(commitHash || '').trim()) {
      throw new Error('repoURL and commitHash are required')
    }
    q.repoURL = String(repoURL).trim()
    q.commitHash = String(commitHash).trim()
    q.status = 'SUBMITTED'
    return q
  }

  approveAndPayout ({ caller, questID }) {
    const q = this._mustGetQuest(questID)
    if (q.status !== 'SUBMITTED') throw new Error('quest proof has not been submitted')
    if (caller !== q.patron) throw new Error('only quest patron can approve payout')

    this.escrowBalanceUgnot -= q.rewardUgnot
    this.creditAccount(q.builder, q.rewardUgnot)
    q.status = 'PAID'

    const prof = this.profiles.get(q.builder) || {
      address: q.builder,
      completedQuests: 0,
      totalEarned: 0,
      xp: 0
    }
    prof.completedQuests += 1
    prof.totalEarned += q.rewardUgnot
    prof.xp += 100 + Math.floor(q.rewardUgnot / 10_000)
    this.profiles.set(q.builder, prof)
    return q
  }

  cancelExpiredQuest ({ caller, questID }) {
    const q = this._mustGetQuest(questID)
    if (caller !== q.patron) throw new Error('only quest patron can cancel')
    if (q.status === 'CLAIMED' && this.chainHeight <= q.deadlineHeight) {
      throw new Error('cannot cancel active claimed quest before deadline')
    }
    if (q.status !== 'OPEN' && q.status !== 'CLAIMED') {
      throw new Error('quest cannot be cancelled in current status')
    }
    this.escrowBalanceUgnot -= q.rewardUgnot
    this.creditAccount(q.patron, q.rewardUgnot)
    q.status = 'CANCELLED'
    return q
  }

  getQuestSummary (questID) {
    const q = this._mustGetQuest(questID)
    return `id=${q.id}|status=${q.status}|reward=${q.rewardUgnot}|patron=${q.patron}|builder=${q.builder}|title=${q.title}`
  }

  getReputation (addr) {
    const p = this.profiles.get(addr)
    if (!p) return `address=${addr}|completed=0|earned=0|xp=0`
    return `address=${p.address}|completed=${p.completedQuests}|earned=${p.totalEarned}|xp=${p.xp}`
  }

  render (subPath = '') {
    const clean = String(subPath || '').replace(/^\/+|\/+$/g, '')
    if (!clean) {
      const rows = [...this.quests.values()]
        .reverse()
        .map((q) => `| [#${q.id}](/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern:quest/${q.id}) | ${q.title} | ${q.rewardUgnot} | ${q.status} | \`${q.patron}\` |`)
        .join('\n')
      return `# GnomeQuest — Gno.land Tavern Bounties\n\n| ID | Title | Reward (ugnot) | Status | Patron |\n| --- | --- | --- | --- | --- |\n${rows}`
    }
    if (clean === 'leaderboard') {
      const rows = [...this.profiles.values()]
        .map((p) => `| \`${p.address}\` | ${p.completedQuests} | ${p.totalEarned} | ${p.xp} |`)
        .join('\n')
      return `# GnomeQuest Guild Leaderboard\n\n| Builder | Quests | Total Earned (ugnot) | XP |\n| --- | --- | --- | --- |\n${rows}`
    }
    if (clean.startsWith('quest/')) {
      const id = Number.parseInt(clean.slice(6), 10)
      const q = this.quests.get(id)
      if (!q) return `# Quest #${id} Not Found\n`
      return `# Quest #${q.id}: ${q.title}\n\n- **Status:** ${q.status}\n- **Reward:** ${q.rewardUgnot} ugnot\n- **Patron:** \`${q.patron}\``
    }
    if (clean.startsWith('guild/')) {
      const addr = clean.slice(6)
      return `# Guild Profile: ${addr}\n\n${this.getReputation(addr)}\n`
    }
    return `# GnomeQuest Tavern\n\nUnknown path: \`${clean}\`\n`
  }

  _mustGetQuest (id) {
    const q = this.quests.get(Number(id))
    if (!q) throw new Error('quest not found')
    return q
  }
}
