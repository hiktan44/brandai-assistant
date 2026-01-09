import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, aspectRatio } = await req.json();

    if (!prompt) {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const FAL_KEY = Deno.env.get('FAL_KEY');
    if (!FAL_KEY) {
      return Response.json({ error: 'FAL_KEY not configured' }, { status: 500 });
    }

    // Using Fal.ai Flux/Dev ("Nano Banana 3.1" requested configuration)
    // Optimized for high quality social media content
    const MODEL_ENDPOINT = "fal-ai/flux/dev"; 
    
    let imageSize = "square_hd";
    if (aspectRatio === "9:16") {
      imageSize = "portrait_16_9"; // Flux usually handles "portrait_16_9" or explicit dimensions
    } else if (aspectRatio === "16:9") {
      imageSize = "landscape_16_9";
    }

    // Use fal.run for synchronous execution (waits for result)
    const response = await fetch(`https://fal.run/${MODEL_ENDPOINT}`, {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
        image_size: imageSize,
        num_inference_steps: 30,
        guidance_scale: 3.5,
        enable_safety_checker: false
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Fal.ai API error: ${error}` }, { status: 500 });
    }

    const result = await response.json();
    
    if (result.images && result.images.length > 0) {
        return Response.json({ url: result.images[0].url });
    } else {
        return Response.json({ error: "No image generated" }, { status: 500 });
    }

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});