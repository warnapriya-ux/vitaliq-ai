import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import Panel from "@/components/console/Panel";
import PaymentConfigForm from "@/components/console/PaymentConfigForm";
import SubPageHeader from "@/components/vitaliq/SubPageHeader";
import { getPaymentSettings, savePaymentSettings } from "@/lib/payments-fns";

export const Route = createFileRoute("/_authed/_console/command/payments")({
  head: () => ({ meta: [{ title: "VITALIQ Command — Payment settings" }] }),
  component: PaymentSettingsPage,
});

function PaymentSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPaymentSettings()
      .then((row) => setSettings(row ?? {}))
      .catch((error) => console.error(error));
  }, []);

  async function save(draft) {
    setSaving(true);
    try {
      const saved = await savePaymentSettings({
        data: {
          bank_enabled: draft.bank_enabled !== false,
          bank_name: draft.bank_name || "",
          bank_account_name: draft.bank_account_name || "",
          bank_account_number: draft.bank_account_number || "",
          bank_branch: draft.bank_branch || "",
          bank_instructions: draft.bank_instructions || "",
          qr_enabled: draft.qr_enabled !== false,
          qr_merchant_name: draft.qr_merchant_name || "",
          qr_image_url: draft.qr_image_url || "",
          qr_instructions: draft.qr_instructions || "",
          card_enabled: draft.card_enabled === true,
          card_gateway: draft.card_gateway || "stripe",
          card_mode: draft.card_mode || "sandbox",
          card_merchant_id: draft.card_merchant_id || "",
          card_public_key: draft.card_public_key || "",
          card_instructions: draft.card_instructions || "",
        },
      });
      setSettings(saved ?? draft);
      toast.success("Payment settings saved.");
    } catch (error) {
      console.error(error);
      toast.error("Could not save payment settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="lg:hidden">
        <SubPageHeader subtitle="Super admin" title="Payment settings" to="/command" />
      </div>
      <header>
        <p className="text-[12px] uppercase tracking-[0.24em] text-white/60">Super admin</p>
        <h1 className="mt-1.5 font-heading text-2xl font-semibold text-white">Payment settings</h1>
        <p className="mt-1 text-xs text-white/40">
          Bank, LankaQR and card configuration shown to members at checkout.
        </p>
      </header>

      <Panel title="Payment methods" subtitle="Only enabled methods appear at checkout">
        {settings === null ? (
          <p className="text-xs text-white/35">Loading configuration…</p>
        ) : (
          <PaymentConfigForm settings={settings} onSave={save} saving={saving} />
        )}
      </Panel>
    </div>
  );
}