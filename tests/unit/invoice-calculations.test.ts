import { describe, expect, it } from "vitest";
import { calculateItemTotals, calculateSummary } from "@/lib/invoice-calculations";
import type { InvoiceItem } from "@/types/invoice";

describe("invoice calculations", () => {
  it("calculates net, vat and gross for single item", () => {
    const item: InvoiceItem = {
      id: "1",
      name: "Usługa",
      unit: "szt.",
      quantity: 2,
      unitNetPrice: 100,
      vatRate: 23,
    };

    const totals = calculateItemTotals(item);

    expect(totals.net).toBe(200);
    expect(totals.vat).toBe(46);
    expect(totals.gross).toBe(246);
  });

  it("sums many items with mixed vat rates", () => {
    const items: InvoiceItem[] = [
      {
        id: "1",
        name: "A",
        unit: "szt.",
        quantity: 1,
        unitNetPrice: 100,
        vatRate: 23,
      },
      {
        id: "2",
        name: "B",
        unit: "szt.",
        quantity: 1,
        unitNetPrice: 200,
        vatRate: 8,
      },
      {
        id: "3",
        name: "C",
        unit: "szt.",
        quantity: 1,
        unitNetPrice: 300,
        vatRate: 0,
      },
    ];

    const summary = calculateSummary(items);

    expect(summary.totalNet).toBe(600);
    expect(summary.totalVat).toBe(39);
    expect(summary.totalGross).toBe(639);
    expect(summary.amountToPay).toBe(639);
  });
});
