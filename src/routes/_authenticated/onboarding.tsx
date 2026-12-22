// import { defineRoute, useNavigate } from "@/lib/router-compat";
// import { useEffect, useMemo, useRef, useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Rocket, Trash2, GripVertical } from "lucide-react";
// import { toast } from "sonner";
// import { apiFetch } from "@/lib/api";
// import { notifyAuthChanged } from "@/hooks/use-auth";

// export const Route = defineRoute("/onboarding")({
//   head: () => ({
//     meta: [
//       { title: "Set up your workspace | DigiCRM AI" },
//       { name: "description", content: "Configure your workspace and launch your CRM." },
//       { name: "robots", content: "noindex" },
//     ],
//   }),
//   component: Onboarding,
// });

// /* ───────────────────────── API types ───────────────────────── */
// type Country = { 
//   name: string; 
//   currency: string; 
//   timezone: string; 
//   timezones?: string[]; 
//   language: string; 
//   languages?: string[]; 
//   phone_code: string; 
//   date_format?: string;     // ⭐ NEW
// };
// type ModuleMaster = { key: string; name: string; description: string; icon: string; category: string; is_core: boolean; default_enabled: boolean; dependencies: string[]; };
// type Draft = { config: Record<string, any>; is_onboarded: boolean };
// type LaunchResponse = { status: string; message: string; redirect_url: string };

// const ONBOARDING_FLAG = "requires_onboarding";

// function api<T = any>(path: string, method: "GET" | "PUT" | "POST" = "GET", body?: unknown): Promise<T> {
//   return apiFetch(`/api/v1/onboarding${path}`, {
//     method,
//     headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
//     ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
//   });
// }

// /* ───────────────────────── static UI options ───────────────────────── */
// const BUSINESS_TYPES = ["B2B", "B2C", "B2B2C", "Services / Agency", "Marketplace", "Other"];
// // ❌ DATE_FORMATS static array removed. Ab ye backend se aayega.
// const INTEGRATIONS = [
//   { key: "whatsapp", label: "WhatsApp" },
//   { key: "email", label: "Email (SMTP)" },
//   { key: "google_calendar", label: "Google Calendar" },
//   { key: "facebook_ads", label: "Facebook / Instagram Ads" },
//   { key: "google_ads", label: "Google Ads" },
//   { key: "website_forms", label: "Website forms" },
//   { key: "slack", label: "Slack" },
//   { key: "zapier", label: "Zapier" },
// ];
// const STEPS = ["Business & region", "Industry", "Modules", "Branding", "Team & automation"];
// const LAST = STEPS.length - 1;
// const MAX_LOGO_BYTES = 300 * 1024;

// /* ───────────────────────── helpers ───────────────────────── */
// function NativeSelect({ id, value, onChange, children, disabled }: { id?: string; value: string; onChange: (v: string) => void; children: React.ReactNode; disabled?: boolean }) {
//   return (
//     <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
//       {children}
//     </select>
//   );
// }

// const errMsg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

// /* ───────────────────────── page ───────────────────────── */
// function Onboarding() {
//   const navigate = useNavigate();
//   const [booting, setBooting] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [step, setStep] = useState(0);

//   // Master data
//   const [countries, setCountries] = useState<Country[]>([]);
//   const [allModules, setAllModules] = useState<ModuleMaster[]>([]);
//   const [availableIndustries, setAvailableIndustries] = useState<{ key: string; label: string }[]>([]);

//   // Form states
//   const [workspaceName, setWorkspaceName] = useState("");
//   const [legalName, setLegalName] = useState("");
//   const [country, setCountry] = useState("");
//   const [currency, setCurrency] = useState("");
//   const [timezone, setTimezone] = useState("");
//   const [language, setLanguage] = useState("");
//   const [dateFormat, setDateFormat] = useState("");       // ⭐ Auto-set from backend
//   const [phoneCode, setPhoneCode] = useState("");
//   const [phone, setPhone] = useState("");
//   const [postalCode, setPostalCode] = useState("");
//   const [tax, setTax] = useState("0");
//   const [address, setAddress] = useState("");
//   const [industry, setIndustry] = useState("");
//   const [businessType, setBusinessType] = useState("");
//   const [businessTypes, setBusinessTypes] = useState<string[]>([]);
//   const [modules, setModules] = useState<string[]>([]);
//   const [primaryColor, setPrimaryColor] = useState("#4f46e5");
//   const [secondaryColor, setSecondaryColor] = useState("#0ea5e9");
//   const [recordName, setRecordName] = useState("Lead");
//   const [recordPlural, setRecordPlural] = useState("Leads");
//   const [logo, setLogo] = useState<string | null>(null);
//   const [seats, setSeats] = useState("5");
//   const [teamName, setTeamName] = useState("");
//   const [stages, setStages] = useState<string[]>([]);
//   const [followups, setFollowups] = useState(true);
//   const [integrations, setIntegrations] = useState<string[]>([]);

//   const stageRefs = useRef<(HTMLInputElement | null)[]>([]);
//   const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

//   const countryData = useMemo(() => countries.find((c) => c.name === country), [countries, country]);
//   const byKey = useMemo(() => Object.fromEntries(allModules.map((m) => [m.key, m])), [allModules]);
//   const modulesByCategory = useMemo(() => {
//     const g: Record<string, ModuleMaster[]> = {};
//     allModules.forEach((m) => {
//       const cat = m.category || "other";
//       (g[cat] ||= []).push(m);
//     });
//     return g;
//   }, [allModules]);

//   /* ---------- leave onboarding ---------- */
//   const goHome = async (redirectUrl?: string) => {
//     const token = localStorage.getItem("access_token") ?? "";
//     const auth = { headers: { Authorization: `Bearer ${token}` } };
//     try {
//       const p = await apiFetch("/api/v1/auth/my-permissions", { method: "GET", ...auth });
//       localStorage.setItem("permissions", JSON.stringify(p));
//       const active = p?.is_super_admin ? null : p?.industries?.[0] ?? null;
//       if (active) localStorage.setItem("active_industry", active);
//       else localStorage.removeItem("active_industry");
//     } catch (err) { console.error("Failed to refresh permissions:", err); }

//     try {
//       const mods = await apiFetch("/api/v1/tenants/my-modules", { method: "GET", ...auth });
//       localStorage.setItem("my_modules", JSON.stringify(mods));
//     } catch (err) { console.error("Failed to load my-modules:", err); }

//     localStorage.removeItem(ONBOARDING_FLAG);
//     notifyAuthChanged();
//     window.dispatchEvent(new Event("modules:changed"));
//     const to = redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/dashboard";
//     navigate({ to: to as any, replace: true } as any);
//   };

//   /* ---------- initial load ---------- */
//   useEffect(() => {
//     if (!localStorage.getItem("access_token")) {
//       navigate({ to: "/auth" as any, replace: true } as any);
//       return;
//     }
//     let cancelled = false;

//     (async () => {
//       try {
//         const [draft, cs, ms, inds] = await Promise.all([
//           api<Draft>("/draft"),
//           api<Country[]>("/master/countries"),
//           api<ModuleMaster[]>("/master/modules"),
//           api<{ key: string; label: string }[]>("/master/industries")
//         ]);
//         if (cancelled) return;

//         if (draft.is_onboarded) { await goHome(); return; }

//         setCountries(cs);
//         setAllModules(ms);
//         setAvailableIndustries(inds);

//         const cfg = draft.config ?? {};
//         const s1 = cfg.step1, s2 = cfg.step2, s3 = cfg.step3, s4 = cfg.step4, s5 = cfg.step5;

//         if (s1) {
//           setWorkspaceName(s1.workspace_name ?? "");
//           setLegalName(s1.legal_name ?? "");
//           setCountry(s1.country ?? "");
//           setCurrency(s1.currency ?? "");
//           setTimezone(s1.timezone ?? "");
//           setLanguage(s1.language ?? "");
//           setDateFormat(s1.date_format ?? "");       // ⭐ Restore from Draft
//           setPhone(s1.phone ?? "");
//           setPostalCode(s1.postal_code ?? "");
//           setTax(String(s1.configured_tax ?? 0));
//           setAddress(s1.business_address ?? "");
//         }

//         if (s2) {
//           setIndustry(s2.industry ?? "");
//           setBusinessType(s2.business_type ?? "");
//         }

//         const core = ms.filter((m) => m.is_core).map((m) => m.key);
//         const initial: string[] = s3?.modules?.length ? s3.modules : ms.filter((m) => m.is_core || m.default_enabled).map((m) => m.key);
//         setModules(Array.from(new Set([...core, ...initial])));

//         if (s4) {
//           setPrimaryColor(s4.primary_color ?? "#4f46e5");
//           setSecondaryColor(s4.secondary_color ?? "#0ea5e9");
//           setRecordName(s4.record_name ?? "Lead");
//           setRecordPlural(s4.record_name_plural ?? "Leads");
//           setLogo(s4.logo ?? null);
//         }

//         if (s5) {
//           setSeats(String(s5.requested_seats ?? 5));
//           setTeamName(s5.initial_team_name ?? "");
//           if (s5.pipeline_stages?.length) setStages(s5.pipeline_stages);
//           setFollowups(Boolean(s5.enable_followup_workflows));
//           setIntegrations(s5.integrations ?? []);
//         }

//         setStep(!s1 ? 0 : !s2 ? 1 : !s3 ? 2 : !s4 ? 3 : LAST);
//       } catch (e) {
//         if (cancelled) return;
//         toast.error(errMsg(e, "Could not load onboarding"));
//       } finally {
//         if (!cancelled) setBooting(false);
//       }
//     })();

//     return () => { cancelled = true; };
//   }, []);

//   /* ---------- handle industry selection ---------- */
//   const handleIndustryChange = async (selectedKey: string) => {
//     setIndustry(selectedKey);
//     try {
//       const template = await api(`/master/industry-templates/${selectedKey}`);
//       if (template.modules?.length) setModules(template.modules);
//       if (template.pipeline_stages?.length) setStages(template.pipeline_stages);
      
//       // ⭐ Business types set karo
//       if (template.business_types?.length) {
//         setBusinessTypes(template.business_types);
//         setBusinessType(""); // Reset previous selection
//       }
      
//       toast.success("Industry template applied!");
//     } catch (err) {
//       toast.error("Failed to load industry template");
//     }
//   };

