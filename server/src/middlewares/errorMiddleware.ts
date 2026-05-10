import { NextFunction, Request, Response } from 'express';

export const errorMiddleware = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  console.error(error);
  res.status(500).json({
    message: error.message || '服务器内部错误',
  });
};
