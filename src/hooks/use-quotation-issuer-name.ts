import { useEffect, useState } from "react";
import { toast } from "sonner";

export const DEFAULT_QUOTATION_ISSUER_NAME = "PARAMESHA YADAV";
const QUOTATION_ISSUER_NAME_STORAGE_KEY = "quotation:issuer-name";

export function useQuotationIssuerName() {
  const [issuerName, setIssuerName] = useState(DEFAULT_QUOTATION_ISSUER_NAME);

  useEffect(() => {
    try {
      const savedName = localStorage.getItem(QUOTATION_ISSUER_NAME_STORAGE_KEY);
      if (savedName !== null) setIssuerName(savedName);
    } catch (error) {
      console.error(error);
      toast.error("Could not load the saved quotation company name");
    }
  }, []);

  const updateIssuerName = (name: string) => {
    setIssuerName(name);
    try {
      localStorage.setItem(QUOTATION_ISSUER_NAME_STORAGE_KEY, name);
    } catch (error) {
      console.error(error);
      toast.error("Could not save the quotation company name");
    }
  };

  return { issuerName, setIssuerName: updateIssuerName };
}
