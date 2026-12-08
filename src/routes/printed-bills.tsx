import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Printer,
  Download,
  Search as SearchIcon,
  FileText,
  X,
  Trash2,
  Pencil,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useStore, type PrintedBill, type Quotation } from "@/lib/store";
import ParameshaInvoiceTemplate from "@/components/ParameshaInvoiceTemplate";
import { QuotationDocument } from "@/components/QuotationDocument";
import { useQuotationIssuerName } from "@/hooks/use-quotation-issuer-name";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { repository } from "@/lib/repository";

export const Route = createFileRoute("/printed-bills")({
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
  head: () => ({ meta: [{ title: "Printed Bills — Shanku Chakram" }] }),
  component: PrintedBills,
});

type Category = "gst" | "quotations";
const QUOTATION_EDIT_STORAGE_KEY = "quotation:edit";

function PrintedBills() {
  const navigate = useNavigate();
  const { deleteBill, deleteQuotation } = useStore();
  const { issuerName } = useQuotationIssuerName();
  const [category, setCategory] = useState<Category>("gst");
  const [q, setQ] = useState("");
  const [viewingBill, setViewingBill] = useState<PrintedBill | null>(null);
  const [viewingQuotation, setViewingQuotation] = useState<Quotation | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [dbBills, setDbBills] = useState<PrintedBill[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecords = async () => {
    setIsLoading(true);
    const [billResult, quotationResult] = await Promise.all([
      repository.getPrintedBills(),
      repository.getQuotations(),
    ]);

    if (billResult.error) {
      toast.error("Failed to load GST bills");
      console.error(billResult.error);
    } else if (billResult.data) {
      setDbBills(billResult.data);
    }

    if (quotationResult.error) {
      toast.error(
        "Failed to load quotations. Apply quotation_migration.sql to your Supabase project.",
      );
      console.error(quotationResult.error);
    } else if (quotationResult.data) {
      setQuotations(quotationResult.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const downloadPDF = async (record: PrintedBill | Quotation, type: Category) => {
    setIsPrinting(true);
    if (type === "gst") setViewingBill(record as PrintedBill);
    else setViewingQuotation(record as Quotation);

    window.setTimeout(async () => {
      try {
        const element = document.querySelector(
          type === "gst" ? ".invoice-shell" : "#quotation-pdf-preview",
        );
        if (!element) throw new Error("The document preview is not ready");

        const html2pdf = (await import("html2pdf.js")).default;
        const name =
          type === "gst"
            ? `invoice-${(record as PrintedBill).gstBillNumber || record.id.slice(0, 5)}.pdf`
            : `quotation-${record.company.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${record.id.slice(0, 5)}.pdf`;
        await html2pdf()
          .set({
            margin: 0,
            filename: name,
            image: { type: "jpeg" as const, quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            // @ts-expect-error html2pdf.js supports pagebreak but omits it from its type definition.
            pagebreak: { mode: "legacy", after: ".print-page-break" },
            jsPDF: { unit: "mm" as const, format: "a4" as const, orientation: "portrait" as const },
          })
          .from(element as HTMLElement)
          .save();
        toast.success("PDF downloaded successfully!");
      } catch (error) {
        console.error(error);
        toast.error(error instanceof Error ? error.message : "Failed to generate PDF");
      } finally {
        setViewingBill(null);
        setViewingQuotation(null);
        setIsPrinting(false);
      }
    }, 400);
  };

  const filteredBills = useMemo(
    () =>
      dbBills.filter(
        (bill) =>
          !q ||
          bill.gstBillNumber.toLowerCase().includes(q.toLowerCase()) ||
          bill.company.toLowerCase().includes(q.toLowerCase()),
      ),
    [dbBills, q],
  );

  const filteredQuotations = useMemo(
    () =>
      quotations.filter(
        (quotation) => !q || quotation.company.toLowerCase().includes(q.toLowerCase()),
      ),
    [quotations, q],
  );

  const closePreview = () => {
    setViewingBill(null);
    setViewingQuotation(null);
  };

  return (
    <AppLayout title="Printed Bills" subtitle="View, reprint, or download saved documents.">
      <div className="print:hidden">
        <div className="glass-segmented rounded-2xl p-1.5 mb-5 flex gap-2">
          <button
            onClick={() => {
              setCategory("gst");
              setQ("");
            }}
            className={`relative flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              category === "gst"
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {category === "gst" && <span className="absolute inset-0 rounded-xl glass-pill-active" />}
            <span className="relative inline-flex items-center gap-2">
              GST Bills <span className="glass-badge">{dbBills.length}</span>
            </span>
          </button>
          <button
            onClick={() => {
              setCategory("quotations");
              setQ("");
            }}
            className={`relative flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              category === "quotations"
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {category === "quotations" && <span className="absolute inset-0 rounded-xl glass-pill-active" />}
            <span className="relative inline-flex items-center gap-2">
              Quotations <span className="glass-badge">{quotations.length}</span>
            </span>
          </button>
        </div>

        <div className="glass-card p-3 sm:p-4 mb-6">
          <div className="relative">
            <SearchIcon className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                category === "gst"
                  ? "Search by GST bill number or company…"
                  : "Search quotations by company…"
              }
              className="glass-input w-full rounded-2xl pl-11 pr-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="glass-card p-12 text-center text-sm text-muted-foreground">
          Loading saved documents...
        </div>
      ) : category === "gst" ? (
        filteredBills.length === 0 ? (
          <div className="glass-card p-12 text-center print:hidden">
            <div className="mx-auto h-14 w-14 rounded-2xl glass grid place-items-center mb-4 text-primary">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-semibold">No GST bills found</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Generate an invoice from the Billing page and it will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 print:hidden">
            {filteredBills.map((bill, index) => (
              <motion.div
                key={bill.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="glass-card-interactive p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="glass-badge text-muted-foreground mb-2">
                      GST Bill
                    </span>
                    <div className="font-semibold text-lg">{bill.gstBillNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Total</div>
                    <div className="font-bold text-primary">
                      ₹{bill.totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-medium">{bill.company}</div>
                <div className="text-xs text-muted-foreground mb-4">
                  Printed on {bill.printDate}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setViewingBill(bill)}
                    className="glass-button rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                  <button
                    disabled={isPrinting}
                    onClick={() => void downloadPDF(bill, "gst")}
                    className="glass-button rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </button>
                  <button
                    disabled={isPrinting}
                    onClick={async () => {
                      if (
                        !window.confirm(
                          "Are you sure you want to delete this bill? This cannot be undone.",
                        )
                      )
                        return;
                      try {
                        await deleteBill(bill.id);
                        await loadRecords();
                        toast.success("Bill deleted");
                      } catch (error) {
                        console.error(error);
                        toast.error("Failed to delete bill");
                      }
                    }}
                    className="glass-button-danger rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : filteredQuotations.length === 0 ? (
        <div className="glass-card p-12 text-center print:hidden">
          <div className="mx-auto h-14 w-14 rounded-2xl glass grid place-items-center mb-4 text-primary">
            <FileText className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-semibold">No quotations found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Save a quotation from the Quotation page and it will be available here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 print:hidden">
          {filteredQuotations.map((quotation, index) => (
            <motion.div
              key={quotation.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="glass-card-interactive p-6"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="glass-badge text-muted-foreground mb-2">
                    Quotation
                  </span>
                  <div className="font-semibold text-lg">
                    {new Date(`${quotation.date}T00:00:00`).toLocaleDateString("en-GB")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Materials</div>
                  <div className="font-bold text-primary">{quotation.items.length}</div>
                </div>
              </div>
              <div className="text-sm font-medium">{quotation.company}</div>
              <div className="text-xs text-muted-foreground mb-4">
                Payment within {quotation.paymentDays} days
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setViewingQuotation(quotation)}
                  className="glass-button rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </button>
                <button
                  onClick={() => {
                    sessionStorage.setItem(QUOTATION_EDIT_STORAGE_KEY, JSON.stringify(quotation));
                    void navigate({ to: "/quotation" });
                  }}
                  className="glass-button rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  disabled={isPrinting}
                  onClick={async () => {
                    if (!window.confirm("Delete this quotation? This cannot be undone.")) return;
                    try {
                      await deleteQuotation(quotation.id);
                      await loadRecords();
                      toast.success("Quotation deleted");
                    } catch (error) {
                      console.error(error);
                      toast.error("Failed to delete quotation");
                    }
                  }}
                  className="glass-button-danger rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {(viewingBill || viewingQuotation) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-overlay fixed inset-0 z-50 flex justify-center items-start pt-8 pb-16 overflow-y-auto print:static print:p-0 print:m-0 print:bg-white print:block print:overflow-visible"
            onClick={closePreview}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-strong rounded-[2rem] w-[230mm] max-w-[95vw] p-4 sm:p-8 relative print:shadow-none print:bg-white print:border-0 print:rounded-none print:w-full print:max-w-none overflow-x-auto print:overflow-visible print:p-0 print:m-0"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="absolute right-4 top-4 z-50 flex gap-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="glass-button rounded-full h-9 px-3 inline-flex items-center gap-2 text-xs font-semibold"
                  aria-label="Print document"
                >
                  <Printer className="h-4 w-4" /> Print
                </button>
                <button
                  onClick={closePreview}
                  className="glass-button rounded-full h-9 w-9 grid place-items-center"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div id="printed-document">
                {viewingBill && (
                  <div id="printed-invoice-preview" className="bg-white print:w-full">
                    <ParameshaInvoiceTemplate
                      invoiceNo={viewingBill.gstBillNumber}
                      invoiceDate={new Date(viewingBill.printDate).toLocaleDateString("en-GB")}
                      customerName={viewingBill.company}
                      address={viewingBill.address || ""}
                      partyGstinNo={viewingBill.partyGstinNo || ""}
                      partyState="TELANGANA"
                      partyStateCode="36"
                      items={viewingBill.rows}
                    />
                  </div>
                )}
                {viewingQuotation && (
                  <div id="quotation-pdf-preview">
                    <QuotationDocument
                      issuerName={issuerName}
                      date={viewingQuotation.date}
                      company={viewingQuotation.company}
                      address={viewingQuotation.address}
                      paymentDays={viewingQuotation.paymentDays}
                      items={viewingQuotation.items}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* @ts-expect-error styled-jsx adds jsx and global props */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }

          body * {
            visibility: hidden !important;
          }

          #printed-document,
          #printed-document * {
            visibility: visible !important;
          }

          #printed-document {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            background: white !important;
          }
        }
      `}</style>
    </AppLayout>
  );
}
