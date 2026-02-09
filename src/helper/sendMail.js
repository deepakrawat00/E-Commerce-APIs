import nodemailer from 'nodemailer';

export const sendEmail = (email, subject, template) => {
    const transpoter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_ID,
            pass: process.env.MAIL_PASS
        }
    })
    const mailConfiguration = {
        from: `E-Commerce App <${process.env.MAIL_ID}>`,
        to: email,
        subject: subject,
        html: template
    }
    transpoter.sendMail(mailConfiguration, function (error, info) {
        if (error) throw Error(error)
        console.log('email sent')
        console.log(info)
    })
}