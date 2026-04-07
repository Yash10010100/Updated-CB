import { Router } from "express";
import { isStudent, isUserVerified, verifyJWT } from "../middlewares/auth.middleware.js";
import {
    addTeamMember,
    removeTeamMember,
    getTeamDetail
} from "../controllers/team.controller.js";

const router = Router()

router.use(verifyJWT)

router.route("/:eventId/:teamId")
    .post(isUserVerified, isStudent, addTeamMember)
    .get(getTeamDetail)

router.route("/:eventId/:teamId/:userId").delete(isUserVerified, isStudent, removeTeamMember)

export default router