//   /* ---------- module toggle logic ---------- */
//   const toggleModule = (key: string) => {
//     const m = byKey[key];
//     if (!m || m.is_core) return;
//     setModules((cur) => {
//       const set = new Set(cur);
//       if (set.has(key)) {
//         set.delete(key);
//         let changed = true;
//         while (changed) {
//           changed = false;
//           for (const k of Array.from(set)) {
//             if (byKey[k]?.dependencies?.some((d) => !set.has(d))) {
//               if (!byKey[k].is_core) { set.delete(k); changed = true; }
//             }
//           }
//         }
//       } else {
//         const add = (k: string) => {
//           if (set.has(k)) return;
//           set.add(k);
//           byKey[k]?.dependencies?.forEach(add);
//         };
//         add(key);
//       }
//       return Array.from(set);
//     });
//   };

//   /* ---------- logo ---------- */
//   const onLogo = (file?: File | null) => {
//     if (!file) return;
//     if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
//     if (file.size > MAX_LOGO_BYTES) return toast.error("Logo must be under 300 KB");
//     const r = new FileReader();
//     r.onload = () => setLogo(String(r.result));
//     r.readAsDataURL(file);
//   };

//   /* ---------- validation ---------- */
//   const seatsNum = parseInt(seats, 10);
//   const cleanStages = stages.map((s) => s.trim()).filter(Boolean);
//   const canNext = [
//     workspaceName.trim().length >= 2 && !!country,
//     !!industry && !!businessType,
//     modules.length > 0,
//     !!primaryColor && !!secondaryColor && !!recordName.trim() && !!recordPlural.trim(),
//     seatsNum >= 1 && cleanStages.length > 0,
//   ][step];

//   /* ---------- save step ---------- */
//   const saveStep = async (i: number) => {
//     switch (i) {
//       case 0: return api("/step-1", "PUT", { 
//         workspace_name: workspaceName.trim(), 
//         legal_name: legalName.trim() || null, 
//         country, 
//         currency: currency || countryData?.currency || "USD",
//         timezone: timezone || countryData?.timezone || null, 
//         preferred_language: language || countryData?.language || null, 
//         date_format: dateFormat || countryData?.date_format || "DD/MM/YYYY",   // ⭐ Bhejo
//         phone: phone.trim() || null, 
//         postal_code: postalCode.trim() || null, 
//         configured_tax: Math.max(0, parseInt(tax, 10) || 0), 
//         business_address: address.trim() || null 
//       });
//       case 1: return api("/step-2", "PUT", { industry, business_type: businessType });
//       case 2: {
//         const res = await api("/step-3", "PUT", { modules });
//         const saved: string[] | undefined = res?.config?.step3?.modules;
//         if (saved?.length) setModules(saved);
//         return res;
//       }
//       case 3: return api("/step-4", "PUT", { primary_color: primaryColor, secondary_color: secondaryColor, record_name: recordName.trim(), record_name_plural: recordPlural.trim(), logo });
//       default: return api("/step-5", "PUT", { requested_seats: seatsNum, initial_team_name: teamName.trim() || null, pipeline_stages: cleanStages, enable_followup_workflows: followups, integrations });
//     }
//   };

//   const next = async () => {
//     setSaving(true);
//     try {
//       const res: any = await saveStep(step);
//       if (step === 0 && res?.autofilled) toast.info(`Using ${res.autofilled.currency} · ${res.autofilled.timezone}`);
//       setStep((s) => s + 1);
//     } catch (e) {
//       toast.error(errMsg(e, "Could not save this step"));
//     } finally {
//       setSaving(false);
//     }
//   };

//   const launch = async () => {
//     setSaving(true);
//     try {
//       await saveStep(LAST);
//       const res = await api<LaunchResponse>("/final-launch", "POST");
//       toast.success(res?.message || "Your CRM is ready");
//       await goHome(res?.redirect_url);
//     } catch (e) {
//       const msg = errMsg(e, "Could not launch your CRM");
//       if (/already onboarded/i.test(msg)) { await goHome(); return; }
//       toast.error(msg);
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* ---------- drag and drop for stages ---------- */
//   const onDragStart = (idx: number) => setDraggedIdx(idx);
//   const onDragOver = (e: React.DragEvent, idx: number) => {
//     e.preventDefault();
//     if (draggedIdx === null || draggedIdx === idx) return;
//     setStages((xs) => {
//       const arr = [...xs];
//       const [moved] = arr.splice(draggedIdx, 1);
//       arr.splice(idx, 0, moved);
//       return arr;
//     });
//     setDraggedIdx(idx);
//   };

//   const addStage = () => {
//     setStages((xs) => {
//       const nextArr = [...xs, ""];
//       setTimeout(() => { stageRefs.current[nextArr.length - 1]?.focus(); }, 30);
//       return nextArr;
//     });
//   };

//   if (booting) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

//   const industryLabel = availableIndustries.find((i) => i.key === industry)?.label ?? industry;

//   /* ───────────────────────── UI RENDER ───────────────────────── */
//   return (
//     <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
//       <div>
//         <h1 className="text-2xl font-bold">Set up your workspace</h1>
//         <p className="text-sm text-muted-foreground">Five short steps, then we launch your CRM. Your progress is saved as you go.</p>
//       </div>

//       <div className="flex flex-wrap items-center gap-2 text-xs">
//         {STEPS.map((label, i) => (
//           <Badge key={label} variant={i === step ? "default" : i < step ? "secondary" : "outline"} className="gap-1">
//             {i < step && <Check className="h-3 w-3" />}
//             {i + 1}. {label}
//           </Badge>
//         ))}
//       </div>

//       {/* Step 1: Business & region */}
//       {step === 0 && (
//         <Card>
//           <CardHeader className="pb-3"><CardTitle className="text-base">Business & region</CardTitle></CardHeader>
//           <CardContent className="space-y-3">
//             <div className="grid gap-3 sm:grid-cols-2">
//               <div className="space-y-1.5"><Label>Workspace name *</Label><Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} /></div>
//               <div className="space-y-1.5"><Label>Legal name</Label><Input value={legalName} onChange={(e) => setLegalName(e.target.value)} /></div>
//             </div>

//             {/* ⭐ Country Select with Auto-fill */}
//             <div className="space-y-1.5">
//               <Label>Country *</Label>
//               <NativeSelect value={country} onChange={(v) => {
//                 setCountry(v);
//                 const c = countries.find((x) => x.name === v);
//                 if (c) {
//                   setPhoneCode(c.phone_code);
//                   setCurrency(c.currency);
//                   setDateFormat(c.date_format || "DD/MM/YYYY");   // ⭐ Auto Date Format
//                   setTimeout(() => {
//                     setTimezone(c.timezone);
//                     setLanguage(c.language);
//                   }, 50);
//                 }
//               }}>
//                 <option value="" disabled>Select country</option>
//                 {countries.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
//               </NativeSelect>
//             </div>

//             {/* ⭐ Currency, Timezone, Language (3 columns) */}
//             {countryData && (
//               <div className="grid gap-3 sm:grid-cols-3">
//                 <div className="space-y-1.5">
//                   <Label>Currency</Label>
//                   <Input value={currency || countryData.currency} disabled className="bg-muted cursor-not-allowed" />
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Time zone</Label>
//                   <NativeSelect value={timezone} onChange={setTimezone}>
//                     {(countryData.timezones?.length ? countryData.timezones : [countryData.timezone]).map((tz) => <option key={tz} value={tz}>{tz}</option>)}
//                   </NativeSelect>
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Language</Label>
//                   <NativeSelect value={language} onChange={setLanguage}>
//                     {(countryData.languages?.length ? countryData.languages : [countryData.language]).map((lang) => <option key={lang} value={lang}>{lang}</option>)}
//                   </NativeSelect>
//                 </div>
//               </div>
//             )}

//             <div className="grid gap-3 sm:grid-cols-2">
//             {/* ⭐ Date Format (Read-only, auto-filled from backend) */}
//             <div className="space-y-1.5">
//               <Label>Date format</Label>
//               <Input 
//                 value={dateFormat || countryData?.date_format || "DD/MM/YYYY"} 
//                 disabled 
//                 className="bg-muted cursor-not-allowed" 
//               />
//             </div>
            
//             <div className="space-y-1.5">
//               <Label>Tax rate (%)</Label>
//               <Input type="number" value={tax} onChange={(e) => setTax(e.target.value)} />
//             </div>

//             {/* ⭐ Phone Code & Number Alag Alag */}
//             <div className="space-y-1.5">
//               <Label>Phone</Label>
//               <div className="flex gap-2">
//                 <Input 
//                   value={phoneCode} 
//                   onChange={(e) => setPhoneCode(e.target.value)} 
//                   placeholder="+44" 
//                   className="w-20 shrink-0" 
//                 />
//                 <Input 
//                   value={phone} 
//                   onChange={(e) => setPhone(e.target.value)} 
//                   placeholder="7452991922" 
//                   className="flex-1" 
//                 />
//               </div>
//             </div>

//             <div className="space-y-1.5">
//               <Label>Postal code</Label>
//               <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
//             </div>
//           </div>

//           <div className="space-y-1.5">
//             <Label>Business address</Label>
//             <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
//           </div>
//           </CardContent>
//         </Card>
//       )}

//             {/* Step 2: Industry */}
//       {step === 1 && (
//         <div className="space-y-6">
//           <div>
//             <h2 className="text-xl font-bold">Starting point</h2>
//             <p className="text-sm text-muted-foreground">Select an industry template to pre-fill your CRM.</p>
//           </div>

//           <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
//             {availableIndustries.map((ind) => {
//               const isSelected = industry === ind.key;
//               return (
//                 <button
//                   key={ind.key}
//                   type="button"
//                   onClick={() => handleIndustryChange(ind.key)}
//                   className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-all ${
//                     isSelected
//                       ? "border-blue-500 bg-blue-50/50 shadow-sm ring-1 ring-blue-500"
//                       : "border-border hover:border-blue-300 hover:bg-muted/50"
//                   }`}
//                 >
//                   <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
//                     isSelected ? "bg-blue-100 text-blue-600" : "bg-muted text-muted-foreground"
//                   }`}>
//                     {/* Default icon, tum chaho toh specific icon use kar sakte ho */}
//                     <Rocket className="h-5 w-5" />
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center justify-between">
//                       <span className="font-semibold">{ind.label}</span>
//                       {isSelected && <Check className="h-5 w-5 text-blue-600" />}
//                     </div>
//                     <p className="text-xs text-muted-foreground mt-1">
//                       Configure your CRM for this industry with standard modules and pipeline.
//                     </p>
//                   </div>
//                 </button>
//               );
//             })}
//           </div>

