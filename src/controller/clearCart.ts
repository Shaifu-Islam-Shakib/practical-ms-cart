import { Request, Response, NextFunction } from 'express'
import redis from "../redis.ts"

const clearCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessionId = req.headers['x-cart-session-id'] || null
    if (!sessionId) {
      return res.status(200).json({
        message: 'Cart is empty'
      })
    }
    //check is sessionid is exist in redis 
    const isExist = await redis.exists(`session:${sessionId}`)
    if (!isExist) {
      delete req.headers['x-cart-session-id']
      return res.status(200).json({
        message: 'Cart is empty'
      })
    }
    
    // delete cart item from redis 
    await redis.del(`cart:${sessionId}`)
    //delete session id from redis
    await redis.del(`session:${sessionId}`)
    delete req.headers['x-cart-session-id']
    
    return res.status(200).json({
      message:'Clear the cart succeasfully'
    })
  } catch (err) {
    console.error('Error:', err);
    next(err)

  }
}
export default clearCart;