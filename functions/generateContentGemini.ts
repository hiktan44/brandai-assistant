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

    // Using Gemini 4 Hydrogen - Fast and reliable text/JSON generation
    const GEMINI_MODEL = Deno.env.get('GEMINI_TEXT_MODEL') || 'gemini-4-hydrogen';
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are BrandAI Assistant, a helpful and creative AI assistant. Return purely valid JSON." }]
          },
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingLevel: 'LOW' },
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return Response.json({ error: `Gemini API error: ${errorText}` }, { status: 500 });
    }

    const data = await response.json();
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    let text = parts
      .filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
      .map((p: { text: string }) => p.text)
      .join('');
    
    if (!text) {
       return Response.json({ error: 'No content generated' }, { status: 500 });
    }

    // Clean up potential markdown code blocks
    text = text.trim();
    if (text.startsWith('```')) {
      text = text.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      console.error("Failed parsing JSON:", text);
      return Response.json({ error: 'Failed to parse JSON response: ' + e.message, raw: text }, { status: 500 });
    }

    return Response.json(parsed);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});