//           <div className="space-y-1.5 mt-6 max-w-md">
//             <Label>Business type *</Label>
//             <NativeSelect value={businessType} onChange={setBusinessType} disabled={!industry}>
//               <option value="" disabled>Select business type</option>
//               {/* Dynamic List */}
//               {businessTypes.map((b) => <option key={b} value={b}>{b}</option>)}
//             </NativeSelect>
//           </div>
//         </div>
//       )}

//             {/* Step 3: Modules (Updated to match Lovable UI) */}
//       {step === 2 && (
//         <div className="flex flex-col lg:flex-row gap-6">
//           {/* Left Side: Module Cards */}
//           <div className="flex-1 space-y-6">
            
//             {/* ⭐ Search Bar (New) */}
//             <div className="relative">
//               <Input 
//                 placeholder="Search modules..." 
//                 className="pl-10" 
//                 // Agar search state add karna chaho toh yahan onChange laga sakte ho
//               />
//               <svg className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
//             </div>

//             {Object.entries(modulesByCategory).map(([cat, list]) => (
//               <div key={cat} className="space-y-3">
//                 <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   {cat.replace(/_/g, ' ')}
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-2">
//                   {list.map((m) => {
//                     const isSelected = modules.includes(m.key);
//                     return (
//                       <div
//                         key={m.key}
//                         onClick={() => !m.is_core && toggleModule(m.key)}
//                         className={`relative flex items-start gap-3 rounded-lg border p-4 transition-all ${
//                           m.is_core ? "cursor-not-allowed bg-muted/30 border-border/50" : "cursor-pointer hover:border-blue-300"
//                         } ${isSelected ? "border-blue-500 bg-blue-50/10 ring-1 ring-blue-500" : "border-border"}`}
//                       >
//                         {/* Checkbox visual */}
//                         <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
//                           isSelected ? "border-blue-500 bg-blue-500 text-white" : "border-gray-300 bg-background"
//                         }`}>
//                           {isSelected && <Check className="h-3.5 w-3.5" />}
//                         </div>

//                         <div className="flex-1">
//                           <div className="flex items-center justify-between">
//                             <span className={`font-semibold text-sm ${m.is_core ? "text-muted-foreground" : "text-foreground"}`}>
//                               {m.name}
//                             </span>
//                             {m.is_core && <Badge variant="secondary" className="text-[10px] uppercase py-0 h-4">Core</Badge>}
//                           </div>
//                           <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
//                             {m.description || "Standard CRM capabilities."}
//                           </p>
                          
//                           {/* ⭐ Tag line (Available / Requires) */}
//                           <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
//                             <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-blue-500" : "bg-gray-300"}`} />
//                             {isSelected ? "Available" : "Available"}
//                             {m.is_core && " · Always included"}
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* Right Side: Summary Panel (Same as before) */}
//           <div className="w-full lg:w-72 shrink-0">
//             <Card className="sticky top-6 border-border/50 shadow-sm">
//               <CardHeader className="pb-3 border-b bg-muted/20">
//                 <CardTitle className="text-base flex items-center gap-2">
//                   <Rocket className="h-4 w-4" /> Your business CRM
//                 </CardTitle>
//                 <CardDescription className="text-xs">
//                   {country} · {availableIndustries.find(i => i.key === industry)?.label}
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="pt-4 space-y-4">
//                 <div className="flex justify-between items-end">
//                   <div>
//                     <p className="text-2xl font-bold">{modules.length}</p>
//                     <p className="text-xs text-muted-foreground">Modules</p>
//                   </div>
//                   <div className="text-right">
//                     <p className="text-2xl font-bold">{seats}</p>
//                     <p className="text-xs text-muted-foreground">Requested seats</p>
//                   </div>
//                 </div>
                
//                 <div className="space-y-2 mt-4 max-h-[300px] overflow-y-auto pr-2">
//                   {modules.map(key => {
//                     const mod = byKey[key];
//                     if (!mod) return null;
//                     return (
//                       <div key={key} className="flex items-center gap-2 text-sm text-muted-foreground">
//                         <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
//                         <span>{mod.name}</span>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 <div className="border-t pt-4 mt-4">
//                   <p className="text-[10px] text-muted-foreground leading-relaxed">
//                     Worldwide configuration · service availability varies
//                   </p>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       )}

//       {/* Step 4: Branding */}
//       {step === 3 && (
//         <Card>
//           <CardHeader className="pb-3"><CardTitle className="text-base">Branding</CardTitle></CardHeader>
//           <CardContent className="space-y-4">
//              <div className="grid gap-3 sm:grid-cols-2">
//                <div className="space-y-1.5"><Label>Primary color</Label><Input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Secondary color</Label><Input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Record name (singular)</Label><Input value={recordName} onChange={(e) => setRecordName(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Record name (plural)</Label><Input value={recordPlural} onChange={(e) => setRecordPlural(e.target.value)} /></div>
//              </div>
//              <div className="space-y-1.5">
//                <Label>Logo (optional)</Label>
//                <Input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} />
//              </div>
//           </CardContent>
//         </Card>
//       )}

//       {/* Step 5: Team & Automation */}
//       {step === 4 && (
//         <div className="space-y-4">
//           <Card>
//             <CardHeader className="pb-3"><CardTitle className="text-base">Team</CardTitle></CardHeader>
//             <CardContent className="grid gap-3 sm:grid-cols-2">
//               <div className="space-y-1.5"><Label>Seats needed</Label><Input type="number" value={seats} onChange={(e) => setSeats(e.target.value)} /></div>
//               <div className="space-y-1.5"><Label>Team name</Label><Input value={teamName} onChange={(e) => setTeamName(e.target.value)} /></div>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="pb-3"><CardTitle className="text-base">Pipeline stages</CardTitle></CardHeader>
//             <CardContent className="space-y-2">
//               {stages.map((s, i) => (
//                 <div key={i} draggable onDragStart={() => onDragStart(i)} onDragOver={(e) => onDragOver(e, i)} className="flex gap-2 items-center">
//                   <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
//                   <Input ref={(el) => { stageRefs.current[i] = el; }} value={s} onChange={(e) => setStages((xs) => xs.map((x, idx) => (idx === i ? e.target.value : x)))} />
//                   <Button type="button" variant="ghost" size="icon" onClick={() => setStages((xs) => xs.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
//                 </div>
//               ))}
//               <Button type="button" variant="outline" size="sm" onClick={addStage}><Plus className="mr-2 h-4 w-4" />Add stage</Button>
//             </CardContent>
//           </Card>
//         </div>
//       )}

//       {/* Nav buttons */}
//       <div className="flex items-center justify-between mt-8">
//         <Button variant="ghost" disabled={step === 0 || saving} onClick={() => setStep((s) => s - 1)}>
//           <ArrowLeft className="mr-2 h-4 w-4" /> Back
//         </Button>
//         {step < LAST ? (
//           <Button disabled={!canNext || saving} onClick={next} className="bg-blue-600 hover:bg-blue-700 text-white">
//             {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//             Save & continue <ArrowRight className="ml-2 h-4 w-4" />
//           </Button>
//         ) : (
//           <Button disabled={!canNext || saving} onClick={launch} className="bg-blue-600 hover:bg-blue-700 text-white">
//             {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />} Launch CRM
//           </Button>
//         )}
//       </div>
//     </div>
//   );
// }





// import { defineRoute, useNavigate } from "@/lib/router-compat";
// import { useEffect, useMemo, useRef, useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Rocket, Trash2, GripVertical, Users, Building2 } from "lucide-react";
// import { toast } from "sonner";
// import { apiFetch } from "@/lib/api";
// import { notifyAuthChanged } from "@/hooks/use-auth";
// import * as LucideIcons from "lucide-react";

// export const Route = defineRoute("/onboarding")({
//   head: () => ({
//     meta: [
//       { title: "Set up your workspace | DigiCRM AI" },
//       { name: "description", content: "Configure your workspace and launch your CRM." },
//       { name: "robots", content: "noindex" },
//     ],
//   }),
//   component: Onboarding,
// });

// /* ───────────────────────── API types ───────────────────────── */
// type Country = { 
//   name: string; 
//   currency: string; 
//   timezone: string; 
//   timezones?: string[]; 
//   language: string; 
//   languages?: string[]; 
//   phone_code: string; 
//   date_format?: string;
// };
// type ModuleMaster = { 
//   key: string; 
//   name: string; 
//   description: string; 
//   icon: string; 
//   category: string; 
//   is_core: boolean; 
//   default_enabled: boolean; 
//   dependencies: string[]; 
//   parent_key?: string;
//   url_path?: string;
//   children?: ModuleMaster[];  // ⭐ Children add kiye
// };
// type Draft = { config: Record<string, any>; is_onboarded: boolean };
// type LaunchResponse = { status: string; message: string; redirect_url: string };

// const ONBOARDING_FLAG = "requires_onboarding";

// function api<T = any>(path: string, method: "GET" | "PUT" | "POST" = "GET", body?: unknown): Promise<T> {
//   return apiFetch(`/api/v1/onboarding${path}`, {
//     method,
//     headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
//     ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
//   });
// }

// /* ───────────────────────── static UI options ───────────────────────── */
// const BUSINESS_TYPES = ["B2B", "B2C", "B2B2C", "Services / Agency", "Marketplace", "Other"];
// const INTEGRATIONS = [
//   { key: "whatsapp", label: "WhatsApp" },
//   { key: "email", label: "Email (SMTP)" },
//   { key: "google_calendar", label: "Google Calendar" },
//   { key: "facebook_ads", label: "Facebook / Instagram Ads" },
//   { key: "google_ads", label: "Google Ads" },
//   { key: "website_forms", label: "Website forms" },
//   { key: "slack", label: "Slack" },
//   { key: "zapier", label: "Zapier" },
// ];
// const STEPS = ["Business & region", "Industry", "Modules", "Branding", "Team & automation"];
// const LAST = STEPS.length - 1;
// const MAX_LOGO_BYTES = 300 * 1024;

// /* ───────────────────────── helpers ───────────────────────── */
// function NativeSelect({ id, value, onChange, children, disabled }: { id?: string; value: string; onChange: (v: string) => void; children: React.ReactNode; disabled?: boolean }) {
//   return (
//     <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
//       {children}
//     </select>
//   );
// }

// const errMsg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

// /* ───────────────────────── page ───────────────────────── */
// function Onboarding() {
//   const navigate = useNavigate();
//   const [booting, setBooting] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [step, setStep] = useState(0);

//   // Master data
//   const [countries, setCountries] = useState<Country[]>([]);
//   const [allModules, setAllModules] = useState<ModuleMaster[]>([]);
//   const [availableIndustries, setAvailableIndustries] = useState<{ key: string; label: string }[]>([]);

