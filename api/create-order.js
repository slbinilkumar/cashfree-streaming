const { Cashfree } = require("cashfree-pg");

// ── Cashfree init ──────────────────────────────────────────────
// Set CASHFREE_MODE=PRODUCTION in Vercel env vars when going live
const isProduction = process.env.CASHFREE_MODE === "PRODUCTION";

Cashfree.XClientId     = process.env.CASHFREE_APP_ID;
Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
Cashfree.XEnvironment  = isProduction
  ? Cashfree.Environment.PRODUCTION
  : Cashfree.Environment.SANDBOX;

module.exports = async (req, res) => {
  // Only POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { customer_email, customer_phone, plan_id } = req.body;

    // ── Validate input ───────────────────────────────────────
    if (!customer_phone) {
      return res.status(400).json({ error: "Phone number is required" });
    }

    // ── Plan config (add more plans here if needed) ──────────
    const plans = {
      premium: { name: "Premium Monthly", amount: 299 },
    };

    const plan = plans[plan_id] || plans.premium;

    // ── Build unique order id ────────────────────────────────
    const orderId = `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // ── Determine return URL based on deployment ─────────────
    const host = req.headers.host;
    const protocol = host.includes("localhost") ? "http" : "https";
    const returnUrl = `${protocol}://${host}/verify.html?order_id={order_id}`;

    // ── Create order via Cashfree ────────────────────────────
    const orderRequest = {
      order_amount: plan.amount,
      order_currency: "INR",
      order_id: orderId,
      customer_details: {
        customer_id: `cust_${Date.now()}`,
        customer_email: customer_email || "customer@example.com",
        customer_phone: customer_phone,
      },
      order_meta: {
        return_url: returnUrl,
      },
      order_note: `Subscription: ${plan.name}`,
    };

    const response = await Cashfree.PGCreateOrder("2023-08-01", orderRequest);

    return res.status(200).json({
      payment_session_id: response.data.payment_session_id,
      order_id: response.data.order_id,
    });
  } catch (error) {
    console.error("Create order error:", error?.response?.data || error.message);
    return res.status(500).json({
      error: "Failed to create order",
      details: error?.response?.data?.message || error.message,
    });
  }
};
