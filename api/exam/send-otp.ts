import crypto from "crypto";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { parseJsonBody, generateOtpForEmail } from "../shared.js";

dotenv.config();

function getSmtpTransporter() {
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
    const { email, courseTitle } = await parseJsonBody(req);
    const cleanEmail = (email || "").toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Please enter a valid student email address." }));
    }

    const otp = generateOtpForEmail(cleanEmail);
    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0f172a; color: #f1f5f9; padding: 30px; border-radius: 8px; max-width: 580px; margin: 0 auto; border: 1px solid #1e293b;">
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
          <tr>
            <td align="center" style="padding-bottom: 20px;">
              <h1 style="color: #6366f1; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.03em;">EDUWORLD EXAM GATEWAY</h1>
              <p style="color: #94a3b8; font-size: 10px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.08em; margin: 4px 0 0 0;">Secure Student Authentication Portal</p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #1e293b; padding: 25px; border-radius: 8px; border: 1px solid #334155;">
              <h2 style="color: #38bdf8; font-size: 14px; text-transform: uppercase; margin: 0 0 16px 0; letter-spacing: 0.05em; font-weight: 700;">Your Security Verification Passcode</h2>
              <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5; margin: 0 0 20px 0;">
                A request has been made to unlock the formal examination portal for <strong>${courseTitle || "your selected course"}</strong>.
                Please enter the single-use authorization passcode below to access your exam environment.
              </p>
              <div style="background-color: #0f172a; padding: 15px; border-radius: 6px; border: 1px solid #334155; text-align: center; margin-bottom: 20px;">
                <span style="color: #34d399; font-size: 32px; font-weight: 800; letter-spacing: 0.2em; font-family: monospace;">${otp}</span>
              </div>
              <p style="color: #94a3b8; font-size: 12px; line-height: 1.4; margin: 0;">
                * This passcode is valid for 10 minutes. If you did not initiate this request, please contact support.
              </p>
            </td>
          </tr>
        </table>
      </div>
    `;

    let isTest = true;
    let previewUrl = "";
    const transporter = getSmtpTransporter();

    if (transporter) {
      try {
        const info = await transporter.sendMail({
          from: process.env.SMTP_USER || "Eduworld Exams <exams@eduworld.com>",
          to: cleanEmail,
          subject: `[Eduworld Exams] Your OTP passcode is ${otp}`,
          text: `Your Eduworld exam OTP: ${otp}`,
          html: htmlBody
        });
        isTest = false;
        previewUrl = (nodemailer as any).getTestMessageUrl?.(info) || "";
      } catch (error) {
        console.warn("OTP SMTP dispatch failed, falling back to internal simulation.", error);
      }
    }

    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({
        status: "success",
        message: isTest
          ? "OTP generated in sandbox mode. Use the debug OTP returned for testing."
          : `OTP successfully sent to ${cleanEmail}.`,
        debugOtp: otp,
        testPreviewUrl: previewUrl,
        isTest
      })
    );
  } catch (err: any) {
    console.error("Exam Send OTP Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Failed to dispatch verification OTP: " + err.message }));
  }
}
