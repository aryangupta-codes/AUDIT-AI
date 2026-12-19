    // ---------- 7. VERIFICATION & REVIEW ----------
    function extractAllFields() {
      const result = {};
      STANDARD_FIELDS.forEach(f => { result[f.key] = { value: null, source: 'Manual', label: f.label }; });

      const uploads = Object.values(state.auditUploads);
      uploads.forEach(u => {
        // Explicit mappings first
        (u.rows || []).forEach(r => {
          const lbl = String(r[0] ?? '').trim();
          const mapped = state.fieldMappings[lbl];
          if (mapped && r.length > 1) {
            const fDef = STANDARD_FIELDS.find(x => x.key === mapped);
            const val = fDef && fDef.isText ? String(r[1] ?? '').trim() : parseNum(r[1]);
            if (val !== null && val !== '') result[mapped] = { value: val, source: u.sourceLabel || 'SheetJS', label: fDef.label };
          }
        });
        // Auto-detect from rows
        (u.rows || []).forEach(r => {
          const lbl = String(r[0] ?? '').trim();
          STANDARD_FIELDS.forEach(f => {
            if (result[f.key].value !== null) return;
            if (f.patterns.some(re => re.test(lbl))) {
              for (let c = 1; c < r.length; c++) {
                const v = f.isText ? String(r[c] ?? '').trim() : parseNum(r[c]);
                if (v !== null && v !== '') {
                  result[f.key] = { value: v, source: u.sourceLabel || 'SheetJS', label: f.label };
                  break;
                }
              }
            }
          });
        });
        // Auto-detect from PDF text
        if (u.text) {
          STANDARD_FIELDS.forEach(f => {
            if (result[f.key].value !== null || f.isText) return;
            const lines = u.text.split(/\r?\n/);
            for (const line of lines) {
              if (f.patterns.some(re => re.test(line))) {
                const m = line.match(/[-+]?\(?\d{1,3}(?:,\d{2,3})*(?:\.\d+)?\)?/);
                if (m) {
                  const n = parseNum(m[0]);
                  if (n !== null) { result[f.key] = { value: n, source: u.sourceLabel || 'PDF.js', label: f.label }; break; }
                }
              }
            }
          });
        }
      });
      return result;
    }

    function openVerification() {
      const extracted = extractAllFields();
      state.verified = {};
      STANDARD_FIELDS.forEach(f => {
        const item = extracted[f.key];
        state.verified[f.key] = {
          label: f.label,
          isText: Boolean(f.isText),
          value: item.value,
          source: item.source,
          approved: item.value !== null
        };
      });
      renderVerification();
      navigate('verify');
    }

    function renderVerification() {
      let approved = 0;
      document.getElementById('verify-tbody').innerHTML = STANDARD_FIELDS.map(f => {
        const v = state.verified[f.key];
        if (v.approved) approved++;
        const has = v.value !== null && v.value !== '';
        return (
          '<tr class="' + (v.approved && has ? 'bg-green-50/30' : '') + '">' +
            '<td class="py-3 px-4 font-semibold text-slate-800">' + esc(v.label) + '</td>' +
            '<td class="py-3 px-4"><input type="' + (v.isText ? 'text' : 'number') + '" step="0.01" value="' + (has ? esc(v.value) : '') + '" placeholder="Enter value" onchange="updateVerVal(\'' + f.key + '\', this.value)" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-600" /></td>' +
            '<td class="py-3 px-4">' + badge(v.source, has ? 'indigo' : 'slate') + '</td>' +
            '<td class="py-3 px-4">' + (v.approved && has ? badge('Approved', 'green') : (has ? badge('Review', 'amber') : badge('Missing', 'slate'))) + '</td>' +
            '<td class="py-3 px-4 text-center"><input type="checkbox" class="w-4 h-4 accent-blue-700" ' + (v.approved ? 'checked' : '') + ' onchange="toggleVerApp(\'' + f.key + '\', this.checked)" /></td>' +
          '</tr>'
        );
      }).join('');

      document.getElementById('verify-count').textContent = approved + ' / ' + STANDARD_FIELDS.length + ' Approved';

      const a = state.verified.total_assets.value;
      const l = state.verified.total_liabilities.value;
      const e = state.verified.equity.value;
      const banner = document.getElementById('verify-bs-banner');
      if (a !== null && l !== null && e !== null) {
        const diff = a - (l + e);
        if (Math.abs(diff) < 0.01) {
          banner.className = 'mt-4 p-3.5 rounded-xl border text-xs font-semibold bg-green-50 border-green-200 text-green-800';
          banner.textContent = 'Balance Sheet Balanced: Total Assets (' + fmtINR(a) + ') = Total Liabilities + Equity (' + fmtINR(l + e) + ').';
        } else {
          banner.className = 'mt-4 p-3.5 rounded-xl border text-xs font-semibold bg-red-50 border-red-200 text-red-800';
          banner.textContent = 'Balance Sheet Mismatch: Total Assets (' + fmtINR(a) + ') ≠ Total Liabilities + Equity (' + fmtINR(l + e) + '). Difference: ' + fmtINR(diff);
        }
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    function updateVerVal(key, raw) {
      const v = state.verified[key];
      if (!v) return;
      v.value = v.isText ? (raw.trim() || null) : parseNum(raw);
      if (v.value !== null && v.source === 'Manual') v.source = 'Manual';
      renderVerification();
    }

    function toggleVerApp(key, checked) {
      if (state.verified[key]) state.verified[key].approved = Boolean(checked);
      renderVerification();
    }

