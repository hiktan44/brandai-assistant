import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, schema } = await req.json();

    // Use built-in integration instead of direct fetch
    // This handles model selection and authentication automatically
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      response_json_schema: {
          type: "object",
          properties: {
              caption: { type: "string" },
              hashtags: { type: "array", items: { type: "string" } },
              image_prompt: { type: "string" }
          },
          required: ["caption", "hashtags", "image_prompt"]
      }
    });

    // InvokeLLM with response_json_schema returns an object, not string
    return Response.json(response);

  } catch (error) {
    console.error("Generate Content Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});