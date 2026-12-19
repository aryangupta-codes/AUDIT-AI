    // ---------- 8. FINAL REPORT & CHARTS ----------
    function getApprovedNum(key) {
      const v = state.verified[key];
      return (v && v.approved && typeof v.value === 'number' && !isNaN(v.value)) ? v.value : null;
    }

    function generateFinalReport() {
      const c = state.selectedCompany;
      const a = state.selectedAudit;
      if (!c || !a) return;

      document.getElementById('rep-title').textContent = a.name + ' – Final Report';
      document.getElementById('rep-subtitle').textContent = 'Working Papers: ' + a.wp;
      document.getElementById('rep-company').textContent = c.name;
      document.getElementById('rep-audit').textContent = a.name;
      document.getElementById('rep-docs').textContent = Object.keys(state.auditUploads).length + ' / ' + a.docs.length;
      document.getElementById('rep-fy').textContent = c.fy;
      document.getElementById('rep-auditor').textContent = state.session ? state.session.fullName : 'Auditor';
      document.getElementById('rep-date').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

      const assets = getApprovedNum('total_assets');
      const liab = getApprovedNum('total_liabilities');
      const eq = getApprovedNum('equity');
      const ca = getApprovedNum('current_assets');
      const cl = getApprovedNum('current_liabilities');
      const inv = getApprovedNum('inventory') || 0;
      const rev = getApprovedNum('revenue');
      const cogs = getApprovedNum('cogs');
      const exp = getApprovedNum('operating_expenses');
      const pat = getApprovedNum('pat');

      let html = '';
      if (assets !== null || liab !== null || eq !== null) {
        html += (
          '<div class="bg-white rounded-2xl border border-slate-200 p-6 card-shadow print-break">' +
            '<h3 class="text-base font-bold text-slate-900 mb-3">Balance Sheet Summary</h3>' +
            '<table class="w-full text-sm border-collapse">' +
              '<tr class="border-b border-slate-100"><td class="py-2 font-medium text-slate-700">Total Assets</td><td class="py-2 text-right font-bold">' + fmtINR(assets) + '</td></tr>' +
              '<tr class="border-b border-slate-100"><td class="py-2 font-medium text-slate-700">Total Liabilities</td><td class="py-2 text-right font-bold">' + fmtINR(liab) + '</td></tr>' +
              '<tr><td class="py-2 font-medium text-slate-700">Equity / Net Worth</td><td class="py-2 text-right font-bold">' + fmtINR(eq) + '</td></tr>' +
            '</table>' +
          '</div>'
        );
      } else {
        html += insufficientBox('Balance Sheet Summary', 'Approve Total Assets, Total Liabilities, and Equity in the Verification table.');
      }

      if (rev !== null || cogs !== null || exp !== null || pat !== null) {
        const gp = (rev !== null && cogs !== null) ? (rev - cogs) : null;
        html += (
          '<div class="bg-white rounded-2xl border border-slate-200 p-6 card-shadow print-break">' +
            '<h3 class="text-base font-bold text-slate-900 mb-3">Profit &amp; Loss Summary</h3>' +
            '<table class="w-full text-sm border-collapse">' +
              '<tr class="border-b border-slate-100"><td class="py-2 font-medium text-slate-700">Revenue / Sales</td><td class="py-2 text-right font-bold">' + fmtINR(rev) + '</td></tr>' +
              '<tr class="border-b border-slate-100"><td class="py-2 font-medium text-slate-700">COGS</td><td class="py-2 text-right font-bold">' + fmtINR(cogs) + '</td></tr>' +
              (gp !== null ? '<tr class="border-b border-slate-100"><td class="py-2 font-semibold text-blue-700">Gross Profit</td><td class="py-2 text-right font-bold text-blue-700">' + fmtINR(gp) + '</td></tr>' : '') +
              '<tr class="border-b border-slate-100"><td class="py-2 font-medium text-slate-700">Operating Expenses</td><td class="py-2 text-right font-bold">' + fmtINR(exp) + '</td></tr>' +
              '<tr><td class="py-2 font-semibold text-slate-900">Profit After Tax (PAT)</td><td class="py-2 text-right font-bold text-green-700">' + fmtINR(pat) + '</td></tr>' +
            '</table>' +
          '</div>'
        );
      } else {
        html += insufficientBox('Profit & Loss Summary', 'Approve Revenue, COGS, Expenses, or PAT in the Verification table.');
      }

      const curRatio = (ca !== null && cl !== null && cl !== 0) ? (ca / cl) : null;
      const quickRatio = (ca !== null && cl !== null && cl !== 0) ? ((ca - inv) / cl) : null;
      const dte = (liab !== null && eq !== null && eq !== 0) ? (liab / eq) : null;
      const npm = (pat !== null && rev !== null && rev !== 0) ? ((pat / rev) * 100) : null;
      if (curRatio !== null || quickRatio !== null || dte !== null || npm !== null) {
        html += (
          '<div class="bg-white rounded-2xl border border-slate-200 p-6 card-shadow print-break">' +
            '<h3 class="text-base font-bold text-slate-900 mb-3">Computed Financial Ratios</h3>' +
            '<div class="grid grid-cols-2 sm:grid-cols-4 gap-4">' +
              (curRatio !== null ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500">Current Ratio</div><div class="text-xl font-bold text-blue-700">' + curRatio.toFixed(2) + 'x</div></div>' : '') +
              (quickRatio !== null ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500">Quick Ratio</div><div class="text-xl font-bold text-blue-700">' + quickRatio.toFixed(2) + 'x</div></div>' : '') +
              (dte !== null ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500">Debt / Equity</div><div class="text-xl font-bold text-blue-700">' + dte.toFixed(2) + 'x</div></div>' : '') +
              (npm !== null ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="text-[11px] text-slate-500">Net Profit Margin</div><div class="text-xl font-bold text-green-700">' + npm.toFixed(2) + '%</div></div>' : '') +
            '</div>' +
          '</div>'
        );
      } else {
        html += insufficientBox('Financial Ratios', 'Approve Current Assets, Current Liabilities, Equity, Revenue, and PAT to compute ratios.');
      }

      document.getElementById('rep-working-papers').innerHTML = html;

      // Render Charts safely
      state.charts.forEach(ch => { try { ch.destroy(); } catch (e) {} });
      state.charts = [];
      const chartBox = document.getElementById('rep-charts');
      if (typeof Chart === 'undefined') {
        chartBox.innerHTML = insufficientBox('Interactive Charts', 'Chart.js CDN could not be loaded.');
      } else {
        const hasBS = assets !== null || liab !== null || eq !== null;
        const hasPL = rev !== null || cogs !== null || exp !== null || pat !== null;
        chartBox.innerHTML = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' +
          (hasBS ? '<div class="bg-white rounded-2xl border border-slate-200 p-6 card-shadow print-break"><h3 class="text-sm font-bold text-slate-900 mb-3">Balance Sheet Composition</h3><div class="h-60"><canvas id="c-bs"></canvas></div></div>' : insufficientBox('Balance Sheet Composition Chart', 'No verified Balance Sheet figures available.')) +
          (hasPL ? '<div class="bg-white rounded-2xl border border-slate-200 p-6 card-shadow print-break"><h3 class="text-sm font-bold text-slate-900 mb-3">Profitability Breakdown</h3><div class="h-60"><canvas id="c-pl"></canvas></div></div>' : insufficientBox('Profitability Breakdown Chart', 'No verified P&L figures available.')) +
        '</div>';
        try {
          if (hasBS && document.getElementById('c-bs')) {
            state.charts.push(new Chart(document.getElementById('c-bs'), {
              type: 'doughnut',
              data: { labels: ['Total Assets', 'Total Liabilities', 'Equity'], datasets: [{ data: [assets || 0, liab || 0, eq || 0], backgroundColor: ['#1d4ed8', '#f59e0b', '#10b981'] }] },
              options: { responsive: true, maintainAspectRatio: false }
            }));
          }
          if (hasPL && document.getElementById('c-pl')) {
            state.charts.push(new Chart(document.getElementById('c-pl'), {
              type: 'bar',
              data: { labels: ['Revenue', 'COGS', 'Expenses', 'PAT'], datasets: [{ label: 'INR', data: [rev || 0, cogs || 0, exp || 0, pat || 0], backgroundColor: ['#1d4ed8', '#64748b', '#f59e0b', '#10b981'], borderRadius: 6 }] },
              options: { responsive: true, maintainAspectRatio: false }
            }));
          }
        } catch (e) {}
      }

      // Source Data Inspector
      const upList = Object.values(state.auditUploads);
      document.getElementById('rep-inspector').innerHTML =
        '<div class="font-bold text-slate-900">Uploaded Files (' + upList.length + ')</div>' +
        (upList.length ? '<ul class="space-y-1">' + upList.map(u => '<li class="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between"><span>' + esc(u.name) + '</span>' + badge(u.sourceLabel || 'Stored', 'blue') + '</li>').join('') + '</ul>' : '<div class="text-slate-500">No files uploaded.</div>');

      navigate('report');
      toast('Final Report generated.');
    }

