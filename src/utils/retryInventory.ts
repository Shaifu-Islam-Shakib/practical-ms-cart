import redis from '../redis.ts'
import { tryValidateAndSchedule } from '../controller/addToCart.ts'
const handleRetryInventory = async (key: string) => {
  try {
    if (!key.startsWith('retry:inventory')) return
    const [, , cartSessionId, productId] = key.split(':')
    if (!cartSessionId || !productId) return;
    const payloadJson = await redis.get(key)
    if (!payloadJson) return
    const parsedJsonPayload = JSON.parse(payloadJson)
    console.log('parsedJsonPayload :',parsedJsonPayload);
    await redis.del(key)
    //call the tryValidateAndSchedule
    await tryValidateAndSchedule(parsedJsonPayload)


  } catch (err) {
    console.log('Error:', err);

  }

}
export default handleRetryInventory 