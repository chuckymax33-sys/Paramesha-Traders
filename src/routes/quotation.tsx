import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Building2, CalendarDays, Plus, Printer, Trash2 } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { QuotationDocument } from "@/components/QuotationDocument";
import { useQuotationIssuerName } from "@/hooks/use-quotation-issuer-name";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/quotation")({
  beforeLoad: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw redirect({ to: "/" });
    } catch (err) {
      if (err && typeof err === "object" && "isRedirect" in err) throw err;
      throw redirect({ to: "/" });
    }
  },
  head: () => ({ meta: [{ title: "Quotation — Shanku Chakram" }] }),
  component: QuotationPage,
});

type MaterialRow = {
  id: string;
  material: string;
  rate: string;
  royaltyRate: string;
};

const QUOTATION_EDIT_STORAGE_KEY = "quotation:edit";

type QuotationEditPayload = {
  id: string;
  date: string;
  company: string;
  address: string;
  paymentDays: number;
  items: { material: string; rate: number; royaltyRate?: number }[];
};

const initialRows: MaterialRow[] = [
  { id: "row-1", material: "ROBO SAND", rate: "", royaltyRate: "" },
  { id: "row-2", material: "6 - MM", rate: "", royaltyRate: "" },
  { id: "row-3", material: "12 - MM", rate: "", royaltyRate: "" },
  { id: "row-4", material: "20 - MM (LNT)", rate: "", royaltyRate: "" },
  { id: "row-5", material: "W - MIX", rate: "", royaltyRate: "" },
  { id: "row-6", material: "ROBO (PLASTING)", rate: "", royaltyRate: "" },
  { id: "row-7", material: "RIVER SAND (PLASTING)", rate: "", royaltyRate: "" },
  { id: "row-8", material: "RIVER SAND (MEDIUM)", rate: "", royaltyRate: "" },
];

