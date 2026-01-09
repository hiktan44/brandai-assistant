import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, schema } = await req.json();
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

    if (!GEMINI_API_KEY) {
      return Response.json({ error: 'GEMINI_API_KEY is not set' }, { status: 500 });
    }

    // Using Gemini 1.5 Flash (Faster and stable)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are Nano Banana AI, a helpful and creative AI assistant." }]
          },
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            temperature: 0.7,
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json({ error: `Gemini API error: ${errorText}` }, { status: 500 });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
       return Response.json({ error: 'No content generated' }, { status: 500 });
    }

    let parsed;
    try {
      // Robust JSON extraction: find the first '{' and the last '}'
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : text;
      
      parsed = JSON.parse(jsonString);
    } catch (e) {
      console.error("JSON Parse Error:", e);
      console.error("Raw Text from Gemini:", text);
      return Response.json({ error: 'Failed to parse JSON response: ' + e.message, raw_text: text }, { status: 500 });
    }

    return Response.json(parsed);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});