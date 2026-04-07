import mongoose, { Schema } from "mongoose";

const participationSchema = new Schema({
    event: {
        type: Schema.Types.ObjectId,
        ref: "Event"
    },
    team: {
        type: Schema.Types.ObjectId,
        ref: "Team"
    },
    participant: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    registrationdetail: {
        type: Object
    },
    order: {
        type: String,
        required: true
    },
    paymentId: String,
    paymentStatus: {
        type: String,
        enum: ['PENDING', 'SUCCESS', 'FAILED'],
        default: 'PENDING'
    },
    success: {
        type: Boolean,
        required: true,
        default: false
    }
}, { timestamps: true })

export const Participation = mongoose.model("Participation", participationSchema)