import joi from "joi"

const registerSchema = joi.object({
    role: joi.string().valid("STUDENT", "ORGANIZER").required(),
    usertype: joi.string().valid("student", "organizer").required(),
    fullname: joi.string().min(3).max(30).required(),
    email: joi.string().email().required(),
    username: joi.string().min(3).max(30).required(),
    password: joi.string().min(8).required()
})

const loginSchema = joi.object({
    usernameoremail: joi.string().required(),
    password: joi.string().min(8).required()
})

export const validateRegister = (data) => registerSchema.validate(data)
export const validateLogin = (data) => loginSchema.validate(data)