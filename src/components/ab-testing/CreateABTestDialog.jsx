import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Loader2, FlaskConical } from "lucide-react";

export default function CreateABTestDialog({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("instagram");
  const [variableType, setVariableType] = useState("caption");
  const [variationCount, setVariationCount] = useState(2);
  const [customPrompt, setCustomPrompt] = useState("");

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => base44.entities.Campaign.list("-created_date"),
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const handleCreate = async () => {
    if (!selectedCampaign) return;
    
    setLoading(true);
    try {
      // 1. Create AB Test Record
      const campaign = campaigns.find(c => c.id === selectedCampaign);
      const brand = brands.find(b => b.id === campaign.brand_id);
      
      const newTest = await base44.entities.ABTest.create({
        campaign_id: selectedCampaign,
        brand_id: brand.id,
        platform: selectedPlatform,
        variable_type: variableType,
        status: "running",
        start_date: new Date().toISOString()
      });

      // 2. Generate Variations using LLM
      const prompt = `
        ${selectedPlatform} için A/B testi varyasyonları oluştur.
        Marka: ${brand.brand_name}
        Kampanya: ${campaign.name}
        Konu: ${campaign.topic}
        Ton: ${brand.tone}
        
        Test Değişkeni: ${variableType.toUpperCase()}
        Varyasyon Sayısı: ${variationCount}
        ${customPrompt ? `Özel Talimat: ${customPrompt}` : ""}

        Değişken Türüne Göre Strateji:
        - caption: Her varyasyonda tamamen farklı bir metin yapısı ve uzunluk kullan.
        - tone: Her varyasyonda farklı bir ton kullan (örn: biri samimi, biri resmi).
        - creative: Her varyasyonda farklı bir görsel konsepti öner.

        JSON döndür:
        {
          "variations": [
            {
              "caption": "...",
              "hashtags": ["tag1", "tag2"],
              "image_prompt": "..."
            }
          ]
        }
      `;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            variations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  caption: { type: "string" },
                  hashtags: { type: "array", items: { type: "string" } },
                  image_prompt: { type: "string" }
                }
              }
            }
          }
        }
      });

      // 3. Create Content Records for Variations
      for (let i = 0; i < result.variations.length; i++) {
        const variant = result.variations[i];
        await base44.entities.Content.create({
          brand_id: brand.id,
          campaign_id: campaign.id,
          ab_test_id: newTest.id,
          platform: selectedPlatform,
          content_type: "post",
          caption: variant.caption,
          hashtags: variant.hashtags,
          image_prompt: variant.image_prompt,
          campaign_topic: campaign.topic,
          status: "draft",
          version: i + 1,
          metrics: { likes: 0, clicks: 0, reach: 0 },
          performance_score: 0
        });
      }

      window.location.reload(); // Refresh to see new test
    } catch (error) {
      console.error(error);
      alert("Test oluşturulurken hata oluştu");
    } finally {
      setLoading(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 text-white border-white/10 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-violet-400" />
            Yeni A/B Testi Oluştur
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Kampanya Seç</Label>
            <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue placeholder="Kampanya seçin..." />
              </SelectTrigger>
              <SelectContent>
                {campaigns.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Test Değişkeni</Label>
              <Select value={variableType} onValueChange={setVariableType}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="caption">Metin (Caption)</SelectItem>
                  <SelectItem value="tone">Ses Tonu</SelectItem>
                  <SelectItem value="creative">Görsel Konsept</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Varyasyon Sayısı: {variationCount}</Label>
            <div className="flex gap-2">
              {[2, 3, 4].map(num => (
                <button
                  key={num}
                  onClick={() => setVariationCount(num)}
                  className={`flex-1 py-2 rounded-lg border text-sm transition-all ${
                    variationCount === num 
                      ? 'bg-violet-500 border-violet-500 text-white' 
                      : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  {num} Varyasyon
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Özel Talimatlar (Opsiyonel)</Label>
            <Textarea 
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Örn: Varyasyon A daha kısa ve vurucu olsun, Varyasyon B soru sorsun..."
              className="bg-white/5 border-white/10"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="hover:bg-white/10">İptal</Button>
          <Button 
            onClick={handleCreate} 
            disabled={!selectedCampaign || loading}
            className="bg-gradient-to-r from-violet-600 to-indigo-600"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Testi Başlat"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}