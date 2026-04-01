// Invoice generation utilities for POS receipt printing and PDF export

export interface InvoiceItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface InvoiceData {
  businessName: string;
  businessAddress?: string;
  businessNIF?: string;
  businessLogoUrl?: string;
  clientNIF?: string;
  invoiceNumber: string;
  date: string;
  time: string;
  tableNumber?: number;
  tableName?: string;
  items: InvoiceItem[];
  subtotal: number;
  total: number;
  paymentMethod?: string;
  currency: string;
  symbol: string;
}

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Dinheiro',
  card: 'Cartão',
  transfer: 'Transferência',
};

function generateInvoiceHTML(data: InvoiceData, forPDF = false): string {
  const itemRows = data.items.map(item => `
    <tr>
      <td style="padding:4px 0;border-bottom:1px dashed #e5e5e5;font-size:13px;">${item.name}</td>
      <td style="padding:4px 0;border-bottom:1px dashed #e5e5e5;text-align:center;font-size:13px;">${item.quantity}</td>
      <td style="padding:4px 0;border-bottom:1px dashed #e5e5e5;text-align:right;font-size:13px;">${data.symbol} ${item.unitPrice.toFixed(2)}</td>
      <td style="padding:4px 0;border-bottom:1px dashed #e5e5e5;text-align:right;font-size:13px;font-weight:600;">${data.symbol} ${item.totalPrice.toFixed(2)}</td>
    </tr>
  `).join('');

  const tableInfo = data.tableNumber
    ? `<p style="margin:2px 0;font-size:13px;color:#555;">Mesa: <strong>${data.tableNumber}</strong>${data.tableName ? ` (${data.tableName})` : ''}</p>`
    : '';

  const paymentInfo = data.paymentMethod
    ? `<p style="margin:2px 0;font-size:13px;color:#555;">Pagamento: <strong>${PAYMENT_LABELS[data.paymentMethod] || data.paymentMethod}</strong></p>`
    : '';

  const businessAddressLine = data.businessAddress
    ? `<p style="margin:2px 0 0;font-size:11px;color:#777;">${data.businessAddress}</p>`
    : '';

  const businessNIFLine = data.businessNIF
    ? `<p style="margin:2px 0 0;font-size:11px;color:#777;">NIF: ${data.businessNIF}</p>`
    : '';

  const clientNIFLine = data.clientNIF
    ? `<p style="margin:2px 0;font-size:13px;color:#555;">NIF Cliente: <strong>${data.clientNIF}</strong></p>`
    : '';

  const width = forPDF ? '100%' : '320px';

  return `
    <div style="font-family:'Segoe UI',system-ui,sans-serif;max-width:${width};margin:0 auto;padding:24px;color:#1a1a1a;">
      <!-- Header -->
      <div style="text-align:center;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid #1a1a1a;">
        ${data.businessLogoUrl ? `<img src="${data.businessLogoUrl}" alt="Logo" style="max-width:80px;max-height:80px;margin:0 auto 8px;display:block;border-radius:8px;object-fit:contain;" />` : ''}
        <h1 style="margin:0;font-size:20px;font-weight:800;letter-spacing:1px;">${data.businessName}</h1>
        ${businessAddressLine}
        ${businessNIFLine}
        <p style="margin:4px 0 0;font-size:11px;color:#777;text-transform:uppercase;letter-spacing:2px;">Fatura</p>
      </div>

      <!-- Invoice Info -->
      <div style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px dashed #ccc;">
        <p style="margin:2px 0;font-size:13px;color:#555;">Nº: <strong>${data.invoiceNumber}</strong></p>
        <p style="margin:2px 0;font-size:13px;color:#555;">Data: <strong>${data.date}</strong> às <strong>${data.time}</strong></p>
        ${tableInfo}
        ${paymentInfo}
        ${clientNIFLine}
      </div>

      <!-- Items Table -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
        <thead>
          <tr style="border-bottom:2px solid #333;">
            <th style="padding:6px 0;text-align:left;font-size:11px;text-transform:uppercase;color:#777;letter-spacing:1px;">Item</th>
            <th style="padding:6px 0;text-align:center;font-size:11px;text-transform:uppercase;color:#777;letter-spacing:1px;">Qtd</th>
            <th style="padding:6px 0;text-align:right;font-size:11px;text-transform:uppercase;color:#777;letter-spacing:1px;">Preço</th>
            <th style="padding:6px 0;text-align:right;font-size:11px;text-transform:uppercase;color:#777;letter-spacing:1px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>

      <!-- Totals -->
      <div style="border-top:2px solid #333;padding-top:10px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
          <span style="color:#555;">Subtotal</span>
          <span>${data.symbol} ${data.subtotal.toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:800;margin-top:6px;padding-top:6px;border-top:1px dashed #ccc;">
          <span>TOTAL</span>
          <span>${data.symbol} ${data.total.toFixed(2)}</span>
        </div>
      </div>

      <!-- Footer -->
      <div style="text-align:center;margin-top:20px;padding-top:12px;border-top:1px dashed #ccc;">
        <p style="margin:0;font-size:12px;color:#999;">Obrigado pela preferência!</p>
        <p style="margin:4px 0 0;font-size:10px;color:#bbb;">Powered by Lume</p>
      </div>
    </div>
  `;
}

export function printInvoice(data: InvoiceData): void {
  const html = generateInvoiceHTML(data, false);
  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Fatura ${data.invoiceNumber}</title>
      <style>
        @media print {
          body { margin: 0; padding: 0; }
          @page { size: 80mm auto; margin: 2mm; }
        }
        body { margin: 0; padding: 0; background: #fff; }
      </style>
    </head>
    <body>${html}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 300);
}

export function downloadInvoicePDF(data: InvoiceData): void {
  const html = generateInvoiceHTML(data, true);
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Fatura ${data.invoiceNumber}</title>
      <style>
        @media print {
          body { margin: 0; }
          @page { size: A4; margin: 20mm; }
        }
        body { margin: 0; padding: 40px; background: #fff; }
      </style>
    </head>
    <body>
      <div style="max-width:600px;margin:0 auto;">
        ${html}
      </div>
      <script>
        setTimeout(function() { window.print(); }, 400);
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `FT${yy}${mm}${dd}-${rand}`;
}
