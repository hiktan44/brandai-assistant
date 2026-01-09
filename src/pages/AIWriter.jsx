import React, { useState, useRef } from "react";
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
  AlertCircle,
  Megaphone,
  FileText,
  PenTool,
  Wand2,
  CheckCircle2,
  AlignLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Custom toolbar options
const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    ['clean']
  ],
};

export default function AIWriter() {
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [generatedText, setGeneratedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const quillRef = useRef(null);

  // Inputs
  const [activeTab, setActiveTab] = useState("social_post");
  const [socialTopic, setSocialTopic] = useState("");
  const [socialPlatform, setSocialPlatform] = useState("instagram");
  const [blogTopic, setBlogTopic] = useState("");
  const [adGoal, setAdGoal] = useState("");
  
  // Refinement states
  const [refining, setRefining] = useState(false);

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);

  const handleCopy = () => {
    // Strip HTML for clipboard copy if needed, or copy as HTML
    // For now, let's copy plain text from the editor
    if (quillRef.current) {
        const plainText = quillRef.current.getEditor().getText();
        navigator.clipboard.writeText(plainText);
        setCopied(true);
        toast.success("Metin kopyalandı!");
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const generateText = async () => {
    if (!selectedBrand) {
      toast.error("Lütfen önce bir marka seçin.");
      return;
    }

    setIsGenerating(true);
    // Keep existing content if user wants to append? For now, replace.
    // Or maybe we should append if editor is not empty? Let's just set for now.
    
    let prompt = "";
    const brandContext = `
      Marka Bilgileri:
      - İsim: ${selectedBrand.brand_name}
      - Sektör: ${selectedBrand.industry || "Belirtilmemiş"}
      - Ton: ${selectedBrand.tone || "Profesyonel"}
      - Hedef Kitle: ${selectedBrand.target_audience || "Genel"}
      - Marka Değerleri: ${selectedBrand.brand_values?.join(", ") || ""}
      - Açıklama: ${selectedBrand.description || ""}
    `;

    if (activeTab === "social_post") {
      prompt = `
        ${brandContext}
        
        GÖREV: ${socialPlatform} için bir sosyal medya gönderisi hazırla.
        Konu: ${socialTopic}
        
        KURALLAR:
        1. Markanın tonuna (${selectedBrand.tone}) %100 sadık kal.
        2. Platformun dinamiklerine uygun ol (${socialPlatform}).
        3. Emojileri doğru ve kararında kullan.
        4. Hashtag önerileri ekle (5-6 adet).
        5. HTML formatında (paragraflar, listeler) çıktı ver.
        6. DİL: Türkçe.
      `;
    } else if (activeTab === "blog_post") {
      prompt = `
        ${brandContext}
        
        GÖREV: SEO uyumlu, ilgi çekici bir blog yazısı taslağı oluştur.
        Konu: ${blogTopic}
        
        KURALLAR:
        1. İlgi çekici bir H1 başlık yaz.
        2. Giriş, Gelişme (H2 alt başlıklar ile) ve Sonuç bölümleri olsun.
        3. Markanın uzmanlığını göster.
        4. Okuması kolay, akıcı bir dil kullan.
        5. HTML formatında çıktı ver (h1, h2, p, ul/li etiketlerini kullan).
        6. DİL: Türkçe.
      `;
    } else if (activeTab === "ad_copy") {
      prompt = `
        ${brandContext}
        
        GÖREV: Yüksek dönüşüm hedefleyen bir reklam metni yaz.
        Hedef/Kampanya: ${adGoal}
        
        KURALLAR:
        1. Çarpıcı bir ana başlık (Headline).
        2. Sorun-Çözüm veya Fayda odaklı gövde metni.
        3. Güçlü bir Call-to-Action (Harekete Geçirici Mesaj).
        4. Marka tonuna uygun.
        5. HTML formatında çıktı ver.
        6. DİL: Türkçe.
      `;
    }

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
      });
      setGeneratedText(result); // ReactQuill will render this HTML
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("İçerik oluşturulurken bir hata oluştu.");
    } finally {
      setIsGenerating(false);
    }
  };

  const refineText = async (instruction) => {
    if (!generatedText) return;
    setRefining(true);

    const currentContent = generatedText;
    
    const prompt = `
      Aşağıdaki metni belirtilen yönergeye göre yeniden düzenle.
      
      MARKA BAĞLAMI:
      Ton: ${selectedBrand?.tone || "Profesyonel"}
      Hedef Kitle: ${selectedBrand?.target_audience || "Genel"}
      
      YÖNERGE: ${instruction}
      
      MEVCUT METİN:
      ${currentContent}
      
      Sadece revize edilmiş metni HTML formatında döndür.
    `;

    try {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: prompt,
        });
        setGeneratedText(result);
        toast.success("Metin güncellendi!");
      } catch (error) {
        toast.error("Düzenleme başarısız oldu.");
      } finally {
        setRefining(false);
      }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Sparkles className="text-[#a3e635]" />
              AI İçerik Stüdyosu
            </h1>
            <p className="text-white/60">
              Markanızın DNA'sıyla uyumlu, profesyonel içerikler üretin ve düzenleyin.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="bg-white/10 rounded-lg p-1 flex items-center gap-2 px-3 border border-white/10">
                <span className="text-xs text-white/50">Seçili Marka:</span>
                <Select value={selectedBrandId} onValueChange={setSelectedBrandId}>
                    <SelectTrigger className="w-[180px] bg-transparent border-0 text-white h-8 focus:ring-0">
                        <SelectValue placeholder="Marka Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                        {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                            {brand.brand_name}
                        </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>
        </div>

        {!selectedBrand ? (
             <div className="flex flex-col items-center justify-center py-20 bg-black/20 rounded-2xl border border-dashed border-white/10">
                <Megaphone className="w-12 h-12 text-white/20 mb-4" />
                <h3 className="text-xl font-medium mb-2">Başlamak için Marka Seçin</h3>
                <p className="text-white/50 mb-6 text-center max-w-md">
                    İçerik üretmek için sağ üst köşeden çalışmak istediğiniz markayı seçin.
                </p>
             </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Input Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#252525] border border-white/10 rounded-2xl p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="w-full bg-black/20 border border-white/5 p-1 rounded-xl mb-6 grid grid-cols-3">
                  <TabsTrigger value="social_post" className="text-xs data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    Sosyal
                  </TabsTrigger>
                  <TabsTrigger value="blog_post" className="text-xs data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    Blog
                  </TabsTrigger>
                  <TabsTrigger value="ad_copy" className="text-xs data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    Reklam
                  </TabsTrigger>
                </TabsList>

                <div className="space-y-4">
                  <TabsContent value="social_post" className="mt-0 space-y-4">
                    <div>
                        <label className="text-sm text-white/80 mb-2 block">Platform</label>
                        <Select value={socialPlatform} onValueChange={setSocialPlatform}>
                            <SelectTrigger className="w-full bg-white/5 border-white/10 text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="instagram">Instagram</SelectItem>
                                <SelectItem value="twitter">X (Twitter)</SelectItem>
                                <SelectItem value="linkedin">LinkedIn</SelectItem>
                                <SelectItem value="facebook">Facebook</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                      <label className="text-sm text-white/80 mb-2 block">Gönderi Konusu</label>
                      <Textarea 
                        placeholder="Örn: Yeni yaz koleksiyonumuzun lansmanı..."
                        className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                        value={socialTopic}
                        onChange={(e) => setSocialTopic(e.target.value)}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="blog_post" className="mt-0 space-y-4">
                    <div>
                      <label className="text-sm text-white/80 mb-2 block">Blog Konusu</label>
                      <Textarea 
                        placeholder="Örn: 2026 Sürdürülebilir Moda Trendleri..."
                        className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                        value={blogTopic}
                        onChange={(e) => setBlogTopic(e.target.value)}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="ad_copy" className="mt-0 space-y-4">
                    <div>
                      <label className="text-sm text-white/80 mb-2 block">Reklam Hedefi / Ürün</label>
                      <Textarea 
                        placeholder="Örn: Premium üyelik için %20 indirim kampanyası..."
                        className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/30"
                        value={adGoal}
                        onChange={(e) => setAdGoal(e.target.value)}
                      />
                    </div>
                  </TabsContent>

                  <Button 
                    onClick={generateText}
                    disabled={isGenerating}
                    className="w-full bg-[#a3e635] text-black hover:bg-[#92d629] mt-4 h-12"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Taslak Oluştur
                  </Button>
                </div>
              </Tabs>
            </div>

            {/* AI Assistant Tools - Only visible if we have text */}
            {generatedText && (
                <div className="bg-[#252525] border border-white/10 rounded-2xl p-6">
                    <h3 className="text-sm font-medium text-white/80 mb-4 flex items-center gap-2">
                        <Wand2 className="w-4 h-4 text-[#a3e635]" />
                        AI Asistanı
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" onClick={() => refineText("Daha samimi ve konuşma diline yakın hale getir")} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start">
                           😊 Samimi Yap
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => refineText("Daha profesyonel ve kurumsal bir dil kullan")} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start">
                           👔 Profesyonel Yap
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => refineText("Metni kısalt ve özetle")} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start">
                           ✂️ Kısalt
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => refineText("Daha detaylı ve açıklayıcı hale getir")} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start">
                           📝 Genişlet
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => refineText("Yazım ve dilbilgisi hatalarını düzelt")} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start col-span-2">
                           ✨ Dilbilgisi Kontrolü
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => refineText(`Markanın tonuna (${selectedBrand.tone}) tam olarak uygun hale getir`)} disabled={refining} className="border-white/10 hover:bg-white/5 text-xs h-auto py-2 whitespace-normal text-left justify-start col-span-2">
                           🎯 Marka Tonuna Eşitle
                        </Button>
                    </div>
                </div>
            )}
          </div>

          {/* Right Column: Collaborative Editor (8 cols) */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl overflow-hidden h-full min-h-[600px] flex flex-col text-slate-900 shadow-xl">
                <div className="border-b border-slate-200 bg-slate-50 p-3 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <PenTool className="w-4 h-4" />
                        Editör
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={handleCopy} className="text-slate-600 hover:text-slate-900 hover:bg-slate-200">
                            {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                            {copied ? "Kopyalandı" : "Kopyala"}
                        </Button>
                    </div>
                </div>
                
                <ReactQuill 
                    ref={quillRef}
                    theme="snow"
                    value={generatedText}
                    onChange={setGeneratedText}
                    modules={modules}
                    className="flex-1 flex flex-col h-full [&>.ql-container]:flex-1 [&>.ql-container]:text-lg [&>.ql-container]:font-sans"
                    placeholder="AI ile içerik üretmek için soldaki paneli kullanın veya buraya yazmaya başlayın..."
                />
                
                <div className="bg-slate-50 p-3 border-t border-slate-200 text-xs text-slate-400 flex justify-between">
                    <span>{generatedText.replace(/<[^>]*>/g, '').length} karakter</span>
                    <span>AI Co-Pilot Aktif</span>
                </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}