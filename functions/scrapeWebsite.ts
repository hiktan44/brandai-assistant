import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { load } from 'npm:cheerio';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let url;
    try {
      const body = await req.json();
      url = body.url;
    } catch (e) {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    if (!url) {
      return Response.json({ error: 'URL is required' }, { status: 400 });
    }

    // Add protocol if missing
    let targetUrl = url;
    if (!targetUrl.startsWith('http')) {
      targetUrl = 'https://' + targetUrl;
    }

    console.log(`Scraping ${targetUrl}...`);

    let response;
    try {
      response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        },
        redirect: 'follow',
      });
    } catch (fetchError) {
      return Response.json({ error: `Web sitesine erişilemedi: ${fetchError.message}` }, { status: 422 });
    }

    if (!response.ok) {
      return Response.json({ error: `Web sitesi hatası (Durum: ${response.status}): ${response.statusText}` }, { status: 422 });
    }

    const contentType = response.headers.get("content-type");
    if (contentType && !contentType.includes("text/html")) {
       return Response.json({ error: `Desteklenmeyen içerik türü: ${contentType}. Sadece web siteleri (HTML) analiz edilebilir.` }, { status: 422 });
    }

    const html = await response.text();
    
    // Safety check: if HTML is too empty
    if (!html || html.length < 50) {
        return Response.json({ error: "Web sitesinden içerik alınamadı (Boş yanıt)." }, { status: 422 });
    }

    let $;
    try {
        $ = load(html);
    } catch (parseError) {
        console.error("Cheerio parsing failed:", parseError);
        return Response.json({ error: "Web sitesi içeriği ayrıştırılamadı." }, { status: 500 });
    }

    // Extract metadata
    const title = $('title').text() || $('meta[property="og:title"]').attr('content') || '';
    const description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';
    
    // Extract colors from raw HTML/CSS before cleanup
    const hexColorRegex = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
    const foundColors = html.match(hexColorRegex) || [];
    
    // Count frequency of each color
    const colorCounts = {};
    foundColors.forEach(color => {
      const normalized = color.toLowerCase();
      // Expand short hex codes if needed (e.g. #fff -> #ffffff)
      let fullHex = normalized;
      if (normalized.length === 4) {
        fullHex = '#' + normalized[1] + normalized[1] + normalized[2] + normalized[2] + normalized[3] + normalized[3];
      }
      colorCounts[fullHex] = (colorCounts[fullHex] || 0) + 1;
    });

    // Sort by frequency
    const sortedColors = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .slice(0, 20); // Top 20 colors

    // Extract text content (clean up)
    $('script, style, noscript, iframe, svg, nav, footer, header, aside').remove(); 
    const text_content = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 8000); 

    // Extract images
    const image_urls = new Set();
    
    // 1. Meta images (usually high quality)
    const ogImage = $('meta[property="og:image"]').attr('content');
    if (ogImage) image_urls.add(resolveUrl(ogImage, targetUrl));
    
    const twitterImage = $('meta[name="twitter:image"]').attr('content');
    if (twitterImage) image_urls.add(resolveUrl(twitterImage, targetUrl));

    // 2. Logo candidates
    $('img').each((i, el) => {
      const src = $(el).attr('src');
      if (src) {
        const fullUrl = resolveUrl(src, targetUrl);
        if (fullUrl && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(fullUrl)) {
           image_urls.add(fullUrl);
        }
      }
    });

    // Also look for links that might be images
    $('a').each((i, el) => {
        const href = $(el).attr('href');
        if (href && /\.(jpg|jpeg|png|webp)$/i.test(href)) {
            image_urls.add(resolveUrl(href, targetUrl));
        }
    });

    const imagesArray = Array.from(image_urls).filter(Boolean);

    return Response.json({
      title,
      description,
      text_content,
      image_urls: imagesArray.slice(0, 30), // Return top 30 unique images
      detected_colors: sortedColors
    });

  } catch (error) {
    console.error("Scrape failed:", error);
    return Response.json({ error: `Sunucu Hatası: ${error.message}` }, { status: 500 });
  }
});

function resolveUrl(url, base) {
  try {
    return new URL(url, base).href;
  } catch (e) {
    return null;
  }
}