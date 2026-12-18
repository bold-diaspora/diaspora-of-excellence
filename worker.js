export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/create-checkout-session" && request.method === "POST") {
      if (!env.STRIPE_SECRET_KEY) {
        return new Response(
          JSON.stringify({ error: "Missing STRIPE_SECRET_KEY environment variable.", keys: Object.keys(env || {}) }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      const params = new URLSearchParams();
      params.append("line_items[0][price]", "price_1UnmJO0k0JeDEbzrKlWxjw0F");
      params.append("line_items[0][quantity]", "1");
      params.append("billing_address_collection", "auto");
      params.append("submit_type", "auto");
      params.append("integration_identifier", "custom_embedded_web_0001");
      params.append("mode", "payment");
      params.append("ui_mode", "form");
      params.append("return_url", `${url.origin}/support?success=true`);

      try {
        const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
            "Content-Type": "application/x-www-form-urlencoded",
            "Stripe-Version": "2026-11-18.endive",
          },
          body: params.toString(),
        });

        const data = await response.json();

        if (!response.ok) {
          return new Response(
            JSON.stringify({ error: data.error?.message || "Failed to create session" }),
            { status: response.status, headers: { "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ client_secret: data.client_secret }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ error: err.message || "Internal server error" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
