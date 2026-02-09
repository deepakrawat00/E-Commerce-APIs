export function generateOTP() {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    return otp;
}

export function expiryOTP() {
    const expired = new Date(Date.now() + 10 * 60 * 1000);
    return expired;
}