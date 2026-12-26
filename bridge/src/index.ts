import { createBridgeServer } from './server.js'
const bridge = createBridgeServer({ port: Number(process.env.PORT ?? 8787) })
bridge.server.once('listening', () => { const address = bridge.server.address(); console.log(`SuperAI bridge listening on ${typeof address === 'object' && address ? address.address + ':' + address.port : address}`) })
