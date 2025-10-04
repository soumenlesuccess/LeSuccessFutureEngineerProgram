import axios from "axios";

// Load the Razorpay script only if not already present
export const loadScript = (src) => {
  return new Promise((resolve) => {
    const existingScript = document.querySelector(`script[src="${src}"]`);
    if (existingScript) return resolve(true); // Already loaded
    const script = document.createElement("script");
    script.src = src;
    script.type = "text/javascript";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const initiatePayment = async (course, setLoading, setProcessingCourseId, extra = {}) => {
  setLoading(true);
  setProcessingCourseId(course.id);

  try {
    // 1. Load Razorpay SDK
    const scriptLoaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!scriptLoaded) {
      alert("❌ Razorpay SDK failed to load. Please check your internet connection or disable ad blockers.");
      setLoading(false);
      setProcessingCourseId(null);
      return;
    }

    // 2. Create order from backend
    // Use fallback amount 3999 paise if price is missing or invalid
    const amountInPaise = course.price && !isNaN(course.price)
      ? Math.round(course.price * 100)
      : 3999;

    const { data } = await axios.post(
      "http://localhost:5000/api/orders/create-order",
      {
        courseId: course.id,
        courseName: course.title,
        amount: amountInPaise,
        lessonId: extra.lessonId || null,
        lessonTitle: extra.lessonTitle || null,
      }
    );

    if (!data.success) {
      alert(`❌ Failed to create order: ${data.message}`);
      setLoading(false);
      setProcessingCourseId(null);
      return;
    }

    const { order, key_id } = data;

    // 3. Razorpay options
    const options = {
      key: key_id,
      amount: order.amount,
      currency: order.currency,
      name: "Lesuccess",
      description: course.title,
      order_id: order.id,

      handler: async (response) => {
        try {
          await axios.post(
            "http://localhost:5000/api/orders/verify-payment",
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              courseId: course.id,
              courseName: course.title,
              lessonId: extra.lessonId || null,
            },
            { withCredentials: true }
          );
          alert(`🎉 Payment Successful!\nCourse: ${course.title}\nYou are now enrolled and will receive an email confirmation.`);
          // Navigate to appropriate page so UI refreshes enrollment state
          try {
            if (extra.lessonId) {
              window.location.href = `/course/${course.id}/lesson/${extra.lessonId}`;
            } else {
              window.location.href = `/course/${course.id}`;
            }
          } catch (_) {}
        } catch (err) {
          console.error("Verification error:", err);
          alert("❌ Payment verification/email failed. Please contact support.");
        } finally {
          setLoading(false);
          setProcessingCourseId(null);
        }
      },

      prefill: {
        name: "Student Name",
        email: "student@example.com",
        contact: "9999999999",
      },
      theme: { color: "#3399cc" },
      modal: {
        ondismiss: () => {
          alert("Payment cancelled. You can try again anytime!");
          setLoading(false);
          setProcessingCourseId(null);
        },
      },
    };

    // 4. Open Razorpay checkout
    const rzp = new window.Razorpay(options);

    rzp.on("payment.failed", (response) => {
      console.error("Payment failed:", response.error);
      alert(`❌ Payment Failed: ${response.error.description}`);
      setLoading(false);
      setProcessingCourseId(null);
    });

    rzp.open();
  } catch (error) {
    console.error("Error in payment process:", error);
    if (error.response) {
      alert(`❌ ${error.response.data.message || "Server error occurred"}`);
    } else if (error.request) {
      alert("❌ Unable to connect to server. Ensure your backend is running.");
    } else {
      alert("❌ Something went wrong while processing payment. Please try again.");
    }
    setLoading(false);
    setProcessingCourseId(null);
  }
};
