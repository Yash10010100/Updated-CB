import { User } from "../models/user.model.js"
import jwt from "jsonwebtoken"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { USER_ROLES_ENUM } from "../constants.js"

export const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "")

    if (!token) {
        throw new ApiError(401, "No token provided")
    }

    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

        if (!user) {
            throw new ApiError(401, "Unauthorized")
        }

        req.user = user

        next()
    } catch (error) {
        if (error instanceof ApiError) {
            throw error
        }
        else if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            throw new ApiError(401, "Invalid or Expired access token")
        }
        throw new ApiError(500, "Something went wrong, please try again")
    }
})

export const isOrganizer = (req, res, next) => {
    if (req.user.role !== USER_ROLES_ENUM.ORGANIZER) {
        throw new ApiError(403, "Only organizers can access this resource")
    }
    next()
}

export const isStudent = (req, res, next) => {
    if (req.user.role !== USER_ROLES_ENUM.STUDENT) {
        throw new ApiError(403, "Only students can access this resource")
    }
    next()
}

export const isAdmin = (req, res, next) => {
    if (req.user.role !== USER_ROLES_ENUM.ADMIN) {
        throw new ApiError(403, "Only admins can access this resource")
    }
    next()
}

export const isUserVerified = (req, res, next) => {
    if (!req.user.isEmailVerified) {
        throw new ApiError(403, "Email not verified")
    }
    next()
}