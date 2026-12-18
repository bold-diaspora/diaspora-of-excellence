export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      request.method === "POST" &&
      url.pathname === "/create-checkout-session"
    ) {
      if (!env.STRIPE_SECRET_KEY) {
        return Response.json(
          { error: "Payment service is unavailable." },
          { status: 500 }
        );
      }

      try {
        let body;

        try {
          body = await request.json();
        } catch {
          return Response.json(
            { error: "Invalid request." },
            { status: 400 }
          );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return Response.json(
            { error: "Invalid request." },
            { status: 400 }
          );
        }

        const origin = url.origin;
        const params = new URLSearchParams();

        params.append("mode", "payment");
        params.append("line_items[0][quantity]", "1");

        if (body.mode === "hosted") {
          // Custom amount through Stripe-hosted Checkout

          params.append(
            "line_items[0][price]",
            "price_1UnmJO0k0JeDEbzrKlWxjw0F"
          );

          params.append(
            "success_url",
            `${origin}/support/?status=success`
          );

          params.append(
            "cancel_url",
            `${origin}/support/?status=cancel`
          );

        } else {
          // Fixed amount through Embedded Checkout

          const allowed = [1000, 2500, 5000, 10000];

          const amount =
            body.amount === undefined ? 2500 : Number(body.amount);

          if (!allowed.includes(amount)) {
            return Response.json(
              { error: "Invalid contribution amount." },
              { status: 400 }
            );
          }

          params.append("ui_mode", "embedded_page");

          params.append(
            "line_items[0][price_data][currency]",
            "usd"
          );

          params.append(
            "line_items[0][price_data][product_data][name]",
            "Diaspora of Excellence Support"
          );

          params.append(
            "line_items[0][price_data][unit_amount]",
            String(amount)
          );

          params.append(
            "return_url",
            `${origin}/support/?session_id={CHECKOUT_SESSION_ID}`
          );
        }

        const headers = {
          Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        };

        if (body.mode !== "hosted") {
          headers["Stripe-Version"] = "2026-12-16.endive";
        }

        const stripeRes = await fetch(
          "https://api.stripe.com/v1/checkout/sessions",
          {
            method: "POST",
            headers,
            body: params.toString(),
          }
        );

        const data = await stripeRes.json();

        if (!stripeRes.ok) {
          console.error(
            "Stripe checkout error:",
            data.error?.message
          );

          return Response.json(
            { error: "Unable to create checkout session." },
            { status: stripeRes.status }
          );
        }

        return Response.json(
          {
            client_secret: data.client_secret || null,
            url: data.url || null,
          },
          {
            status: 200,
            headers: {
              "Cache-Control": "no-store",
            },
          }
        );

      } catch (error) {
        console.error("Checkout request failed:", error.name);

        return Response.json(
          { error: "Unable to connect to Stripe." },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
