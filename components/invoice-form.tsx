"use client";

import { useMemo, useState } from "react";
import { calculateItemTotals, calculateSummary } from "@/lib/invoice-calculations";
import { generateInvoicePdf } from "@/lib/invoice-pdf";
import { amountToPolishWords } from "@/lib/number-to-polish-words";
import { useInvoiceStorage } from "@/lib/use-invoice-storage";
import {
  calculateDueDateFromSaleDate,
  createEmptyInvoiceItem,
  type Invoice,
  type InvoiceItem,
  type PaymentMethod,
  PAYMENT_METHODS,
  type Party,
  VAT_RATES,
} from "@/types/invoice";

const sectionClassName = "rounded-lg border border-black/10 bg-white p-4";
const labelClassName = "mb-1 block text-xs font-semibold uppercase tracking-wide text-black/60";
const inputClassName =
  "w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm outline-none ring-0 transition focus:border-black/35";

const formatCurrency = (value: number) => `${value.toFixed(2)} PLN`;
const formatPreviewCurrency = (value: number) => value.toFixed(2);

const formatDisplayDate = (value: string) => {
  if (!value) {
    return "-";
  }

  const [year, month, day] = value.split("-");
  if (!year || !month || !day) {
    return value;
  }

  return `${day}-${month}-${year}`;
};

const updateItemNumberValue = (value: string) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }

  return parsed;
};

const formatBankAccountNumber = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 26);

  if (digits.length <= 2) {
    return digits;
  }

  const prefix = digits.slice(0, 2);
  const rest =
    digits
      .slice(2)
      .match(/.{1,4}/g)
      ?.join(" ") ?? "";

  return `${prefix} ${rest}`.trim();
};

