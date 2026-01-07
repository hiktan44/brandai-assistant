import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Sparkles,
  Upload,
  Loader2,
  Download
} from "lucide-react";
import { createPageUrl } from "@/utils";

export default function BrandDNA() {
  const urlParams = new URLSearchParams(window.location.search);
  const brandId = urlParams.get("id");

  const [generatingImages, setGeneratingImages] = useState(false);
  const [brandImages, setBrandImages] = useState([]);

  const { data: brand, isLoading } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      const brands = await base44.entities.Brand.filter({ id: brandId });
      return brands[0];
    },
    enabled: !!brandId,
  });

  const generateBrandImages = async () => {
    if (!brand) return;
    
    setGeneratingImages(true);
    const images = [];

    for (let i = 0; i < 12; i++) {
      const result = await base44.integrations.Core.GenerateImage({
        prompt: `Professional brand photography for ${brand.brand_name}, ${brand.industry} industry. ${brand.description}. Brand aesthetic: ${brand.tone}. High quality, realistic, commercial photography style. Use brand colors: ${brand.colors?.join(", ")}. Variation ${i + 1}.`
      });
      images.push(result.url);
    }

    setBrandImages(images);
    setGeneratingImages(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const result = await base44.integrations.Core.UploadFile({ file });
    setBrandImages([...brandImages, result.file_url]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#a3e635]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to={createPageUrl("Brands")}>
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <Button
            onClick={() => window.location.href = createPageUrl("Campaigns") + `?brand=${brandId}`}
            className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg"
          >
            Kampanya Oluştur
          </Button>
        </div>

        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-2xl font-light mb-2">Your Business DNA</h1>
          <p className="text-white/50 text-sm">
            Here is a snapshot of your business that we'll use to create social media campaigns.<br />
            Feel free to edit that as you like.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Brand Info */}
          <div className="space-y-6">
            {/* Brand Name & Logo */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center">
                  {brand?.logo_url ? (
                    <img src={brand.logo_url} alt="" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-black text-2xl font-bold">
                      {brand?.brand_name?.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold mb-1">{brand?.brand_name}</h2>
                  <p className="text-white/40 text-sm">{brand?.website_url}</p>
                </div>
              </div>
            </div>

            {/* Fonts */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-4">Fonts</h3>
              <div className="bg-[#1a1a1a] rounded-xl p-6 text-center">
                <div className="text-5xl font-light mb-2">Aa</div>
                <p className="text-white/50 text-sm">Futura</p>
              </div>
            </div>

            {/* Colors */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-4">Colors</h3>
              <div className="grid grid-cols-4 gap-3">
                {brand?.colors?.map((color, i) => (
                  <div key={i} className="text-center">
                    <div
                      className="w-full aspect-square rounded-xl mb-2"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-xs text-white/50">{color}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tagline */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Tagline</h3>
              <p className="text-[#a3e635] italic">{brand?.tagline}</p>
            </div>

            {/* Brand Values */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Brand values</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Comfort and Simplicity",
                  "Quality",
                  "Customer Satisfaction",
                  "Best Design",
                  "Innovative Merchandising"
                ].map((value) => (
                  <span
                    key={value}
                    className="px-3 py-1.5 rounded-lg border border-white/20 text-sm"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>

            {/* Brand Tone of Voice */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Brand tone of voice</h3>
              <div className="flex flex-wrap gap-2">
                {["Contemporary", "Dynamic", "Passionate", "Confident", "Stylish"].map((tone) => (
                  <span
                    key={tone}
                    className="px-3 py-1.5 rounded-lg border border-white/20 text-sm"
                  >
                    {tone}
                  </span>
                ))}
              </div>
            </div>

            {/* Brand Aesthetic */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Brand aesthetic</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "modern luxury",
                  "chic & essence",
                  "modern minimalist",
                  "sophisticated high-contrast",
                  "timeless elegance"
                ].map((aesthetic) => (
                  <span
                    key={aesthetic}
                    className="px-3 py-1.5 rounded-lg border border-white/20 text-sm"
                  >
                    {aesthetic}
                  </span>
                ))}
              </div>
            </div>

            {/* Business Overview */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Business overview</h3>
              <p className="text-white/70 text-sm leading-relaxed">{brand?.description}</p>
            </div>
          </div>

          {/* Right Panel - Images */}
          <div className="bg-[#252525] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm text-white/50">Images</h3>
              <div className="flex gap-2">
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    as="span"
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 mr-2" />
                    Upload Images
                  </Button>
                </label>
                <Button
                  onClick={generateBrandImages}
                  disabled={generatingImages}
                  size="sm"
                  className="bg-[#a3e635] text-black hover:bg-[#92d629]"
                >
                  {generatingImages ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 mr-2" />
                      Generate Images
                    </>
                  )}
                </Button>
              </div>
            </div>

            {brandImages.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-white/40 mb-4">Henüz görsel yok</p>
                <Button
                  onClick={generateBrandImages}
                  disabled={generatingImages}
                  className="bg-[#a3e635] text-black hover:bg-[#92d629]"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Marka Görselleri Oluştur
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 max-h-[800px] overflow-y-auto">
                {brandImages.map((url, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="aspect-square rounded-lg overflow-hidden bg-[#1a1a1a]"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-center mt-8">
          <Button className="bg-[#a3e635] text-black hover:bg-[#92d629] px-8 h-12 rounded-lg">
            <Download className="w-4 h-4 mr-2" />
            Saved Business DNA
          </Button>
        </div>
      </div>
    </div>
  );
}