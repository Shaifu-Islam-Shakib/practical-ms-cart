import express from 'express'
import * as cartController from '../controller/index.ts'
const router = express.Router()

//get my cart 
router.route('/my-cart')
.get(cartController.getMyCart)
router.route('/add-to-cart')
.post(cartController.addToCart)

export default router