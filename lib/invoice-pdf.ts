import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { amountToPolishWords } from "@/lib/number-to-polish-words";
import { calculateItemTotals, calculateSummary } from "@/lib/invoice-calculations";
import type { Invoice } from "@/types/invoice";

const currency = (value: number) => `${value.toFixed(2)} PLN`;
const invoiceCurrency = (value: number) => value.toFixed(2);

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

const fileNameFromInvoice = (invoiceNumber: string) => {
  const normalized = invoiceNumber.trim().replace(/[\\/:*?"<>|]/g, "-");
  return `Faktura_${normalized || "bez_numeru"}.pdf`;
};

export const generateInvoicePdf = async (invoice: Invoice): Promise<string> => {
  const pdfMakeModule = await import("pdfmake/build/pdfmake");
  const pdfFontsModule = await import("pdfmake/build/vfs_fonts");

  const pdfMake = pdfMakeModule.default as {
    vfs: Record<string, string>;
    createPdf: (doc: TDocumentDefinitions) => { download: (fileName?: string) => void };
  };
  const pdfFonts = pdfFontsModule.default as { pdfMake?: { vfs: Record<string, string> } };

  if (pdfFonts.pdfMake?.vfs) {
    pdfMake.vfs = pdfFonts.pdfMake.vfs;
  }

  const summary = calculateSummary(invoice.items);
  const amountInWords = amountToPolishWords(summary.totalGross);
  const vatLabel = summary.totalVat === 0 ? "np." : "";
  const paymentDetailsStack = [
    {
      margin: [0, 0, 0, 4],
      columns: [
        { text: "Sposób płatności", decoration: "underline" },
        { text: invoice.payment.method || "-", alignment: "left" },
      ],
    },
  ];

  if (invoice.payment.method === "Przelew") {
    paymentDetailsStack.push({
      margin: [0, 0, 0, 4],
      columns: [
        { text: "Numer konta", decoration: "underline" },
        { text: invoice.payment.accountNumber || "-", alignment: "left" },
      ],
    });
  }

  paymentDetailsStack.push({
    columns: [
      { text: "Termin płatności", decoration: "underline" },
      { text: formatDisplayDate(invoice.payment.dueDate), alignment: "left" },
    ],
  });

  const itemRows = invoice.items.map((item, index) => {
    const totals = calculateItemTotals(item);
    return [
      String(index + 1),
      item.name || "-",
      item.unit,
      item.quantity.toString(),
      invoiceCurrency(item.unitNetPrice),
      `${item.vatRate}%`,
      invoiceCurrency(totals.net),
      invoiceCurrency(totals.vat),
      invoiceCurrency(totals.gross),
    ];
  });

  const docDefinition: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [24, 24, 24, 24],
    defaultStyle: {
      font: "Roboto",
      fontSize: 10,
    },
    content: [
      {
        margin: [0, 0, 0, 18],
        columns: [
          { width: "*", text: "" },
          {
            width: 240,
            stack: [
              {
                table: {
                  widths: ["*"],
                  body: [
                    [{ text: "Miejsce wystawienia", style: "metaLabel" }],
                    [{ text: invoice.issuePlace || "-", style: "metaValue" }],
                  ],
                },
                layout: "noBorders",
              },
              {
                margin: [0, 6, 0, 0],
                table: {
                  widths: ["*"],
                  body: [
                    [{ text: "Data wystawienia", style: "metaLabel" }],
                    [{ text: formatDisplayDate(invoice.issueDate), style: "metaValue" }],
                  ],
                },
                layout: "noBorders",
              },
              {
                margin: [0, 6, 0, 0],
                table: {
                  widths: ["*"],
                  body: [
                    [{ text: "Data sprzedaży", style: "metaLabel" }],
                    [{ text: formatDisplayDate(invoice.saleDate), style: "metaValue" }],
                  ],
                },
                layout: "noBorders",
              },
            ],
          },
        ],
      },
      {
        margin: [0, 0, 0, 18],
        columns: [
          {
            width: "50%",
            stack: [
              { text: "Sprzedawca", style: "partyTitle" },
              { text: invoice.seller.name || "-" },
              { text: invoice.seller.address || "-" },
            ],
          },
          {
            width: "50%",
            stack: [
              { text: "Nabywca", style: "partyTitle" },
              { text: invoice.buyer.name || "-" },
              { text: `NIP: ${invoice.buyer.taxId || "-"}` },
              { text: invoice.buyer.address || "-" },
            ],
          },
        ],
      },
      {
        margin: [0, 0, 0, 12],
        text: `Faktura ${invoice.invoiceNumber || "-"}`,
        style: "invoiceTitle",
      },
      {
        margin: [0, 0, 0, 12],
        table: {
          headerRows: 1,
          widths: [22, "*", 36, 38, 66, 45, 62, 55, 62],
          body: [
            [
              { text: "Lp.", style: "tableHeader" },
              { text: "Nazwa towaru lub usługi", style: "tableHeader" },
              { text: "Jm.", style: "tableHeader" },
              { text: "Ilość", style: "tableHeader" },
              { text: "Cena netto", style: "tableHeader" },
              { text: "Wartość netto", style: "tableHeader" },
              { text: "Stawka VAT", style: "tableHeader" },
              { text: "Kwota VAT", style: "tableHeader" },
              { text: "Wartość brutto", style: "tableHeader" },
            ],
            ...itemRows,
            [
              "",
              "",
              "",
              "",
              { text: "W tym", alignment: "right" },
              invoiceCurrency(summary.totalNet),
              vatLabel,
              invoiceCurrency(summary.totalVat),
              invoiceCurrency(summary.totalGross),
            ],
            [
              "",
              "",
              "",
              "",
              { text: "Razem", alignment: "right", bold: true },
              { text: invoiceCurrency(summary.totalNet), bold: true },
              vatLabel,
              { text: invoiceCurrency(summary.totalVat), bold: true },
              { text: invoiceCurrency(summary.totalGross), bold: true },
            ],
          ],
        },
        layout: {
          hLineWidth: () => 0.6,
          vLineWidth: () => 0.6,
          hLineColor: () => "#bcbcbc",
          vLineColor: () => "#bcbcbc",
          paddingLeft: () => 4,
          paddingRight: () => 4,
          paddingTop: () => 3,
          paddingBottom: () => 3,
        },
      },
      {
        margin: [0, 8, 0, 10],
        columns: [
          {
            width: "50%",
            stack: paymentDetailsStack,
          },
          {
            width: "50%",
            stack: [
              {
                margin: [8, 0, 0, 4],
                columns: [
                  { text: "Do zapłaty", bold: true },
                  { text: currency(summary.amountToPay), bold: true, alignment: "left" },
                ],
              },
              {
                margin: [8, 0, 0, 0],
                columns: [
                  { text: "Słownie", bold: true },
                  {
                    text: `${amountInWords.replace(/ złotych| złote| złoty/g, "")} PLN`,
                    alignment: "left",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        margin: [0, 6, 0, 4],
        canvas: [
          {
            type: "line",
            x1: 0,
            y1: 0,
            x2: 547,
            y2: 0,
            lineWidth: 0.8,
            lineColor: "#bcbcbc",
          },
        ],
      },
      {
        text: "Uwagi:",
        bold: true,
      },
      {
        margin: [0, 4, 0, 0],
        text: invoice.notes || "-",
      },
    ],
    styles: {
      metaLabel: {
        alignment: "center",
        fillColor: "#e8e8e8",
        margin: [0, 2, 0, 2],
      },
      metaValue: {
        alignment: "center",
        bold: true,
      },
      partyTitle: {
        fontSize: 11,
        bold: true,
        alignment: "center",
        fillColor: "#e8e8e8",
        margin: [0, 0, 0, 4],
      },
      invoiceTitle: {
        alignment: "center",
        fontSize: 24,
        bold: true,
      },
      tableHeader: {
        alignment: "center",
        fillColor: "#efefef",
        bold: true,
        fontSize: 9,
      },
    },
  };

  const fileName = fileNameFromInvoice(invoice.invoiceNumber);
  pdfMake.createPdf(docDefinition).download(fileName);
  return fileName;
};
