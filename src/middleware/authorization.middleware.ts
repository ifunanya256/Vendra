import { Request, Response, NextFunction } from "express";
import { AppError } from "../global/error";

export const authorizationMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
    console.log("authorization reached, role:", req.user?.role)
  if (req.user?.role !== "admin") {
    return next(
      AppError.forbidden({
        message: "You are not authorized to perform this action",
      }),
    );
  }

  next();
};