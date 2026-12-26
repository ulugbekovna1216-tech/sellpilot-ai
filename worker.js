import { onRequestPost } from "./functions/api/generate.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/generate") {
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({ error: "Method not allowed" }),
          {
            status: 405,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      return onRequestPost({ request, env });
    }

    return env.ASSETS.fetch(request);
  }
};
