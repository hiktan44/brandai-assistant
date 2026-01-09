import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { campaignId } = await req.json();

        // 1. Fetch Campaign Data
        const campaigns = await base44.entities.Campaign.filter({ id: campaignId });
        const campaign = campaigns[0];
        
        if (!campaign) {
            return Response.json({ error: 'Campaign not found' }, { status: 404 });
        }

        const brands = await base44.entities.Brand.filter({ id: campaign.brand_id });
        const brand = brands[0];

        const contents = await base44.entities.Content.filter({ campaign_id: campaignId });

        // 2. Aggregate Metrics
        const totalEngagement = contents.reduce((acc, c) => acc + (c.metrics?.likes || 0) + (c.metrics?.comments || 0), 0);
        const totalReach = contents.reduce((acc, c) => acc + (c.metrics?.reach || 0), 0);
        
        // 3. Generate AI Insights (Mocking AI part here or using InvokeLLM if needed for deeper insights)
        // For now, we return calculated data
        
        const insights = {
            total_posts: contents.length,
            total_engagement: totalEngagement,
            total_reach: totalReach,
            top_platform: contents.length > 0 ? contents[0].platform : 'N/A', // Simplified
            generated_at: new Date().toISOString()
        };

        return Response.json(insights);

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});