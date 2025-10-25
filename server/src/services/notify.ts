import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

interface NotificationOptions {
  toEmail?: string;
  toPhone?: string;
  subject: string;
  text: string;
}

// create transporter using ethereal or env
async function createTransporter() {
  if (process.env.ETHEREAL_USER && process.env.ETHEREAL_PASS) {
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: process.env.ETHEREAL_USER,
        pass: process.env.ETHEREAL_PASS
      }
    });
  }

  // create test account
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
}

export async function sendNotifications(opts: NotificationOptions) {
  // Email
  if (opts.toEmail) {
    try {
      const transporter = await createTransporter();
      const info = await transporter.sendMail({
        from: '"Ecom Demo" <noreply@example.com>',
        to: opts.toEmail,
        subject: opts.subject,
        text: opts.text
      });
      // nodemailer URL for Ethereal
      console.log("Email sent:", nodemailer.getTestMessageUrl(info));
    } catch (err) {
      console.error("Email send failed", err);
    }
  }

  // SMS (Twilio) - if configured, send, otherwise mock
  if (opts.toPhone) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    if (accountSid && authToken && from) {
      const client = require("twilio")(accountSid, authToken);
      try {
        const msg = await client.messages.create({
          body: opts.text,
          from,
          to: opts.toPhone
        });
        console.log("SMS sent:", msg.sid);
      } catch (err) {
        console.error("SMS send failed", err);
      }
    } else {
      console.log(`(Mock SMS) to ${opts.toPhone}: ${opts.text}`);
    }
  }
}
