import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/seed-words")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("x-seed-token");
        if (!process.env["SEED_TOKEN"] || token !== process.env["SEED_TOKEN"]) {
          return new Response("Unauthorized", { status: 401 });
        }
        const rows = (await request.json()) as Array<Record<string, unknown>>;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error, count } = await supabaseAdmin
          .from("dictionary_words")
          .insert(rows as never, { count: "exact" });
        if (error) return new Response(error.message, { status: 500 });
        return Response.json({ inserted: count ?? rows.length });
      },
    },
  },
});
