const { Cashfree } = require("cashfree-pg");

const isProduction = process.env.CASHFREE_MODE === "PRODUCTION";

Cashfree.XClientId     = process.env.CASHFREE_APP_ID;
Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
Cashfree.XEnvironment  = isProduction
  ? Cashfree.Environment.PRODUCTION
  : Cashfree.Environment.SANDBOX;

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { order_id } = req.query;

  if (!order_id) {
    return res.status(400).json({ error: "order_id is required" });
  }

  try {
    const response = await Cashfree.PGFetchOrder("2023-08-01", order_id);
    const order = response.data;

    return res.status(200).json({
      order_id: order.order_id,
      order_status: order.order_status,
      order_amount: order.order_amount,
      payment_method: order.payment_group || null,
    });
  } catch (error) {
    console.error("Verify order error:", error?.response?.data || error.message);
    return res.status(500).json({
      error: "Failed to verify order",
      details: error?.response?.data?.message || error.message,
    });
  }
};
