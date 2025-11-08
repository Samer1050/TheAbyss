import { Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";

const validateToken = (req: Request, res: Response, next: NextFunction) => {
 const accessToken = req.header("accessToken");
 if (!accessToken) {
  return res.json({ error: "user not logged in!" });
 }

 try {
  const validToken = verify(accessToken, "importantsecret");
  (req as any).user = validToken;
  if (validToken) {
   return next();
  }
 } catch (err) {
  return res.json({ error: err });
 }
};

export { validateToken };