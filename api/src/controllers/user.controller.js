import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto"
import {
    sendEmail,
    emailVerificationMailgenContent,
    forgotPasswordMailgenContent
} from "../services/mail.service.js";
import { USER_ROLES_ENUM } from "../constants.js";

const generateAccessAndRefreshToken = async (userId) => {
    const user = await User.findById(userId)

    if (!user) {
        throw new ApiError(404, `User not found`)
    }

    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    user.refreshToken = refreshToken

    await user.save({ validateBeforeSave: false })
    return { accessToken, refreshToken }
}

const registerUser = asyncHandler(async (req, res) => {
    const { role, fullname, email, username, password } = req.body

    if (
        [role, fullname, email, username, password].some((field) => (field?.trim() === ""))
    ) {
        throw new ApiError(400, "All fields are required")
    }

    if (role !== USER_ROLES_ENUM.STUDENT && role !== USER_ROLES_ENUM.ORGANIZER) {
        throw new ApiError(400, "Invalid user type")
    }

    const existedUser = await User.findOne({
        $or: [{ email }, { username }]
    })

    if (existedUser) {
        if (email === existedUser.email) {
            throw new ApiError(409, "User with same email already exists")
        } else {
            throw new ApiError(409, "User with same username already exists")
        }
    }

    const avatarLocalPath = req.files?.avatar?.[0]?.path

    let avatar;

    if (avatarLocalPath) {
        try {
            avatar = await uploadOnCloudinary(avatarLocalPath)
        } catch (error) {
            console.log("Error uploading avatar", error);
            throw new ApiError(500, "Failed to upload avatar")
        }
    }

    try {
        const user = await User.create({
            role,
            fullname,
            avatar: {
                url: avatar?.url,
                pid: avatar?.public_id
            },
            email,
            password,
            username
        })

        if (!user) {
            throw new ApiError(500, "Something went wrong while creating the account, please try again")
        }

        const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

        user.emailVerificationToken = hashedToken;
        user.emailVerificationExpiry = tokenExpiry;
        await user.save({ validateBeforeSave: false });

        sendEmail({
            email: user?.email,
            subject: "Verify your email",
            mailgenContent: emailVerificationMailgenContent(
                user.username,
                `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
                // `${process.env.CLIENT_URL}/api/v1/users/verify-email/${unHashedToken}`
            )
        })

        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
        )

        if (!createdUser) {
            throw new ApiError(500, "Something went wrong while creating the account. please try again");
        }

        return res
            .status(201)
            .json(
                new ApiResponse(
                    200,
                    null,
                    "Your account has been created and verification email has been sent to your email"
                )
            )
    } catch (error) {
        if (avatar) {
            await deleteFromCloudinary(avatar.public_id)
        }
        throw error
    }
})

const loginUser = asyncHandler(async (req, res) => {
    const { usernameoremail, password } = req.body

    if (!usernameoremail?.trim()) {
        throw new ApiError(400, "Username or email is required")
    }

    if (!password?.trim()) {
        throw new ApiError(400, "Password is required")
    }

    const user = await User.findOne({
        $or: [{ username: usernameoremail }, { email: usernameoremail }]
    })

    if (!user) {
        throw new ApiError(409, "User doesn't exist")
    }

    const isPasswordCorrect = await user.isPasswordCorrect(password)

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Incorrect password")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

    if (!loggedInUser) {
        throw new ApiError(500, "Something went wrong while logging in, please try again")
    }

    loggedInUser.avatar = loggedInUser?.avatar?.url

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, { maxAge: 1000 * 60 * 60 * 24 * 1, ...options })
        .cookie("refreshToken", refreshToken, { maxAge: 1000 * 60 * 60 * 24 * 10, ...options })
        .cookie("age", 1, { maxAge: 1000 * 60 * 60 * 24 * 10 })
        .json(new ApiResponse(
            200,
            {
                user: loggedInUser,
                accessToken,
                refreshToken
            },
            "User logged in successfully"))
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: ""
            }
        }
    )

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .clearCookie("age")
        .json(
            new ApiResponse(
                200,
                null,
                "User logged out successfully"
            )
        )
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.headers.authorization?.replace("Bearer ", "")

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is required")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )

        const user = await User.findById(decodedToken?._id).select("-password -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

        if (!user) {
            throw new ApiError(401, "Invalid refresh token")
        }

        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Invalid refresh token")
        }

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        }

        user.password = ""
        user.refreshToken = ""
        user.avatar = user.avatar?.url

        const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, { maxAge: 1000 * 60 * 60 * 24 * 1, ...options })
            .cookie("refreshToken", refreshToken, { maxAge: 1000 * 60 * 60 * 24 * 10, ...options })
            .cookie("age", 1, { maxAge: 1000 * 60 * 60 * 24 * 10 })
            .json(
                new ApiResponse(
                    200,
                    { user, accessToken, refreshToken },
                    "Access token refreshed successfully"
                )
            )
    } catch (error) {
        if (error instanceof ApiError) {
            throw error
        } else if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            throw new ApiError(400, "Invalid or Expired refresh token")
        }
        throw new ApiError(500, "Something went wrong while refreshing access token, please try again")
    }
})

const verifyEmail = asyncHandler(async (req, res) => {
    const { verificationToken } = req.params

    let hashedToken = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(489, "Token is invalid or expired");
    }

    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;
    user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false });

    return res
        .status(200)
        .redirect(`${process.env.CLIENT_URL}`)
        .json(
            new ApiResponse(
                200,
                { isEmailVerified: true },
                "Email is verified"
            )
        )
})

const resendEmailVerification = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(404, "User does not exists", []);
    }

    if (user.isEmailVerified) {
        throw new ApiError(409, "Email is already verified!");
    }

    const { unHashedToken, hashedToken, tokenExpiry } =
        user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    await sendEmail({
        email: user?.email,
        subject: "Verify your email",
        mailgenContent: emailVerificationMailgenContent(
            user.username,
            `${process.env.CLIENT_URL}/api/v1/users/verify-email/${unHashedToken}`
        ),
    });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Verification mail has been sent to your email"
            )
        );
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body

    const user = await User.findById(req.user._id)

    const isPasswodValid = await user.isPasswordCorrect(oldPassword)

    if (!isPasswodValid) {
        throw new ApiError(401, "Old password is incorrect")
    }

    user.password = newPassword

    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password updated successfully"
            )
        )
})

const forgotPasswordRequest = asyncHandler(async (req, res) => {
    const { email } = req.params;

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User does not exists", []);
    }

    const { unHashedToken, hashedToken, tokenExpiry } =
        user.generateTemporaryToken();

    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordExpiry = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    await sendEmail({
        email: user?.email,
        subject: "Password reset request",
        mailgenContent: forgotPasswordMailgenContent(
            user.username,
            `${process.env.CLIENT_URL}/forgot-password/${unHashedToken}`
        ),
    });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password reset mail has been sent to your email"
            )
        );
});

const resetForgottenPassword = asyncHandler(async (req, res) => {
    const { resetToken } = req.params;
    const { newPassword } = req.body;

    let hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(489, "Token is invalid or expired");
    }

    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password updated successfully"
            )
        );
});

const getCurrentUser = asyncHandler(async (req, res) => {
    const user = req.user
    user.avatar = user.avatar?.url
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "Current user details"
            )
        )
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullname, username } = req.body

    if (!fullname?.trim() && !username?.trim()) {
        throw new ApiError(400, "Fullname or a username is required!")
    }

    const newFullname = fullname
    const newUsername = username

    const user = await User.findById(
        req.user?._id
    ).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

    if (!user) {
        throw new ApiError(400, "User not found")
    }

    if (newFullname) {
        user.fullname = newFullname.trim()
    }

    if (newUsername) {
        user.username = newUsername.trim()
    }

    user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "Account details updated successfully"
            )
        )
})

const updateUserAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file?.path

    if (!avatarLocalPath) {
        throw new ApiError(400, "File is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if (!avatar?.url) {
        throw new ApiError(500, "Something went wrong while uploading the avatar file")
    }

    const user = await User.findById(req.user?._id).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const oldAvatar = user.avatar

    user.avatar = { url: avatar.url, pid: avatar.public_id }

    user.save({ validateBeforeSave: false })

    await deleteFromCloudinary(oldAvatar?.pid)

    return res
        .status(200)
        .json(
            new ApiResponse(200, avatar?.url, "Avatar updated successfully")
        )
})

const findUser = asyncHandler(async (req, res) => {
    const { key } = req.query

    if (!key || !key.trim()) {
        throw new ApiError(400, "Keyword is required")
    }

    if (key === req.user?.username || key === req.user?.email) {
        throw new ApiError(400, "You can't search for yourself")
    }

    const user = await User.findOne({
        $or: [{ "username": key }, { "email": key }]
    }).select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    user.avatar = user.avatar?.url

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "User found"
            )
        )
})

const ChangeTheme = asyncHandler(async (req, res) => {
    const { theme } = req.params

    const user = await User.findById(req.user?._id)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    user.theme = theme.toUpperCase()

    user.save({ validateBeforeSave: false })

    res
        .status(200)
        .cookie("theme", user.theme, { maxAge: 1000 * 60 * 60 * 24 * 365 })
        .json(
            new ApiResponse(
                200,
                {},
                `Theme changed to ${theme.toUpperCase()}`
            )
        )
})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    verifyEmail,
    resendEmailVerification,
    forgotPasswordRequest,
    resetForgottenPassword,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    findUser,
    ChangeTheme
}