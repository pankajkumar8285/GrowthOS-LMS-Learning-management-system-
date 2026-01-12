import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


const sendMail = async (to, otp) => {
  if (!to) throw new Error("Recipient email missing");

  await transporter.sendMail({
    from: `"Support Team" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Reset your password",
    html: `
      <p>
        Your OTP for password reset is <b>${otp}</b>.<br/>
        It expires in <b>5 minutes</b>.
      </p>
    `,
  });
};


const sendContactMail = async (name, email, message) => {
  if (!process.env.EMAIL_USER) {
    throw new Error("EMAIL_USER not defined");
  }

  await transporter.sendMail({
    from: `"Website Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,   
    replyTo: email,               
    subject: "New Contact Form Submission",
    html: `
      <h3>Contact Details</h3>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Message:</b> ${message}</p>
    `,
  });
};


const sendAutoReplyMail = async (name, email) => {
  if (!email) throw new Error("User email missing");

  await transporter.sendMail({
    from: `"Support Team" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "We Received Your Message",
    html: `
      <p>Hello ${name},</p>
      <p>Thank you for contacting us.</p>
      <p>We have successfully received your message and will get back to you shortly.</p>
      <br/>
      <p>Best regards,<br/>Support Team</p>
    `,
  });
};

export { sendMail, sendContactMail, sendAutoReplyMail };
