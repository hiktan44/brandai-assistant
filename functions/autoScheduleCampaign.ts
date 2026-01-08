import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

export default Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { campaign_id, start_date, duration_weeks, posts_per_week, platforms } = await req.json();

    if (!campaign_id) {
      return Response.json({ error: 'Missing campaign_id' }, { status: 400 });
    }

    // 1. Fetch Context
    const campaigns = await base44.entities.Campaign.filter({ id: campaign_id });
    const campaign = campaigns[0];
    if (!campaign) return Response.json({ error: 'Campaign not found' }, { status: 404 });

    const brands = await base44.entities.Brand.filter({ id: campaign.brand_id });
    const brand = brands[0];

    // Fetch top performing past content for style reference
    const topContent = await base44.entities.Content.filter(
        { brand_id: brand.id }, 
        '-performance_score', 
        3
    );

    const styleReference = topContent.map(c => 
        `[Platform: ${c.platform}, Score: ${c.performance_score}] "${c.caption}"`
    ).join('\n');

    // 2. Generate Plan via LLM
    const totalPosts = duration_weeks * posts_per_week;
    
    const prompt = `
      Create a social media content calendar for:
      Brand: ${brand.brand_name} (${brand.industry}, ${brand.tone})
      Campaign: ${campaign.name} (${campaign.topic})
      Target Platforms: ${platforms.join(', ')}
      
      Requirements:
      - Generate ${totalPosts} unique posts starting from ${start_date}.
      - Spread them wisely over ${duration_weeks} weeks.
      - Determine the OPTIMAL DATE AND TIME for each post based on the platform's best engagement times (e.g., LinkedIn on Tue-Thu mornings, Instagram on evenings).
      - Success Reference (emulate this style):
      ${styleReference}

      Return a JSON object with a "schedule" array. Each item:
      - platform: string (one of the target platforms)
      - scheduled_date: ISO 8601 string (e.g., "2024-06-15T10:00:00.000Z")
      - caption: string (Turkish, engaging)
      - hashtags: array of strings
      - image_prompt: string (English, for AI generation)
      - content_type: "post"
      - reason_for_time: string (Short explanation why this time was chosen, e.g. "Best for B2B engagement")
    `;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      response_json_schema: {
        type: "object",
        properties: {
          schedule: {
            type: "array",
            items: {
              type: "object",
              properties: {
                platform: { type: "string" },
                scheduled_date: { type: "string" },
                caption: { type: "string" },
                hashtags: { type: "array", items: { type: "string" } },
                image_prompt: { type: "string" },
                content_type: { type: "string" },
                reason_for_time: { type: "string" }
              }
            }
          }
        }
      }
    });

    // 3. Create Draft Entities
    const createdContents = [];
    for (const item of result.schedule) {
        const content = await base44.entities.Content.create({
            brand_id: brand.id,
            campaign_id: campaign.id,
            platform: item.platform.toLowerCase(),
            content_type: item.content_type || 'post',
            caption: item.caption,
            hashtags: item.hashtags,
            image_prompt: item.image_prompt,
            campaign_topic: campaign.topic,
            status: 'draft', // Draft until approved
            scheduled_date: item.scheduled_date,
            version: 1,
            metrics: { likes: 0, clicks: 0, reach: 0 },
            performance_score: 0,
            ai_scheduling_reason: item.reason_for_time // We might want to save this hint if we had a field, typically users just see the time.
        });
        createdContents.push(content);
    }

    return Response.json({ success: true, count: createdContents.length });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});