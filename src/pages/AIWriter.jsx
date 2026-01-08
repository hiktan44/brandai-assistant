import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Mail,
  MessageCircle,
  Headphones,
  Sparkles,
  Copy,
  Check,
  Loader2,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AIWriter() {
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [generatedText, setGeneratedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Inputs
  const [newsletterTopic, setNewsletterTopic] = useState("");
  const [socialInput, setSocialInput] = useState("");
  const [supportMessage, setSupportMessage] = useState("");

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    toast.success("Metin kopyalandı!");
    setTimeout(() => setCopied(false), 2000);
  };

  const generateText = async (type) => {
    if (!selectedBrand) {
      toast.error("Lütfen önce bir marka seçin.");
      return;
    }

    setIsGenerating(true);
    setGeneratedText("");

    let prompt = "";
    const brandContext = `
      Marka: ${selectedBrand.brand_name}
      Sektör: ${selectedBrand.industry || "Belirtilmemiş"}
      Ton: ${selectedBrand.tone || "Profesyonel"}
      Açıklama: ${selectedBrand.description || ""}
    `;

    if (type === "newsletter") {
      prompt = `
        ${brandContext}
        
        Görev: Yukarıdaki marka için bir e-posta bülteni yaz.
        Konu: ${newsletterTopic}
        
        Kurallar:
        1. Markanın tonuna (${selectedBrand.tone}) sadık kal.
        2. İlgi çekici bir konu başlığı (Subject Line) ekle.
        3. Okuyucuyu harekete geçiren bir dil kullan.
        4. Türkçe yaz.
      `;
    } else if (type === "social") {
      prompt = `
        ${brandContext}
        
        Görev: Aşağıdaki sosyal medya yorumuna/gönderisine marka adına yanıt ver.
        Gelen Mesaj: "${socialInput}"
        
        Kurallar:
        1. Markanın tonuna (${selectedBrand.tone}) uygun ol.
        2. Kısa, etkileşimi artırıcı ve samimi/profesyonel (tona göre) ol.
        3. Türkçe yaz.
      `;
    } else if (type === "support") {
      prompt = `
        ${brandContext}
        
        Görev: Aşağıdaki müşteri mesajına bir müşteri hizmetleri yanıtı oluştur.
        Müşteri Mesajı: "${supportMessage}"
        
        Kurallar:
        1. Empati kur ve çözüm odaklı ol.
        2. Markanın tonunu (${selectedBrand.tone}) koru ama profesyonelliği elden bırakma.
        3. Net ve anlaşılır ol.
        4. Türkçe yaz.
      `;
    }

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
      });
      setGeneratedText(result);
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Metin oluşturulurken bir hata oluştu.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Sparkles className="text-violet-400" />
            AI Yazar
          </h1>
          <p className="text-white/60">
            Markanızın DNA'sına uygun e-postalar, yanıtlar ve destek mesajları oluşturun.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Controls */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
              <label className="text-sm font-medium text-white/80 mb-2 block">
                Marka Seçin
              </label>
              <Select value={selectedBrandId} onValueChange={setSelectedBrandId}>
                <SelectTrigger className="w-full bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Marka seçiniz..." />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.brand_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {!selectedBrand && (
                <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex gap-2 text-yellow-200/80 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p>İşlem yapabilmek için lütfen önce bir marka seçin.</p>
                </div>
              )}
            </div>

            {selectedBrand && (
              <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6">
                <h3 className="text-sm font-medium text-white/60 mb-4">Marka Özeti</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-white/40 block text-xs">Sektör</span>
                    <span className="text-white/90">{selectedBrand.industry || "-"}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-xs">Ton</span>
                    <span className="inline-block px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-xs mt-1">
                      {selectedBrand.tone || "Standart"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Generation Tools */}
          <div className="md:col-span-2">
            <Tabs defaultValue="newsletter" className="w-full">
              <TabsList className="w-full bg-slate-900/50 border border-white/10 p-1 rounded-xl mb-6">
                <TabsTrigger value="newsletter" className="flex-1 gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white rounded-lg">
                  <Mail className="w-4 h-4" />
                  Bülten
                </TabsTrigger>
                <TabsTrigger value="social" className="flex-1 gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white rounded-lg">
                  <MessageCircle className="w-4 h-4" />
                  Sosyal Yanıt
                </TabsTrigger>
                <TabsTrigger value="support" className="flex-1 gap-2 data-[state=active]:bg-violet-600 data-[state=active]:text-white rounded-lg">
                  <Headphones className="w-4 h-4" />
                  Müşteri Destek
                </TabsTrigger>
              </TabsList>

              <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 min-h-[400px]">
                <TabsContent value="newsletter" className="mt-0 space-y-4">
                  <div>
                    <label className="text-sm text-white/80 mb-2 block">Bülten Konusu / İçeriği</label>
                    <Textarea 
                      placeholder="Örn: Yaz sezonu indirimleri başladı, %50'ye varan fırsatlar..."
                      className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                      value={newsletterTopic}
                      onChange={(e) => setNewsletterTopic(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={() => generateText("newsletter")}
                    disabled={isGenerating || !selectedBrand || !newsletterTopic}
                    className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Bülten Oluştur
                  </Button>
                </TabsContent>

                <TabsContent value="social" className="mt-0 space-y-4">
                  <div>
                    <label className="text-sm text-white/80 mb-2 block">Gelen Yorum / Mesaj</label>
                    <Textarea 
                      placeholder="Örn: Ürünleriniz harika ama kargo biraz gecikti..."
                      className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                      value={socialInput}
                      onChange={(e) => setSocialInput(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={() => generateText("social")}
                    disabled={isGenerating || !selectedBrand || !socialInput}
                    className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Yanıt Oluştur
                  </Button>
                </TabsContent>

                <TabsContent value="support" className="mt-0 space-y-4">
                  <div>
                    <label className="text-sm text-white/80 mb-2 block">Müşteri Sorunu</label>
                    <Textarea 
                      placeholder="Örn: İade işlemim hala onaylanmadı, sipariş no: 12345..."
                      className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={() => generateText("support")}
                    disabled={isGenerating || !selectedBrand || !supportMessage}
                    className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Destek Mesajı Oluştur
                  </Button>
                </TabsContent>

                {/* Output Area */}
                {generatedText && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 pt-6 border-t border-white/10"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-medium text-white/60">Oluşturulan İçerik</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopy}
                        className={copied ? "text-green-400" : "text-white/60 hover:text-white"}
                      >
                        {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                        {copied ? "Kopyalandı" : "Kopyala"}
                      </Button>
                    </div>
                    <div className="bg-black/30 rounded-xl p-4 text-white/90 whitespace-pre-wrap text-sm leading-relaxed border border-white/5">
                      {generatedText}
                    </div>
                  </motion.div>
                )}
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}