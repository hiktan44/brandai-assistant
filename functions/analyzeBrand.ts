import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scrapedData } = await req.json();

    if (!scrapedData) {
      return Response.json({ error: 'No scraped data provided' }, { status: 400 });
    }

    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) {
      return Response.json({ error: 'GEMINI_API_KEY is not set' }, { status: 500 });
    }

    // Sanitize inputs to prevent template literal breakage
    const safeTitle = (scrapedData.title || '').replace(/`/g, "'");
    const safeDescription = (scrapedData.description || '').replace(/`/g, "'");
    const safeText = (scrapedData.text_content || '').replace(/`/g, "'");

    const prompt = `
        Bu web sitesini analiz et ve marka DNA'sını çıkar.
        
        Web Sitesi Başlığı: ${safeTitle}
        Web Sitesi Açıklaması: ${safeDescription}
        
        Web Sitesi İçeriği (Text):
        ${safeText}

        Web Sitesinde Tespit Edilen Hex Renk Kodları (Sıklığa göre):
        ${JSON.stringify(scrapedData.detected_colors || [])}
        
        Web Sitesinde Bulunan Görsel URL'leri:
        ${JSON.stringify(scrapedData.image_urls || [])}
        
        Lütfen yukarıdaki verilere dayanarak aşağıdaki JSON formatında marka bilgilerini çıkar.
        
        KRİTİK TALİMATLAR:
        1. "logo_url": Yukarıdaki görsel URL listesinden LOGO olmaya en uygun olanı seç. Genellikle 'logo' kelimesini içeren veya header'da bulunan görseldir.
        2. "brand_images": Yukarıdaki görsel URL listesinden ürün, hizmet, içerik veya marka ile ilgili olan TÜM görselleri seç. İkonları, çok küçük resimleri ve sosyal medya logolarını hariç tut ama onun dışında bulabildiğin kadar çok görsel al (20-30+ adet). Sadece verilen listeden seçim yap.
        3. "colors": Yukarıda verilen "Tespit Edilen Hex Renk Kodları" listesinden markanın kurumsal kimliğini en iyi yansıtan 5-8 rengi seç. Beyaz (#ffffff) ve siyah (#000000) gibi çok yaygın renkleri sadece gerekliyse ekle. Eğer liste boşsa, metin içeriğinden veya görsellerden renkleri tahmin et.
        
        JSON Şeması:
        {
          "brand_name": "Şirket/marka adı",
          "logo_url": "Seçilen logo URL'si",
          "brand_images": ["Seçilen marka görsel URL'leri"],
          "colors": ["6-8 hex renk kodu dizisi"],
          "primary_color": "Ana renk",
          "secondary_color": "İkincil renk",
          "tone": "Marka tonu (Profesyonel, Samimi, vb.)",
          "industry": "Sektör",
          "tagline": "Slogan",
          "description": "Marka açıklaması (4-5 cümle)",
          "brand_values": ["Marka değerleri"],
          "target_audience": "Hedef kitle",
          "visual_style": "Görsel stil",
          "brand_personality": "Marka kişiliği"
        }
        
        HER ŞEY TÜRKÇE OLMALI. Sadece saf JSON döndür.
    `;

    const GEMINI_MODEL = Deno.env.get('GEMINI_TEXT_MODEL') || 'gemini-4-hydrogen';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: "You are a senior brand strategist. You analyze website data to extract brand identity. You MUST return valid JSON matching the requested structure." }]
          },
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            maxOutputTokens: 16384,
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

    text = text.trim();
    if (text.startsWith('```')) {
      text = text.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      console.error("Failed parsing JSON:", text);
      return Response.json({ error: 'Failed to parse JSON response', raw: text }, { status: 500 });
    }

    return Response.json(parsed);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});