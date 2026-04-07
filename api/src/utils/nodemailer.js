import { createTransport } from "nodemailer"

const transporter = createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

export const sendVerificationEmail = async (email, verificationUrl) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Verify Your Email",
    html: `
      <h2>Email Verification</h2>
      <p>Click the button below to verify your email.</p>
      <a href="${verificationUrl}" 
         style="padding:10px 20px;background:#4CAF50;color:white;text-decoration:none;border-radius:5px;">
         Verify Email
      </a>
      <p>This link expires in 1 hour.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};