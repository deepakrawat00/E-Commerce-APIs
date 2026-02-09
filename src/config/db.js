import mongoose from "mongoose";

export async function connectDB() {
    const uri = process.env.DB_URL;
    if (!uri) {
        throw new Error('Database URL is not defined in environment variables');
    }
    try {
        await mongoose.connect(uri, {
            autoIndex: false
        })
        console.log('Database connected')
    } catch (e) {
        console.error('Database connection faild: ', e.message);
        process.exit(1);
    }
}