//   // Form states
//   const [workspaceName, setWorkspaceName] = useState("");
//   const [legalName, setLegalName] = useState("");
//   const [country, setCountry] = useState("");
//   const [currency, setCurrency] = useState("");
//   const [timezone, setTimezone] = useState("");
//   const [language, setLanguage] = useState("");
//   const [dateFormat, setDateFormat] = useState("");
//   const [phoneCode, setPhoneCode] = useState("");
//   const [phone, setPhone] = useState("");
//   const [postalCode, setPostalCode] = useState("");
//   const [tax, setTax] = useState("0");
//   const [address, setAddress] = useState("");
//   const [industry, setIndustry] = useState("");
//   const [businessType, setBusinessType] = useState("");
//   const [businessTypes, setBusinessTypes] = useState<string[]>([]);
//   const [modules, setModules] = useState<string[]>([]);
//   const [primaryColor, setPrimaryColor] = useState("#4f46e5");
//   const [secondaryColor, setSecondaryColor] = useState("#0ea5e9");
//   const [recordName, setRecordName] = useState("Lead");
//   const [recordPlural, setRecordPlural] = useState("Leads");
//   const [logo, setLogo] = useState<string | null>(null);
//   const [seats, setSeats] = useState("5");
//   const [teamName, setTeamName] = useState("");
//   const [stages, setStages] = useState<string[]>([]);
//   const [followups, setFollowups] = useState(true);
//   const [integrations, setIntegrations] = useState<string[]>([]);

//   const stageRefs = useRef<(HTMLInputElement | null)[]>([]);
//   const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

//   const countryData = useMemo(() => countries.find((c) => c.name === country), [countries, country]);
//   const byKey = useMemo(() => Object.fromEntries(allModules.map((m) => [m.key, m])), [allModules]);
  
//   // ⭐ 100% DYNAMIC: Sirf top-level modules ko category me group karo
//   const modulesByCategory = useMemo(() => {
//     const g: Record<string, ModuleMaster[]> = {};
//     allModules.forEach((m) => {
//       if (m.parent_key) return; // Children ko skip karo
//       const cat = m.category || "other";
//       (g[cat] ||= []).push(m);
//     });
//     return g;
//   }, [allModules]);

//   /* ---------- leave onboarding ---------- */
//   const goHome = async (redirectUrl?: string) => {
//     const token = localStorage.getItem("access_token") ?? "";
//     const auth = { headers: { Authorization: `Bearer ${token}` } };
//     try {
//       const p = await apiFetch("/api/v1/auth/my-permissions", { method: "GET", ...auth });
//       localStorage.setItem("permissions", JSON.stringify(p));
//       const active = p?.is_super_admin ? null : p?.industries?.[0] ?? null;
//       if (active) localStorage.setItem("active_industry", active);
//       else localStorage.removeItem("active_industry");
//     } catch (err) { console.error("Failed to refresh permissions:", err); }

//     try {
//       const mods = await apiFetch("/api/v1/tenants/my-modules", { method: "GET", ...auth });
//       localStorage.setItem("my_modules", JSON.stringify(mods));
//     } catch (err) { console.error("Failed to load my-modules:", err); }

//     localStorage.removeItem(ONBOARDING_FLAG);
//     notifyAuthChanged();
//     window.dispatchEvent(new Event("modules:changed"));
//     const to = redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/dashboard";
//     navigate({ to: to as any, replace: true } as any);
//   };

//   /* ---------- initial load ---------- */
//   useEffect(() => {
//     if (!localStorage.getItem("access_token")) {
//       navigate({ to: "/auth" as any, replace: true } as any);
//       return;
//     }
//     let cancelled = false;

//     (async () => {
//       try {
//         const [draft, cs, ms, inds] = await Promise.all([
//           api<Draft>("/draft"),
//           api<Country[]>("/master/countries"),
//           api<ModuleMaster[]>("/master/modules"),
//           api<{ key: string; label: string }[]>("/master/industries")
//         ]);
//         if (cancelled) return;

//         if (draft.is_onboarded) { await goHome(); return; }

//         setCountries(cs);
//         setAllModules(ms);
//         setAvailableIndustries(inds);

//         const cfg = draft.config ?? {};
//         const s1 = cfg.step1, s2 = cfg.step2, s3 = cfg.step3, s4 = cfg.step4, s5 = cfg.step5;

//         if (s1) {
//           setWorkspaceName(s1.workspace_name ?? "");
//           setLegalName(s1.legal_name ?? "");
//           setCountry(s1.country ?? "");
//           setCurrency(s1.currency ?? "");
//           setTimezone(s1.timezone ?? "");
//           setLanguage(s1.language ?? "");
//           setDateFormat(s1.date_format ?? "");
//           if (s1.phone) {
//             const parts = s1.phone.split(" ");
//             if (parts.length > 1 && parts[0].startsWith("+")) {
//               setPhoneCode(parts[0]);
//               setPhone(parts.slice(1).join(" "));
//             } else {
//               setPhone(s1.phone);
//             }
//           }
//           setPostalCode(s1.postal_code ?? "");
//           setTax(String(s1.configured_tax ?? 0));
//           setAddress(s1.business_address ?? "");
//         }

//         if (s2) {
//           setIndustry(s2.industry ?? "");
//           setBusinessType(s2.business_type ?? "");
//         }

//         const core = ms.filter((m) => m.is_core).map((m) => m.key);
//         const initial: string[] = s3?.modules?.length ? s3.modules : ms.filter((m) => m.is_core || m.default_enabled).map((m) => m.key);
//         setModules(Array.from(new Set([...core, ...initial])));

//         if (s4) {
//           setPrimaryColor(s4.primary_color ?? "#4f46e5");
//           setSecondaryColor(s4.secondary_color ?? "#0ea5e9");
//           setRecordName(s4.record_name ?? "Lead");
//           setRecordPlural(s4.record_name_plural ?? "Leads");
//           setLogo(s4.logo ?? null);
//         }

//         if (s5) {
//           setSeats(String(s5.requested_seats ?? 5));
//           setTeamName(s5.initial_team_name ?? "");
//           if (s5.pipeline_stages?.length) setStages(s5.pipeline_stages);
//           setFollowups(Boolean(s5.enable_followup_workflows));
//           setIntegrations(s5.integrations ?? []);
//         }

//         setStep(!s1 ? 0 : !s2 ? 1 : !s3 ? 2 : !s4 ? 3 : LAST);
//       } catch (e) {
//         if (cancelled) return;
//         toast.error(errMsg(e, "Could not load onboarding"));
//       } finally {
//         if (!cancelled) setBooting(false);
//       }
//     })();

//     return () => { cancelled = true; };
//   }, []);

//   /* ---------- handle industry selection ---------- */
//  const handleIndustryChange = async (selectedKey: string) => {
//     setIndustry(selectedKey);
//     try {
//       const template = await api(`/master/industry-templates/${selectedKey}`);
      
//       // Modules set karo
//       if (template.modules?.length) setModules(template.modules);
      
//       // Pipeline Stages set karo
//       if (template.pipeline_stages?.length) setStages(template.pipeline_stages);
      
//       // ⭐ Business Types set karo (Backend se aayenge)
//       if (template.business_types?.length) {
//         setBusinessTypes(template.business_types);
//         setBusinessType(""); // Purana selection reset karo
//       } else {
//         setBusinessTypes([]);
//       }
      
//       toast.success("Industry template applied!");
//     } catch (err) {
//       toast.error("Failed to load industry template");
//     }
//   };
//   /* ---------- module toggle logic ---------- */
//   const toggleModule = (key: string) => {
//     const m = byKey[key];
//     if (!m || m.is_core) return;
//     setModules((cur) => {
//       const set = new Set(cur);
//       if (set.has(key)) {
//         set.delete(key);
//         // Children ko bhi remove karo
//         if (m.children) m.children.forEach(c => set.delete(c.key));
        
//         let changed = true;
//         while (changed) {
//           changed = false;
//           for (const k of Array.from(set)) {
//             if (byKey[k]?.dependencies?.some((d) => !set.has(d))) {
//               if (!byKey[k].is_core) { set.delete(k); changed = true; }
//             }
//           }
//         }
//       } else {
//         const add = (k: string) => {
//           if (set.has(k)) return;
//           set.add(k);
//           // Parent ke children bhi add karo
//           const mod = byKey[k];
//           if (mod?.children) mod.children.forEach((c: any) => add(c.key));
//           mod?.dependencies?.forEach(add);
//         };
//         add(key);
//       }
//       return Array.from(set);
//     });
//   };

//   /* ---------- logo ---------- */
//   const onLogo = (file?: File | null) => {
//     if (!file) return;
//     if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
//     if (file.size > MAX_LOGO_BYTES) return toast.error("Logo must be under 300 KB");
//     const r = new FileReader();
//     r.onload = () => setLogo(String(r.result));
//     r.readAsDataURL(file);
//   };

//   /* ---------- validation ---------- */
//   const seatsNum = parseInt(seats, 10);
//   const cleanStages = stages.map((s) => s.trim()).filter(Boolean);
//   const canNext = [
//     workspaceName.trim().length >= 2 && !!country,
//     !!industry && !!businessType,
//     modules.length > 0,
//     !!primaryColor && !!secondaryColor && !!recordName.trim() && !!recordPlural.trim(),
//     seatsNum >= 1 && cleanStages.length > 0,
//   ][step];

//   /* ---------- save step ---------- */
//   const saveStep = async (i: number) => {
//     switch (i) {
//       case 0: return api("/step-1", "PUT", { 
//         workspace_name: workspaceName.trim(), 
//         legal_name: legalName.trim() || null, 
//         country, 
//         currency: currency || countryData?.currency || "USD",
//         timezone: timezone || countryData?.timezone || null, 
//         preferred_language: language || countryData?.language || null, 
//         date_format: dateFormat || countryData?.date_format || "DD/MM/YYYY",
//         phone: `${phoneCode} ${phone}`.trim() || null,
//         postal_code: postalCode.trim() || null, 
//         configured_tax: Math.max(0, parseInt(tax, 10) || 0), 
//         business_address: address.trim() || null 
//       });
//       case 1: return api("/step-2", "PUT", { industry, business_type: businessType });
//       case 2: {
//         const res = await api("/step-3", "PUT", { modules });
//         const saved: string[] | undefined = res?.config?.step3?.modules;
//         if (saved?.length) setModules(saved);
//         return res;
//       }
//       case 3: return api("/step-4", "PUT", { primary_color: primaryColor, secondary_color: secondaryColor, record_name: recordName.trim(), record_name_plural: recordPlural.trim(), logo });
//       default: return api("/step-5", "PUT", { requested_seats: seatsNum, initial_team_name: teamName.trim() || null, pipeline_stages: cleanStages, enable_followup_workflows: followups, integrations });
//     }
//   };

