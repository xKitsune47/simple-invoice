import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvoiceForm } from "@/components/invoice-form";
import { INVOICE_STORAGE_KEY } from "@/lib/use-invoice-storage";

vi.mock("@/lib/invoice-pdf", () => ({
  generateInvoicePdf: vi.fn(async () => "Faktura_1.pdf"),
}));

const buildPayload = (overrides?: Record<string, unknown>) => ({
  schemaVersion: 1,
  invoice: {
    invoiceNumber: "FV/01/2026",
    issuePlace: "Warszawa",
    issueDate: "2026-02-15",
    saleDate: "2026-02-15",
    seller: { name: "Seller", address: "Addr" },
    buyer: { name: "Buyer", address: "Buyer Addr", taxId: "123" },
    items: [
      {
        id: "1",
        name: "Pozycja",
        unit: "szt.",
        quantity: 1,
        unitNetPrice: 100,
        vatRate: 23,
      },
    ],
    payment: { method: "Przelew", dueDate: "2026-02-20" },
    notes: "",
    ...overrides,
  },
});

const expectedDefaultInvoiceNumber = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();

  return `F/xx/${month}/${year}`;
};

describe("invoice form integration", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("persists form changes to localStorage", async () => {
    render(<InvoiceForm />);

    const invoiceNumberInput = await screen.findByTestId("invoice-number");

    fireEvent.change(invoiceNumberInput, {
      target: { value: "FV/02/2026" },
    });

    await waitFor(() => {
      const raw = localStorage.getItem(INVOICE_STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(raw).toContain("FV/02/2026");
    });
  });

  it("restores form data from localStorage", async () => {
    localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(buildPayload()));

    render(<InvoiceForm />);

    await waitFor(() => {
      expect(screen.getByTestId("invoice-number")).toHaveValue("FV/01/2026");
      expect(screen.getByTestId("seller-name")).toHaveValue("Seller");
    });
  });

  it("resets state and storage after pdf generation", async () => {
    localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(buildPayload()));

    render(<InvoiceForm />);

    await waitFor(() => {
      expect(screen.getByTestId("invoice-number")).toHaveValue("FV/01/2026");
    });

    fireEvent.click(screen.getByTestId("generate-pdf"));

    await waitFor(() => {
      expect(screen.getByTestId("invoice-number")).toHaveValue(expectedDefaultInvoiceNumber());
      expect(localStorage.getItem(INVOICE_STORAGE_KEY)).toBeNull();
    });
  });

  it("shows account number field only for transfer payment", async () => {
    render(<InvoiceForm />);

    const methodSelect = await screen.findByTestId("payment-method");
    expect(await screen.findByTestId("payment-account-number")).toBeInTheDocument();

    fireEvent.change(methodSelect, { target: { value: "Gotówka" } });
    expect(screen.queryByTestId("payment-account-number")).toBeNull();

    fireEvent.change(methodSelect, { target: { value: "Przelew" } });
    expect(await screen.findByTestId("payment-account-number")).toBeInTheDocument();
  });

  it("formats bank account number as 2 digits and groups of 4", async () => {
    render(<InvoiceForm />);

    const accountInput = (await screen.findByTestId("payment-account-number")) as HTMLInputElement;

    fireEvent.change(accountInput, {
      target: { value: "12123456789012345678901234" },
    });

    expect(accountInput.value).toBe("12 1234 5678 9012 3456 7890 1234");
  });

  it("automatically sets due date to 14 days after sale date", async () => {
    render(<InvoiceForm />);

    const saleDateInput = (await screen.findByTestId("sale-date")) as HTMLInputElement;
    const dueDateInput = (await screen.findByTestId("payment-due-date")) as HTMLInputElement;

    fireEvent.change(saleDateInput, { target: { value: "2026-03-01" } });

    expect(dueDateInput.value).toBe("2026-03-15");
  });
});
