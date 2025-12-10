import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export const generateToken = (payload, expiresIn = "1d") =>
  jwt.sign(payload, JWT_SECRET, { expiresIn });
