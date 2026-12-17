// Pure policy. No customer objects, outcomes, buyer labels or future observations.
export function createGate(policy) {
  const instruments = new Map()
  const devices = new Map()
  const committed = new Map()
  function observe(index, token, account) {
    if (!index.has(token)) index.set(token, new Set())
    const accounts = index.get(token)
    accounts.add(account)
    return accounts.size
  }
  return {
    observe({account, instrument, device, browseSeconds, edits}) {
      const payCount = observe(instruments, instrument, account)
      const deviceCount = observe(devices, device, account)
      const reasons = []
      if (payCount > 1) reasons.push('Payment token shared across accounts')
      if (deviceCount > 2) reasons.push('Device shared by three or more accounts')
      if (browseSeconds <= 2 && !edits) reasons.push('Short session without selection changes')
      const verify = policy.review && reasons.length >= 2
      return {action:verify ? 'verify' : 'admit', reasons, payCount, deviceCount}
    },
    // A hold consumes the allowance until release. Paid seats stay charged.
    reserve({instrument, size}) {
      const before = committed.get(instrument) || 0
      if (policy.limit && before + size > 4) return false
      committed.set(instrument, before + size)
      return true
    },
    release({instrument, size}) {
      const next = committed.get(instrument) - size
      if (!(next >= 0)) throw Error('Unknown reservation')
      committed.set(instrument, next)
    }
  }
}
