import 'dotenv/config'







export const REDIS_HOST = process.env.REDIS_HOST ? process.env.REDIS_HOST : 'localhost';
export const REDIS_PORT = process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379
export const REDIS_TTL = process.env.REDIS_TTL
  ? parseInt(process.env.REDIS_TTL) : 60
export const INVENTORY_URL= process.env.INVENTORY_URL|| 'http://localhost:4004'