const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const dotenv = require("dotenv");
const User = require("../models/User.js");
const { sendEnrollmentEmail } = require("../utils/mailer.js");
const Enrollment = require("../models/Enrollment.js");
const { authenticate } = require("../utils/authMiddleware.js");

dotenv.config();
const router = express.Router();

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error("Missing Razorpay credentials");
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create order
router.post("/create-order", async (req, res) => {
  try {
    let { amount, courseId, courseName, lessonId, lessonTitle } = req.body;

    // Ensure amount is a number type
    amount = Number(amount);

    if (isNaN(amount) || amount <= 0) {
      console.log("Invalid amount received:", req.body.amount);
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    const options = {
      amount: amount, // amount in paise from frontend (must be numeric)
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: { courseId, courseName, lessonId: lessonId || null, lessonTitle: lessonTitle || null },
    };

    const order = await razorpay.orders.create(options);
    res.json({
      success: true,
      order,
      key_id: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ success: false, message: "Order creation failed" });
  }
});


// Verify payment, update enrollment, send email
router.post("/verify-payment", authenticate, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, courseName, lessonId } = req.body;

    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature === razorpay_signature) {
      const userId = req.user.userId;
      const user = await User.findByPk(userId);
      if (!user) return res.status(404).json({ success: false, message: "User not found" });

      // Persist enrollment (course-level or lesson-level)
      try {
        await Enrollment.findOrCreate({
          where: { userId: user.id, courseId, lessonId: lessonId || null },
          defaults: { userId: user.id, courseId, lessonId: lessonId || null },
        });
      } catch (e) {
        console.warn('Enrollment persistence failed:', e.message);
      }

      // Send email (non-blocking for verification response)
      sendEnrollmentEmail({
        to: user.email,
        name: user.name,
        courseName,
        paymentId: razorpay_payment_id,
      }).catch(err => console.warn('Enrollment email failed:', err.message));

      return res.json({ success: true, message: "Enrollment successful. Email will be sent." });
    } else {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({ success: false, message: "Verification failed" });
  }
});

module.exports = router;
