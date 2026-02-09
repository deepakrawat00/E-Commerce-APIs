import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: 'auto',
            folder: 'images'
        })
        fs.unlinkSync(localFilePath);
        return response
    } catch (err) {
        console.log("Cloudinary upload error : ", err);
        if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
        return null;
    }
}

const deleteFromCloudinary = async (public_id) => {
    try {
        if (!public_id) return null;
        await cloudinary.uploader.destroy(public_id);
    } catch (err) {
        console.log("Delete Error : ", err)
    }
}

export { uploadOnCloudinary, deleteFromCloudinary };