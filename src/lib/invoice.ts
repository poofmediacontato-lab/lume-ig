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
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="pt">
    <head>
      <meta charset="utf-8" />
      <title>Fatura ${data.invoiceNumber}</title>
      <style>
        /* ===== Pré-visualização (tela) — fundo claro, eco-tinta ===== */
        :root {
          --bg: #ffffff;          /* fundo branco em vez de cinza/preto */
          --paper: #ffffff;
          --ink: #1f2937;         /* cinza-escuro suave (poupa tinta vs preto puro) */
          --muted: #6b7280;
          --accent: #14213D;
          --amber: #FCA311;
          --line: #d1d5db;
        }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; background: var(--bg); color: var(--ink);
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }

        /* Toolbar clara para reduzir contraste agressivo */
        .toolbar {
          position: sticky; top: 0; z-index: 10;
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; padding: 10px 20px;
          background: #ffffff; color: var(--accent);
          border-bottom: 1px solid var(--line);
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .toolbar .title { font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
        .toolbar .group { display: flex; align-items: center; gap: 10px; }

        .zoom-control { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
        .zoom-control input[type="range"] {
          width: 140px; accent-color: var(--amber);
        }
        .zoom-value {
          min-width: 44px; text-align: center; font-weight: 600;
          color: var(--accent); background: #f3f4f6; padding: 3px 8px; border-radius: 4px;
          font-size: 12px;
        }

        .btn {
          appearance: none; cursor: pointer;
          padding: 8px 14px; font-size: 13px; font-weight: 600;
          border-radius: 6px; transition: transform .1s ease, background .2s ease;
          font-family: inherit; border: 1px solid transparent;
        }
        .btn:hover { transform: translateY(-1px); }
        .btn-primary { background: var(--amber); color: var(--accent); }
        .btn-ghost { background: #fff; color: var(--accent); border-color: var(--line); }

        .preview-wrap {
          padding: 24px; display: flex; justify-content: center;
          overflow: auto;
        }
        /* Wrapper para aplicar zoom sem afetar layout interno */
        .zoom-stage {
          transform-origin: top center;
          transition: transform .15s ease;
        }
        /* Folha A4 simulada: 210mm x 297mm com margem interna automática */
        .sheet {
          width: 210mm;
          min-height: 297mm;
          padding: 18mm 16mm;
          background: var(--paper);
          color: var(--ink);
          box-shadow: 0 4px 18px rgba(0,0,0,0.08);
          border: 1px solid #e5e7eb;
          border-radius: 2px;
        }
        /* Garante que conteúdos longos não cortem mid-row */
        .sheet, .sheet * {
          page-break-inside: avoid;
          break-inside: avoid;
        }
        table { page-break-inside: auto; break-inside: auto; }
        tr    { page-break-inside: avoid; break-inside: avoid; }
        thead { display: table-header-group; }
        tfoot { display: table-footer-group; }

        /* ===== Impressão ===== */
        @page {
          size: A4;
          margin: 16mm;
        }
        @media print {
          html, body { background: #fff; }
          .toolbar, .no-print { display: none !important; }
          .preview-wrap { padding: 0; overflow: visible; }
          .zoom-stage { transform: none !important; }
          .sheet {
            width: auto; min-height: auto;
            padding: 0; margin: 0;
            box-shadow: none; border: 0; border-radius: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="toolbar no-print">
        <div class="title">Pré-visualização · Fatura ${data.invoiceNumber}</div>
        <div class="group">
          <div class="zoom-control">
            <span>Zoom</span>
            <input id="zoomRange" type="range" min="80" max="120" step="5" value="100" />
            <span id="zoomValue" class="zoom-value">100%</span>
          </div>
          <button class="btn btn-ghost" onclick="window.close()">Fechar</button>
          <button class="btn btn-primary" onclick="window.print()">Imprimir / Salvar PDF</button>
        </div>
      </div>
      <div class="preview-wrap">
        <div id="zoomStage" class="zoom-stage">
          <div class="sheet">
            ${html}
          </div>
        </div>
      </div>
      <script>
        (function () {
          var range = document.getElementById('zoomRange');
          var label = document.getElementById('zoomValue');
          var stage = document.getElementById('zoomStage');
          function apply() {
            var v = parseInt(range.value, 10);
            stage.style.transform = 'scale(' + (v / 100) + ')';
            label.textContent = v + '%';
          }
          range.addEventListener('input', apply);
          apply();
        })();
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `FT${yy}${mm}${dd}-${rand}`;
}
