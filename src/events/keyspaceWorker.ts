import { Redis } from 'ioredis';
import { REDIS_HOST, REDIS_PORT } from '../config.ts'
import handleRetryInventory from '../utils/retryInventory.ts'
const subscriber = new Redis({
  port: REDIS_PORT,
  host: REDIS_HOST // Redis host
})
const CHANNEL_KEY = '__keyevent@0__:expired';
subscriber.config('SET', 'notify-keyspace-events', 'Ex')
subscriber.subscribe(CHANNEL_KEY)
subscriber.on('message', async (channel, message) => {
  console.log('from keyspace worker',message);

  if (message.startsWith('retry:inventory')) {
    await handleRetryInventory(message)
  }
})
subscriber.on('error', (err) => {
  console.error('Keyspace subscriber error:', err);
});
export default subscriber