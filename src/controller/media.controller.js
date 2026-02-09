import fs from 'fs';
import Media from "../models/media.model.js";
import { deleteFromCloudinary, uploadOnCloudinary } from '../utils/cloudinary.js';

export const getAllMedia = async (req, res) => {
    try {
        const media = await Media.find();
        if (media.lenght === 0) return res.status(404).json({
            success: false,
            message: "Does not have any media"
        })
        res.status(200).json({
            success: true,
            message: "All Media fetched successfully",
            count: media.lenght,
            media
        })
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const addMedia = async (req, res) => {
    try {

        const files = req.files;

        if (!files || files.length === 0) return res.status(400).json({
            success: false,
            message: "No file uploaded"
        })
        const uploadPromises = files.map(async (file) => {
            const { path, mimetype, originalname } = file;
            try {
                const cloudResponse = await uploadOnCloudinary(path);
                if (!cloudResponse) return null;
                const newMedia = await Media.create({
                    url: cloudResponse.secure_url,
                    public_id: cloudResponse.public_id,
                    mimetype: mimetype,
                    fileSize: cloudResponse.bytes
                })
                return newMedia;
            } catch (err) {
                console.log(`Error uploading file ${originalname}:`, err);
                if (fs.existsSync(path)) fs.unlinkSync(path);
                return null;
            }
        })

        const results = await Promise.all(uploadPromises);
        const successfullUploads = results.filter(item => item != null)
        if (successfullUploads.length === 0) return res.status(500).json({
            success: false,
            message: "All uploads failed"
        });
        res.status(201).json({
            success: true,
            message: `${successfullUploads.length} Media uploaded successfully`,
            data: successfullUploads
        })
    } catch (err) {
        console.log("Controller Error :-", err)
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
        res.status(500).json({
            success: false,
            message: "500 Internal server error:" + err.message
        })
    }
}

export const deleteMedia = async (req, res) => {
    try {
        const { id } = req.params;
        const media = await Media.findById(id);
        if (!media) return res.status(404).json({
            success: false,
            message: "Media not found"
        });
        if (media.public_id) {
            await deleteFromCloudinary(media.public_id)
        }
        await Media.findByIdAndDelete(id)
        res.status(200).json({
            success: true,
            message: "Media deleted successfully from Cloud and DB"
        })
    } catch (err) {
        console.log("Delete Error:", err);
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}