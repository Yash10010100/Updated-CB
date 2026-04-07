import mongoose, { Schema } from "mongoose";


const eventSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    domain: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Number,
        required: true
    },
    duration: {
        type: Number,
        default: 1    //no. of days
    },
    registrationfees: {
        type: Number,
        default: null
    },
    isRegistrationStarted: {
        type: Boolean,
        default: false
    },
    lastregistrationdate: {
        type: Number
    },
    maxParticipants: {
        type: Number,
        default: null
    },
    isteamevent: {
        type: Boolean,
        default: false
    },
    minteamsize: {
        type: Number,
        default: 2
    },
    maxteamsize: {
        type: Number,
        default: 6
    },
    themeimage: {
        type: {
            pid: String,
            url: String
        },
        required: true
    },
    // registrationform is an array of objects with name and datatype
    registrationform: [
        {
            type: {
                name: String,
                tooltip: String,
                datatype: String,
                required: Boolean,
                options: [String]
            },
            default: []
        }
    ]
}, { timestamps: true })

export const Event = mongoose.model("Event", eventSchema)