import { Router } from "express";
import { isStudent, isUserVerified, verifyJWT } from "../middlewares/auth.middleware.js";
import {
    createParticipation,
    completeParticipation
} from "../controllers/participation.controller.js";
import { addRegistrationDetails, uploadFile } from "../controllers/registrationdetail.controller.js";
import { upload, uploadCustomFormFields } from "../middlewares/multer.middleware.js";

const router = Router()

router.use(verifyJWT)

router.route("/:eventId").post(isUserVerified, isStudent, createParticipation)

router.route("/:participationId").post(isUserVerified, isStudent, completeParticipation)

router.route("/:eventId/:participationId/fill-details").post(isUserVerified, isStudent, uploadCustomFormFields, addRegistrationDetails)

// This will not be used anymore
// router.route("/:eventId/:participationId/file-upload").post(
//     isStudent,
//     upload.single("file"),
//     uploadFile
// )

export default router