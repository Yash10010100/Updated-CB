import { Router } from "express";
import { isOrganizer, isUserVerified, verifyJWT } from "../middlewares/auth.middleware.js";
import {
    addFormField,
    deleteAField,
    getForm,
    getFormDataTypes,
    updateFormField
} from "../controllers/form.controller.js";

const router = Router()

router.use(verifyJWT)

router.route("/data-types").get(getFormDataTypes)

router.route("/:eventId")
    .post(isUserVerified, isOrganizer, addFormField)
    .get(getForm)

router.route("/:eventId/:formfieldId")
    .put(isUserVerified, isOrganizer, updateFormField)
    .delete(isUserVerified, isOrganizer, deleteAField)

export default router