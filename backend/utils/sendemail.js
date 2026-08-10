const nodemailer = require("nodemailer");

// ── Gmail SMTP transporter ────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,  // your Gmail
    pass: process.env.EMAIL_PASS,  // Gmail App Password (16 digits)
  },
});

// ── Core send function ────────────────────────────────────────
const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from:    `"FoodShare Platform 🍱" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent → ${to} | ID: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error(`❌ Email failed → ${err.message}`);
    return false; // never crash the app if email fails
  }
};

// ── Template 1: NGO gets email when Donor ACCEPTS request ────
const requestAcceptedEmail = (ngoName, foodName, donorName, location, expiryTime) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f8f4ef;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#1B4332,#2D6A4F);padding:40px 32px;text-align:center;color:white;">
      <div style="font-size:52px;margin-bottom:12px;">✅</div>
      <h1 style="margin:0;font-size:28px;font-weight:800;">Request Accepted!</h1>
      <p style="margin:10px 0 0;opacity:0.85;font-size:15px;">Your food request has been approved by the donor</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 32px;">
      <p style="font-size:16px;color:#1A1A2E;margin-bottom:8px;">Hello <strong>${ngoName}</strong>,</p>
      <p style="color:#4B5563;line-height:1.7;margin-bottom:24px;">
        Great news! Your request for <strong>${foodName}</strong> has been accepted by
        <strong>${donorName}</strong>. Please collect the food before it expires.
      </p>

      <!-- Details card -->
      <div style="background:#F8F4EF;border-radius:12px;padding:24px;margin-bottom:24px;border-left:5px solid #2D6A4F;">
        <h3 style="margin:0 0 16px;color:#1B4332;font-size:16px;">📋 Food Details</h3>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#6B7280;font-size:14px;width:35%;">🍱 Food Item</td>
            <td style="padding:8px 0;font-weight:700;color:#1A1A2E;font-size:14px;">${foodName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6B7280;font-size:14px;">👤 Donor Name</td>
            <td style="padding:8px 0;font-weight:700;color:#1A1A2E;font-size:14px;">${donorName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6B7280;font-size:14px;">📍 Pickup Location</td>
            <td style="padding:8px 0;font-weight:700;color:#1A1A2E;font-size:14px;">${location}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6B7280;font-size:14px;">⏰ Expires At</td>
            <td style="padding:8px 0;font-weight:700;color:#E76F51;font-size:14px;">
              ${new Date(expiryTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </td>
          </tr>
        </table>
      </div>

      <!-- Warning -->
      <div style="background:#FEF3C7;border-radius:10px;padding:14px 18px;margin-bottom:28px;">
        <p style="margin:0;font-size:13px;color:#92400E;">
          ⚠️ <strong>Please collect as soon as possible</strong> — food expires after the time shown above.
        </p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;">
        <a href="http://localhost:5173/ngo/my-requests"
           style="display:inline-block;background:#2D6A4F;color:white;padding:14px 36px;
                  border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;">
          View My Requests →
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#F3F4F6;padding:20px 32px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9CA3AF;">
        FoodShare Platform — Reducing food waste, one meal at a time 🌍
      </p>
    </div>
  </div>
</body>
</html>`;

// ── Template 2: Donor gets email when food is COLLECTED ──────
const foodCollectedEmail = (donorName, foodName, ngoName) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f8f4ef;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#1B4332,#52B788);padding:40px 32px;text-align:center;color:white;">
      <div style="font-size:52px;margin-bottom:12px;">🎉</div>
      <h1 style="margin:0;font-size:28px;font-weight:800;">Food Successfully Collected!</h1>
      <p style="margin:10px 0 0;opacity:0.85;font-size:15px;">Your donation made a real difference today</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 32px;">
      <p style="font-size:16px;color:#1A1A2E;margin-bottom:8px;">Hello <strong>${donorName}</strong>,</p>
      <p style="color:#4B5563;line-height:1.7;margin-bottom:24px;">
        Your donation of <strong>${foodName}</strong> has been successfully collected by
        <strong>${ngoName}</strong>. Your generosity is helping people in need! 💚
      </p>

      <!-- Thank you card -->
      <div style="background:#D8F3DC;border-radius:14px;padding:28px;text-align:center;margin-bottom:28px;">
        <div style="font-size:44px;margin-bottom:12px;">🤝</div>
        <h3 style="margin:0 0 8px;color:#1B4332;font-size:18px;">Thank you for sharing!</h3>
        <p style="margin:0;color:#2D6A4F;font-size:14px;line-height:1.6;">
          Every donation counts. Keep sharing to reduce food waste in your community.
        </p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;">
        <a href="http://localhost:5173/donor/add-food"
           style="display:inline-block;background:#2D6A4F;color:white;padding:14px 36px;
                  border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;">
          Donate More Food →
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#F3F4F6;padding:20px 32px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9CA3AF;">
        FoodShare Platform — Reducing food waste, one meal at a time 🌍
      </p>
    </div>
  </div>
</body>
</html>`;

// ── Template 3: NGO gets expiry reminder email ───────────────
const expiryReminderEmail = (ngoName, foods) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f8f4ef;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#92400E,#F59E0B);padding:40px 32px;text-align:center;color:white;">
      <div style="font-size:52px;margin-bottom:12px;">⏰</div>
      <h1 style="margin:0;font-size:28px;font-weight:800;">Food Expiring Soon!</h1>
      <p style="margin:10px 0 0;opacity:0.9;font-size:15px;">Act now before these donations expire</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 32px;">
      <p style="font-size:16px;color:#1A1A2E;margin-bottom:8px;">Hello <strong>${ngoName}</strong>,</p>
      <p style="color:#4B5563;line-height:1.7;margin-bottom:24px;">
        The following food items are expiring within <strong>6 hours</strong>.
        Request them now before they're gone!
      </p>

      <!-- Food items list -->
      ${foods.map((f) => `
        <div style="background:#FEF3C7;border-radius:10px;padding:16px 20px;margin-bottom:12px;border-left:4px solid #F59E0B;">
          <div style="font-weight:700;color:#1A1A2E;font-size:15px;margin-bottom:6px;">🍱 ${f.foodName}</div>
          <div style="font-size:13px;color:#6B7280;display:flex;gap:16px;flex-wrap:wrap;">
            <span>📦 ${f.quantity}</span>
            <span>📍 ${f.location}</span>
            <span style="color:#DC2626;font-weight:700;">
              ⏰ Expires: ${new Date(f.expiryTime).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
            </span>
          </div>
        </div>
      `).join("")}

      <!-- CTA Button -->
      <div style="text-align:center;margin-top:28px;">
        <a href="http://localhost:5173/ngo/available-food"
           style="display:inline-block;background:#F59E0B;color:white;padding:14px 36px;
                  border-radius:12px;text-decoration:none;font-weight:700;font-size:15px;">
          Request Food Now →
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#F3F4F6;padding:20px 32px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#9CA3AF;">
        FoodShare Platform — Reducing food waste, one meal at a time 🌍
      </p>
    </div>
  </div>
</body>
</html>`;

module.exports = { sendEmail, requestAcceptedEmail, foodCollectedEmail, expiryReminderEmail };