
import { Response, NextFunction } from "express";
import { Op } from "sequelize";

import User from "../models/User";
import { AuthRequest } from "../middleware/auth";

export async function searchUsers(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const search = String(req.query.search || "").trim();

    const where: any = {
      id: {
        [Op.ne]: req.userId,
      },
    };

    // Search by username or email
    if (search) {
      where[Op.or] = [
        {
          username: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          email: {
            [Op.like]: `%${search}%`,
          },
        },
      ];
    }

    const users = await User.findAll({
      where,

      attributes: [
        "id",
        "username",
        "email",
        "profileImage",
        "isOnline",
        "lastSeen",
      ],

      order: [
        ["isOnline", "DESC"],
        ["username", "ASC"],
      ],

      limit: 100,
    });

    const formattedUsers = users.map((user) => ({
      _id: String(user.id),
      username: user.username,
      email: user.email,
      profileImage: user.profileImage,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen
        ? user.lastSeen.toISOString()
        : null,
    }));

    return res.status(200).json({
      success: true,
      message: "Registered users fetched successfully",
      users: formattedUsers,
      total: formattedUsers.length,
      onlineCount: formattedUsers.filter(
        (user) => user.isOnline
      ).length,
    });
  } catch (error) {
    console.error("[REGISTERED USERS ERROR]", error);

    return next(error);
  }
}
