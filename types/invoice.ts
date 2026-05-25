export type VatRate = 0 | 8 | 23;
export type PaymentMethod = "Przelew" | "Gotówka";

export type Party = {
  name: string;
  address: string;
  taxId?: string;
};

export type InvoiceItem = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitNetPrice: number;
  vatRate: VatRate;
};

export type PaymentInfo = {
  method: PaymentMethod;
  dueDate: string;
  accountNumber?: string;
};

export type InvoiceSummary = {
  totalNet: number;
  totalVat: number;
  totalGross: number;
  amountToPay: number;
  amountInWords: string;
};

export type Invoice = {
  invoiceNumber: string;
  issuePlace: string;
  issueDate: string;
  saleDate: string;
  seller: Party;
  buyer: Party;
  items: InvoiceItem[];
  payment: PaymentInfo;
  notes: string;
};

export const VAT_RATES: VatRate[] = [0, 8, 23];
export const PAYMENT_METHODS: PaymentMethod[] = ["Przelew", "Gotówka"];

export const createEmptyInvoiceItem = (): InvoiceItem => ({
  id: crypto.randomUUID(),
  name: "",
  unit: "szt.",
  quantity: 1,
  unitNetPrice: 0,
  vatRate: 23,
});

const today = () => new Date().toISOString().slice(0, 10);

const addDaysToIsoDate = (value: string, days: number) => {
  const [yearRaw, monthRaw, dayRaw] = value.split("-");
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const day = Number(dayRaw);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return "";
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const calculateDueDateFromSaleDate = (saleDate: string) => addDaysToIsoDate(saleDate, 14);

const defaultInvoiceNumber = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();

  return `F/xx/${month}/${year}`;
};

const defaultDate = today();

export const defaultInvoiceState: Invoice = {
  invoiceNumber: defaultInvoiceNumber(),
  issuePlace: "",
  issueDate: defaultDate,
  saleDate: defaultDate,
  seller: {
    name: "",
    address: "",
  },
  buyer: {
    name: "",
    address: "",
    taxId: "",
  },
  items: [createEmptyInvoiceItem()],
  payment: {
    method: "Przelew",
    dueDate: calculateDueDateFromSaleDate(defaultDate),
    accountNumber: "",
  },
  notes: "",
};
