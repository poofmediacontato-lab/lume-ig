// Invoice generation utilities for POS receipt printing and PDF export
import qrLandingImg from '@/assets/qr-landing.png';
import { getPosConfig } from '@/lib/posConfig';

export interface InvoiceItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  /** Optional VAT/IVA rate (%) — totalPrice is treated as VAT-inclusive */
  vatRate?: number;
}

export interface InvoiceData {
  businessName: string;
  businessAddress?: string;
  businessNIF?: string;
  businessLogoUrl?: string;
  clientName?: string;
  clientNIF?: string;
  clientAddress?: string;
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
  isPreview?: boolean;
  /** Tipo de documento: FT (Fatura), NC (Nota de Crédito), PC (Pré-Conta) */
  docType?: 'FT' | 'NC' | 'PC';
  /** Nº da fatura original a que a NC se refere */
  originalInvoice?: string;
  /** Motivo da anulação (obrigatório em NC segundo AGT) */
  cancelReason?: string;
}

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Dinheiro',
  card: 'Multicaixa',
  transfer: 'Transferência',
};

const LANDING_URL = 'https://lumeigastronomica.vercel.app';

function generateInvoiceHTML(data: InvoiceData, forPDF = false): string {
  const mono = `'SF Mono','Menlo','Consolas','Courier New',monospace`;
  const itemRows = data.items.map(item => `
    <tr>
      <td colspan="4" style="padding:6px 0 2px;font-size:12px;font-weight:700;color:#111;font-family:${mono};text-transform:uppercase;letter-spacing:0.5px;">${item.name}</td>
    </tr>
    <tr>
      <td style="padding:0 0 6px;font-size:11px;color:#555;font-family:${mono};border-bottom:1px dashed #d4d4d4;">${item.quantity} × ${data.symbol} ${item.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td colspan="3" style="padding:0 0 6px;font-size:12px;text-align:right;font-weight:700;color:#111;font-family:${mono};border-bottom:1px dashed #d4d4d4;">${data.symbol} ${item.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
  `).join('');

  const tableInfo = data.tableNumber
    ? `<div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin:2px 0;"><span style="color:#777;">MESA</span><span style="color:#111;font-weight:700;">${data.tableNumber}${data.tableName ? ` · ${data.tableName}` : ''}</span></div>`
    : '';

  const paymentInfo = data.paymentMethod
    ? `<div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin:2px 0;"><span style="color:#777;">PAGAMENTO</span><span style="color:#111;font-weight:700;text-transform:uppercase;">${PAYMENT_LABELS[data.paymentMethod] || data.paymentMethod}</span></div>`
    : '';

  const businessAddressLine = data.businessAddress
    ? `<p style="margin:2px 0 0;font-size:10px;color:#666;font-family:${mono};">${data.businessAddress}</p>`
    : '';

  const businessNIFLine = data.businessNIF
    ? `<p style="margin:2px 0 0;font-size:10px;color:#666;font-family:${mono};">NIF: ${data.businessNIF}</p>`
    : '';

  const clientBlock = (data.clientNIF || data.clientName || data.clientAddress)
    ? `<div style="margin:10px 0;padding:8px 0;border-top:1px dashed #999;">
        <div style="font-size:9px;color:#777;letter-spacing:2px;font-family:${mono};margin-bottom:4px;">CLIENTE</div>
        ${data.clientName ? `<div style="font-size:11px;font-family:${mono};color:#111;font-weight:700;">${data.clientName}</div>` : ''}
        ${data.clientNIF ? `<div style="font-size:11px;font-family:${mono};color:#111;">NIF: ${data.clientNIF}</div>` : `<div style="font-size:10px;font-family:${mono};color:#777;">Consumidor Final</div>`}
        ${data.clientAddress ? `<div style="font-size:10px;font-family:${mono};color:#555;">${data.clientAddress}</div>` : ''}
      </div>`
    : `<div style="margin:10px 0;padding:8px 0;border-top:1px dashed #999;"><div style="font-size:9px;color:#777;letter-spacing:2px;font-family:${mono};margin-bottom:4px;">CLIENTE</div><div style="font-size:10px;font-family:${mono};color:#777;">Consumidor Final</div></div>`;

  const clientNIFLine = '';

  // Config persistido (por dispositivo ou por loja)
  const pos = getPosConfig();
  const width = forPDF ? '100%' : `${pos.paperWidthMm}mm`;
  const pad = forPDF
    ? '18px 22px 22px'
    : `${pos.paddingTopMm}mm ${pos.paddingRightMm}mm ${pos.paddingBottomMm}mm ${pos.paddingLeftMm}mm`;
  const qrUrl = qrLandingImg;
  const qrSize = pos.qrSizePx;
  const showQr = pos.showQr;

  // Decorative serrated edge (top & bottom) using SVG
  const serratedEdge = (flip = false) => `
    <svg viewBox="0 0 320 10" preserveAspectRatio="none" style="display:block;width:100%;height:8px;${flip ? 'transform:scaleY(-1);' : ''}">
      <polygon points="0,0 320,0 320,10 312,2 304,10 296,2 288,10 280,2 272,10 264,2 256,10 248,2 240,10 232,2 224,10 216,2 208,10 200,2 192,10 184,2 176,10 168,2 160,10 152,2 144,10 136,2 128,10 120,2 112,10 104,2 96,10 88,2 80,10 72,2 64,10 56,2 48,10 40,2 32,10 24,2 16,10 8,2 0,10" fill="#ffffff"/>
    </svg>
  `;

  return `
    <div style="max-width:${width};margin:0 auto;background:#ffffff;">
      ${serratedEdge(true)}
      <div style="padding:${pad};color:#111;background:#ffffff;">
        <!-- Header -->
        <div style="text-align:center;margin-bottom:14px;">
          ${data.businessLogoUrl ? `<img src="${data.businessLogoUrl}" alt="Logo" style="max-width:64px;max-height:64px;margin:0 auto 8px;display:block;border-radius:6px;object-fit:contain;" />` : ''}
          <h1 style="margin:0;font-size:18px;font-weight:900;letter-spacing:2px;font-family:${mono};text-transform:uppercase;">${data.businessName}</h1>
          ${businessAddressLine}
          ${businessNIFLine}
        </div>

        ${(() => {
          const dt = data.docType || (data.isPreview ? 'PC' : 'FT');
          const label = dt === 'NC' ? 'NOTA DE CRÉDITO' : dt === 'PC' ? 'CONSULTA DA MESA' : 'FATURA';
          const color = dt === 'NC' ? '#B91C1C' : dt === 'PC' ? '#FCA311' : '#111';
          const sub = dt === 'PC' ? `<p style="margin:6px 0 0;font-size:9px;color:#999;font-family:${mono};letter-spacing:1.5px;">NÃO É DOCUMENTO FISCAL</p>` : '';
          return `<div style="text-align:center;margin:10px 0;">
            <span style="display:inline-block;padding:4px 14px;border:1.5px solid ${color};color:${color};font-size:10px;font-weight:800;letter-spacing:3px;font-family:${mono};">${label}</span>
            ${sub}
          </div>`;
        })()}

        <!-- Invoice Info -->
        <div style="margin:12px 0;padding:10px 0;border-top:1px dashed #999;border-bottom:1px dashed #999;">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin:2px 0;"><span style="color:#777;">Nº</span><span style="color:#111;font-weight:700;">${data.invoiceNumber}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin:2px 0;"><span style="color:#777;">DATA</span><span style="color:#111;font-weight:700;">${data.date} ${data.time}</span></div>
          ${data.originalInvoice ? `<div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin:2px 0;"><span style="color:#777;">REF. FATURA</span><span style="color:#B91C1C;font-weight:700;">${data.originalInvoice}</span></div>` : ''}
          ${data.cancelReason ? `<div style="font-size:10px;font-family:${mono};margin:4px 0 0;color:#555;"><span style="color:#777;">MOTIVO: </span>${data.cancelReason}</div>` : ''}
          ${tableInfo}
          ${paymentInfo}
        </div>
        ${clientBlock}

        <!-- Items -->
        <table style="width:100%;border-collapse:collapse;margin-bottom:6px;">
          <thead>
            <tr>
              <th colspan="4" style="padding:0 0 6px;text-align:left;font-size:10px;text-transform:uppercase;color:#777;letter-spacing:2px;font-family:${mono};border-bottom:2px solid #111;">Descrição</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>

        <!-- Totals -->
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-family:${mono};margin-bottom:4px;color:#555;">
            <span>SUBTOTAL</span>
            <span>${data.symbol} ${data.subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          ${(() => {
            // VAT breakdown — treats item totalPrice as VAT-inclusive
            const buckets = new Map<number, { base: number; vat: number }>();
            for (const it of data.items) {
              const rate = Number(it.vatRate) || 0;
              if (rate <= 0) continue;
              const base = it.totalPrice / (1 + rate / 100);
              const vat = it.totalPrice - base;
              const cur = buckets.get(rate) || { base: 0, vat: 0 };
              cur.base += base; cur.vat += vat;
              buckets.set(rate, cur);
            }
            if (buckets.size === 0) return '';
            const rows = Array.from(buckets.entries())
              .sort((a, b) => a[0] - b[0])
              .map(([rate, v]) => `
                <div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin-bottom:2px;color:#555;">
                  <span>BASE IVA ${rate}%</span>
                  <span>${data.symbol} ${v.base.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:11px;font-family:${mono};margin-bottom:4px;color:#111;font-weight:700;">
                  <span>IVA ${rate}%</span>
                  <span>${data.symbol} ${v.vat.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              `).join('');
            return `<div style="padding:6px 0;border-top:1px dashed #d4d4d4;border-bottom:1px dashed #d4d4d4;margin-bottom:4px;">${rows}</div>`;
          })()}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding:10px 12px;background:#111;color:#fff;font-family:${mono};">
            <span style="font-size:13px;font-weight:800;letter-spacing:2px;">TOTAL</span>
            <span style="font-size:18px;font-weight:900;">${data.symbol} ${data.total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        <!-- QR + Footer -->
        ${showQr ? `<div style="margin-top:14px;padding-top:10px;border-top:1px dashed #999;text-align:center;">
          <img src="${qrUrl}" alt="QR Code" style="width:${qrSize}px;height:${qrSize}px;display:block;margin:0 auto 4px;" />
          <p style="margin:0;font-size:9px;color:#666;font-family:${mono};letter-spacing:1px;">ESCANEIE PARA CONHECER</p>
          <p style="margin:2px 0 0;font-size:10px;color:#111;font-family:${mono};font-weight:700;">lumeigastronomica.vercel.app</p>
        </div>` : ''}

        <div style="text-align:center;margin-top:10px;">
          <p style="margin:0;font-size:10px;color:#444;font-family:${mono};letter-spacing:1px;">★ OBRIGADO PELA PREFERÊNCIA ★</p>
          ${(data.docType === 'FT' || data.docType === 'NC') ? `<p style="margin:6px 0 0;font-size:8px;color:#555;font-family:${mono};letter-spacing:1px;">Processado por programa validado — Lume · AGT</p>` : ''}
          <p style="margin:4px 0 0;font-size:8px;color:#aaa;font-family:${mono};letter-spacing:2px;">POWERED BY LUME</p>
        </div>
      </div>
      ${serratedEdge(false)}
    </div>
  `;
}

export function printInvoice(data: InvoiceData): void {
  const html = generateInvoiceHTML(data, false);
  const pos = getPosConfig();
  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Fatura ${data.invoiceNumber}</title>
      <style>
        @media print {
          html, body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { size: ${pos.pageWidthMm}mm auto; margin: 0; }
        }
        html, body { margin: 0; padding: 0; background: #fff; font-family: 'SF Mono','Menlo','Consolas','Courier New',monospace; }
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
  const html = generateInvoiceHTML(data, false);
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
        /* Folha POS 80mm simulada */
        .sheet {
          width: 80mm;
          min-height: auto;
          padding: 0;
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

        /* ===== Impressão POS ===== */
        @page {
          size: 80mm auto;
          margin: 0;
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
  const KEY = 'lume_invoice_counter';
  let next = 1;
  try {
    const raw = localStorage.getItem(KEY);
    const current = raw ? parseInt(raw, 10) : 0;
    next = (Number.isFinite(current) && current > 0 ? current : 0) + 1;
    localStorage.setItem(KEY, String(next));
  } catch {
    next = Math.floor(Math.random() * 9999) + 1;
  }
  return `FT ${String(next).padStart(6, '0')}`;
}

export function generateCreditNoteNumber(): string {
  const KEY = 'lume_credit_note_counter';
  let next = 1;
  try {
    const raw = localStorage.getItem(KEY);
    const current = raw ? parseInt(raw, 10) : 0;
    next = (Number.isFinite(current) && current > 0 ? current : 0) + 1;
    localStorage.setItem(KEY, String(next));
  } catch {
    next = Math.floor(Math.random() * 9999) + 1;
  }
  return `NC ${String(next).padStart(6, '0')}`;
}
