"use client";

import { useEffect, useState } from "react";
import { defaultInvoiceState, type Invoice } from "@/types/invoice";

export const INVOICE_STORAGE_KEY = "invoice-generator:v1";
const STORAGE_SCHEMA_VERSION = 1;
const SAVE_DEBOUNCE_MS = 400;

type StoredInvoicePayload = {
  schemaVersion: number;
  invoice: Invoice;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object";

const isInvoice = (value: unknown): value is Invoice => {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.invoiceNumber === "string" &&
    typeof value.issuePlace === "string" &&
    typeof value.issueDate === "string" &&
    typeof value.saleDate === "string" &&
    isObject(value.seller) &&
    isObject(value.buyer) &&
    Array.isArray(value.items) &&
    isObject(value.payment) &&
    typeof value.notes === "string"
  );
};

const parseStoredPayload = (raw: string | null): Invoice | null => {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isObject(parsed)) {
      return null;
    }

    if (parsed.schemaVersion !== STORAGE_SCHEMA_VERSION) {
      return null;
    }

    if (!isInvoice(parsed.invoice)) {
      return null;
    }

    return parsed.invoice;
  } catch {
    return null;
  }
};

const isDefaultInvoice = (invoice: Invoice) =>
  JSON.stringify(invoice) === JSON.stringify(defaultInvoiceState);

export const useInvoiceStorage = () => {
  const [invoice, setInvoice] = useState<Invoice>(defaultInvoiceState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const restored = parseStoredPayload(localStorage.getItem(INVOICE_STORAGE_KEY));
    window.setTimeout(() => {
      if (restored) {
        setInvoice(restored);
      }
      setIsHydrated(true);
    }, 0);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      if (isDefaultInvoice(invoice)) {
        localStorage.removeItem(INVOICE_STORAGE_KEY);
        return;
      }

      const payload: StoredInvoicePayload = {
        schemaVersion: STORAGE_SCHEMA_VERSION,
        invoice,
      };
      localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(payload));
    }, SAVE_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [invoice, isHydrated]);

  const clearStoredInvoice = () => {
    localStorage.removeItem(INVOICE_STORAGE_KEY);
    setInvoice(defaultInvoiceState);
  };

  return {
    invoice,
    setInvoice,
    isHydrated,
    clearStoredInvoice,
  };
};
