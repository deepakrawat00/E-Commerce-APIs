import mongoose from "mongoose";
import { slugify } from "../helper/slugify.js";

export const collectionSchema = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    images: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Media"
    },
    slug: {
        type: String,
        trim: true,
        unique: true
    },
    metaTitle: {
        type: String,
        trim: true
    },
    metaDescription: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

collectionSchema.pre('save', async function () {

    if (this._manualSlugUpdate) {
        if (this.isModified('slug')) {
            const existingSlug = await this.constructor.findOne({
                slug: this.slug,
                _id: { $ne: this._id }
            })
            if (existingSlug) {
                const error = new Error('Slug already exists');
                error.code = 11000;
                error.keyPattern = { slug: 1 };
                error.keyValue = { slug: this.slug };
                throw error;
            }
        }
        return;
    }

    if (!this.isModified('title')) return;

    let baseSlug = slugify(this.title);
    this.slug = baseSlug;

    let slugExists = await this.constructor.findOne({
        slug: this.slug,
        _id: { $ne: this._id }
    })

    let counter = 1;
    while (slugExists) {
        this.slug = `${baseSlug}-${counter}`;
        counter++;
        slugExists = await this.constructor.findOne({
            slug: this.slug,
            _id: { $ne: this._id }
        })
    }

    if (!this.metaTitle && this.title) {
        this.metaTitle = this.title
    }
    if (!this.metaDescription && this.description) {
        this.metaDescription = this.description;
    }
})

collectionSchema.index({ title: 1 })
const Collection = mongoose.model('Collection', collectionSchema)
export default Collection;