import { GnoRpcClient } from '../src/gno/rpcClient.js'
import { createTavernHandler } from '../src/server/app.js'

const config = {
  rpcUrl: process.env.GNO_RPC_URL || 'https://rpc.gno.land',
  chainId: process.env.GNO_CHAIN_ID || 'gnoland-1',
  realmPath: process.env.GNO_REALM_PATH || 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern'
}

const gnoRpcClient = new GnoRpcClient({
  rpcUrl: config.rpcUrl,
  realmPath: config.realmPath
})

export default createTavernHandler({ config, gnoRpcClient })