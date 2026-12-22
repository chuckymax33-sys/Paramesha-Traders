import type { QuotationItem } from "@/lib/store";

type QuotationDocumentProps = {
  issuerName: string;
  date: string;
  company: string;
  address: string;
  paymentDays: number;
  items: QuotationItem[];
  royaltyEnabled?: boolean;
};

export function QuotationDocument({
  issuerName,
  date,
  company,
  address,
  paymentDays,
  items,
  royaltyEnabled = false,
}: QuotationDocumentProps) {
  return (
    <div className="quotation-preview bg-white text-slate-900 p-6 sm:p-8 print:p-0">
      <div className="quote-document">
        <header className="company-header text-center">
          <h1 className="company-name">{issuerName}</h1>
          <p className="company-address">
             LB Nagar, Hyderabad, Telangana, India - 500074
          </p>
          <p className="company-materials">RIVER SAND, ROBO SAND, 10MM , 20MM , P-SAND, 40MM , ETC .</p>
        </header>

        <div className="quote-body">
          <div className="quote-title-row">
            <h2 className="quote-title">Quotation</h2>
            <div className="quote-date">
              <span>Date</span>
              <strong>
                {date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB") : "-"}
              </strong>
            </div>
          </div>

          <section className="recipient-block">
            <div className="recipient-label">Prepared for</div>
            <div className="recipient-name">{company || "Company name"}</div>
            <div className="recipient-address">{address || "Customer address"}</div>
          </section>

          <section className="materials-section">
            <h3 className="section-heading">Material Price Schedule</h3>
            <table className="quotation-table">
              <thead>
                <tr>
                  <th className="number-column">No.</th>
                  <th>Material</th>
                  {royaltyEnabled ? (
                    <>
                      <th className="rate-column">Without Royalty</th>
                      <th className="rate-column">With Royalty</th>
                    </>
                  ) : (
                    <th className="rate-column">Rate / Ton</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={`${item.material}-${index}`}>
                    <td className="number-cell">{String(index + 1).padStart(2, "0")}</td>
                    <td className="material-cell">{item.material}</td>
                    <td className="rate-cell">
                      ₹{item.rate} <span>/ TON</span>
                    </td>
                    {royaltyEnabled && (
                      <td className="rate-cell">
                        ₹{item.royaltyRate ?? 0} <span>/ TON</span>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="terms-block">
            <h3 className="section-heading">Payment Terms &amp; Conditions</h3>
            <p className="gst-note">GST at 5% will be charged extra on the above prices.</p>
            <p>
              Payment should be completed within <strong>{paymentDays} days.</strong>
            </p>
          </section>

          <div className="business-details">
            <div>
              <span>Email</span>
              <strong>gpy5333@gmail.com</strong>
            </div>
            <div>
              <span>GSTIN</span>
              <strong>36AIZPG2941A1Z8</strong>
            </div>
          </div>

          <footer className="quotation-footer">
            <div className="signature">
              <div className="signature-rule" />
              <strong>{issuerName}</strong>
              <span>Authorised Signatory</span>
              <span className="phone-number">Mobile: 9908538555 · 9959315999</span>
            </div>
          </footer>
        </div>
      </div>
      {/* @ts-expect-error styled-jsx adds jsx and global props */}
      <style jsx global>{`
        .quotation-preview {
          background: #fff;
        }

        .quote-document {
          max-width: 760px;
          margin: 0 auto;
          color: #172033;
          font-family: Arial, Helvetica, sans-serif;
        }

        .company-header {
          padding: 8px 0 18px;
          border-bottom: 2px solid #24336f;
        }

        .company-name {
          margin: 0;
          color: #24336f;
          font-size: clamp(22px, 3.2vw, 32px);
          font-weight: 900;
          letter-spacing: 0.3px;
          line-height: 1.15;
        }

        .company-address,
        .company-materials {
          margin: 7px 0 0;
          color: #47516a;
          font-size: 11px;
          font-weight: 600;
          line-height: 1.5;
        }

        .company-materials {
          margin-top: 2px;
          letter-spacing: 0.4px;
          text-transform: uppercase;
        }

        .quote-body {
          padding: 20px 2px 6px;
        }

        .quote-title-row {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          gap: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid #d9deea;
        }

        .quote-title {
          margin: 0;
          color: #c62828;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-align: center;
          text-transform: uppercase;
        }

        .quote-date {
          display: flex;
          flex-direction: column;
          gap: 3px;
          position: absolute;
          right: 0;
          text-align: right;
          font-size: 11px;
        }

        .quote-date span,
        .business-details span {
          color: #69738a;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }

        .quote-date strong {
          color: #172033;
          font-size: 13px;
        }

        .recipient-block {
          margin: 18px 0 22px;
          padding: 12px 15px;
          border-left: 3px solid #24336f;
          background: #f5f7fb;
        }

        .recipient-label {
          margin-bottom: 5px;
          color: #69738a;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .recipient-name {
          color: #172033;
          font-size: 14px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .recipient-address {
          margin-top: 3px;
          color: #47516a;
          font-size: 12px;
          line-height: 1.5;
          white-space: pre-line;
          text-transform: uppercase;
        }

        .section-heading {
          margin: 0 0 9px;
          color: #24336f;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.7px;
          text-align: center;
          text-transform: uppercase;
        }

        .materials-section {
          margin-top: 4px;
        }

        .quotation-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 12px;
        }

        .quotation-table thead {
          background: #24336f;
          color: #fff;
        }

        .quotation-table th {
          padding: 9px 11px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-align: left;
          text-transform: uppercase;
        }

        .quotation-table .number-column {
          width: 48px;
          text-align: center;
        }

        .quotation-table .rate-column {
          width: 145px;
          text-align: right;
        }

        .quotation-table td {
          padding: 9px 11px;
          border-bottom: 1px solid #e1e5ed;
          line-height: 1.35;
        }

        .quotation-table tbody tr:nth-child(even) {
          background: #f8f9fc;
        }

        .number-cell {
          color: #69738a;
          font-size: 10px;
          text-align: center;
        }

        .material-cell {
          color: #172033;
          font-weight: 700;
          text-transform: uppercase;
        }

        .rate-cell {
          color: #24336f;
          font-weight: 800;
          text-align: right;
          white-space: nowrap;
        }

        .rate-cell span {
          color: #69738a;
          font-size: 9px;
          font-weight: 600;
        }

        .terms-block {
          margin-top: 22px;
          padding: 13px 15px;
          border: 1px solid #d9deea;
          border-radius: 6px;
          background: #fbfcfe;
          font-size: 11px;
          line-height: 1.6;
        }

        .terms-block .section-heading {
          margin-bottom: 6px;
          color: #c62828;
        }

        .terms-block p {
          margin: 3px 0 0;
        }

        .gst-note {
          color: #24336f;
          font-weight: 700;
        }

        .terms-block strong {
          color: #172033;
        }

        .business-details {
          display: flex;
          gap: 30px;
          margin-top: 17px;
          padding-bottom: 15px;
          border-bottom: 1px solid #d9deea;
        }

        .business-details > div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .business-details strong {
          color: #172033;
          font-size: 11px;
        }

        .quotation-footer {
          display: flex;
          justify-content: flex-end;
          padding-top: 20px;
        }

        .signature {
          display: flex;
          min-width: 210px;
          flex-direction: column;
          align-items: center;
          color: #47516a;
          font-size: 10px;
          line-height: 1.6;
        }

        .signature-rule {
          width: 100%;
          height: 23px;
          margin-bottom: 5px;
          border-bottom: 1px solid #69738a;
        }

        .signature strong {
          color: #24336f;
          font-size: 11px;
          letter-spacing: 0.5px;
        }

        .phone-number {
          color: #172033;
          font-size: 12px;
          font-weight: 600;
        }

        @page {
          size: A4 portrait;
          margin: 0;
        }

        @media print {
          html,
          body {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            background: white !important;
          }

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .quotation-preview {
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 12mm !important;
            box-sizing: border-box !important;
            color: #111827 !important;
            background: white !important;
            overflow: hidden;
          }

          .quote-document {
            width: 100%;
            max-width: none;
            min-height: 100%;
            padding: 6mm;
            border: 1.2mm solid #24336f;
            box-sizing: border-box;
            margin: 0;
          }

          .quotation-frame {
            background: white !important;
            box-shadow: none !important;
            border: none !important;
            width: 210mm !important;
            max-width: 210mm !important;
            margin: 0 !important;
            overflow: visible !important;
          }

          .company-name {
            font-size: 25px;
          }

          .quote-body {
            padding-top: 14px;
          }

          .recipient-block {
            margin-top: 14px;
            margin-bottom: 16px;
          }

          .quotation-table th,
          .quotation-table td {
            padding-top: 7px;
            padding-bottom: 7px;
          }

          .terms-block {
            margin-top: 16px;
          }

          .quotation-footer {
            padding-top: 16px;
          }

          .quotation-table tr,
          .quote-document,
          .recipient-block,
          .terms-block,
          .business-details,
          .quotation-footer {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
