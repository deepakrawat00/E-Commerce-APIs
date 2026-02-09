import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
    {
        label: {
            type: String,
            enum: ['Home', 'Office'],
            default: "Home",
            required: true
        },
        flat_no: {
            type: String,
            trim: true,
            required: true
        },
        street: {
            type: String,
            trim: true,
            required: true
        },
        landmark: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true,
            required: true
        },
        state: {
            type: String,
            trim: true,
            required: true
        },
        country: {
            type: String,
            trim: true,
            required: true
        },
        zipcode: {
            type: String,
            trim: true,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        },
    }, { timestamps: true });

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: true
    },
    dob: {
        type: Date,
        required: true
    },
    number: {
        type: Number,
        required: true
    },
    email: {
        type: String,
        trim: true,
        unique: true,
        required: true
    },
    password: {
        type: String,
        trim: true,
        required: true,
    },
    address: [addressSchema],
    role: {
        type: [String],
        enum: ['user', 'admin', 'super_admin'],
        default: ['user']
    },
    isTwoFactorEnabled: {
        type: Boolean,
        default: false,
    },
    twoFactorCode: {
        type: String,
    },
    twoFactorCodeExpiry: {
        type: Date,
    },
    lastlogin: {
        type: Date
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            delete ret.password;
            delete ret.twoFactorCode;
            delete ret.twoFactorCodeExpiry;
            return ret;
        }
    }
})
const User = mongoose.model('User', userSchema)
export default User;