import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prediction_id } = await req.json();

    if (!prediction_id) {
      return Response.json({ error: 'prediction_id is required' }, { status: 400 });
    }

    const REPLICATE_API_TOKEN = Deno.env.get('REPLICATE_API_TOKEN');
    if (!REPLICATE_API_TOKEN) {
      return Response.json({ error: 'REPLICATE_API_TOKEN not configured' }, { status: 500 });
    }

    const response = await fetch(`https://api.replicate.com/v1/predictions/${prediction_id}`, {
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Replicate API error: ${error}` }, { status: 500 });
    }

    const prediction = await response.json();
    
    return Response.json(prediction);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});