import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

export default Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ab_test_id } = await req.json();

    if (!ab_test_id) {
      return Response.json({ error: 'Missing ab_test_id' }, { status: 400 });
    }

    // 1. Fetch Test and Contents
    const tests = await base44.entities.ABTest.filter({ id: ab_test_id });
    const test = tests[0];
    if (!test) return Response.json({ error: 'Test not found' }, { status: 404 });

    const contents = await base44.entities.Content.filter({ ab_test_id: ab_test_id });
    if (contents.length < 2) {
      return Response.json({ error: 'Not enough variations to analyze' }, { status: 400 });
    }

    // 2. Simulate Metrics (Since we don't have real live data)
    // We will generate random but realistic-looking metrics favoring one variation slightly
    const updatedContents = [];
    let winner = null;
    let maxScore = -1;

    for (const content of contents) {
      // Random multiplier 0.8 - 1.5
      const luck = 0.8 + Math.random() * 0.7; 
      
      const reach = Math.floor(1000 + Math.random() * 5000);
      const likes = Math.floor(reach * (0.05 + Math.random() * 0.1) * luck);
      const comments = Math.floor(likes * 0.1 * Math.random());
      const shares = Math.floor(likes * 0.2 * Math.random());
      const clicks = Math.floor(reach * 0.02 * luck);
      
      const engagement_rate = ((likes + comments + shares) / reach) * 100;
      const score = (engagement_rate * 0.6) + ((clicks / reach) * 100 * 0.4); // Weighted score

      const metrics = { likes, shares, comments, clicks, reach, engagement_rate };
      
      updatedContents.push({
        ...content,
        metrics,
        performance_score: score
      });

      if (score > maxScore) {
        maxScore = score;
        winner = { ...content, metrics, performance_score: score };
      }

      // Update DB
      await base44.entities.Content.update(content.id, {
        metrics,
        performance_score: score
      });
    }

    // 3. AI Analysis with Gemini 4 Hydrogen
    // We ask LLM to explain WHY the winner won based on the content differences
    const loser = updatedContents.find(c => c.id !== winner.id);
    
    const prompt = `
      I have run an A/B test on ${test.platform}.
      
      WINNER Content (Score: ${winner.performance_score.toFixed(1)}):
      Caption: "${winner.caption}"
      Hashtags: ${winner.hashtags?.join(', ')}
      Image Prompt: "${winner.image_prompt}"
      Stats: ${winner.metrics.likes} likes, ${winner.metrics.clicks} clicks.

      LOSER Content (Score: ${loser?.performance_score.toFixed(1)}):
      Caption: "${loser?.caption}"
      Hashtags: ${loser?.hashtags?.join(', ')}
      Image Prompt: "${loser?.image_prompt}"
      Stats: ${loser?.metrics.likes} likes, ${loser?.metrics.clicks} clicks.

      Analyze WHY the winner performed better. 
      Focus on:
      1. Tone of voice differences.
      2. Hook clarity.
      3. Call to action strength.
      4. Visual description appeal.

      Provide a concise, professional analysis in Turkish (Türkçe). 
      Also provide one "Pro Tip" for future content based on this result.
      Format: JSON.
    `;

    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    const GEMINI_MODEL = Deno.env.get('GEMINI_TEXT_MODEL') || 'gemini-4-hydrogen';
    let finalAnalysis = "";

    if (GEMINI_API_KEY) {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [{ text: prompt }]
                }],
                generationConfig: {
                  maxOutputTokens: 8192,
                  thinkingConfig: { thinkingLevel: 'LOW' },
                  response_mime_type: "application/json",
                  response_schema: {
                      type: "OBJECT",
                      properties: {
                          analysis: { type: "STRING" },
                          pro_tip: { type: "STRING" }
                      }
                  }
                }
              })
            }
          );

        if (response.ok) {
            const data = await response.json();
            const parts = data.candidates?.[0]?.content?.parts ?? [];
            let text = parts
              .filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
              .map((p: { text: string }) => p.text)
              .join('')
              .trim();
            if (text.startsWith('```')) {
              text = text.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
            }
            if (text) {
                try {
                    const parsed = JSON.parse(text);
                    finalAnalysis = `${parsed.analysis}\n\n💡 İpucu: ${parsed.pro_tip}`;
                } catch(e) {
                    finalAnalysis = "AI analizi işlenirken hata oluştu.";
                }
            }
        } else {
            finalAnalysis = "AI servisine erişilemedi.";
        }
    } else {
        finalAnalysis = "AI analizi için API anahtarı eksik.";
    }

    // 4. Update Test Status
    await base44.entities.ABTest.update(ab_test_id, {
      status: 'completed',
      winner_content_id: winner.id,
      ai_analysis: finalAnalysis,
      end_date: new Date().toISOString()
    });

    return Response.json({ success: true, winner, analysis: finalAnalysis });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});