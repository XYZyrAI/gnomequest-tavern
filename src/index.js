import { GnoRpcClient } from './gno/rpcClient.js'
import { createTavernServer } from './server/app.js'

const config = {
  port: Number.parseInt(process.env.PORT || '3060', 10),
  host: process.env.HOST || '127.0.0.1',
  rpcUrl: process.env.GNO_RPC_URL || 'https://rpc.gno.land',
  chainId: process.env.GNO_CHAIN_ID || 'gnoland-1',
  realmPath: process.env.GNO_REALM_PATH || 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern'
}

const gnoRpcClient = new GnoRpcClient({
  rpcUrl: config.rpcUrl,
  realmPath: config.realmPath
})

const server = createTavernServer({ config, gnoRpcClient })
server.listen(config.port, config.host, () => {
  console.log(`GnomeQuest Gno Companion listening on http://${config.host}:${config.port}`)
})
