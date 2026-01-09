import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard, Shield, User as UserIcon, LogOut } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function MyAccount() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const handleManageSubscription = async () => {
    // This would typically redirect to Stripe Customer Portal
    // For now, we'll just show an alert or placeholder
    const response = await base44.functions.invoke("createCustomerPortalSession");
    if (response.data?.url) {
      window.location.href = response.data.url;
    } else {
      alert("Abonelik yönetim paneli henüz aktif değil.");
    }
  };

  const planLabels = {
    basic: "Basic (Ücretsiz)",
    lite: "Lite Plan",
    pro: "Pro Plan",
    enterprise: "Kurumsal Plan"
  };

  const planColors = {
    basic: "bg-slate-500",
    lite: "bg-violet-500",
    pro: "bg-indigo-600",
    enterprise: "bg-emerald-600"
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <UserIcon className="w-8 h-8 text-violet-400" />
          Hesabım
        </h1>

        <div className="grid gap-8">
          {/* User Profile Card */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-8">
            <h2 className="text-xl font-semibold mb-6">Profil Bilgileri</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-slate-900/50 block mb-2">Ad Soyad</label>
                <div className="bg-white/60 rounded-lg p-4 border border-white/5">
                  {user?.full_name || "İsimsiz Kullanıcı"}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-900/50 block mb-2">E-posta</label>
                <div className="bg-white/60 rounded-lg p-4 border border-white/5">
                  {user?.email}
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Card */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-violet-400" />
                Abonelik Durumu
              </h2>
              <span className={`px-4 py-1 rounded-full text-sm font-medium ${planColors[user?.plan || 'basic']} text-white`}>
                {planLabels[user?.plan || 'basic']}
              </span>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white/60 rounded-xl border border-white/5">
                <div>
                  <p className="font-medium">Mevcut Plan</p>
                  <p className="text-sm text-slate-900/50">
                    {user?.plan === 'basic' 
                      ? "Ücretsiz başlangıç planını kullanıyorsunuz." 
                      : `${planLabels[user?.plan]} aboneliğiniz aktif.`}
                  </p>
                </div>
                {user?.plan === 'basic' ? (
                  <Button 
                    onClick={() => window.location.href = createPageUrl("Home")}
                    className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
                  >
                    Planı Yükselt
                  </Button>
                ) : (
                  <Button 
                    variant="outline" 
                    onClick={handleManageSubscription}
                    className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 border-0 text-white"
                  >
                    Aboneliği Yönet
                  </Button>
                )}
              </div>

              {user?.plan === 'basic' && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-4">
                  <Shield className="w-6 h-6 text-blue-400 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-blue-400 mb-1">Pro Özellikleri Keşfedin</h4>
                    <p className="text-sm text-slate-900/70">
                      Sınırsız kampanya, Meta entegrasyonu ve gelişmiş AI modelleri için Pro plana geçin.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
             <Button 
               variant="destructive" 
               onClick={() => base44.auth.logout()}
               className="gap-2"
             >
               <LogOut className="w-4 h-4" />
               Çıkış Yap
             </Button>
          </div>
        </div>
      </div>
    </div>
  );
}