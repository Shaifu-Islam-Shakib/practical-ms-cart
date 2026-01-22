import { Request, Response, NextFunction } from 'express'
import redis from '../redis.ts'
const getMyCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cartSessionId = (req.headers['x-cart-session-id'] as string) || null
    if (!cartSessionId) {
      return res.status(200).json({
        data: []
      })
    }
    //check is session id is expired
    const session = await redis.exists(`session:${cartSessionId}`)
    if (!session) {
      await redis.del(`cart:${cartSessionId}`)
      return res.status(200).json({
        data: []
      })
    }

    const items = await redis.hgetall(`cart:${cartSessionId}`)
    if (Object.keys(items).length == 0) {
      return res.status(200).json({
        data: []
      })
    }
    const formatedData = Object.keys(items).map(key => {
      const { inventoryId, quantity } = JSON.parse(items[key]) as {
        inventoryId: string,
        quantity: number
      };
      console.log(key);
      return {
        inventoryId,
        quantity,
        productId: key
      }
    })
    return res.status(200).json({
      data: formatedData
    })
  } catch (err) {
    next(err)

  }
}
export default getMyCart