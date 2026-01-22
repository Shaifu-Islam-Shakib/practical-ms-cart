import {z} from 'zod'
export const CreateCartDTOSchema = z.object({
  productId:z.string(),
  inventoryId:z.string(),
  quantity:z.number()
})
