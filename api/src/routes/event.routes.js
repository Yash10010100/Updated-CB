import { Router } from "express";
import { isOrganizer, isStudent, isUserVerified, verifyJWT } from "../middlewares/auth.middleware.js";
import {
    uploadEvent,
    // createRegistrationForm,
    updateEventDetails,
    changeThemeImage,
    startEventRegistration,
    getEvent,
    deleteEvent,
    fetchFutureEvents,
    searchEventsWithQuery,
    futureEventsByOrg,
    pastEventsByOrg,
    currentStudentParticipationEvents,
    pastParticipationEvents
} from "../controllers/event.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router()


router.route("/fetch")
.get(fetchFutureEvents)
.post(searchEventsWithQuery)

router.use(verifyJWT)

router.route("/access/:eventId")
    .get(getEvent)

router.route("/").post(isUserVerified, isOrganizer, upload.single("themeimage"), uploadEvent)

router.route("/access/:eventId")
    .delete(isUserVerified, isOrganizer, deleteEvent)

router.route("/update/:eventId").put(isUserVerified, isOrganizer, upload.single("themeimage"), updateEventDetails)

// router.route("/update/:eventId/theme-image").put(isUserVerified, isOrganizer, changeThemeImage)

router.route("/update/:eventId/start-registration").put(isUserVerified, isOrganizer, startEventRegistration)

// Not needed anymore
// router.route("/update/:eventId/form").post(createRegistrationForm)


router.route("/fetch/org").get(isUserVerified, isOrganizer, futureEventsByOrg)

router.route("/fetch/org-history").get(isUserVerified, isOrganizer, pastEventsByOrg)

router.route("/fetch/std").get(isUserVerified, isStudent, currentStudentParticipationEvents)

router.route("/fetch/std-history").get(isUserVerified, isStudent, pastParticipationEvents)

export default router