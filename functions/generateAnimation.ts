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
      return Response.json({ error: 'REPLICATE_API_TOKEN not configured' }, { status: 500 });
    }

    // Using Stable Video Diffusion (SVD) via Replicate
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Stable Video Diffusion XT
        version: "3f0457e4619daac51203dedb472816f3e3d4c0d1f77889641c6f8700626b4738",
        input: {
          input_image: image_url,
          video_length: "14_frames_with_svd_xt",
          sizing_strategy: "maintain_aspect_ratio",
          frames_per_second: 6,
          motion_bucket_id: 127,
          cond_aug: 0.02
        }
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Replicate API error: ${error}` }, { status: 500 });
    }

    const prediction = await response.json();
    
    return Response.json({
        success: true,
        message: 'Animation started',
        prediction_id: prediction.id,
        status: prediction.status
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});