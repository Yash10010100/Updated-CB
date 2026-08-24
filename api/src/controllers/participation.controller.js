import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import mongoose, { isValidObjectId } from "mongoose";
import { Event } from "../models/event.model.js"
import { Participation } from "../models/participation.model.js";
import { Team } from "../models/team.model.js";
import { Teammembership } from "../models/teammember.model.js";
import razorpay from "../utils/razorpay.js";

const createParticipation = asyncHandler(async (req, res) => {
    const { eventId } = req.params

    const user = req.user

    if (!isValidObjectId(eventId)) {
        throw new ApiError(400, "Invalid event Id")
    }

    const existingParticipation = await Participation.findOne({
        event: eventId,
        participant: user._id
    })

    if (existingParticipation) {
        throw new ApiError(400, "You have already participated in this event")
    }

    const event = await Event.findById(eventId)

    let team = null
    if (event?.isteamevent) {
        team = await Team.create({
            name: `${user?.username}'s team`
        })

        if (!team) {
            throw new ApiError(500, "Failed to create team")
        }

        await Teammembership.create({
            team: team._id,
            member: user._id
        })
    }

    const options = {
        amount: event?.registrationfees * 100 || 0,
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
    }

    const order = await razorpay.orders.create(options)

    if (!order) {
        throw new ApiError(500, "Failed to start registration process, please try again")
    }

    const participation = await Participation.create({
        event: eventId,
        participant: user._id,
        team: team?._id || null,
        order: order.id,
        success: false
    })

    const teamData = await Team.aggregate([
        {
            $match: {
                _id: team?._id
            }
        },
        {
            $lookup: {
                from: "teammemberships",
                localField: "_id",
                foreignField: "team",
                as: "m"
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "m.member",
                foreignField: "_id",
                as: "members",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            email: 1,
                            username: 1,
                            fullname: 1,
                            role: 1
                        }
                    }
                ]
            }
        },
        {
            $project: {
                m: 0
            }
        }
    ])

    participation.team = teamData[0]

    res
        .status(200)
        .json(
            new ApiResponse(
                200,
                participation,
                "Participation created"
            )
        )
})

const completeParticipation = asyncHandler(async (req, res) => {
    const { participationId } = req.params
    const { paymentId, orderId, signature } = req.body

    if (!isValidObjectId(participationId)) {
        throw new ApiError(400, "Invalid participation Id")
    }

    const participation = await Participation.findById(participationId)

    if (!participation) {
        throw new ApiError(404, "Participation not found")
    }

    if (participation.order !== orderId) {
        throw new ApiError(400, "Invalid order id")
    }

    const event = await Event.findById(participation.event)

    if (event.isteamevent) {
        const teamMembers = await Teammembership.find({ team: participation.team })

        if (teamMembers?.length > event?.maxteamsize) {
            throw new ApiError(400, `Team size could be ${event?.maxteamsize} at max`)
        }

        if (teamMembers?.length < event?.minteamsize) {
            throw new ApiError(400, `Team size should be at least ${event?.minteamsize}`)
        }
    }

    if (event?.registrationform && !participation.registrationdetail) {
        throw new ApiError(400, "Registration details missing")
    }

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${paymentId}|${orderId}`)
        .digest("hex");

    if (expectedSignature !== signature) {
        throw new ApiError(400, "Payment verification failed")
    }

    participation.paymentId = paymentId
    participation.paymentStatus = "SUCCESS"
    participation.success = true

    await participation.save({ validateBeforeSave: false })

    res
        .status(200)
        .json(
            new ApiResponse(
                200,
                null,
                "Participation successful"
            )
        )
})

export {
    createParticipation,
    completeParticipation,
}