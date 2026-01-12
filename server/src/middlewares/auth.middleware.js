import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asynchandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";

export const verifyUser = asynchandler(async (req, res, next) => {
  try {
    let token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Unauthorized request - No token provided");
    }

    jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET,
      async (err, decoded) => {
        if (err) {
          if (err.name === "TokenExpiredError") {
            return next(new ApiError(401, "Access token expired. Login again."));
          }
          return next(new ApiError(401, "Invalid token"));
        }

        const user = await User.findById(decoded?._id).select(
          "-password -refreshToken"
        );

        if (!user) {
          throw new ApiError(401, "User not found from token");
        }

        req.user = user;
        next();
      }
    );
  } catch (error) {
    next(new ApiError(401, error?.message || "Invalid access token"));
  }
});
