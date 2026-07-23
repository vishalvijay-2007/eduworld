import crypto from "crypto";

export async function parseJsonBody(req) {
  if (req.body) {
    return req.body;
  }

  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      if (!body) {
        return resolve({});
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

export function isRealGeminiKey(apiKey) {
  return !!apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim().length > 15;
}

export function getGeminiApiKey() {
  return process.env.GEMINI_API_KEY || "";
}

export function getOtpSecret() {
  return process.env.OTP_SECRET || "EDUWORLD_DEFAULT_OTP_SECRET";
}

export function generateOtpForEmail(email, offsetMs = 0) {
  const normalizedEmail = (email || "").toLowerCase().trim();
  const windowIndex = Math.floor((Date.now() + offsetMs) / (10 * 60 * 1000));
  const hmac = crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${normalizedEmail}|${windowIndex}`)
    .digest("hex");
  const numeric = parseInt(hmac.slice(0, 8), 16);
  return String(100000 + (numeric % 900000)).padStart(6, "0");
}

export function verifyOtpForEmail(email, otp) {
  if (!email || !otp) return false;
  const normalizedEmail = email.toLowerCase().trim();
  const currentOtp = generateOtpForEmail(normalizedEmail, 0);
  if (currentOtp === otp.trim()) return true;
  const previousOtp = generateOtpForEmail(normalizedEmail, -10 * 60 * 1000);
  return previousOtp === otp.trim();
}
