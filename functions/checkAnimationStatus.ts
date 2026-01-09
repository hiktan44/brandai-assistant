import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prediction_id } = await req.json(); // prediction_id is the request_id from fal.ai

    if (!prediction_id) {
      return Response.json({ error: 'prediction_id is required' }, { status: 400 });
    }

    const FAL_KEY = Deno.env.get('FAL_KEY');
    if (!FAL_KEY) {
      return Response.json({ error: 'FAL_KEY not configured' }, { status: 500 });
    }

    // Check status of the request
    // Using the requests endpoint for status (Kling Video)
    const response = await fetch(`https://queue.fal.run/fal-ai/kling-video/v1/standard/image-to-video/requests/${prediction_id}`, {
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
        // If 404, it might be too early or invalid ID. 
        if (response.status === 404) {
             return Response.json({ status: 'processing', fal_status: 'NOT_FOUND_YET' });
        }
        
        const error = await response.text();
        console.error("Fal API Error:", error);
        
        // Return processing so we don't kill the loop for transient errors
        if (response.status >= 500) {
            return Response.json({ status: 'processing', fal_status: 'API_ERROR_RETRYING' });
        }
        return Response.json({ error: `Fal.ai API error: ${error}` }, { status: response.status });
    }

    const result = await response.json();
    
    // Normalize status to what frontend expects (succeeded, failed, processing)
    // Fal.ai statuses: IN_QUEUE, IN_PROGRESS, COMPLETED, FAILED
    let status = 'processing';
    let output = null;

    if (result.status === 'COMPLETED') {
      status = 'succeeded';
      
      // Attempt to get output from result directly
      output = result.video?.url || result.video_url || (result.images && result.images[0]?.url);

      // If not present, fetch from response_url (standard Fal.ai queue behavior)
      if (!output && result.response_url) {
        try {
            const finalResponse = await fetch(result.response_url);
            if (finalResponse.ok) {
                const finalResult = await finalResponse.json();
                output = finalResult.video?.url || finalResult.video_url || (finalResult.images && finalResult.images[0]?.url);
            }
        } catch (e) {
            console.error("Error fetching response_url:", e);
        }
      }
    } else if (result.status === 'FAILED') {
      status = 'failed';
    }

    return Response.json({
      status: status,
      output: output,
      original_status: result.status
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});