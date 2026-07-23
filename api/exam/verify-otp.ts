import dotenv from "dotenv";
import { parseJsonBody, verifyOtpForEmail } from "../shared.js";

dotenv.config();

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { email, otp } = await parseJsonBody(req);
    const cleanEmail = (email || "").toLowerCase().trim();
    const passcode = (otp || "").trim();

    if (!cleanEmail || !passcode) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Missing email or OTP verification code." }));
    }

    if (!verifyOtpForEmail(cleanEmail, passcode)) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "Incorrect or expired OTP passcode. Please try again." }));
    }

    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ success: true, message: "OTP verified. Exam environment unlocked." }));
  } catch (err: any) {
    console.error("Exam Verify OTP Error:", err);
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "An internal server error occurred during OTP verification." }));
  }
}
