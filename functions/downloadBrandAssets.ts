import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { urls, baseUrl } = await req.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return Response.json({ error: 'urls array is required' }, { status: 400 });
    }

    const uploadedUrls = [];

    for (let url of urls) {
      if (!url || url === 'null' || url === 'undefined') continue;

      try {
        // Handle relative URLs
        if (baseUrl && !url.startsWith('http') && !url.startsWith('data:')) {
          try {
             // Remove query params from base url to ensure clean join? 
             // actually new URL(url, baseUrl) handles it well.
             url = new URL(url, baseUrl).href;
          } catch (e) {
             console.log('Error resolving relative url', url);
             continue;
          }
        }

        // Download the image
        const imageResponse = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            'Referer': baseUrl || url
          }
        });

        if (!imageResponse.ok) {
          console.log(`Failed to download: ${url}`);
          continue;
        }

        const blob = await imageResponse.blob();
        
        // Upload to Base44
        const uploadResult = await base44.integrations.Core.UploadFile({
          file: blob
        });

        uploadedUrls.push(uploadResult.file_url);
      } catch (error) {
        console.log(`Error downloading ${url}:`, error.message);
      }
    }

    return Response.json({ 
      uploaded_urls: uploadedUrls,
      total_requested: urls.length,
      total_uploaded: uploadedUrls.length
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});