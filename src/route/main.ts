import express from 'express'
import cartRoute from './cartRoute.ts'
const router = express.Router()
router.use('/cart',cartRoute)
export default router