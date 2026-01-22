import { Request, Response, NextFunction } from 'express'
import axios from 'axios'
import { v4 as uuidV4 } from 'uuid'
import { CreateCartDTOSchema } from "../zod/schemas.ts"
import { BadRequestError } from '../utils/error.ts'
import { REDIS_TTL, INVENTORY_URL } from '../config.ts'
import redis from '../redis.ts'
const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {

    const parsedBody = CreateCartDTOSchema.safeParse(req.body)

    if (!parsedBody.success) {
      return res.status(400).json({
        status: 'failed',
        message: parsedBody.error.issues.map(issue => issue.message)
      })
    }
    // get cart session id
    let cartSessionId = (req.headers['x-cart-session-id'] as string) || null

    if (cartSessionId) {
      //check if cart session id is expired
      const isExist = await redis.exists(`session:${cartSessionId}`)

      if (!isExist) {

        cartSessionId = null
      }
    }

    if (!cartSessionId) {
      cartSessionId = uuidV4()

      //save to the redis 
      await redis.setex(`session:${cartSessionId}`, REDIS_TTL, cartSessionId)
      // save to the header 
      res.setHeader('x-cart-session-id', cartSessionId)
    }
    const { data } = await axios.patch(`${INVENTORY_URL}/inventories/${parsedBody.data.inventoryId}`, {
      quantity: parsedBody.data.quantity,
      actionType: 'out'
    })
    // add to cart 
    await redis.hset(`cart:${cartSessionId}`, parsedBody.data.productId, JSON.stringify({
      inventoryId: parsedBody.data.inventoryId,
      quantity: parsedBody.data.quantity,

    }))
    /*  await tryValidateAndSchedule({
        cartSessionId,
        productId: parsedBody.data.productId,
        inventoryId: parsedBody.data.inventoryId,
        quantity: parsedBody.data.quantity,
        attepmt: 1
      })*/
    return res.status(200).json({
      message: ' Item add to the cart successfully',
      sessionId: cartSessionId
    })

  } catch (err) {
    next(err)

  }
}


export async function tryValidateAndSchedule(payload: any) {
  const { inventoryId, productId, attempt, quantity, cartSessionId } = payload
  try {
    //check inventory if product is available
    const { data } = await axios.get(`${INVENTORY_URL}/inventories/${inventoryId}`, {
      timeout: 10000
    })
    const status = data.quantity > quantity ? 'available' : 'out of stock'
    await redis.hset(`cart:${cartSessionId}`, productId, JSON.stringify({
      inventoryId, quantity, status
    }))
  } catch (err) {
    if (attempt < 6) {
      const nextAttempt = attempt + 1
      const delaySeconds = Math.pow(2, attempt - 1) + 3
      const newKey = `retry:inventory:${cartSessionId}:${productId}`
      await redis.setex(newKey, delaySeconds, JSON.stringify({ ...payload, attempt: nextAttempt }))
    } else {
      // Final failure
      await redis.hset(`cart:${cartSessionId}`, productId, JSON.stringify({
        ...payload,
        status: 'validation_failed',
        message: 'Unable to verify availability. Please try again later.',
      }));
    }

  }
}
export default addToCart