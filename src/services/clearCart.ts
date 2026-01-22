import redis from '../redis.ts'
import { INVENTORY_URL } from '../config.ts'
import axios from 'axios'
const clearCart = async (sessionId: string) => {

  try {

    const data = await redis.hgetall(`cart:${sessionId}`)
    if (Object.keys(data).length === 0) {
      return
    }
    const items = Object.keys(data).map(key => {
      const { inventoryId, quantity } = JSON.parse(data[key]) as {
        inventoryId: string,
        quantity: number
      }
      return {
        inventoryId,
        quantity,
        productId: key
      }
    })
    //release the product quantity
    const response = items.map(item => {
      return axios.patch(`${INVENTORY_URL}/inventories/${item.inventoryId}`, {
        quantity: item.quantity,
        actionType: 'in'
      })
    })
    Promise.all(response)

    // clear the cart 
    await redis.del(`cart:${sessionId}`)
  } catch (err) {
    console.log('Error:', err);

  }

}
export default clearCart