//   const next = async () => {
//     setSaving(true);
//     try {
//       const res: any = await saveStep(step);
//       if (step === 0 && res?.autofilled) toast.info(`Using ${res.autofilled.currency} · ${res.autofilled.timezone}`);
//       setStep((s) => s + 1);
//     } catch (e) {
//       toast.error(errMsg(e, "Could not save this step"));
//     } finally {
//       setSaving(false);
//     }
//   };

//   const launch = async () => {
//     setSaving(true);
//     try {
//       await saveStep(LAST);
//       const res = await api<LaunchResponse>("/final-launch", "POST");
//       toast.success(res?.message || "Your CRM is ready");
//       await goHome(res?.redirect_url);
//     } catch (e) {
//       const msg = errMsg(e, "Could not launch your CRM");
//       if (/already onboarded/i.test(msg)) { await goHome(); return; }
//       toast.error(msg);
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* ---------- drag and drop for stages ---------- */
//   const onDragStart = (idx: number) => setDraggedIdx(idx);
//   const onDragOver = (e: React.DragEvent, idx: number) => {
//     e.preventDefault();
//     if (draggedIdx === null || draggedIdx === idx) return;
//     setStages((xs) => {
//       const arr = [...xs];
//       const [moved] = arr.splice(draggedIdx, 1);
//       arr.splice(idx, 0, moved);
//       return arr;
//     });
//     setDraggedIdx(idx);
//   };

//   const addStage = () => {
//     setStages((xs) => {
//       const nextArr = [...xs, ""];
//       setTimeout(() => { stageRefs.current[nextArr.length - 1]?.focus(); }, 30);
//       return nextArr;
//     });
//   };

//   if (booting) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

//   const industryLabel = availableIndustries.find((i) => i.key === industry)?.label ?? industry;

//   /* ───────────────────────── UI RENDER ───────────────────────── */
//   return (
//     <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
//       <div>
//         <h1 className="text-2xl font-bold">Set up your workspace</h1>
//         <p className="text-sm text-muted-foreground">Five short steps, then we launch your CRM. Your progress is saved as you go.</p>
//       </div>

//       <div className="flex flex-wrap items-center gap-2 text-xs">
//         {STEPS.map((label, i) => (
//           <Badge key={label} variant={i === step ? "default" : i < step ? "secondary" : "outline"} className="gap-1">
//             {i < step && <Check className="h-3 w-3" />}
//             {i + 1}. {label}
//           </Badge>
//         ))}
//       </div>

//       {/* Step 1: Business & region */}
//       {step === 0 && (
//         <Card>
//           <CardHeader className="pb-3"><CardTitle className="text-base">Business & region</CardTitle></CardHeader>
//           <CardContent className="space-y-3">
//             <div className="grid gap-3 sm:grid-cols-2">
//               <div className="space-y-1.5"><Label>Workspace name *</Label><Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} /></div>
//               <div className="space-y-1.5"><Label>Legal name</Label><Input value={legalName} onChange={(e) => setLegalName(e.target.value)} /></div>
//             </div>
//             <div className="space-y-1.5">
//               <Label>Country *</Label>
//               <NativeSelect value={country} onChange={(v) => {
//                 setCountry(v);
//                 const c = countries.find((x) => x.name === v);
//                 if (c) {
//                   setPhoneCode(c.phone_code);
//                   setCurrency(c.currency);
//                   setDateFormat(c.date_format || "DD/MM/YYYY");
//                   setTimeout(() => {
//                     setTimezone(c.timezone);
//                     setLanguage(c.language);
//                   }, 50);
//                 }
//               }}>
//                 <option value="" disabled>Select country</option>
//                 {countries.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
//               </NativeSelect>
//             </div>
//             {countryData && (
//               <div className="grid gap-3 sm:grid-cols-3">
//                 <div className="space-y-1.5">
//                   <Label>Currency</Label>
//                   <Input value={currency || countryData.currency} disabled className="bg-muted cursor-not-allowed" />
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Time zone</Label>
//                   <NativeSelect value={timezone} onChange={setTimezone}>
//                     {(countryData.timezones?.length ? countryData.timezones : [countryData.timezone]).map((tz) => <option key={tz} value={tz}>{tz}</option>)}
//                   </NativeSelect>
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Language</Label>
//                   <NativeSelect value={language} onChange={setLanguage}>
//                     {(countryData.languages?.length ? countryData.languages : [countryData.language]).map((lang) => <option key={lang} value={lang}>{lang}</option>)}
//                   </NativeSelect>
//                 </div>
//               </div>
//             )}
//             <div className="grid gap-3 sm:grid-cols-2">
//                <div className="space-y-1.5">
//                  <Label>Date format</Label>
//                  <Input value={dateFormat || countryData?.date_format || "DD/MM/YYYY"} disabled className="bg-muted cursor-not-allowed" />
//                </div>
//                <div className="space-y-1.5"><Label>Tax rate (%)</Label><Input type="number" value={tax} onChange={(e) => setTax(e.target.value)} /></div>
//                <div className="space-y-1.5">
//                  <Label>Phone</Label>
//                  <div className="flex gap-2">
//                    <Input value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)} placeholder="+44" className="w-20 shrink-0" />
//                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="7452991922" className="flex-1" />
//                  </div>
//                </div>
//                <div className="space-y-1.5"><Label>Postal code</Label><Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} /></div>
//             </div>
//             <div className="space-y-1.5"><Label>Business address</Label><Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} /></div>
//           </CardContent>
//         </Card>
//       )}

//       {/* Step 2: Industry */}
//       {step === 1 && (
//         <div className="space-y-6">
//           <div>
//             <h2 className="text-xl font-bold">Starting point</h2>
//             <p className="text-sm text-muted-foreground">Select an industry template to pre-fill your CRM.</p>
//           </div>

//           <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
//             {availableIndustries.map((ind) => {
//               const isSelected = industry === ind.key;
//               return (
//                 <button
//                   key={ind.key}
//                   type="button"
//                   onClick={() => handleIndustryChange(ind.key)}
//                   className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-all ${
//                     isSelected ? "border-blue-500 bg-blue-50/50 shadow-sm ring-1 ring-blue-500" : "border-border hover:border-blue-300 hover:bg-muted/50"
//                   }`}
//                 >
//                   <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
//                     isSelected ? "bg-blue-100 text-blue-600" : "bg-muted text-muted-foreground"
//                   }`}>
//                     <Rocket className="h-5 w-5" />
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center justify-between">
//                       <span className="font-semibold">{ind.label}</span>
//                       {isSelected && <Check className="h-5 w-5 text-blue-600" />}
//                     </div>
//                     <p className="text-xs text-muted-foreground mt-1">
//                       Configure your CRM for this industry with standard modules and pipeline.
//                     </p>
//                   </div>
//                 </button>
//               );
//             })}
//           </div>

//           <div className="space-y-1.5 mt-6 max-w-md">
//             <Label>Business type *</Label>
//             <NativeSelect value={businessType} onChange={setBusinessType} disabled={!industry || businessTypes.length === 0}>
//               <option value="" disabled>Select business type</option>
//               {/* ⭐ Dynamic list backend se aayegi */}
//               {businessTypes.map((b) => <option key={b} value={b}>{b}</option>)}
//             </NativeSelect>
//             {businessTypes.length === 0 && industry && (
//               <p className="text-xs text-muted-foreground">Loading business types...</p>
//             )}
//           </div>

//         </div>
//       )}

//       {/* Step 3: Modules (Exact Reference Match with Children Tags) */}
//       {step === 2 && (
//         <div className="flex flex-col lg:flex-row gap-6">
//           <div className="flex-1 space-y-6">
//             <div className="relative">
//               <input placeholder="Search modules" className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm pl-9" />
//               <svg className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
//             </div>

//             {Object.entries(modulesByCategory).map(([cat, list]) => (
//               <div key={cat} className="space-y-2">
//                 <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
//                   {cat.replace(/_/g, ' ')}
//                 </h3>
//                 <div className="grid gap-3 sm:grid-cols-2">
//                   {list.map((m) => {
//                     const isSelected = modules.includes(m.key);
//                     const hasChildren = m.children && m.children.length > 0;
                    
//                     return (
//                       <div
//                         key={m.key}
//                         onClick={() => !m.is_core && toggleModule(m.key)}
//                         className={`flex items-start gap-3 rounded-lg border p-3 transition-all ${
//                           m.is_core ? "cursor-not-allowed bg-muted/10 border-border/60" : "cursor-pointer hover:border-blue-400"
//                         } ${isSelected ? "border-blue-500 bg-blue-50/10 ring-1 ring-blue-500" : "border-border"}`}
//                       >
//                         <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
//                           isSelected ? "border-blue-500 bg-blue-500 text-white" : "border-gray-300 bg-background"
//                         }`}>
//                           {isSelected && <Check className="h-3 w-3" />}
//                         </div>

//                         <div className="flex-1">
//                           <div className="flex items-center justify-between">
//                             <span className={`font-semibold text-[13px] ${m.is_core ? "text-muted-foreground" : "text-foreground"}`}>
//                               {m.name}
//                             </span>
//                             {m.is_core && <Badge variant="secondary" className="text-[9px] uppercase py-0 h-4">Core</Badge>}
//                           </div>
                          
//                           <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-snug">
//                             {m.description || "Standard CRM capabilities."}
//                           </p>

//                           {/* ⭐ Children Tags */}
//                           {hasChildren && (
//                             <div className="mt-2 flex flex-wrap gap-1.5">
//                               {m.children?.map((child: any) => (
//                                 <span key={child.key} className="text-[9px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
//                                   {child.name}
//                                 </span>
//                               ))}
//                             </div>
//                           )}
                          
//                           <div className="mt-1.5 flex items-center gap-1 text-[10px] text-blue-600 font-medium">
//                             <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-blue-500" : "bg-blue-300"}`} />
//                             {isSelected ? "Available" : "Available"}
//                             {m.is_core && " · Requires CRM Core"}
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             ))}

//             <p className="text-[11px] text-muted-foreground pt-2">
//               Disabling a module retains its records. Dependencies are included automatically.
//             </p>
//           </div>

