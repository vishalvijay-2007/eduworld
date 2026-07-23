import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { parseJsonBody } from "./shared.js";

dotenv.config();

function getTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    return nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort || "587", 10),
      secure: smtpPort === "465",
      auth: { user: smtpUser, pass: smtpPass },
      tls: { rejectUnauthorized: false }
    });
  }
  return null;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { name, email, message, to } = await parseJsonBody(req);
    if (!name || !email || !message) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Missing required form fields (name, email, message)" }));
    }

    const transporter = getTransporter();
    if (!transporter) {
      console.warn("Contact email fallback: SMTP not configured.");
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ status: "success", message: "Contact message received in sandbox mode; email sending is not configured." }));
    }

    const mailOptions = {
      from: process.env.SMTP_USER || `Eduworld <support@eduworld.com>`,
      replyTo: `${name} <${email}>`,
      to: to || process.env.SUPPORT_EMAIL || "vishalvijay135@gmail.com",
      subject: `[Eduworld Ticket] New Contact Message from ${name}`,
      text: `Eduworld Contact Ticket\nSender: ${name} (${email})\n\nMessage:\n${message}`,
      html: `<div><h1>Eduworld Contact Ticket</h1><p><strong>Sender:</strong> ${name} (${email})</p><p><strong>Message:</strong><br/>${message}</p></div>`
    };

    const info = await transporter.sendMail(mailOptions);
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ status: "success", message: "Contact message sent successfully.", messageId: info.messageId }));
  } catch (err: any) {
    console.error("Contact Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to send contact message." }));
  }
}
