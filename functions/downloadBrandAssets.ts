import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let urls, baseUrl;
    try {
      const body = await req.json();
      urls = body.urls;
      baseUrl = body.baseUrl;
    } catch (e) {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return Response.json({ error: 'urls array is required' }, { status: 400 });
    }

    // const uploadedUrls = []; // Removed duplicate declaration

    const downloadAndUpload = async (url) => {
      if (!url || url === 'null' || url === 'undefined') return null;

      try {
        // Handle relative URLs
        if (baseUrl && !url.startsWith('http') && !url.startsWith('data:')) {
          try {
             url = new URL(url, baseUrl).href;
          } catch (e) {
             console.log('Error resolving relative url', url);
             return null;
          }
        }

        // Timeout for download (5 seconds)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        // Download the image
        const imageResponse = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            'Referer': baseUrl || url
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!imageResponse.ok) {
          console.log(`Failed to download: ${url}`);
          return null;
        }

        const blob = await imageResponse.blob();
        
        // Upload to Base44
        const uploadResult = await base44.integrations.Core.UploadFile({
          file: blob
        });

        return uploadResult.file_url;
      } catch (error) {
        console.log(`Error downloading ${url}:`, error.message);
        return null;
      }
    };

    // Process in parallel with a limit of 5 concurrent uploads
    const results = [];
    const batchSize = 5;
    
    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map(downloadAndUpload));
      results.push(...batchResults);
    }
    
    const finalUploadedUrls = results.filter(Boolean);

    return Response.json({ 
      uploaded_urls: finalUploadedUrls,
      total_requested: urls.length,
      total_uploaded: finalUploadedUrls.length
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});