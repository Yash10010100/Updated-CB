import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { FORM_FIELD_DATATYPES, FORM_FIELD_DATATYPES_OBJECT } from "../constants.js";
import { isValidObjectId, Schema } from "mongoose";
import { Event } from "../models/event.model.js";

const addFormField = asyncHandler(async (req, res) => {
    const { eventId } = req.params
    const { name, datatype, tooltip, required, options } = req.body

    if (!isValidObjectId(eventId)) {
        throw new ApiError(400, "Invalid event Id")
    }

    // if (!isValidObjectId(formId)) {
    //     throw new ApiError(400, "Invalid form Id")
    // }

    const event = await Event.findById(eventId)

    if (!event) {
        throw new ApiError(404, "Event not found")
    }

    if (event.isRegistrationStarted) {
        throw new ApiError(400, "Cannot modify the form as registration has already started")
    }

    // const form = await Form.findById(formId)

    // if (!form) {
    //     throw new ApiError(404, "Form not found")
    // }

    // if (event.registrationform.toString() !== form._id.toString()) {
    //     return res
    // }

    if ([name, datatype, tooltip].some((value) => (value?.trim() === ""))) {
        throw new ApiError(400, "Required field is/are missing")
    }

    if (event.registrationform.find((field) => field.name === name)) {
        throw new ApiError(400, "Field with this name already exists")
    }

    const currentType = FORM_FIELD_DATATYPES_OBJECT[datatype]

    if (!currentType) {
        throw new ApiError(400, "Datatype must be one of the form-field-datatypes")
    }

    if (currentType.isEnum && (!options || !options.length)) {
        throw new ApiError(400, "Options are required for 'Options' datatypes")
    }

    // const formfield = await Formfield.create({
    //     name,
    //     required,
    //     tooltip,
    //     datatype,
    //     options,
    //     // form: formId,
    //     event: eventId
    // })

    // if (!formfield) {
    //     throw new ApiError(500, "Failed to add the field")
    // }

    // event.registrationform.push(formfield._id)


    event.registrationform.push({
        name,
        tooltip,
        datatype,
        required,
        options: options ?? null
    })

    await event.save({ validateBeforeSave: false })

    const updatedEvent = await Event.findById(eventId).select("registrationform")

    res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedEvent.registrationform[updatedEvent.registrationform.length - 1],
                "Form field added"
            )
        )
})

const updateFormField = asyncHandler(async (req, res) => {
    const { eventId, formfieldId } = req.params
    const { name, tooltip, datatype, required, options } = req.body

    if (!isValidObjectId(eventId)) {
        throw new ApiError(400, "Invalid event Id")
    }

    if (!isValidObjectId(formfieldId)) {
        throw new ApiError(400, "Invalid form field Id")
    }

    const currentType = FORM_FIELD_DATATYPES_OBJECT[datatype]

    if (!currentType) {
        throw new ApiError(400, "Datatype must be one of the form-field-datatypes")
    }

    if (currentType.isEnum && (!options || !options.length)) {
        throw new ApiError(400, "Options are required for 'Options' datatypes")
    }

    const event = await Event.findById(eventId)
    
    if (!event) {
        throw new ApiError(404, "Event not found")
    }

    if (event.isRegistrationStarted) {
        throw new ApiError(400, "Cannot modify the form as registration has already started")
    }

    const field = event.registrationform.find(f => f._id.toString() === formfieldId)

    if (!field) {
        throw new ApiError(404, "Form field not found")
    }

    if (name) {
        if (event.registrationform.some(field => field.name === name && field._id.toString() !== formfieldId)) {
            throw new ApiError(400, "Field name already exists")
        }
        field.name = name
    }

    field.tooltip = tooltip ?? field.tooltip
    field.datatype = datatype ?? field.datatype
    field.required = required ?? field.required
    field.options = options ?? field.options

    await event.save({ validateBeforeSave: false })

    res
        .status(200)
        .json(
            new ApiResponse(
                200,
                field,
                "Form field updated"
            )
        )
})

const deleteAField = asyncHandler(async (req, res) => {
    const { eventId, formfieldId } = req.params

    if (!isValidObjectId(eventId)) {
        throw new ApiError(400, "Invalid event Id")
    }

    // if (!isValidObjectId(formId)) {
    //     throw new ApiError(400, "Invalid form Id")
    // }

    // if (!isValidObjectId(formfieldId)) {
    //     throw new ApiError(400, "Invalid form-field Id")
    // }

    const event = await Event.findById(eventId)

    if (!event) {
        throw new ApiError(404, "Event not found")
    }

    if (event.isRegistrationStarted) {
        throw new ApiError(400, "Cannot modify the form as registration has already started")
    }

    // if (event.registrationform.includes(formfieldId)) {
    //     throw new ApiError(400, "Event does not have this field in the registration form")
    // }

    // const form = await Form.findById(formId)

    // if (!form) {
    //     throw new ApiError(404, "Form not found")
    // }

    // if (event.registrationform.toString() !== form._id.toString()) {
    //     throw new ApiError(400, "Invalid form id for this event")
    // }

    // const formfield = await Formfield.findById(formfieldId)

    // if (!formfield) {
    //     throw new ApiError(404, "Form-field not found")
    // }

    // if (formfield.form.toString() !== form._id.toString()) {
    //     throw new ApiError(400, "Invalid form Id for form-field")
    // }

    // await Formfield.deleteOne(formfield._id)

    const i = event.registrationform.findIndex((field) => field._id.toString() === formfieldId)

    if (i === -1) {
        throw new ApiError(404, "Form-field not found in registration form")
    }

    event.registrationform.splice(i, 1)

    await event.save({ validateBeforeSave: false })

    res
        .status(200)
        .json(
            new ApiResponse(
                204,
                null,
                "Form-field deleted"
            )
        )
})

const getForm = asyncHandler(async (req, res) => {
    const { eventId } = req.params

    if (!isValidObjectId(eventId)) {
        throw new ApiError(400, "Invalid event Id")
    }

    // if (!isValidObjectId(formId)) {
    //     throw new ApiError(400, "Invalid form Id")
    // }

    const event = await Event.findById(eventId)

    if (!event) {
        throw new ApiError(404, "Event not found")
    }

    // const form = await Form.findById(formId)

    // if (!form) {
    //     throw new ApiError(404, "Form not found")
    // }

    // if (event.registrationform.toString() !== form._id.toString()) {
    //     throw new ApiError(400, "Invalid form id for this event")
    // }


    // this part is wrong -----------------
    const formdata = event.registrationform

    if (!formdata?.length) {
        throw new ApiError(400, "Something went wrong while getting form data")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                formdata,
                "Form data found"
            )
        )
})

const getFormDataTypes = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                FORM_FIELD_DATATYPES,
                "Form field data types"
            )
        )
})

export {
    addFormField,
    updateFormField,
    deleteAField,
    getForm,
    getFormDataTypes,
}