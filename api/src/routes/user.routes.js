import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    verifyEmail,
    resendEmailVerification,
    getCurrentUser,
    forgotPasswordRequest,
    resetForgottenPassword,
    changeCurrentPassword,
    updateAccountDetails,
    updateUserAvatar,
    findUser,
    ChangeTheme
} from "../controllers/user.controller.js";

const router = Router()

router.route("/register").post(
    // upload.single("avatar"),
    registerUser
)

router.route("/login").post(loginUser)

router.route("/refresh-token").post(refreshAccessToken)

router.route("/verify-email/:verificationToken").get(verifyEmail)

router.route("/forgot-password/:email").get(forgotPasswordRequest)

router.route("/reset-password/:resetToken").post(resetForgottenPassword)

// secured routes ---->

router.route("/logout").post(verifyJWT, logoutUser)

router.route("/resend-email-verification").get(verifyJWT, resendEmailVerification)

router.route("/current-user").get(verifyJWT, getCurrentUser)

router.route("/change-password").post(verifyJWT, changeCurrentPassword)

router.route("/update-account").patch(verifyJWT, updateAccountDetails)

router.route("/update-avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)

router.route("/find").get(verifyJWT, findUser)

router.route("/change-theme/:theme").get(verifyJWT, ChangeTheme)

export default router