//           <div className="w-full lg:w-72 shrink-0">
//             <Card className="sticky top-6 border-border/60 shadow-sm rounded-xl">
//               <CardHeader className="pb-3 border-b bg-muted/10">
//                 <div className="flex items-center gap-2 mb-1">
//                   <div className="h-6 w-6 rounded bg-blue-100 flex items-center justify-center">
//                     <Rocket className="h-4 w-4 text-blue-600" />
//                   </div>
//                   <CardTitle className="text-sm font-semibold">Your business CRM</CardTitle>
//                 </div>
//                 <CardDescription className="text-[11px] font-medium text-muted-foreground ml-8">
//                   {country} - {availableIndustries.find(i => i.key === industry)?.label || "Default"}
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="pt-4 space-y-4">
//                 <div className="flex justify-between items-end mb-2">
//                   <div>
//                     <p className="text-2xl font-bold text-foreground">{modules.length}</p>
//                     <p className="text-[11px] text-muted-foreground">Modules</p>
//                   </div>
//                   <div className="text-right">
//                     <p className="text-2xl font-bold text-foreground">{seats}</p>
//                     <p className="text-[11px] text-muted-foreground">Requested seats</p>
//                   </div>
//                 </div>
                
//                 <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
//                   {modules.map(key => {
//                     const mod = byKey[key];
//                     if (!mod) return null;
//                     return (
//                       <div key={key} className="flex items-center gap-2 text-xs text-foreground/80 font-medium">
//                         <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
//                         <span>{mod.name}</span>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 <div className="border-t pt-3 mt-2">
//                   <p className="text-[10px] text-muted-foreground leading-relaxed flex items-center gap-1.5">
//                     <span className="text-gray-400">⚙</span>
//                     Worldwide configuration - service availability varies
//                   </p>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       )}

//       {/* Step 4: Branding */}
//       {step === 3 && (
//         <Card>
//           <CardHeader className="pb-3"><CardTitle className="text-base">Branding</CardTitle></CardHeader>
//           <CardContent className="space-y-4">
//              <div className="grid gap-3 sm:grid-cols-2">
//                <div className="space-y-1.5"><Label>Primary color</Label><Input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Secondary color</Label><Input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Record name (singular)</Label><Input value={recordName} onChange={(e) => setRecordName(e.target.value)} /></div>
//                <div className="space-y-1.5"><Label>Record name (plural)</Label><Input value={recordPlural} onChange={(e) => setRecordPlural(e.target.value)} /></div>
//              </div>
//              <div className="space-y-1.5">
//                <Label>Logo (optional)</Label>
//                <Input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} />
//              </div>
//           </CardContent>
//         </Card>
//       )}

//             {/* Step 5: Team & Automation */}
//       {step === 4 && (
//         <div className="flex flex-col lg:flex-row gap-6">
//           {/* Left Side */}
//           <div className="flex-1 space-y-6">
//             <Card>
//               <CardHeader className="pb-3">
//                 <CardTitle className="text-base">Team & automation</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="grid gap-3 sm:grid-cols-2">
//                   <div className="space-y-1.5">
//                     <Label>Requested seats</Label>
//                     <Input type="number" value={seats} onChange={(e) => setSeats(e.target.value)} />
//                   </div>
//                   <div className="space-y-1.5">
//                     <Label>Initial team name</Label>
//                     <Input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Sales" />
//                   </div>
//                 </div>
//                 <p className="text-xs text-muted-foreground">
//                   The signed-in account becomes the owner. Additional users are invited from Teams & Invites; seats are a request, not purchased access.
//                 </p>
//               </CardContent>
//             </Card>

//             {/* Pipeline Stages */}
//             <Card>
//               <CardHeader className="pb-3">
//                 <CardTitle className="text-base">Pipeline stages</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-2">
//                 {stages.map((s, i) => (
//                   <div key={i} draggable onDragStart={() => onDragStart(i)} onDragOver={(e) => onDragOver(e, i)} className="flex gap-2 items-center">
//                     <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
//                     <Input 
//                       ref={(el) => { stageRefs.current[i] = el; }} 
//                       value={s} 
//                       onChange={(e) => setStages((xs) => xs.map((x, idx) => (idx === i ? e.target.value : x)))} 
//                     />
//                     <Button 
//                       type="button" 
//                       variant="ghost" 
//                       size="icon" 
//                       onClick={() => setStages((xs) => xs.filter((_, idx) => idx !== i))}
//                     >
//                       <Trash2 className="h-4 w-4 text-destructive" />
//                     </Button>
//                   </div>
//                 ))}
//                 <Button 
//                   type="button" 
//                   variant="outline" 
//                   size="sm" 
//                   onClick={addStage}
//                   className="mt-2"
//                 >
//                   <Plus className="mr-2 h-4 w-4" /> Add stage
//                 </Button>
//               </CardContent>
//             </Card>

//             {/* Automation Toggles */}
//             <div className="space-y-3">
//               <div className="flex items-start gap-2">
//                 <input 
//                   type="checkbox" 
//                   id="followups" 
//                   checked={followups} 
//                   onChange={(e) => setFollowups(e.target.checked)} 
//                   className="mt-1"
//                 />
//                 <label htmlFor="followups" className="text-sm text-muted-foreground">
//                   Install Sales Agent - needs AI Agents module and approved company policy
//                 </label>
//               </div>
//               <div className="flex items-start gap-2">
//                 <input 
//                   type="checkbox" 
//                   id="templates" 
//                   className="mt-1"
//                 />
//                 <label htmlFor="templates" className="text-sm text-muted-foreground">
//                   Include template follow-up workflows - click-to-send messages only
//                 </label>
//               </div>
//             </div>

//             {/* Integrations */}
//             <Card>
//               <CardHeader className="pb-3">
//                 <CardTitle className="text-base">Requested integrations - connection required</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="grid grid-cols-2 gap-3">
//                   {INTEGRATIONS.map((int) => (
//                     <div key={int.key} className="flex items-center gap-2">
//                       <input 
//                         type="checkbox" 
//                         id={int.key} 
//                         checked={integrations.includes(int.key)} 
//                         onChange={(e) => {
//                           if (e.target.checked) setIntegrations([...integrations, int.key]);
//                           else setIntegrations(integrations.filter(k => k !== int.key));
//                         }}
//                       />
//                       <label htmlFor={int.key} className="text-sm text-muted-foreground">
//                         {int.label}
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Right Side: Summary Panel (Same as before) */}
//           <div className="w-full lg:w-72 shrink-0">
//             <Card className="sticky top-6 border-border/60 shadow-sm rounded-xl">
//               <CardHeader className="pb-3 border-b bg-muted/10">
//                 <div className="flex items-center gap-2 mb-1">
//                   <div className="h-6 w-6 rounded bg-blue-100 flex items-center justify-center">
//                     <Rocket className="h-4 w-4 text-blue-600" />
//                   </div>
//                   <CardTitle className="text-sm font-semibold">Your business CRM</CardTitle>
//                 </div>
//                 <CardDescription className="text-[11px] font-medium text-muted-foreground ml-8">
//                   {country} - {availableIndustries.find(i => i.key === industry)?.label || "Default"}
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="pt-4 space-y-4">
//                 <div className="flex justify-between items-end mb-2">
//                   <div>
//                     <p className="text-2xl font-bold text-foreground">{modules.length}</p>
//                     <p className="text-[11px] text-muted-foreground">Modules</p>
//                   </div>
//                   <div className="text-right">
//                     <p className="text-2xl font-bold text-foreground">{seats}</p>
//                     <p className="text-[11px] text-muted-foreground">Requested seats</p>
//                   </div>
//                 </div>
                
//                 <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
//                   {modules.map(key => {
//                     const mod = byKey[key];
//                     if (!mod) return null;
//                     return (
//                       <div key={key} className="flex items-center gap-2 text-xs text-foreground/80 font-medium">
//                         <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
//                         <span>{mod.name}</span>
//                       </div>
//                     );
//                   })}
//                 </div>

//                   <div className="border-t pt-3 mt-2">
//                   <p className="text-[10px] text-muted-foreground leading-relaxed flex items-center gap-1.5">
//                     <span className="text-gray-400">⚙</span>
//                     Worldwide configuration - service availability varies
//                   </p>
//                 </div>
//                             </CardContent>
//             </Card>
//           </div>
//         </div>
//       )}

//       {/* ⭐ NAV BUTTONS: Back, Save & Continue, Launch CRM */}
//       <div className="flex items-center justify-between mt-8">
//         <Button variant="ghost" disabled={step === 0 || saving} onClick={() => setStep((s) => s - 1)}>
//           <ArrowLeft className="mr-2 h-4 w-4" /> Back
//         </Button>
//         {step < LAST ? (
//           <Button disabled={!canNext || saving} onClick={next} className="bg-blue-600 hover:bg-blue-700 text-white">
//             {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//             Save & continue <ArrowRight className="ml-2 h-4 w-4" />
//           </Button>
//         ) : (
//           <Button disabled={!canNext || saving} onClick={launch} className="bg-blue-600 hover:bg-blue-700 text-white">
//             {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />} Launch CRM
//           </Button>
//         )}
//       </div>

//     </div>
//   );
// }

/// src/routes/onboarding.tsx
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { defineRoute, useNavigate } from "@/lib/router-compat";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Rocket, Trash2, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

