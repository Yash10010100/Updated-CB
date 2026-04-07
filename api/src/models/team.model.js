import mongoose, { Schema } from "mongoose";

const teamSchema = new Schema({
    name: {
        type: String
    },
}, { timestamps: true })

export const Team = mongoose.model("Team", teamSchema)