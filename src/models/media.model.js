import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({

    url: {
        type: String,
        trim: true,
        required: true
    },

    public_id: {
        type: String,
        trim: true,
        required: true
    },

    mimetype: {
        type: String,
    },
    fileSize: {
        type: Number
    }

}, { timestamps: true })

const Media = mongoose.model('Media', mediaSchema)

export default Media;