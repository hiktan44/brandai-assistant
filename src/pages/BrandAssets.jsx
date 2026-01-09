import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sparkles, 
  ArrowLeft,
  Upload,
  Loader2,
  Palette,
  Type,
  Image as ImageIcon,
  FileText,
  Trash2,
  Download,
  Eye,
  Plus,
  X,
  Check,
  Copy
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function BrandAssets() {
  const urlParams = new URLSearchParams(window.location.search);
  const brandId = urlParams.get("id");

  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("logos");
  const [newColor, setNewColor] = useState("#000000");
  const [copied, setCopied] = useState(false);
  const [showAddColorDialog, setShowAddColorDialog] = useState(false);

  const { data: brand, isLoading, isError, refetch } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      if (!brandId) return null;
      try {
        const brands = await base44.entities.Brand.filter({ id: brandId });
        return brands[0] || null;
      } catch (e) {
        console.error("Brand fetch error:", e);
        return null;
      }
    },
    enabled: !!brandId,
  });

  const uploadFile = async (file, type) => {
    setUploading(true);
    const result = await base44.integrations.Core.UploadFile({ file });
    
    if (type === "logo_primary") {
      await base44.entities.Brand.update(brandId, {
        logo_url: result.file_url,
        logo_variations: {
          ...brand?.logo_variations,
          primary: result.file_url
        }
      });
    } else if (type.startsWith("logo_")) {
      const variation = type.replace("logo_", "");
      await base44.entities.Brand.update(brandId, {
        logo_variations: {
          ...brand?.logo_variations,
          [variation]: result.file_url
        }
      });
    } else if (type === "guidelines") {
      await base44.entities.Brand.update(brandId, {
        brand_guidelines_url: result.file_url
      });
    } else if (type === "font") {
      const currentFonts = brand?.font_urls || [];
      await base44.entities.Brand.update(brandId, {
        font_urls: [...currentFonts, result.file_url]
      });
    } else if (type === "brand_image") {
      const currentImages = brand?.brand_images || [];
      await base44.entities.Brand.update(brandId, {
        brand_images: [...currentImages, result.file_url]
      });
    }
    
    setUploading(false);
    refetch();
  };

  const addColor = async () => {
    const currentColors = brand?.colors || [];
    if (!currentColors.includes(newColor)) {
      await base44.entities.Brand.update(brandId, {
        colors: [...currentColors, newColor]
      });
      setNewColor("#000000");
      setShowAddColorDialog(false);
      refetch();
    }
  };

  const removeColor = async (color) => {
    const currentColors = brand?.colors || [];
    await base44.entities.Brand.update(brandId, {
      colors: currentColors.filter(c => c !== color)
    });
    refetch();
  };

  const updateFontInfo = async (field, value) => {
    await base44.entities.Brand.update(brandId, {
      [field]: value
    });
    refetch();
  };

  const removeLogo = async (variation) => {
    const updatedVariations = { ...brand?.logo_variations };
    delete updatedVariations[variation];
    
    await base44.entities.Brand.update(brandId, {
      logo_variations: updatedVariations,
      ...(variation === "primary" && { logo_url: null })
    });
    refetch();
  };

  const removeFont = async (fontUrl) => {
    const currentFonts = brand?.font_urls || [];
    await base44.entities.Brand.update(brandId, {
      font_urls: currentFonts.filter(f => f !== fontUrl)
    });
    refetch();
  };

  const removeBrandImage = async (imageUrl) => {
    const currentImages = brand?.brand_images || [];
    await base44.entities.Brand.update(brandId, {
      brand_images: currentImages.filter(img => img !== imageUrl)
    });
    refetch();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsset = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#a3e635]" />
      </div>
    );
  }

  if (isError || !brand) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Marka Bulunamadı</h1>
        <p className="text-slate-900/50 mb-6">Aradığınız marka mevcut değil.</p>
        <Link to={createPageUrl("Brands")}>
          <Button className="bg-[#a3e635] text-black hover:bg-[#92d629]">
            Markalarım'a Dön
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("BrandDNA") + `?id=${brandId}`}>
              <Button variant="ghost" size="icon" className="text-slate-900/70 hover:text-slate-900">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Marka Varlıkları</h1>
              <p className="text-slate-900/50 text-sm">{brand.brand_name}</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-black/20 border border-slate-900/10">
            <TabsTrigger value="logos" className="data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
              <ImageIcon className="w-4 h-4 mr-2" />
              Logolar
            </TabsTrigger>
            <TabsTrigger value="colors" className="data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
              <Palette className="w-4 h-4 mr-2" />
              Renkler
            </TabsTrigger>
            <TabsTrigger value="fonts" className="data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
              <Type className="w-4 h-4 mr-2" />
              Yazı Tipleri
            </TabsTrigger>
            <TabsTrigger value="images" className="data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
              <ImageIcon className="w-4 h-4 mr-2" />
              Görseller
            </TabsTrigger>
            <TabsTrigger value="guidelines" className="data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
              <FileText className="w-4 h-4 mr-2" />
              Kılavuz
            </TabsTrigger>
          </TabsList>

          {/* Logos Tab */}
          <TabsContent value="logos" className="space-y-6">
            <div className="bg-black/20 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Logo Varyasyonları</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {["primary", "secondary", "icon", "white", "black"].map((variation) => (
                  <div key={variation} className="bg-gradient-to-br from-[#707BB4] via-[#ADAFD3] to-[#FFBBB9] rounded-xl p-4 border border-slate-900/10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-slate-900/60 capitalize">
                        {variation === "primary" ? "Ana Logo" :
                         variation === "secondary" ? "İkincil Logo" :
                         variation === "icon" ? "İkon" :
                         variation === "white" ? "Beyaz Üzeri" :
                         "Siyah Üzeri"}
                      </span>
                      {brand.logo_variations?.[variation] && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeLogo(variation)}
                          className="h-6 w-6 text-slate-900/40 hover:text-red-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    
                    {brand.logo_variations?.[variation] ? (
                      <div className="space-y-3">
                        <div className="aspect-square bg-white/60 rounded-lg flex items-center justify-center p-4">
                          <SafeImage
                            src={brand.logo_variations[variation]}
                            alt={variation}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(brand.logo_variations[variation], "_blank")}
                            className="flex-1 border-white/20 h-8 text-xs"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Görüntüle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadAsset(brand.logo_variations[variation], `logo-${variation}.png`)}
                            className="flex-1 border-white/20 h-8 text-xs"
                          >
                            <Download className="w-3 h-3 mr-1" />
                            İndir
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <label className="block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => uploadFile(e.target.files[0], `logo_${variation}`)}
                          className="hidden"
                        />
                        <div className="aspect-square border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#a3e635] transition-colors">
                          <Upload className="w-6 h-6 text-slate-900/40 mb-2" />
                          <span className="text-xs text-slate-900/40">Yükle</span>
                        </div>
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Logo Usage Guidelines */}
            <div className="bg-black/20 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Kullanım Kuralları</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-900/60 mb-2 block">Minimum Boyut</label>
                  <Input
                    placeholder="Örn: 32px"
                    value={brand.spacing_guidelines?.min_size || ""}
                    onChange={(e) => updateFontInfo("spacing_guidelines", {
                      ...brand.spacing_guidelines,
                      min_size: e.target.value
                    })}
                    className="bg-white/60 border-slate-900/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-900/60 mb-2 block">Boşluk Kuralı</label>
                  <Input
                    placeholder="Örn: Logo yüksekliğinin %20'si"
                    value={brand.spacing_guidelines?.logo_clear_space || ""}
                    onChange={(e) => updateFontInfo("spacing_guidelines", {
                      ...brand.spacing_guidelines,
                      logo_clear_space: e.target.value
                    })}
                    className="bg-white/60 border-slate-900/10 text-white"
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Colors Tab */}
          <TabsContent value="colors" className="space-y-6">
            <div className="bg-black/20 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Renk Paleti</h3>
                <Button
                  onClick={() => setShowAddColorDialog(true)}
                  className="bg-[#a3e635] text-black hover:bg-[#92d629]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Renk Ekle
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {brand.colors?.map((color, i) => (
                  <motion.div
                    key={color}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="group"
                  >
                    <div className="relative">
                      <div
                        className="aspect-square rounded-xl mb-3 border-2 border-slate-900/10 transition-all group-hover:scale-105"
                        style={{ backgroundColor: color }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeColor(color)}
                        className="absolute top-2 right-2 h-6 w-6 bg-black/50 backdrop-blur opacity-0 group-hover:opacity-100 text-white hover:text-red-400 hover:bg-black/70"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <code className="text-xs text-slate-900/60 font-mono">{color}</code>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(color)}
                        className="h-6 w-6 text-slate-900/40 hover:text-[#a3e635]"
                      >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {(!brand.colors || brand.colors.length === 0) && (
                <div className="text-center py-12">
                  <Palette className="w-12 h-12 text-slate-900/20 mx-auto mb-4" />
                  <p className="text-slate-900/40">Henüz renk eklenmemiş</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Fonts Tab */}
          <TabsContent value="fonts" className="space-y-6">
            <div className="bg-black/20 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Yazı Tipi Bilgileri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm text-slate-900/60 mb-2 block">Ana Yazı Tipi</label>
                  <Input
                    placeholder="Örn: Inter, Roboto"
                    value={brand.font_primary || ""}
                    onChange={(e) => updateFontInfo("font_primary", e.target.value)}
                    className="bg-white/60 border-slate-900/10 text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-900/60 mb-2 block">İkincil Yazı Tipi</label>
                  <Input
                    placeholder="Örn: Playfair Display"
                    value={brand.font_secondary || ""}
                    onChange={(e) => updateFontInfo("font_secondary", e.target.value)}
                    className="bg-white/60 border-slate-900/10 text-white"
                  />
                </div>
              </div>

              <div className="border-t border-slate-900/10 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium">Yüklenen Font Dosyaları</h4>
                  <label>
                    <input
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2"
                      onChange={(e) => uploadFile(e.target.files[0], "font")}
                      className="hidden"
                    />
                    <Button as="span" size="sm" className="bg-[#a3e635] text-black hover:bg-[#92d629] cursor-pointer">
                      <Upload className="w-3 h-3 mr-2" />
                      Font Yükle
                    </Button>
                  </label>
                </div>

                {brand.font_urls?.length > 0 ? (
                  <div className="space-y-2">
                    {brand.font_urls.map((fontUrl, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between bg-white/60 rounded-lg p-3"
                      >
                        <span className="text-sm text-slate-900/70 truncate flex-1">
                          {fontUrl.split("/").pop()}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => downloadAsset(fontUrl, fontUrl.split("/").pop())}
                            className="h-8 w-8 text-slate-900/60 hover:text-slate-900"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => removeFont(fontUrl)}
                            className="h-8 w-8 text-slate-900/60 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Type className="w-12 h-12 text-slate-900/20 mx-auto mb-4" />
                    <p className="text-slate-900/40 text-sm">Henüz font dosyası yüklenmemiş</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Images Tab */}
          <TabsContent value="images" className="space-y-6">
            <div className="bg-black/20 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Marka Görselleri</h3>
                  <p className="text-sm text-slate-900/40">İçerik üretiminde referans olarak kullanılır</p>
                </div>
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadFile(e.target.files[0], "brand_image")}
                    className="hidden"
                  />
                  <Button as="span" className="bg-[#a3e635] text-black hover:bg-[#92d629] cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    Görsel Yükle
                  </Button>
                </label>
              </div>

              {brand.brand_images?.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {brand.brand_images.map((imageUrl, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="group relative"
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-[#707BB4] via-[#ADAFD3] to-[#FFBBB9]">
                        <SafeImage
                          src={imageUrl}
                          alt=""
                          className="w-full h-full object-cover transition-transform group-hover:scale-110"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => window.open(imageUrl, "_blank")}
                          className="bg-black/50 backdrop-blur text-white hover:bg-black/70"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeBrandImage(imageUrl)}
                          className="bg-black/50 backdrop-blur text-white hover:bg-red-500 hover:text-slate-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <ImageIcon className="w-16 h-16 text-slate-900/20 mx-auto mb-4" />
                  <p className="text-slate-900/40">Henüz görsel yüklenmemiş</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Guidelines Tab */}
          <TabsContent value="guidelines" className="space-y-6">
            <div className="bg-black/20 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Marka Kılavuzu</h3>
                  <p className="text-sm text-slate-900/40">PDF formatında marka kullanım kılavuzu</p>
                </div>
                {!brand.brand_guidelines_url && (
                  <label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => uploadFile(e.target.files[0], "guidelines")}
                      className="hidden"
                    />
                    <Button as="span" className="bg-[#a3e635] text-black hover:bg-[#92d629] cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      PDF Yükle
                    </Button>
                  </label>
                )}
              </div>

              {brand.brand_guidelines_url ? (
                <div className="bg-gradient-to-br from-[#707BB4] via-[#ADAFD3] to-[#FFBBB9] rounded-xl p-8 border border-slate-900/10">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-xl bg-red-500/20 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">Marka Kılavuzu</h4>
                      <p className="text-sm text-slate-900/40">PDF Dosyası</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => window.open(brand.brand_guidelines_url, "_blank")}
                      className="flex-1 bg-white/10 hover:bg-white/20"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Görüntüle
                    </Button>
                    <Button
                      onClick={() => downloadAsset(brand.brand_guidelines_url, "brand-guidelines.pdf")}
                      className="flex-1 bg-[#a3e635] text-black hover:bg-[#92d629]"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      İndir
                    </Button>
                    <Button
                      onClick={async () => {
                        await base44.entities.Brand.update(brandId, {
                          brand_guidelines_url: null
                        });
                        refetch();
                      }}
                      variant="outline"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20">
                  <FileText className="w-16 h-16 text-slate-900/20 mx-auto mb-4" />
                  <p className="text-slate-900/40 mb-4">Marka kılavuzu yüklenmemiş</p>
                  <label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => uploadFile(e.target.files[0], "guidelines")}
                      className="hidden"
                    />
                    <Button as="span" className="bg-[#a3e635] text-black hover:bg-[#92d629] cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      PDF Yükle
                    </Button>
                  </label>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Color Dialog */}
      <Dialog open={showAddColorDialog} onOpenChange={setShowAddColorDialog}>
        <DialogContent className="max-w-sm bg-black/20 border-slate-900/10 text-white">
          <DialogHeader>
            <DialogTitle>Yeni Renk Ekle</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div
                className="w-24 h-24 rounded-xl border-2 border-slate-900/10"
                style={{ backgroundColor: newColor }}
              />
              <div className="flex-1">
                <label className="text-sm text-slate-900/60 mb-2 block">Hex Kodu</label>
                <Input
                  type="text"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="bg-white/60 border-slate-900/10 text-white font-mono"
                />
                <label className="text-sm text-slate-900/60 mt-2 mb-2 block">Renk Seçici</label>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <Button
              onClick={addColor}
              className="w-full bg-[#a3e635] text-black hover:bg-[#92d629] h-11"
            >
              <Check className="w-4 h-4 mr-2" />
              Renk Ekle
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {uploading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-black/20 rounded-2xl p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-[#a3e635] mx-auto mb-4" />
            <p className="text-white">Yükleniyor...</p>
          </div>
        </div>
      )}
    </div>
  );
}