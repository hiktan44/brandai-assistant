import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { image_url } = await req.json();

    if (!image_url) {
      return Response.json({ error: 'image_url is required' }, { status: 400 });
    }

    const FAL_KEY = Deno.env.get('FAL_KEY');
    if (!FAL_KEY) {
      return Response.json({ error: 'FAL_KEY not configured' }, { status: 500 });
    }

    // Using Fal.ai Kling Video (High Quality, Image + Prompt, Longer duration)
    // Supports 5s or 10s. User asked for 8s, so we'll use 10s.
    const response = await fetch("https://queue.fal.run/fal-ai/kling-video/v1/standard/image-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: image_url,
        prompt: prompt, // Uses the prompt for guided generation
        duration: "10",  // Generate 10 seconds video
        aspect_ratio: "1:1" // Matches the square images usually
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Fal.ai API error: ${error}` }, { status: 500 });
    }

    const result = await response.json();
    
    // Fal.ai returns request_id in the response for queued requests
    return Response.json({
        success: true,
        message: 'Animation started',
        prediction_id: result.request_id,
        status: "processing"
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});