function QuotationPage() {
  const { addQuotation, updateQuotation } = useStore();
  const { issuerName, setIssuerName } = useQuotationIssuerName();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [paymentDays, setPaymentDays] = useState("15");
  const [rows, setRows] = useState<MaterialRow[]>(initialRows);
  const [royaltyMode, setRoyaltyMode] = useState<"without" | "with">("without");
  const [isSaving, setIsSaving] = useState(false);
  const [editingQuotationId, setEditingQuotationId] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(QUOTATION_EDIT_STORAGE_KEY);
    if (!stored) return;

    try {
      const quotation = JSON.parse(stored) as QuotationEditPayload;
      if (
        !quotation.id ||
        !quotation.date ||
        !quotation.company ||
        !Array.isArray(quotation.items) ||
        quotation.items.some(
          (item) => typeof item.material !== "string" || typeof item.rate !== "number",
        )
      ) {
        throw new Error("Quotation data is incomplete");
      }

      setEditingQuotationId(quotation.id);
      setDate(quotation.date);
      setCompany(quotation.company);
      setAddress(quotation.address || "");
      setPaymentDays(String(quotation.paymentDays));
      setRoyaltyMode(
        quotation.items.some((item) => item.royaltyRate !== undefined) ? "with" : "without",
      );
      setRows(
        quotation.items.map((item, index) => ({
          id: `edit-${quotation.id}-${index}`,
          material: item.material,
          rate: String(item.rate),
          royaltyRate: item.royaltyRate === undefined ? "" : String(item.royaltyRate),
        })),
      );
      sessionStorage.removeItem(QUOTATION_EDIT_STORAGE_KEY);
    } catch (error) {
      console.error(error);
      sessionStorage.removeItem(QUOTATION_EDIT_STORAGE_KEY);
      toast.error("Could not load the selected quotation for editing");
    }
  }, []);

  const items = useMemo(
    () =>
      rows
        .filter((row) => row.material.trim())
        .map((row) => ({
          material: row.material.trim(),
          rate: Number(row.rate) || 0,
          royaltyRate: royaltyMode === "with" ? Number(row.royaltyRate) || 0 : undefined,
        })),
    [rows, royaltyMode],
  );

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}-${Math.random()}`, material: "", rate: "", royaltyRate: "" },
    ]);
  };

  const updateRow = (id: string, field: "material" | "rate" | "royaltyRate", value: string) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!company.trim()) {
      toast.error("Please enter a company name");
      return;
    }
    if (!date) {
      toast.error("Please select a quotation date");
      return;
    }
    if (!Number.isInteger(Number(paymentDays)) || Number(paymentDays) < 1) {
      toast.error("Payment days must be at least one");
      return;
    }
    if (
      rows.some(
        (row) =>
          row.material.trim() &&
          (!row.rate.trim() || (royaltyMode === "with" && !row.royaltyRate.trim())),
      )
    ) {
      toast.error(
        royaltyMode === "with"
          ? "Please enter both prices for each material"
          : "Please enter a rate for each material",
      );
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one material before saving");
      return;
    }

    setIsSaving(true);
    try {
      const quotation = {
        date,
        company: company.trim(),
        address: address.trim(),
        paymentDays: Number(paymentDays),
        items,
      };
      if (editingQuotationId) {
        await updateQuotation(editingQuotationId, quotation);
        setEditingQuotationId(null);
        toast.success("Quotation updated.");
      } else {
        await addQuotation(quotation);
        toast.success("Quotation saved. It is available in Printed Bills.");
      }
      window.print();
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Failed to save quotation");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout
      title="Quotation"
      subtitle="Prepare a client-ready material quotation with payment terms."
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1.35fr] gap-6 print:block">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 sm:p-8 print:hidden"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <span
              className={
                editingQuotationId ? "glass-badge-primary" : "glass-badge text-muted-foreground"
              }
            >
              {editingQuotationId ? "Editing quotation" : "New quotation"}
            </span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Your Company Name
                </span>
                <div className="relative">
                  <Building2 className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={issuerName}
                    onChange={(e) => setIssuerName(e.target.value)}
                    className="glass-select pl-10"
                    placeholder="Your company name"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</span>
                <div className="relative">
                  <CalendarDays className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="glass-select pl-10"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Payment Days
                </span>
                <input
                  type="number"
                  min="1"
                  value={paymentDays}
                  onChange={(e) => setPaymentDays(e.target.value)}
                  className="glass-select"
                  placeholder="15"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Company Name
              </span>
              <div className="relative">
                <Building2 className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="glass-select pl-10"
                  placeholder="Company name"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Address
              </span>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="glass-select min-h-[110px] resize-y"
                placeholder="Customer address"
              />
            </label>

            <fieldset className="space-y-3">
              <legend className="text-xs font-medium text-muted-foreground mb-2 block">
                Royalty
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRoyaltyMode("without")}
                  className={`glass-button rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    royaltyMode === "without" ? "glass-button-primary" : ""
                  }`}
                  aria-pressed={royaltyMode === "without"}
                >
                  Without Royalty
                </button>
                <button
                  type="button"
                  onClick={() => setRoyaltyMode("with")}
                  className={`glass-button rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    royaltyMode === "with" ? "glass-button-primary" : ""
                  }`}
                  aria-pressed={royaltyMode === "with"}
                >
                  With Royalty
                </button>
              </div>
            </fieldset>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Materials & Rate</span>
                <button
                  type="button"
                  onClick={addRow}
                  className="glass-button rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Material
                </button>
              </div>

              <div className="space-y-3">
                {rows.map((row, index) => (
                  <div
                    key={row.id}
                    className={
                      royaltyMode === "with"
                        ? "grid grid-cols-[1.3fr_0.8fr_0.8fr_auto] gap-2 items-start"
                        : "grid grid-cols-[1.3fr_0.8fr_auto] gap-2 items-center"
                    }
                  >
                    <label>
                      {royaltyMode === "with" && (
                        <span className="text-[10px] text-muted-foreground mb-1 block">
                          Material
                        </span>
                      )}
                      <input
                        value={row.material}
                        onChange={(e) => updateRow(row.id, "material", e.target.value)}
                        className="glass-select"
                        placeholder={`Material ${index + 1}`}
                      />
                    </label>
                    <label>
                      {royaltyMode === "with" && (
                        <span className="text-[10px] text-muted-foreground mb-1 block">
                          Without Royalty
                        </span>
                      )}
                      <input
                        type="number"
                        min="0"
                        value={row.rate}
                        onChange={(e) => updateRow(row.id, "rate", e.target.value)}
                        className="glass-select"
                        placeholder={royaltyMode === "with" ? "Price" : "Rate"}
                      />
                    </label>
                    {royaltyMode === "with" && (
                      <label>
                        <span className="text-[10px] text-muted-foreground mb-1 block">
                          With Royalty
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={row.royaltyRate}
                          onChange={(e) => updateRow(row.id, "royaltyRate", e.target.value)}
                          className="glass-select"
                          placeholder="Price"
                        />
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className={`glass-button-danger rounded-xl h-11 w-11 grid place-items-center ${
                        royaltyMode === "with" ? "mt-[17px]" : ""
                      }`}
                      aria-label="Remove material"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 glass-button-primary rounded-2xl px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Printer className="h-4 w-4" />
                {isSaving
                  ? editingQuotationId
                    ? "Saving Changes..."
                    : "Saving..."
                  : editingQuotationId
                    ? "Save Changes & Print"
                    : "Save & Print Quotation"}
              </button>
            </div>
          </form>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="quotation-frame glass-strong rounded-[2rem] p-4 sm:p-6 overflow-hidden print:shadow-none print:bg-white print:border-0 print:rounded-none print:p-0"
        >
          <div className="mb-4 flex items-center justify-between gap-3 px-2 print:hidden">
            <span className="glass-badge text-muted-foreground">Live Quotation Preview</span>
            <span className="glass-badge-primary">{items.length} Materials</span>
          </div>
          <div className="bg-white rounded-2xl overflow-hidden shadow-lg print:shadow-none print:rounded-none">
            <QuotationDocument
              issuerName={issuerName}
              date={date}
              company={company}
              address={address}
              paymentDays={Number(paymentDays) || 15}
              items={items}
              royaltyEnabled={royaltyMode === "with"}
            />
          </div>
        </motion.section>
      </div>
    </AppLayout>
  );
}
