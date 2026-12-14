import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET as string;
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET as string;

export const generateAccessToken = (data: {
  id: string;
  role: "user" | "admin" | "doctor";
}): string => {
  return jwt.sign({ id: data.id, role: data.role }, ACCESS_TOKEN_SECRET, {
    expiresIn: (process.env.ACCESS_TOKEN_EXPIRES_IN || "15m") as any,
  });
};

export const generateRefreshToken = (data: {
  id: string;
  role: "user" | "admin" | "doctor";
}): string => {
  return jwt.sign({ id: data.id, role: data.role }, REFRESH_TOKEN_SECRET, {
    expiresIn: "1d",
  });
};

export const verifyRefreshToken = (token: string): JwtPayload | null => {
  try {
    const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET) as JwtPayload;

    return decoded;
  } catch {
    return null;
  }
};

export const verifyAccessToken = (token: string): JwtPayload | null => {
  try {
    const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as JwtPayload;
    return decoded;
  } catch {
    return null;
  }
};

export const generateDoctorPasswordResetToken = (data: {
  id: string;
  email: string;
  pwdHash: string;
}): string => {
  const secret = process.env.PASSWORD_RESET_SECRET || ACCESS_TOKEN_SECRET;
  return jwt.sign(
    {
      id: data.id,
      email: data.email,
      role: "doctor",
      purpose: "doctor-password-reset",
      pwdHash: data.pwdHash,
    },
    secret,
    { expiresIn: "3h" }
  );
};

export const verifyDoctorPasswordResetToken = (
  token: string
): (JwtPayload & {
  id: string;
  email: string;
  role: string;
  purpose: string;
  pwdHash: string;
}) | null => {
  try {
    const secret = process.env.PASSWORD_RESET_SECRET || ACCESS_TOKEN_SECRET;
    const decoded = jwt.verify(token, secret) as JwtPayload & {
      id?: string;
      email?: string;
      role?: string;
      purpose?: string;
      pwdHash?: string;
    };

    if (
      decoded.role !== "doctor" ||
      decoded.purpose !== "doctor-password-reset" ||
      !decoded.id ||
      !decoded.email ||
      !decoded.pwdHash
    ) {
      return null;
    }

    return decoded as JwtPayload & {
      id: string;
      email: string;
      role: string;
      purpose: string;
      pwdHash: string;
    };
  } catch {
    return null;
  }
};
