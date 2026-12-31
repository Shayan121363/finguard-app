import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { CurrencyCode } from '../constants/categories';
import type { Transaction } from '../types/models';
import { formatCurrency, formatShortDate } from '../utils/formatters';

export async function exportTransactionsToCSV(
  transactions: Transaction[],
  currency: CurrencyCode
): Promise<string> {
  const header = 'Date,Type,Merchant,Category,Amount,Flagged,Notes\n';
  const rows = transactions
    .map((t) => {
      const safeMerchant = `"${t.merchant.replace(/"/g, '""')}"`;
      const safeDesc = `"${(t.description || '').replace(/"/g, '""')}"`;
      return `${formatShortDate(t.transaction_date)},${t.type},${safeMerchant},${t.category},${t.amount.toFixed(2)},${t.is_flagged ? 'Yes' : 'No'},${safeDesc}`;
    })
    .join('\n');

  const csvContent = header + rows;
  const filename = `FinGuard_Transactions_${new Date().toISOString().slice(0, 10)}.csv`;

  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return `Downloaded ${filename} (${transactions.length} transactions)`;
  }

  const file = new File(Paths.cache, filename);
  file.write(csvContent);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: `Export FinGuard Transactions (${currency})`,
    });
  }
  return `Exported ${filename}`;
}

export async function exportFinancialSummaryToPDF(
  transactions: Transaction[],
  summary: {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    healthScore: number;
  },
  currency: CurrencyCode
): Promise<string> {
  const rowsHtml = transactions
    .slice(0, 40)
    .map(
      (t) => `
      <tr>
        <td>${formatShortDate(t.transaction_date)}</td>
        <td>${t.merchant}</td>
        <td>${t.category}</td>
        <td style="text-transform:capitalize;">${t.type}</td>
        <td style="text-align:right; color:${t.type === 'income' ? '#059669' : '#DC2626'};">
          ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount, currency)}
        </td>
      </tr>`
    )
    .join('');

  const html = `
    <html>
      <head>
        <title>FinGuard Financial Report</title>
        <style>
          body { font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #0F172A; }
          h1 { color: #0A1120; margin-bottom: 4px; }
          .subtitle { color: #64748B; font-size: 12px; margin-bottom: 20px; }
          .cards { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
          .card { flex: 1; min-width: 140px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; }
          .label { font-size: 11px; color: #64748B; }
          .val { font-size: 18px; font-weight: bold; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { background: #0A1120; color: #10B981; text-align: left; padding: 8px; }
          td { border-bottom: 1px solid #E2E8F0; padding: 8px; }
        </style>
      </head>
      <body>
        <h1>FinGuard Financial Report</h1>
        <div class="subtitle">Generated on ${new Date().toLocaleDateString()} • Simulated Personal Finance & Anomaly Summary</div>
        <div class="cards">
          <div class="card"><div class="label">Total Balance</div><div class="val">${formatCurrency(summary.totalBalance, currency)}</div></div>
          <div class="card"><div class="label">Monthly Income</div><div class="val">${formatCurrency(summary.monthlyIncome, currency)}</div></div>
          <div class="card"><div class="label">Monthly Expenses</div><div class="val">${formatCurrency(summary.monthlyExpenses, currency)}</div></div>
          <div class="card"><div class="label">Health Score</div><div class="val">${summary.healthScore}/100</div></div>
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Merchant</th><th>Category</th><th>Type</th><th style="text-align:right;">Amount</th></tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
    </html>
  `;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => printWin.print(), 300);
      return 'Opened printable PDF report window';
    }
    await Print.printAsync({ html });
    return 'Opened print dialog';
  }

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share FinGuard PDF Report',
    });
  }
  return 'PDF report exported';
}
