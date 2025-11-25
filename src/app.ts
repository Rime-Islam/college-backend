import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import router from './route';

import cookieParser from "cookie-parser";

const app: Application = express();

const corsOptions = {
  origin: [
    'https://youngcast.classicecommerce.com',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3001',
  ],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/', router);

app.get('/', (req: Request, res: Response) => {
  res.send('Working  successfully');
});

// global error handler
// app.use(globalErrorHandler);


// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.status_code || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Optionally shut down the server gracefully
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  // Optionally shut down the server gracefully
});

export default app;
