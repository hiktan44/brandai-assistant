import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { image_url, prompt } = await req.json();

    if (!image_url) {
      return Response.json({ error: 'image_url is required' }, { status: 400 });
    }



    const REPLICATE_API_TOKEN = Deno.env.get('REPLICATE_API_TOKEN');
    if (!REPLICATE_API_TOKEN) {
      return Response.json({ error: 'REPLICATE_API_TOKEN not configured. Please add it in App Settings > Secrets.' }, { status: 500 });
    }

    // Call Replicate API (Stable Video Diffusion)
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: "3f0457e4619daac51203dedb472816f3afc54a3c84fa696d0d429552dad14439", // stable-video-diffusion-img2vid-xt
        input: {
          cond_aug: 0.02,
          decoding_t: 7,
          input_image: image_url,
          video_length: "14 frames_with_svd_xt",
          sizing_strategy: "maintain_aspect_ratio",
          motion_bucket_id: 127,
          frames_per_second: 6
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Replicate API error: ${error}` }, { status: 500 });
    }

    const prediction = await response.json();
    
    return Response.json({
      success: true,
      message: 'Animation generation started',
      prediction_id: prediction.id,
      status: prediction.status,
      // The frontend will need to poll for the result using the prediction ID
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});