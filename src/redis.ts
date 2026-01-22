import { Redis } from 'ioredis';
import { REDIS_HOST, REDIS_PORT } from './config.ts'

const redis = new Redis({
  port: REDIS_PORT,
  host: REDIS_HOST, // Redis host
  enableOfflineQueue: false,
  retryStrategy: (times) => Math.min(times * 50, 2000),
})

export default redis