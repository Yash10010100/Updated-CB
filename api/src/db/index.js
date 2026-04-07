import mongoose from "mongoose";
import { DB_NAME } from "../constants.js"
import { setServers } from "dns/promises"

const connectDB = async () => {
    try {
        setServers(['8.8.8.8', '8.8.4.4'])

        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)

        console.log(`\n MongoDB connected ! DB host : ${connectionInstance.connection.host}`);
    } catch (error) {
        console.log("mongoDB connection error", error);
        process.exit(1)
    }
}

export default connectDB