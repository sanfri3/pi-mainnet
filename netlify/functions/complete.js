const PI_API_KEY = process.env.PI_API_KEY;
const PI_API_BASE = "https://api.minepi.com/v2";

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { paymentId, txid } = JSON.parse(event.body || "{}");
    if (!paymentId || !txid) {
      return { statusCode: 400, body: JSON.stringify({ error: "paymentId and txid required" }) };
    }

    // Block IDs that could change the API path
    if (!/^[A-Za-z0-9_-]+$/.test(String(paymentId))) {
      return { statusCode: 400, body: JSON.stringify({ error: "invalid paymentId" }) };
    }

    const res = await fetch(`${PI_API_BASE}/payments/${paymentId}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${PI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ txid }),
    });

    const data = await res.json().catch(() => ({}));

    return {
      statusCode: res.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || "Internal error" }),
    };
  }
};
