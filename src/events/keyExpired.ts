import { Redis } from 'ioredis';
import { REDIS_HOST, REDIS_PORT } from '../config.ts'
import clearCart from '../services/clearCart.ts'
import handleRetryInventory from '../utils/retryInventory.ts'
const redis = new Redis({
  port: REDIS_PORT,
  host: REDIS_HOST // Redis host
})
const CHANNEL_KEY = '__keyevent@0__:expired';
redis.config('SET', 'notify-keyspace-events', 'Ex')
redis.subscribe(CHANNEL_KEY)
redis.on('message', async (channel, message) => {
  if (channel === CHANNEL_KEY) {
    const key = message.split(':')[1]
    if(!key) return
    clearCart(key)
  }
  if(message.startsWith('retry:inventory')){
    await handleRetryInventory(message)
  }
})
export default redis