// ⭐ Types
type Country = { name: string; currency: string; timezone: string; timezones?: string[]; language: string; languages?: string[]; phone_code: string; date_format?: string; };
type ModuleMaster = { key: string; name: string; description: string; icon: string; category: string; is_core: boolean; is_always_on: boolean; default_enabled: boolean; dependencies: string[]; parent_key?: string; children?: ModuleMaster[]; };
type IndustryConfig = { modules: string[]; template_default_modules: string[]; mandatory_modules: string[]; available_modules: ModuleMaster[]; pipeline_stages: string[]; business_types: string[]; module_category: string };
const requiredModule = (m: ModuleMaster) => m.is_always_on || m.key === "form_configuration";
const uniqueStages = (values: string[]) => {
  const seen = new Set<string>();
  return values.map(s => s.trim()).filter(s => {
    const key = s.toLowerCase();
    if (!s || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
// Same hierarchy rules as the server; the server remains authoritative.
function resolveSelection(rows: ModuleMaster[], requested: string[]) {
  const byKey = new Map(rows.map(m => [m.key, m]));
  const selected = new Set(requested.filter(k => byKey.has(k)));
  rows.filter(requiredModule).forEach(m => selected.add(m.key));
  let changed = true;
  while (changed) {
    const size = selected.size;
    for (const key of selected) {
      const m = byKey.get(key)!;
      if (m.parent_key && byKey.has(m.parent_key)) selected.add(m.parent_key);
      for (const dep of m.dependencies || []) if (byKey.has(dep)) selected.add(dep);
    }
    rows.forEach(m => { if (m.parent_key && selected.has(m.parent_key)) selected.add(m.key); });
    changed = selected.size !== size;
  }
  return rows.filter(m => selected.has(m.key)).map(m => m.key);
}
// Removing a dependency also removes the selected groups that require it.
// Otherwise expanding a surviving parent would silently select it again.
function removeSelection(rows: ModuleMaster[], current: string[], key: string) {
  const byKey = new Map(rows.map(m => [m.key, m]));
  const selected = new Set(current);
  const removed = new Set([key]);
  let changed = true;
  while (changed) {
    const size = removed.size;
    for (const mod of rows) {
      if (!selected.has(mod.key)) continue;
      if (mod.parent_key && removed.has(mod.parent_key)) removed.add(mod.key);
      if (mod.dependencies?.some(dep => removed.has(dep))) {
        let group: ModuleMaster | undefined = mod;
        const visited = new Set<string>();
        while (group && !visited.has(group.key)) {
          visited.add(group.key);
          removed.add(group.key);
          group = group.parent_key ? byKey.get(group.parent_key) : undefined;
        }
      }
    }
    changed = removed.size !== size;
  }
  return resolveSelection(rows, current.filter(k => !removed.has(k)));
}
type Draft = { config: Record<string, any>; is_onboarded: boolean };

const STEPS = ["Business & region", "Industry", "Modules", "Branding", "Team & automation"];
const LAST = STEPS.length - 1;
const MAX_LOGO_BYTES = 300 * 1024;

function api<T = any>(path: string, method: "GET" | "PUT" | "POST" = "GET", body?: unknown): Promise<T> {
  return apiFetch(`/api/v1/onboarding${path}`, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

export function OnboardingPage() {
  const navigate = useNavigate();
  // ⭐ Route.useSearch() use kiya, kyunki aapke project mein yeh available hai
  const search = Route.useSearch() as { tenant_id?: string }; 
  const targetTenantId = search.tenant_id ? parseInt(search.tenant_id) : null;

  const [booting, setBooting] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);

  const [countries, setCountries] = useState<Country[]>([]);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [loadedIndustry, setLoadedIndustry] = useState("");
  const templateRequest = useRef(0);
  const [allModules, setAllModules] = useState<ModuleMaster[]>([]);
  const [templateDefaults, setTemplateDefaults] = useState<string[]>([]);
  const [availableIndustries, setAvailableIndustries] = useState<{ key: string; label: string }[]>([]);

  const [workspaceName, setWorkspaceName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [country, setCountry] = useState("");
  const [currency, setCurrency] = useState("");
  const [timezone, setTimezone] = useState("");
  const [language, setLanguage] = useState("");
  const [dateFormat, setDateFormat] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [phone, setPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [tax, setTax] = useState("0");
  const [address, setAddress] = useState("");
  const [industry, setIndustry] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [secondaryColor, setSecondaryColor] = useState("#0ea5e9");
  const [recordName, setRecordName] = useState("Lead");
  const [recordPlural, setRecordPlural] = useState("Leads");
  const [logo, setLogo] = useState<string | null>(null);
  const [seats, setSeats] = useState("5");
  const [teamName, setTeamName] = useState("");
  const [stages, setStages] = useState<string[]>([]);

  const stageRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const countryData = useMemo(() => countries.find((c) => c.name === country), [countries, country]);
  const byKey = useMemo(() => Object.fromEntries(allModules.map((m) => [m.key, m])), [allModules]);

  const requiredKeys = useMemo(() => new Set(resolveSelection(allModules, [])), [allModules]);
  const templateDefaultKeys = useMemo(() => new Set(templateDefaults), [templateDefaults]);

  const modulesByCategory = useMemo(() => {
    const g: Record<string, ModuleMaster[]> = {};
    allModules.forEach((m) => {
      if (m.parent_key) return;
      const cat = m.category || "other";
      (g[cat] ||= []).push(m);
    });
    return g;
  }, [allModules]);

  const fetchDraft = async () => {
    if (targetTenantId) {
      return apiFetch(`/api/v1/tenant/${targetTenantId}/draft`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
      });
    }
    return api<Draft>("/draft");
  };

  const saveStep = async (i: number) => {
    let payload: any = {};
    if (i === 0) payload = { workspace_name: workspaceName, legal_name: legalName, country, currency, timezone, preferred_language: language, date_format: dateFormat, phone: `${phoneCode} ${phone}`.trim(), postal_code: postalCode, configured_tax: parseInt(tax, 10), business_address: address };
    if (i === 1) payload = { industry, business_type: businessType };
    if (i === 2) payload = { modules };
    if (i === 3) payload = { primary_color: primaryColor, secondary_color: secondaryColor, record_name: recordName, record_name_plural: recordPlural, logo };
    if (i === 4) payload = { requested_seats: parseInt(seats, 10), initial_team_name: teamName, pipeline_stages: uniqueStages(stages), enable_followup_workflows: false, integrations: [] };

    if (targetTenantId) {
      return apiFetch(`/api/v1/tenant/${targetTenantId}/step-${i + 1}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
        body: JSON.stringify(payload),
      });
    }
    return api(`/step-${i + 1}`, "PUT", payload);
  };

  const launch = async () => {
    setSaving(true);
    try {
      await saveStep(LAST);
      if (targetTenantId) {
        await apiFetch(`/api/v1/tenant/${targetTenantId}/final-launch`, {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
        });
        toast.success("Tenant CRM Launched Successfully!");
        navigate({ to: "/settings-tenants" as any, replace: true });
      } else {
        const res = await api("/final-launch", "POST");
        toast.success(res?.message || "Your CRM is ready");
        window.location.href = res?.redirect_url || "/dashboard";
      }
    } catch (e: any) {
      toast.error(e.message || "Could not launch CRM");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate({ to: "/auth" as any, replace: true });
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        const [draft, cs, inds] = await Promise.all([
          fetchDraft(),
          api<Country[]>("/master/countries"),
          api<{ key: string; label: string }[]>("/master/industries")
        ]);
        if (cancelled) return;

        if (draft.is_onboarded) {
          toast.error("CRM is already launched.");
          navigate({ to: targetTenantId ? "/settings-tenants" : "/dashboard" as any });
          return;
        }

        setCountries(cs);
        setAvailableIndustries(inds);

        const cfg = draft.config ?? {};
        const s1 = cfg.step1, s2 = cfg.step2, s3 = cfg.step3, s4 = cfg.step4, s5 = cfg.step5;

        if (s1) {
          setWorkspaceName(s1.workspace_name ?? "");
          setLegalName(s1.legal_name ?? "");
          setCountry(s1.country ?? "");
          setCurrency(s1.currency ?? "");
          setTimezone(s1.timezone ?? "");
          setLanguage(s1.language ?? "");
          setDateFormat(s1.date_format ?? "");
          setPhone(s1.phone ?? "");
          setPostalCode(s1.postal_code ?? "");
          setTax(String(s1.configured_tax ?? 0));
          setAddress(s1.business_address ?? "");
        }

        let restoredStep3 = false;
        let restoredTemplate = false;
        if (s2?.industry) {
          try {
            const template = await api<IndustryConfig>(`/master/industry-templates/${encodeURIComponent(s2.industry)}`);
            if (cancelled) return;
            setIndustry(s2.industry);
            setLoadedIndustry(s2.industry);
            setAllModules(template.available_modules);
            setTemplateDefaults(template.template_default_modules ?? []);
            setBusinessTypes(template.business_types);
            setBusinessType(s2.business_type ?? "");
            const saved = Array.isArray(s3?.modules) ? s3.modules : null;
            const allowed = new Set(template.available_modules.map(m => m.key));
            // An old draft with obsolete or foreign module keys must be reviewed in Step 3.
            restoredStep3 = saved !== null && saved.every((k: string) => allowed.has(k));
            setModules(resolveSelection(template.available_modules, restoredStep3 ? saved! : template.modules));
            setStages(uniqueStages(restoredStep3 && s5?.pipeline_stages?.length ? s5.pipeline_stages : template.pipeline_stages));
            restoredTemplate = true;
          } catch (e: any) {
            if (cancelled) return;
            toast.error(e.message || "Select the industry template again");
          }
        }

        if (s4) {
          setPrimaryColor(s4.primary_color ?? "#4f46e5");
          setSecondaryColor(s4.secondary_color ?? "#0ea5e9");
          setRecordName(s4.record_name ?? "Lead");
          setRecordPlural(s4.record_name_plural ?? "Leads");
          setLogo(s4.logo ?? null);
        }

        if (s5) {
          setSeats(String(s5.requested_seats ?? 5));
          setTeamName(s5.initial_team_name ?? "");
        }

        setStep(!s1 ? 0 : !restoredTemplate ? 1 : !restoredStep3 ? 2 : !s4 ? 3 : LAST);
      } catch (e: any) {
        if (cancelled) return;
        toast.error(e.message || "Could not load onboarding");
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();

    return () => { cancelled = true; templateRequest.current++; };
  }, [targetTenantId]);

  const handleIndustryChange = async (selectedKey: string) => {
    if (selectedKey === loadedIndustry && industry === selectedKey) return;
    const request = ++templateRequest.current;
    setIndustry(selectedKey);
    setLoadedIndustry("");
    setTemplateLoading(true);
    setAllModules([]);
    setTemplateDefaults([]);
    setModules([]);
    setStages([]);
    setBusinessTypes([]);
    setBusinessType("");
    try {
      const template = await api<IndustryConfig>(`/master/industry-templates/${encodeURIComponent(selectedKey)}`);
      if (request !== templateRequest.current) return;
      setAllModules(template.available_modules);
      setTemplateDefaults(template.template_default_modules ?? []);
      setModules(resolveSelection(template.available_modules, template.modules));
      setStages(uniqueStages(template.pipeline_stages));
      setBusinessTypes(template.business_types);
      setLoadedIndustry(selectedKey);
      toast.success("Industry template applied!");
    } catch (err: any) {
      if (request !== templateRequest.current) return;
      toast.error(err.message || "Failed to load industry template");
    } finally {
      if (request === templateRequest.current) setTemplateLoading(false);
    }
  };

  const toggleModule = (key: string) => {
    const m = byKey[key];
    if (!m || requiredKeys.has(m.key)) return;
    setModules(cur => {
      if (!cur.includes(key)) return resolveSelection(allModules, [...cur, key]);
      return removeSelection(allModules, cur, key);
    });
  };

  const onLogo = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > MAX_LOGO_BYTES) return toast.error("Logo must be under 300 KB");
    const r = new FileReader();
    r.onload = () => setLogo(String(r.result));
    r.readAsDataURL(file);
  };

  const seatsNum = parseInt(seats, 10);
  const cleanStages = uniqueStages(stages);
  const canNext = [
    workspaceName.trim().length >= 2 && !!country,
    !!industry && !!businessType && loadedIndustry === industry && !templateLoading,
    loadedIndustry === industry && !templateLoading && modules.length > 0,
    !!primaryColor && !!secondaryColor && !!recordName.trim() && !!recordPlural.trim(),
    seatsNum >= 1 && cleanStages.length > 0,
  ][step];

  const next = async () => {
    setSaving(true);
    try {
      const result = await saveStep(step);
      if (step === 2 && result?.config?.step3?.modules) setModules(result.config.step3.modules);
      setStep((s) => s + 1);
    } catch (e: any) {
      toast.error(e.message || "Could not save this step");
    } finally {
      setSaving(false);
    }
  };

  const onDragStart = (idx: number) => setDraggedIdx(idx);
  const onDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === idx) return;
    setStages((xs) => {
      const arr = [...xs];
      const [moved] = arr.splice(draggedIdx, 1);
      arr.splice(idx, 0, moved);
      return arr;
    });
    setDraggedIdx(idx);
  };

  const addStage = () => {
    setStages((xs) => {
      const nextArr = [...xs, ""];
      setTimeout(() => { stageRefs.current[nextArr.length - 1]?.focus(); }, 30);
      return nextArr;
    });
  };

  if (booting) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold">Set up your workspace</h1>
        <p className="text-sm text-muted-foreground">Five short steps, then we launch your CRM. Your progress is saved as you go.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {STEPS.map((label, i) => (
          <Badge key={label} variant={i === step ? "default" : i < step ? "secondary" : "outline"} className="gap-1">
            {i < step && <Check className="h-3 w-3" />}
            {i + 1}. {label}
          </Badge>
        ))}
      </div>

      {step === 0 && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Business & region</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Workspace name *</Label><Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Legal name</Label><Input value={legalName} onChange={(e) => setLegalName(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5">
              <Label>Country *</Label>
              <SearchableNativeSelect className="flex h-10 w-full rounded-md border px-3 py-2 text-sm" value={country} onChange={(e) => {
                setCountry(e.target.value);
                const c = countries.find(x => x.name === e.target.value);
                if (c) { setCurrency(c.currency); setTimezone(c.timezone); setLanguage(c.language); setPhoneCode(c.phone_code); setDateFormat(c.date_format || "DD/MM/YYYY"); }
              }}>
                <option value="" disabled>Select country</option>
                {countries.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </SearchableNativeSelect>
            </div>
            {countryData && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5"><Label>Currency</Label><Input value={currency} disabled className="bg-muted" /></div>
                <div className="space-y-1.5"><Label>Time zone</Label><Input value={timezone} onChange={(e) => setTimezone(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>Language</Label><Input value={language} onChange={(e) => setLanguage(e.target.value)} /></div>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
               <div className="space-y-1.5"><Label>Date format</Label><Input value={dateFormat} disabled className="bg-muted" /></div>
               <div className="space-y-1.5"><Label>Tax rate (%)</Label><Input type="number" value={tax} onChange={(e) => setTax(e.target.value)} /></div>
               <div className="space-y-1.5">
                 <Label>Phone</Label>
                 <div className="flex gap-2">
                   <Input value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)} className="w-20 shrink-0" />
                   <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="flex-1" />
                 </div>
               </div>
               <div className="space-y-1.5"><Label>Postal code</Label><Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label>Business address</Label><Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold">Starting point</h2>
            <p className="text-sm text-muted-foreground">Select an industry template to pre-fill your CRM.</p>
          </div>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {availableIndustries.map((ind) => {
              const isSelected = industry === ind.key;
              return (
                <button key={ind.key} type="button" onClick={() => handleIndustryChange(ind.key)} className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-all ${isSelected ? "border-blue-500 bg-blue-50/50 shadow-sm ring-1 ring-blue-500" : "border-border hover:border-blue-300 hover:bg-muted/50"}`}>
                  <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isSelected ? "bg-blue-100 text-blue-600" : "bg-muted text-muted-foreground"}`}><Rocket className="h-5 w-5" /></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{ind.label}</span>
                      {isSelected && <Check className="h-5 w-5 text-blue-600" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Configure your CRM for this industry.</p>
                  </div>
                </button>
              );
            })}
          </div>
          {templateLoading && <p className="text-sm text-muted-foreground">Loading industry modules…</p>}
          <div className="space-y-1.5 mt-6 max-w-md">
            <Label>Business type *</Label>
            <SearchableNativeSelect className="flex h-10 w-full rounded-md border px-3 py-2 text-sm" value={businessType} onChange={(e) => setBusinessType(e.target.value)} disabled={!industry || businessTypes.length === 0}>
              <option value="" disabled>Select business type</option>
              {businessTypes.map(b => <option key={b} value={b}>{b}</option>)}
            </SearchableNativeSelect>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-6">
            <p className="text-xs text-muted-foreground">Dashboard and CRM Core are always on. Industry defaults marked Required are preselected, but can be deselected. Related modules follow their group and dependencies.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(modulesByCategory).map(([cat, list]) => (
                <div key={cat} className="col-span-2 space-y-2 mt-4 first:mt-0">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">{cat.replace(/_/g, ' ')}</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {list.map((m) => {
                      const isSelected = modules.includes(m.key);
                      return (
                        <div key={m.key} onClick={() => !requiredKeys.has(m.key) && toggleModule(m.key)} className={`flex items-start gap-3 rounded-lg border p-3 transition-all ${requiredKeys.has(m.key) ? "cursor-not-allowed bg-muted/10 border-border/60" : "cursor-pointer hover:border-blue-400"} ${isSelected ? "border-blue-500 bg-blue-50/10 ring-1 ring-blue-500" : "border-border"}`}>
                          <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${isSelected ? "border-blue-500 bg-blue-500 text-white" : "border-gray-300 bg-background"}`}>
                            {isSelected && <Check className="h-3 w-3" />}
                          </div>
                          <div className="flex-1">
                            <span className="font-semibold text-[13px]">{m.name}</span>
                            {(requiredKeys.has(m.key) || templateDefaultKeys.has(m.key)) && <Badge variant="secondary" className="ml-2 text-[9px] h-4 py-0" title={requiredKeys.has(m.key) ? "Always on" : "Industry default — can be deselected"}>Required</Badge>}
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{m.description || "Standard CRM"}</p>
                            {allModules.filter(child => child.parent_key === m.key).length > 0 && (
                              <div className="mt-2 space-y-1 border-l pl-2">
                                {allModules.filter(child => child.parent_key === m.key).map(child => (
                                  <div key={child.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                    {modules.includes(child.key) && <Check className="h-3 w-3 text-emerald-500" />}
                                    {child.name}
                                    {templateDefaultKeys.has(child.key) && <Badge variant="secondary" className="text-[9px] h-4 py-0" title="Industry default — follows its module group">Required</Badge>}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full lg:w-72 shrink-0">
            <Card className="sticky top-6 border-border/60 shadow-sm rounded-xl">
              <CardHeader className="pb-3 border-b bg-muted/10">
                <CardTitle className="text-sm font-semibold flex items-center gap-2"><Rocket className="h-4 w-4 text-blue-600" /> Your business CRM</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="flex justify-between items-end mb-2">
                  <div><p className="text-2xl font-bold">{modules.length}</p><p className="text-[11px] text-muted-foreground">Modules</p></div>
                  <div className="text-right"><p className="text-2xl font-bold">{seats}</p><p className="text-[11px] text-muted-foreground">Seats</p></div>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {modules.map(key => {
                    const mod = byKey[key];
                    if (!mod) return null;
                    return <div key={key} className="flex items-center gap-2 text-xs font-medium"><Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" /><span>{mod.name}</span></div>;
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {step === 3 && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Branding</CardTitle></CardHeader>
          <CardContent className="space-y-4">
             <div className="grid gap-3 sm:grid-cols-2">
               <div className="space-y-1.5"><Label>Primary color</Label><Input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} /></div>
               <div className="space-y-1.5"><Label>Secondary color</Label><Input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} /></div>
               <div className="space-y-1.5"><Label>Record name (singular)</Label><Input value={recordName} onChange={(e) => setRecordName(e.target.value)} /></div>
               <div className="space-y-1.5"><Label>Record name (plural)</Label><Input value={recordPlural} onChange={(e) => setRecordPlural(e.target.value)} /></div>
             </div>
             <div className="space-y-1.5"><Label>Logo (optional)</Label><Input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} /></div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Team & automation</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5"><Label>Requested seats</Label><Input type="number" value={seats} onChange={(e) => setSeats(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label>Initial team name</Label><Input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Sales" /></div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Pipeline stages</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {stages.map((s, i) => (
                  <div key={i} draggable onDragStart={() => onDragStart(i)} onDragOver={(e) => onDragOver(e, i)} className="flex gap-2 items-center">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                    <Input ref={(el) => { stageRefs.current[i] = el; }} value={s} onChange={(e) => setStages((xs) => xs.map((x, idx) => (idx === i ? e.target.value : x)))} />
                    <Button intent="delete" type="button" variant="ghost" size="icon" onClick={() => setStages((xs) => xs.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addStage} className="mt-2"><Plus className="mr-2 h-4 w-4" /> Add stage</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <Button intent="secondary" variant="ghost" disabled={step === 0 || saving} onClick={() => setStep((s) => s - 1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
        {step < LAST ? (
          <Button intent="primary" disabled={!canNext || saving} onClick={next} className="bg-blue-600 hover:bg-blue-700 text-white">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save & continue <ArrowRight className="ml-2 h-4 w-4" /></Button>
        ) : (
          <Button disabled={!canNext || saving} onClick={launch} className="bg-blue-600 hover:bg-blue-700 text-white">{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />} Launch CRM</Button>
        )}
      </div>
    </div>
  );
}

// ⭐ Route Export at the bottom
export const Route = defineRoute("/onboarding")({
  validateSearch: (search: Record<string, unknown>) => ({
    tenant_id: search.tenant_id as string | undefined,
  }),
  head: () => ({
    meta: [
      { title: "Set up your workspace | DigiCRM AI" },
      { name: "description", content: "Configure your workspace and launch your CRM." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OnboardingPage,
});