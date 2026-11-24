import { defineRoute } from "@/lib/router-compat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AutoVerificationSettings } from "@/components/settings/AutoVerificationSettings"; // Jo component humne banaya tha
import { ShieldCheck } from "lucide-react";

export const Route = defineRoute("/_authenticated/settings/verification")({
  head: () => ({ meta: [{ title: "Verification Settings — DigiCRM AI" }] }),
  component: VerificationSettingsPage,
});

function VerificationSettingsPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-blue-500" />
          Automated KYC Verification
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage how documents are verified using BharatEVerify. Turn on auto-verify to bypass manual checks.
        </p>
      </div>

      <Card className="border-slate-200/70 shadow-sm dark:border-slate-800 dark:bg-[#0b1226]">
        <CardContent className="p-6">
          {/* Humara banaya hua toggle component yahan aayega */}
          <AutoVerificationSettings />
        </CardContent>
      </Card>
    </div>
  );
}