export const InvoiceForm = () => {
  const { invoice, setInvoice, isHydrated, clearStoredInvoice } = useInvoiceStorage();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const summary = useMemo(() => calculateSummary(invoice.items), [invoice.items]);
  const amountInWords = useMemo(
    () => amountToPolishWords(summary.totalGross),
    [summary.totalGross],
  );

  const setInvoiceField = <K extends keyof Invoice>(key: K, value: Invoice[K]) => {
    setInvoice((previous) => ({ ...previous, [key]: value }));
  };

  const setPartyField = <K extends keyof Party>(
    party: "seller" | "buyer",
    key: K,
    value: Party[K],
  ) => {
    setInvoice((previous) => ({
      ...previous,
      [party]: {
        ...previous[party],
        [key]: value,
      },
    }));
  };

  const updateItem = (id: string, updater: (item: InvoiceItem) => InvoiceItem) => {
    setInvoice((previous) => ({
      ...previous,
      items: previous.items.map((item) => (item.id === id ? updater(item) : item)),
    }));
  };

  const removeItem = (id: string) => {
    setInvoice((previous) => {
      const nextItems = previous.items.filter((item) => item.id !== id);
      return {
        ...previous,
        items: nextItems.length > 0 ? nextItems : [createEmptyInvoiceItem()],
      };
    });
  };

  const addItem = () => {
    setInvoice((previous) => ({
      ...previous,
      items: [...previous.items, createEmptyInvoiceItem()],
    }));
  };

  const validateBeforePdf = () => {
    const hasValidItem = invoice.items.some((item) => item.quantity > 0 && item.unitNetPrice >= 0);

    if (!invoice.invoiceNumber.trim()) {
      setError("Uzupełnij numer faktury przed wygenerowaniem PDF.");
      return false;
    }

    if (!hasValidItem) {
      setError("Dodaj co najmniej jedną poprawną pozycję faktury.");
      return false;
    }

    return true;
  };

  const onGeneratePdf = async () => {
    setError("");

    if (!validateBeforePdf()) {
      return;
    }

    try {
      setIsGenerating(true);
      await generateInvoicePdf(invoice);
      clearStoredInvoice();
    } catch {
      setError("Nie udało się wygenerować PDF. Spróbuj ponownie.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isHydrated) {
    return <div className="p-8 text-sm text-black/70">Ładowanie danych formularza…</div>;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
      <header>
        <h1 className="text-2xl font-bold text-black">Generator Faktur PDF</h1>
        <p className="mt-1 text-sm text-black/60">
          Dane zapisują się automatycznie w przeglądarce (localStorage).
        </p>
      </header>

      <section className={`${sectionClassName} grid gap-3 md:grid-cols-2 lg:grid-cols-4`}>
        <div>
          <label className={labelClassName}>Numer faktury</label>
          <input
            data-testid="invoice-number"
            className={inputClassName}
            value={invoice.invoiceNumber}
            onChange={(event) => setInvoiceField("invoiceNumber", event.target.value)}
          />
        </div>
        <div>
          <label className={labelClassName}>Miejsce wystawienia</label>
          <input
            className={inputClassName}
            value={invoice.issuePlace}
            onChange={(event) => setInvoiceField("issuePlace", event.target.value)}
          />
        </div>
        <div>
          <label className={labelClassName}>Data wystawienia</label>
          <input
            className={inputClassName}
            type="date"
            value={invoice.issueDate}
            onChange={(event) => setInvoiceField("issueDate", event.target.value)}
          />
        </div>
        <div>
          <label className={labelClassName}>Data sprzedaży</label>
          <input
            data-testid="sale-date"
            className={inputClassName}
            type="date"
            value={invoice.saleDate}
            onChange={(event) => {
              const saleDate = event.target.value;
              setInvoice((previous) => ({
                ...previous,
                saleDate,
                payment: {
                  ...previous.payment,
                  dueDate: calculateDueDateFromSaleDate(saleDate),
                },
              }));
            }}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={sectionClassName}>
          <h2 className="mb-3 text-lg font-semibold">Sprzedawca</h2>
          <div className="grid gap-3">
            <div>
              <label className={labelClassName}>Nazwa sprzedawcy</label>
              <input
                data-testid="seller-name"
                className={inputClassName}
                value={invoice.seller.name}
                onChange={(event) => setPartyField("seller", "name", event.target.value)}
              />
            </div>
            <div>
              <label className={labelClassName}>Adres sprzedawcy</label>
              <textarea
                className={inputClassName}
                rows={3}
                value={invoice.seller.address}
                onChange={(event) => setPartyField("seller", "address", event.target.value)}
              />
            </div>
          </div>
        </section>

        <section className={sectionClassName}>
          <h2 className="mb-3 text-lg font-semibold">Nabywca</h2>
          <div className="grid gap-3">
            <div>
              <label className={labelClassName}>Nazwa nabywcy</label>
              <input
                className={inputClassName}
                value={invoice.buyer.name}
                onChange={(event) => setPartyField("buyer", "name", event.target.value)}
              />
            </div>
            <div>
              <label className={labelClassName}>NIP</label>
              <input
                className={inputClassName}
                value={invoice.buyer.taxId ?? ""}
                onChange={(event) => setPartyField("buyer", "taxId", event.target.value)}
              />
            </div>
            <div>
              <label className={labelClassName}>Adres nabywcy</label>
              <textarea
                className={inputClassName}
                rows={3}
                value={invoice.buyer.address}
                onChange={(event) => setPartyField("buyer", "address", event.target.value)}
              />
            </div>
          </div>
        </section>
      </div>

      <section className={sectionClassName}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Pozycje faktury</h2>
          <button
            type="button"
            className="rounded-md border border-black/20 px-3 py-1.5 text-sm font-medium hover:bg-black/5"
            onClick={addItem}
          >
            Dodaj pozycję
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead>
              <tr className="bg-black/5 text-left">
                <th className="p-2">Nazwa</th>
                <th className="p-2">JM</th>
                <th className="p-2">Ilość</th>
                <th className="p-2">Cena netto</th>
                <th className="p-2">VAT</th>
                <th className="p-2">Netto</th>
                <th className="p-2">VAT</th>
                <th className="p-2">Brutto</th>
                <th className="p-2">Akcja</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => {
                const totals = calculateItemTotals(item);
                return (
                  <tr key={item.id} className="border-t border-black/10">
                    <td className="p-2">
                      <input
                        className={inputClassName}
                        value={item.name}
                        onChange={(event) =>
                          updateItem(item.id, (previous) => ({
                            ...previous,
                            name: event.target.value,
                          }))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <input
                        className={inputClassName}
                        value={item.unit}
                        onChange={(event) =>
                          updateItem(item.id, (previous) => ({
                            ...previous,
                            unit: event.target.value,
                          }))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <input
                        className={inputClassName}
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(item.id, (previous) => ({
                            ...previous,
                            quantity: updateItemNumberValue(event.target.value),
                          }))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <input
                        className={inputClassName}
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitNetPrice}
                        onChange={(event) =>
                          updateItem(item.id, (previous) => ({
                            ...previous,
                            unitNetPrice: updateItemNumberValue(event.target.value),
                          }))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <select
                        className={inputClassName}
                        value={item.vatRate}
                        onChange={(event) =>
                          updateItem(item.id, (previous) => ({
                            ...previous,
                            vatRate: Number(event.target.value) as InvoiceItem["vatRate"],
                          }))
                        }
                      >
                        {VAT_RATES.map((rate) => (
                          <option key={rate} value={rate}>
                            {rate}%
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">{formatCurrency(totals.net)}</td>
                    <td className="p-2">{formatCurrency(totals.vat)}</td>
                    <td className="p-2">{formatCurrency(totals.gross)}</td>
                    <td className="p-2">
                      <button
                        type="button"
                        className="rounded-md border border-black/20 px-2 py-1 text-xs hover:bg-black/5"
                        onClick={() => removeItem(item.id)}
                      >
                        Usuń
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={sectionClassName}>
          <h2 className="mb-3 text-lg font-semibold">Podsumowanie</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Razem netto</dt>
              <dd>{formatCurrency(summary.totalNet)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Razem VAT</dt>
              <dd>{formatCurrency(summary.totalVat)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Razem brutto</dt>
              <dd>{formatCurrency(summary.totalGross)}</dd>
            </div>
            <div className="flex justify-between border-t border-black/10 pt-2 font-semibold">
              <dt>Do zapłaty</dt>
              <dd>{formatCurrency(summary.amountToPay)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-black/70">Kwota słownie: {amountInWords}</p>
        </section>

        <section className={sectionClassName}>
          <h2 className="mb-3 text-lg font-semibold">Płatność i uwagi</h2>
          <div className="grid gap-3">
            <div>
              <label className={labelClassName}>Sposób płatności</label>
              <select
                data-testid="payment-method"
                className={inputClassName}
                value={invoice.payment.method}
                onChange={(event) =>
                  setInvoiceField("payment", {
                    ...invoice.payment,
                    method: event.target.value as PaymentMethod,
                    accountNumber:
                      event.target.value === "Przelew"
                        ? formatBankAccountNumber(invoice.payment.accountNumber ?? "")
                        : "",
                  })
                }
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
            {invoice.payment.method === "Przelew" ? (
              <div>
                <label className={labelClassName}>Numer konta</label>
                <input
                  data-testid="payment-account-number"
                  className={inputClassName}
                  placeholder="np. 12 3456 7890 1234 5678 9012 3456"
                  value={formatBankAccountNumber(invoice.payment.accountNumber ?? "")}
                  onChange={(event) =>
                    setInvoiceField("payment", {
                      ...invoice.payment,
                      accountNumber: formatBankAccountNumber(event.target.value),
                    })
                  }
                />
              </div>
            ) : null}
            <div>
              <label className={labelClassName}>Termin płatności</label>
              <input
                data-testid="payment-due-date"
                className={inputClassName}
                type="date"
                value={invoice.payment.dueDate}
                onChange={(event) =>
                  setInvoiceField("payment", {
                    ...invoice.payment,
                    dueDate: event.target.value,
                  })
                }
              />
            </div>
            <div>
              <label className={labelClassName}>Uwagi</label>
              <textarea
                className={inputClassName}
                rows={5}
                value={invoice.notes}
                onChange={(event) => setInvoiceField("notes", event.target.value)}
              />
            </div>
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap items-center gap-3">
        <button
          data-testid="generate-pdf"
          type="button"
          onClick={onGeneratePdf}
          disabled={isGenerating}
          className="rounded-md bg-black px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? "Generowanie…" : "Generuj PDF"}
        </button>
        <button
          type="button"
          onClick={clearStoredInvoice}
          className="rounded-md border border-black/20 px-4 py-2 text-sm font-semibold hover:bg-black/5"
        >
          Wyczyść formularz
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </footer>

      <section className={sectionClassName}>
        <h2 className="mb-3 text-lg font-semibold">Podgląd faktury</h2>

        <div className="overflow-x-auto">
          <article className="mx-auto w-full min-w-[980px] max-w-[1024px] border border-black/10 bg-[#f5f5f5] p-8 text-[22px] leading-tight text-black">
            <div className="mb-6 flex justify-end">
              <div className="w-[420px] space-y-2">
                <div>
                  <div className="bg-[#e1e1e1] py-1 text-center">Miejsce wystawienia</div>
                  <div className="py-1 text-center font-semibold">{invoice.issuePlace || "-"}</div>
                </div>
                <div>
                  <div className="bg-[#e1e1e1] py-1 text-center">Data wystawienia</div>
                  <div className="py-1 text-center font-semibold">
                    {formatDisplayDate(invoice.issueDate)}
                  </div>
                </div>
                <div>
                  <div className="bg-[#e1e1e1] py-1 text-center">Data sprzedaży</div>
                  <div className="py-1 text-center font-semibold">
                    {formatDisplayDate(invoice.saleDate)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8 grid grid-cols-2 gap-12">
              <div>
                <p className="mb-2 bg-[#e1e1e1] py-1 text-center font-semibold">Sprzedawca</p>
                <p>{invoice.seller.name || "-"}</p>
                <p className="whitespace-pre-line">{invoice.seller.address || "-"}</p>
              </div>
              <div>
                <p className="mb-2 bg-[#e1e1e1] py-1 text-center font-semibold">Nabywca</p>
                <p>{invoice.buyer.name || "-"}</p>
                <p>NIP: {invoice.buyer.taxId || "-"}</p>
                <p className="whitespace-pre-line">{invoice.buyer.address || "-"}</p>
              </div>
            </div>

            <p className="mb-6 text-center text-[38px] font-semibold">
              Faktura {invoice.invoiceNumber || "-"}
            </p>

            <div className="mb-6 overflow-x-auto">
              <table className="w-full border-collapse bg-white text-[20px]">
                <thead>
                  <tr className="bg-[#e9e9e9] text-center">
                    <th className="border border-[#bcbcbc] p-1">Lp.</th>
                    <th className="border border-[#bcbcbc] p-1">Nazwa towaru lub usługi</th>
                    <th className="border border-[#bcbcbc] p-1">Jm.</th>
                    <th className="border border-[#bcbcbc] p-1">Ilość</th>
                    <th className="border border-[#bcbcbc] p-1">Cena netto</th>
                    <th className="border border-[#bcbcbc] p-1">Wartość netto</th>
                    <th className="border border-[#bcbcbc] p-1">Stawka VAT</th>
                    <th className="border border-[#bcbcbc] p-1">Kwota VAT</th>
                    <th className="border border-[#bcbcbc] p-1">Wartość brutto</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => {
                    const totals = calculateItemTotals(item);
                    return (
                      <tr key={`${item.id}-preview`}>
                        <td className="border border-[#bcbcbc] p-1 text-center">{index + 1}</td>
                        <td className="border border-[#bcbcbc] p-1">{item.name || "-"}</td>
                        <td className="border border-[#bcbcbc] p-1 text-center">
                          {item.unit || "-"}
                        </td>
                        <td className="border border-[#bcbcbc] p-1 text-center">{item.quantity}</td>
                        <td className="border border-[#bcbcbc] p-1 text-right">
                          {formatPreviewCurrency(item.unitNetPrice)}
                        </td>
                        <td className="border border-[#bcbcbc] p-1 text-right">
                          {formatPreviewCurrency(totals.net)}
                        </td>
                        <td className="border border-[#bcbcbc] p-1 text-center">{item.vatRate}%</td>
                        <td className="border border-[#bcbcbc] p-1 text-right">
                          {formatPreviewCurrency(totals.vat)}
                        </td>
                        <td className="border border-[#bcbcbc] p-1 text-right">
                          {formatPreviewCurrency(totals.gross)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td className="border border-[#bcbcbc] p-1" colSpan={4} />
                    <td className="border border-[#bcbcbc] p-1 text-right">W tym</td>
                    <td className="border border-[#bcbcbc] p-1 text-right">
                      {formatPreviewCurrency(summary.totalNet)}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-center">
                      {summary.totalVat === 0 ? "np." : ""}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-right">
                      {formatPreviewCurrency(summary.totalVat)}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-right">
                      {formatPreviewCurrency(summary.totalGross)}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#bcbcbc] p-1" colSpan={4} />
                    <td className="border border-[#bcbcbc] p-1 text-right font-semibold">Razem</td>
                    <td className="border border-[#bcbcbc] p-1 text-right font-semibold">
                      {formatPreviewCurrency(summary.totalNet)}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-center">
                      {summary.totalVat === 0 ? "np." : ""}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-right font-semibold">
                      {formatPreviewCurrency(summary.totalVat)}
                    </td>
                    <td className="border border-[#bcbcbc] p-1 text-right font-semibold">
                      {formatPreviewCurrency(summary.totalGross)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-12 text-[30px]">
              <div>
                <div className="border-y border-[#bcbcbc] py-1">
                  Sposób płatności&nbsp;&nbsp;{invoice.payment.method || "-"}
                </div>
                {invoice.payment.method === "Przelew" ? (
                  <div className="border-b border-[#bcbcbc] py-1">
                    Numer konta&nbsp;&nbsp;{invoice.payment.accountNumber || "-"}
                  </div>
                ) : null}
                <div className="border-b border-[#bcbcbc] py-1">
                  Termin płatności&nbsp;&nbsp;{formatDisplayDate(invoice.payment.dueDate)}
                </div>
              </div>
              <div>
                <div className="border-y border-[#bcbcbc] py-1 font-semibold">
                  Do zapłaty&nbsp;&nbsp;{formatCurrency(summary.amountToPay)}
                </div>
                <div className="border-b border-[#bcbcbc] py-1">
                  Słownie&nbsp;&nbsp;{amountInWords.replace(/ złotych| złote| złoty/g, "")} PLN
                </div>
              </div>
            </div>

            <div className="border-t border-[#bcbcbc] pt-2">
              <p className="font-semibold">Uwagi:</p>
              <p className="mt-1">{invoice.notes || "-"}</p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};
