import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api"; // Apna apiFetch path dalna
import { toast } from "sonner";
import { Loader2, ShieldCheck, CreditCard, Fingerprint, Building2, Landmark, FileText } from "lucide-react";

// Types
interface Settings {
  auto_verify_pan: boolean;
  auto_verify_aadhaar: boolean;
  auto_verify_gst: boolean;
  auto_verify_bank: boolean;
  auto_verify_cibil: boolean;
}

// Custom Toggle Switch Component
const ToggleSwitch = ({ checked, onChange, disabled }: { checked: boolean, onChange: (v: boolean) => void, disabled?: boolean }) => (
  <button
    type="button"
    onClick={() => !disabled && onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
      checked ? "bg-emerald-500" : "bg-slate-600"
    } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        checked ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

export function AutoVerificationSettings() {
  const [settings, setSettings] = useState<Settings>({
    auto_verify_pan: false,
    auto_verify_aadhaar: false,
    auto_verify_gst: false,
    auto_verify_bank: false,
    auto_verify_cibil: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 1. Page load hone par settings fetch karo
  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await apiFetch<Settings>("/api/v1/settings/verification");
        if (data) setSettings(data);
      } catch (err) {
        toast.error("Failed to load verification settings");
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  // 2. Jab toggle ON/OFF ho, to API me save karo
  const handleToggle = async (key: keyof Settings, value: boolean) => {
    const previousSettings = { ...settings };
    const newSettings = { ...settings, [key]: value };
    
    setSettings(newSettings); // UI turant update karo
    setSaving(true);
    
    try {
      await apiFetch("/api/v1/settings/verification", {
        method: "PUT",
        body: JSON.stringify(newSettings),
      });
      toast.success("Settings updated successfully");
    } catch (err) {
      toast.error("Failed to update settings");
      setSettings(previousSettings); // Agar API fail ho, to purana state wapas lao
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading settings...
      </div>
    );
  }

  // Document Types ki list with Icons
  const items = [
    { 
      key: "auto_verify_pan", 
      title: "PAN Card", 
      desc: "On upload, read the PAN image with OCR, check it against the PAN registry and mark it verified (≈ ₹13 per document).",
      icon: CreditCard,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    { 
      key: "auto_verify_aadhaar", 
      title: "Aadhaar Card", 
      desc: "On upload, read the Aadhaar image with OCR and validate the number (≈ ₹18 per document). Masked cards need manual review.",
      icon: Fingerprint,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10"
    },
    { 
      key: "auto_verify_gst", 
      title: "GSTIN", 
      desc: "Verify business GST number automatically.",
      icon: Building2,
      color: "text-orange-500",
      bg: "bg-orange-500/10"
    },
    { 
      key: "auto_verify_bank", 
      title: "Bank Account", 
      desc: "Auto-verify bank accounts via penny drop.",
      icon: Landmark,
      color: "text-purple-500",
      bg: "bg-purple-500/10"
    },
    { 
      key: "auto_verify_cibil", 
      title: "CIBIL Report", 
      desc: "Pull the CIBIL score automatically once the applicant's PAN is verified from the uploaded image (≈ ₹25).",
      icon: FileText,
      color: "text-rose-500",
      bg: "bg-rose-500/10"
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
        <ShieldCheck className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-foreground">Straight-Through Processing</h3>
          <p className="text-xs text-muted-foreground mt-1">
            When enabled, uploaded documents will be sent to BharatEVerify API immediately. 
            If the API response is successful, the document will be marked as <strong>Verified</strong> automatically. 
            <em className="text-emerald-500 ml-1">Note: API charges will be deducted from your wallet.</em>
          </p>
        </div>
      </div>

      <div className="divide-y divide-border/60 rounded-xl border border-border/60">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.key} className="flex items-center justify-between p-4 transition-colors hover:bg-muted/30">
              <div className="flex items-start gap-4">
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
                  <Icon className={`h-5 w-5 ${item.color}`} />
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              </div>
              <ToggleSwitch
                checked={settings[item.key as keyof Settings]}
                onChange={(val) => handleToggle(item.key as keyof Settings, val)}
                disabled={saving}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}