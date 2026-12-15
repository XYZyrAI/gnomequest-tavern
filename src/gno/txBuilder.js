import { isValidGnoAddress } from './rpcClient.js'

/**
 * Builds an Adena Wallet `DoContract` payload and `gnokey maketx call` CLI snippet
 * for invoking `gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern` entrypoints.
 */
export function buildTavernContractCall ({
  callerAddress,
  realmPath = 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern',
  chainId = 'gnoland-1',
  remote = 'https://rpc.gno.land:443',
  func,
  args = [],
  sendUgnot = 0,
  gasFee = '1000000ugnot',
  gasWanted = '5000000'
}) {
  if (callerAddress && !isValidGnoAddress(callerAddress)) {
    throw new Error(`Invalid Gno Bech32 address: ${callerAddress}`)
  }
  const allowedFuncs = new Set([
    'PostQuest',
    'ClaimQuest',
    'SubmitProof',
    'ApproveAndPayout',
    'CancelExpiredQuest'
  ])
  if (!allowedFuncs.has(func)) {
    throw new Error(`Unsupported tavern realm function: ${func}`)
  }

  const strArgs = args.map((a) => String(a))
  const sendAmount = Number(sendUgnot || 0)
  if (!Number.isInteger(sendAmount) || sendAmount < 0) {
    throw new Error('sendUgnot must be a non-negative integer')
  }
  const sendStr = sendAmount > 0 ? `${sendAmount}ugnot` : ''

  const adenaPayload = {
    messages: [
      {
        type: '/vm.m_call',
        value: {
          caller: callerAddress || '',
          send: sendStr,
          pkg_path: realmPath,
          func,
          args: strArgs
        }
      }
    ],
    gasFee: Number.parseInt(gasFee, 10) || 1_000_000,
    gasWanted: Number.parseInt(gasWanted, 10) || 5_000_000,
    memo: `GnomeQuest:${func}`
  }

  const argFlags = strArgs.map((a) => `--args ${JSON.stringify(a)}`).join(' ')
  const sendFlag = sendStr ? `--send ${sendStr} ` : ''
  const gnokeyCommand = `gnokey maketx call --pkgpath "${realmPath}" --func "${func}" ${argFlags} ${sendFlag}--gas-fee "${gasFee}" --gas-wanted "${gasWanted}" --broadcast --chainid "${chainId}" --remote "${remote}" <key_name>`.replace(/\s+/g, ' ').trim()

  return {
    adenaPayload,
    gnokeyCommand
  }
}
