
import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  UniqueConstraintError,
  ValidationError,
} from "sequelize";

import User from "../models/User";
import { AuthRequest } from "../middleware/auth";

function createToken(userId: number): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing from environment configuration");
  }

  return jwt.sign(
    { userId },
    secret,
    { expiresIn: "15m" }
  );
}

function logAuthError(action: string, error: unknown): void {
  console.error(`\n[AUTH ${action} ERROR]`);
  console.error("Time:", new Date().toISOString());

  if (error instanceof Error) {
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Stack:\n", error.stack);

    const dbError = error as Error & {
      original?: {
        code?: string;
        sqlMessage?: string;
      };
    };

    if (dbError.original?.code) {
      console.error("Database code:", dbError.original.code);
    }

    if (dbError.original?.sqlMessage) {
      console.error("Database message:", dbError.original.sqlMessage);
    }
  } else {
    console.error(error);
  }

  console.error("--------------------------------\n");
}

// REGISTER
export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.log("[AUTH REGISTER] Request received");

  try {
    const { username, email, password } = req.body ?? {};

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      console.warn("[AUTH REGISTER] Validation failed");

      return res.status(400).json({
        success: false,
        message:
          "Username, valid email and password (8+ characters) are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    console.log(
      `[AUTH REGISTER] Checking email: ${normalizedEmail}`
    );

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      console.warn("[AUTH REGISTER] Duplicate email");

      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    console.log("[AUTH REGISTER] Hashing password");

    const passwordHash = await bcrypt.hash(password, 12);

    console.log("[AUTH REGISTER] Creating user");

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
    });

    console.log(
      `[AUTH REGISTER] User created successfully. ID: ${user.id}`
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      accessToken: createToken(user.id),
      user: {
        _id: String(user.id),
        username: user.username,
        email: user.email,
      },
    });

  } catch (error) {
    logAuthError("REGISTER", error);

    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered",
      });
    }

    if (error instanceof ValidationError) {
      return res.status(400).json({
        success: false,
        message: error.errors.map(item => item.message).join(", "),
      });
    }

    return next(error);
  }
}

// LOGIN
export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.log("[AUTH LOGIN] Request received");

  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      console.warn("[AUTH LOGIN] Invalid credentials");

      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    console.log(
      `[AUTH LOGIN] Login successful. ID: ${user.id}`
    );

    return res.json({
      success: true,
      accessToken: createToken(user.id),
      user: {
        _id: String(user.id),
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
      },
    });

  } catch (error) {
    logAuthError("LOGIN", error);
    return next(error);
  }
}

// GET LOGGED-IN USER
export async function me(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await User.findByPk(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user: {
        _id: String(user.id),
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        isOnline: user.isOnline,
      },
    });

  } catch (error) {
    logAuthError("ME", error);
    return next(error);
  }
}
