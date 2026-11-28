import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let action, brand_id, type, topic, current_text, instructions;
    try {
      const body = await req.json();
      action = body.action;
      brand_id = body.brand_id;
      type = body.type;
      topic = body.topic;
      current_text = body.current_text;
      instructions = body.instructions;
    } catch (e) {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    if (!brand_id) {
      return Response.json({ error: 'Brand ID is required' }, { status: 400 });
    }

    // Fetch Brand Data
    const brands = await base44.entities.Brand.filter({ id: brand_id });
    const brand = brands[0];

    if (!brand) {
      return Response.json({ error: 'Brand not found' }, { status: 404 });
    }

    const brandContext = `
      Marka Adı: ${brand.brand_name}
      Sektör: ${brand.industry}
      Ton: ${brand.tone}
      Açıklama: ${brand.description}
      Hedef Kitle: ${brand.target_audience}
      Marka Kişiliği: ${brand.brand_personality}
    `;

    let prompt = "";
    let systemInstruction = "Sen profesyonel bir içerik yazarısın ve marka stratejistisin. Verilen marka DNA'sına birebir sadık kalarak içerik üretir veya analiz edersin. TÜM CEVAPLAR TÜRKÇE OLMALIDIR.";

    if (action === "generate") {
      if (type === "blog_post") {
        prompt = `
          ${brandContext}
          
          GÖREV: Yukarıdaki marka için SEO uyumlu, ilgi çekici bir Blog Yazısı Taslağı oluştur.
          KONU: ${topic}
          
          İstenen Çıktı Formatı (HTML):
          Başlık (h1), Giriş, Alt Başlıklar (h2), Paragraflar ve Sonuç.
          
          Kurallar:
          1. Markanın tonunu (${brand.tone}) yansıt.
          2. Hedef kitleye (${brand.target_audience}) hitap et.
          3. Okunaklı, akıcı ve profesyonel olsun.
        `;
      } else if (type === "ad_copy") {
        prompt = `
          ${brandContext}
          
          GÖREV: Yukarıdaki marka için yüksek dönüşüm odaklı Reklam Metinleri (Ad Copy) oluştur.
          KONU/ÜRÜN: ${topic}
          
          İstenen Çıktı Formatı (HTML):
          Her biri farklı bir açıdan yaklaşan 3 farklı reklam varyasyonu oluştur.
          Varyasyon 1: Dikkat Çekici
          Varyasyon 2: Fayda Odaklı
          Varyasyon 3: Hikaye Odaklı
          
          Her varyasyon için Başlık ve Reklam Metni yaz.
        `;
      } else if (type === "social") {
        prompt = `
          ${brandContext}
          
          GÖREV: Yukarıdaki marka için sosyal medya gönderi taslağı oluştur.
          DURUM/KONU: ${topic}
          
          İstenen Çıktı Formatı (HTML):
          Gönderi Metni (Caption) ve Hashtagler.
        `;
      }
    } else if (action === "analyze") {
      prompt = `
        ${brandContext}
        
        GÖREV: Aşağıdaki metni Marka DNA'sına uygunluk açısından analiz et.
        
        ANALİZ EDİLECEK METİN:
        ${current_text}
        
        Lütfen şunları değerlendir:
        1. Marka Tonuna Uygunluk (0-10 puan ve açıklama)
        2. Hedef Kitleye Uygunluk (0-10 puan ve açıklama)
        3. Gelişim Önerileri (Maddeler halinde)
        
        Cevabı HTML formatında (maddeli liste, bold başlıklar vb.) ver.
      `;
    } else if (action === "refine") {
      prompt = `
        ${brandContext}
        
        GÖREV: Aşağıdaki metni verilen talimata göre yeniden düzenle/iyileştir.
        
        MEVCUT METİN:
        ${current_text}
        
        TALİMAT: ${instructions}
        
        Kurallar:
        1. Marka tonunu koru.
        2. Sadece revize edilmiş metni döndür (HTML formatında).
      `;
    }

    // Call Gemini 4 Hydrogen
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) {
      return Response.json({ error: 'GEMINI_API_KEY is not set' }, { status: 500 });
    }
    const GEMINI_MODEL = Deno.env.get('GEMINI_TEXT_MODEL') || 'gemini-4-hydrogen';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingLevel: 'LOW' },
            // Default to text output since we want HTML/Text, not JSON structure here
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

    // Clean up potential markdown code blocks if the LLM wraps the output
    if (text) {
       text = text.trim().replace(/^```html\s*/i, '').replace(/```$/, '').trim();
    }

    return Response.json({ output: text });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});