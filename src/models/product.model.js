import mongoose from "mongoose";
import { slugify } from "../helper/slugify.js";

const packageSizeSchema = new mongoose.Schema({
    length: {
        type: Number,
        required: true,
        min: 0
    },
    width: {
        type: Number,
        required: true,
        min: 0
    },
    height: {
        type: Number,
        required: true,
        min: 0
    },
    dimensionUnit: {
        type: String,
        enum: ['cm', 'in'],
        default: 'cm'
    },

    weight: {
        type: Number,
        required: true,
        min: 0
    },
    weightUnit: {
        type: String,
        enum: ['kg', 'g', 'lb'],
        default: 'kg'
    }

}, { _id: false, timestamps: false });

const productSchema = new mongoose.Schema({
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
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Media'
    },
    collectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Collection',
        required: true
    },
    tag: {
        type: [String],
        trim: true,
    },
    mrp: {
        type: Number,
        trim: true,
        default: 0
    },
    price: {
        type: Number,
        trim: true,
        default: 0
    },
    stock: {
        type: Number,
        default: 0,
        min: 0
    },
    sku: {
        type: String,
        trim: true,
        unique: true,
        required: true,
        sparse: true
    },
    packageSize: packageSizeSchema,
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

productSchema.pre('save', async function () {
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

    if (this.isNew || this.isModified('title')) {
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
    }
    if (!this.metaTitle && this.title) {
        this.metaTitle = this.title
    }
    if (!this.metaDescription && this.description) {
        this.metaDescription = this.description;
    }
})

productSchema.index({ title: 1, tag: 1, price: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;