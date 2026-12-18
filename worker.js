export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/create-checkout-session") {
      if (!env.STRIPE_SECRET_KEY) {
        return new Response(
          JSON.stringify({ error: "Missing STRIPE_SECRET_KEY environment variable." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      let body = {};
      try {
        body = await request.json();
      } catch {
        // Default empty body
      }

      const origin = url.origin;
      const params = new URLSearchParams();
      params.append("mode", "payment");

      if (body.mode === "hosted") {
        // Hosted Checkout supports your custom_unit_amount Price
        params.append("line_items[0][price]", "price_1UnmJO0k0JeDEbzrKlWxjw0F");
        params.append("line_items[0][quantity]", "1");
        params.append("success_url", `${origin}/support?status=success`);
        params.append("cancel_url", `${origin}/support?status=cancel`);
      } else {
        // Embedded Checkout uses fixed amounts
        const allowed = [1000, 2500, 5000, 10000];
        const amount = allowed.includes(Number(body.amount)) ? Number(body.amount) : 2500;
        params.append("ui_mode", "form");
        params.append("line_items[0][price_data][currency]", "usd");
        params.append("line_items[0][price_data][product_data][name]", "Diaspora of Excellence Support");
        params.append("line_items[0][price_data][unit_amount]", String(amount));
        params.append("line_items[0][quantity]", "1");
        params.append("return_url", `${origin}/support?session_id={CHECKOUT_SESSION_ID}`);
      }

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });

      const data = await stripeRes.json();

      if (!stripeRes.ok) {
        return new Response(
          JSON.stringify({ error: data?.error?.message || "Stripe error" }),
          { status: stripeRes.status, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          client_secret: data.client_secret,
          url: data.url,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
