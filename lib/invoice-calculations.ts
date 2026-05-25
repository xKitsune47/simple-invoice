import type { InvoiceItem, InvoiceSummary } from "@/types/invoice";

type ItemTotals = {
  net: number;
  vat: number;
  gross: number;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

export const calculateItemTotals = (item: InvoiceItem): ItemTotals => {
  const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
  const unitNetPrice = Number.isFinite(item.unitNetPrice) ? item.unitNetPrice : 0;

  const net = round2(quantity * unitNetPrice);
  const vat = round2(net * (item.vatRate / 100));
  const gross = round2(net + vat);

  return { net, vat, gross };
};

export const calculateSummary = (items: InvoiceItem[]): Omit<InvoiceSummary, "amountInWords"> => {
  const totals = items.reduce(
    (accumulator, item) => {
      const itemTotals = calculateItemTotals(item);

      return {
        totalNet: round2(accumulator.totalNet + itemTotals.net),
        totalVat: round2(accumulator.totalVat + itemTotals.vat),
        totalGross: round2(accumulator.totalGross + itemTotals.gross),
      };
    },
    {
      totalNet: 0,
      totalVat: 0,
      totalGross: 0,
    },
  );

  return {
    ...totals,
    amountToPay: totals.totalGross,
  };
};
