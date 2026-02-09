import jwt from "jsonwebtoken";
import { expiryOTP, generateOTP } from "../helper/otp.js";
import { sendEmail } from "../helper/sendMail.js";
import { generateToken } from "../helper/tokenManager.js";
import BlacklistedToken from "../models/blacklistToken.model.js";
import User from "../models/user.model.js";
import bcryptjs from 'bcryptjs';

export const addUser = async (req, res) => {
    try {
        const { name, dob, number, email, password } = req.body;

        if (!name || !dob || !number || !email || !password) return res.status(400).json({
            success: false,
            message: "Name, Email, Password, Number, and DOB are required"
        })
        const exisitingUser = await User.findOne({ $or: [{ email }, { number }] })
        if (exisitingUser) return res.status(409).json({
            success: false,
            message: "User already exists with this email and number"
        })
        const salt = await bcryptjs.genSalt(10)
        const hashedpassword = await bcryptjs.hash(password, salt)

        const createUser = await User.create({ name, dob, number, email, password: hashedpassword, address: [] })
        const user = await User.findById(createUser._id);

        const token = generateToken(user);
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: 'Strict',
            maxAge: 1 * 24 * 60 * 60 * 1000
        })
        res.status(201).json({
            success: true,
            message: "Account created",
            token,
            user
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select("+password")
        if (!user) return res.status(401).json({
            success: false,
            message: "Invalid Credentials"
        })
        const isPasswordValid = await bcryptjs.compare(password, user.password);
        if (!isPasswordValid) return res.status(401).json({
            success: false,
            message: "Invalid Credentials"
        })
        if (user.isTwoFactorEnabled) {
            const otp = generateOTP();
            const otpExpire = expiryOTP();
            user.twoFactorCode = otp;
            user.twoFactorCodeExpiry = otpExpire;
            await user.save();
            const subject = "OTP sent";
            const otpTemplate = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>OTP Verification</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            padding: 20px;
                            border-radius: 8px;
                            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            text-align: center;
                            padding: 10px 0;
                            border-bottom: 1px solid #eeeeee;
                        }
                        .header h1 {
                            color: #333333;
                            margin: 0;
                        }
                        .content {
                            padding: 20px;
                            text-align: center;
                        }
                        .otp-code {
                            display: inline-block;
                            font-size: 32px;
                            font-weight: bold;
                            color: #4CAF50;
                            letter-spacing: 5px;
                            padding: 10px 20px;
                            margin: 20px 0;
                            background-color: #f9f9f9;
                            border: 1px dashed #4CAF50;
                            border-radius: 5px;
                        }
                        .text {
                            color: #555555;
                            font-size: 16px;
                            line-height: 1.5;
                        }
                        .footer {
                            text-align: center;
                            font-size: 12px;
                            color: #888888;
                            margin-top: 20px;
                            padding-top: 10px;
                            border-top: 1px solid #eeeeee;
                        }
                    </style>
                </head>
                <body>
                    <div style="padding: 20px; background-color: #f4f4f4;">
                        <div class="container">
                            <div class="header">
                                <h1>E-Commerce App</h1>
                            </div>
                            <div class="content">
                                <p class="text">Hello,</p>
                                <p class="text">Use the One Time Password (OTP) below to verify your identity. This OTP is valid for
                                    <strong>10 minutes</strong>.
                                </p>
                                <div class="otp-code">${otp}</div>
                                <p class="text">If you didn't request this code, please ignore this email or contact support.</p>
                            </div>
                            <div class="footer">
                                <p>&copy; 2026 E-Commerce App. All rights reserved.</p>
                                <p>This is an automated message, please do not reply.</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
                `;
            await sendEmail(email, subject, otpTemplate);
            return res.status(200).json({
                success: true,
                message: "OTP sent to your registered email address",
            })
        }
        const lastLogin = new Date();
        user.lastlogin = lastLogin;
        user.save();
        const subject = "Login successfully";
        const loginSuccessTemplate = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Login Successful</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background-color: #f4f4f4;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 20px auto;
                        background-color: #ffffff;
                        border-radius: 8px;
                        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                        overflow: hidden;
                    }
                    .header {
                        background-color: #2196F3;
                        color: #ffffff;
                        padding: 20px;
                        text-align: center;
                    }
                    .content {
                        padding: 30px 20px;
                        color: #333333;
                    }
                    .user-info {
                        background-color: #f0f8ff;
                        border: 1px solid #cceeff;
                        padding: 15px;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                    .info-row {
                        margin-bottom: 8px;
                        font-size: 14px;
                    }
                    .footer {
                        text-align: center;
                        padding: 15px;
                        font-size: 12px;
                        color: #999999;
                        background-color: #eeeeee;
                    }
                    .btn-link {
                        color: #d9534f;
                        text-decoration: underline;
                        font-weight: bold;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin:0;">Login Alert</h1>
                    </div>
                    <div class="content">
                        <p>Hello <strong>${user.name}</strong>,</p>
                        <p>Your account was just logged in successfully.</p>
                        <div class="user-info">
                            <div class="info-row"><strong>📧 Email:</strong> ${email}</div>
                            <div class="info-row"><strong>📞 Phone:</strong> ${user.number}</div>
                            <div class="info-row"><strong>🕒 Time:</strong> ${lastLogin}</div>
                        </div>
                    </div>
                    <div class="footer">
                        <p>Secure login notification system.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
        await sendEmail(email, subject, loginSuccessTemplate);
        const updatedUser = await User.findById(user._id)
        const token = generateToken(updateedUser);
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: 'Strict',
            maxAge: 1 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success: true,
            message: "User Logged In Successfully",
            token,
            user: updatedUser
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const Verify = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({
            success: false,
            message: "User not found"
        })
        if (user.twoFactorCode !== otp) return res.status(400).json({
            success: false,
            message: "Invalid OTP"
        })
        if (user.twoFactorCodeExpiry < new Date()) {
            const newOTP = generateOTP();
            user.twoFactorCode = newOTP;
            user.twoFactorCodeExpiry = expiryOTP();
            await user.save();
            const subject = "OTP resend";
            const resendOtpTemplate = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Resend OTP Verification</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            padding: 20px;
                            border-radius: 8px;
                            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            text-align: center;
                            padding: 10px 0;
                            border-bottom: 1px solid #eeeeee;
                        }
                        .header h1 {
                            color: #333333;
                            margin: 0;
                        }
                        .content {
                            padding: 20px;
                            text-align: center;
                        }
                        .otp-code {
                            display: inline-block;
                            font-size: 32px;
                            font-weight: bold;
                            color: #4CAF50;
                            letter-spacing: 5px;
                            padding: 10px 20px;
                            margin: 20px 0;
                            background-color: #f9f9f9;
                            border: 1px dashed #4CAF50;
                            border-radius: 5px;
                        }
                        .text {
                            color: #555555;
                            font-size: 16px;
                            line-height: 1.5;
                        }
                        .footer {
                            text-align: center;
                            font-size: 12px;
                            color: #888888;
                            margin-top: 20px;
                            padding-top: 10px;
                            border-top: 1px solid #eeeeee;
                        }
                    </style>
                </head>
                <body>
                    <div style="padding: 20px; background-color: #f4f4f4;">
                        <div class="container">
                            <div class="header">
                                <h1>E-Commerce App</h1>
                            </div>
                            <div class="content">
                                <p class="text">Hello,</p>
                                <p class="text">We received a request to <strong>resend</strong> your verification code.</p>
                                
                                <p class="text" style="font-size: 14px; color: #d9534f;">
                                    (Your previous code is now invalid.)
                                </p>

                                <div class="otp-code">${newOTP}</div>
                                
                                <p class="text">This new OTP is valid for the next <strong>10 minutes</strong>.</p>
                                <p class="text">If you are facing issues receiving codes, please check your spam folder.</p>
                            </div>
                            <div class="footer">
                                <p>&copy; 2026 E-Commerce App. All rights reserved.</p>
                                <p>This is an automated message, please do not reply.</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `;
            await sendEmail(email, subject, resendOtpTemplate);
            return res.status(200).json({
                success: true,
                message: "OTP expired. A new OTP has been sent to your email.",
            })
        }
        user.twoFactorCode = undefined;
        user.twoFactorCodeExpiry = undefined;
        user.save();
        const updatedUser = await User.findById(user._id);
        const token = generateToken(updatedUser);
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: 'Strict',
            maxAge: 1 * 24 * 60 * 60 * 1000
        })
        res.status(200).json({
            success: true,
            message: "User Logged In Successfully",
            token,
            user: updatedUser
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const Logout = async (req, res) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Please login first"
            });
        }
        const exisitingToken = await BlacklistedToken.findOne({ token });
        if (exisitingToken) return res.status(400).json({
            success: false,
            message: "User already logout"
        })

        await BlacklistedToken.create({ token })
        res.clearCookie('token');
        res.status(200).json({
            success: true,
            message: "Logged out"
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const Profile = async (req, res) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Please login first"
            });
        }
        const exisitingToken = await BlacklistedToken.findOne({ token });
        if (exisitingToken) return res.status(400).json({
            success: false,
            message: "login first"
        })
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded.id);
        res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}