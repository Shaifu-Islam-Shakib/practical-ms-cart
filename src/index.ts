import morgan from 'morgan';
import cors from 'cors';
import express, { Request, Response, NextFunction } from 'express'
import { CustomError } from './utils/error.ts'
import dotenv from 'dotenv'
import mainRoute from './route/main.ts'
import './events/keyExpired.ts'
//import './events/keyspaceWorker.ts'
dotenv.config({ path: '.env' })
const app = express()
app.use(express.json())
app.use(morgan('dev'))
app.use(express.urlencoded({ extended: true }));
app.use(mainRoute)





app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof CustomError) {
    // Operational, trusted error: send message to client
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    });
  }

  // Programming or unknown errors: don't leak error details
  console.error('ERROR 💥', err);
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong!'
  });
});
const port = process.env.PORT || 4006
const service = process.env.SERVICE_NAME
app.listen(port, () => {
  console.log(`${service} running at ${port}`);
})




