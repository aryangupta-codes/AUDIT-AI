    // ---------- 6. CHECKLIST, PARSING & MAPPING ----------
    function downloadStandardCSV() {
      const rows = [
        ['Field', 'Value'],
        ['Total Assets', ''],
        ['Total Liabilities', ''],
        ['Equity', ''],
        ['Current Assets', ''],
        ['Current Liabilities', ''],
        ['Inventory', ''],
        ['Cash', ''],
        ['Revenue', ''],
        ['COGS', ''],
        ['Expenses', ''],
        ['PAT', ''],
        ['GSTIN', state.selectedCompany ? state.selectedCompany.gstin : '']
      ];
      const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AuditAI_Standard_Template.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('Standard CSV template downloaded.');
    }

    function renderChecklist() {
      const a = state.selectedAudit;
      const c = state.selectedCompany;
      if (!a || !c) return navigate('companies');

      document.getElementById('chk-audit-badge').textContent = a.name;
      document.getElementById('chk-comp-label').textContent = c.name + ' • ' + c.fy;

      document.getElementById('chk-tbody').innerHTML = a.docs.map((doc, i) => {
        const up = state.auditUploads[i];
        const cls = i < Math.ceil(a.docs.length * 0.7) ? { l: 'Mandatory', c: 'blue' } : (i < Math.ceil(a.docs.length * 0.9) ? { l: 'Conditional', c: 'amber' } : { l: 'Optional', c: 'slate' });
        return (
          '<tr class="' + (up ? 'bg-green-50/40' : 'hover:bg-slate-50') + '">' +
            '<td class="py-3 px-4 text-center text-xs font-semibold text-slate-400">' + (i + 1) + '</td>' +
            '<td class="py-3 px-4 font-medium text-slate-800">' + esc(doc) + '</td>' +
            '<td class="py-3 px-4">' + badge(cls.l, cls.c) + '</td>' +
            '<td class="py-3 px-4">' +
              '<label class="cursor-pointer inline-flex items-center gap-2">' +
                '<span class="px-3 py-1.5 rounded-lg text-xs font-semibold border ' + (up ? 'bg-white border-green-300 text-green-700' : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100') + '">' + (up ? 'Replace File' : 'Upload File') + '</span>' +
                '<input type="file" accept=".pdf,.xlsx,.xls,.csv,.png,.jpg,.jpeg" class="hidden" onchange="onAuditFileUpload(' + i + ', this)" />' +
              '</label>' +
              (up ? '<div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs"><span class="truncate max-w-[160px] text-slate-600">' + esc(up.name) + '</span>' + badge(up.sourceLabel || 'Stored', up.status === 'ok' ? 'indigo' : 'amber') + '</div>' : '') +
            '</td>' +
            '<td class="py-3 px-4 text-center">' +
              (up ? '<span class="inline-flex w-7 h-7 rounded-full bg-green-600 text-white items-center justify-center font-bold text-xs">✓</span>' : '<span class="text-xs text-slate-400">Pending</span>') +
            '</td>' +
          '</tr>'
        );
      }).join('');

      const total = a.docs.length;
      const done = Object.keys(state.auditUploads).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('chk-progress-pct').textContent = pct + '%';
      document.getElementById('chk-uploaded-count').textContent = done + ' Uploaded';
      document.getElementById('chk-pending-count').textContent = (total - done) + ' Pending';
      document.getElementById('chk-progress-bar').style.width = pct + '%';
    }

    async function onAuditFileUpload(idx, input) {
      if (!input.files || !input.files[0]) return;
      const file = input.files[0];
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      state.auditUploads[idx] = { name: file.name, ext, status: 'parsing', sourceLabel: 'Parsing...', rows: [], text: '' };
      renderChecklist();

      // 1. Optional Backend API parse
      if (state.apiConfig.useBackend && state.apiConfig.url) {
        try {
          const fd = new FormData();
          fd.append('file', file);
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5000);
          const r = await fetch(state.apiConfig.url + '/api/parse', { method: 'POST', body: fd, signal: ctrl.signal });
          clearTimeout(t);
          if (r.ok) {
            const data = await r.json();
            state.auditUploads[idx] = { name: file.name, ext, status: 'ok', sourceLabel: 'Backend OCR', rows: data.rows || [], text: data.text || '' };
            renderChecklist();
            return;
          }
        } catch (e) {}
      }

      // 2. Client-side SheetJS fallback
      try {
        if (['xlsx', 'xls', 'csv'].includes(ext) && typeof XLSX !== 'undefined') {
          const buf = await file.arrayBuffer();
          const wb = XLSX.read(buf, { type: 'array' });
          const rows = [];
          wb.SheetNames.forEach(sn => {
            const mat = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
            mat.forEach(r => { if (r.some(c => String(c).trim() !== '')) rows.push(r); });
          });
          state.auditUploads[idx] = { name: file.name, ext, status: 'ok', sourceLabel: 'SheetJS (' + rows.length + ' rows)', rows, text: '' };
          renderChecklist();
          return;
        }
      } catch (e) {}

      // 3. Client-side PDF.js fallback
      try {
        if (ext === 'pdf' && typeof pdfjsLib !== 'undefined') {
          if (pdfjsLib.GlobalWorkerOptions) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          }
          const buf = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
          let txt = '';
          for (let p = 1; p <= pdf.numPages; p++) {
            const pg = await pdf.getPage(p);
            const c = await pg.getTextContent();
            txt += c.items.map(it => it.str).join(' ') + '\n';
          }
          state.auditUploads[idx] = { name: file.name, ext, status: 'ok', sourceLabel: 'PDF.js (' + pdf.numPages + ' pg)', rows: [], text: txt };
          renderChecklist();
          return;
        }
      } catch (e) {}

      state.auditUploads[idx] = { name: file.name, ext, status: 'stored', sourceLabel: 'Stored', rows: [], text: '' };
      renderChecklist();
    }

    function resetAuditUploads() {
      state.auditUploads = {};
      state.fieldMappings = {};
      state.verified = {};
      renderChecklist();
      toast('Uploaded files cleared.', 'info');
    }

    function toggleMappingPanel() {
      const p = document.getElementById('mapping-panel');
      p.classList.toggle('hidden');
      if (!p.classList.contains('hidden')) renderMappingPanel();
    }

    function renderMappingPanel() {
      const labels = [];
      Object.values(state.auditUploads).forEach(u => {
        (u.rows || []).forEach(r => {
          const l = String(r[0] ?? '').trim();
          if (l && !labels.includes(l)) labels.push(l);
        });
      });
      const body = document.getElementById('mapping-body');
      if (!labels.length) {
        body.innerHTML = '<div class="p-3 rounded-lg bg-slate-50 text-xs text-slate-500">Upload an Excel/CSV file to map its row labels to standard keys.</div>';
        return;
      }
      body.innerHTML = labels.slice(0, 50).map(l => {
        const cur = state.fieldMappings[l] || '';
        const opts = '<option value="">-- Auto-detect --</option>' + STANDARD_FIELDS.map(f => '<option value="' + f.key + '"' + (cur === f.key ? ' selected' : '') + '>' + esc(f.label) + '</option>').join('');
        return '<div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"><span class="font-medium text-slate-800 truncate">' + esc(l) + '</span><select class="px-2 py-1 rounded border border-slate-300 bg-white" onchange="setMap(\'' + esc(l).replace(/'/g, "\\'") + '\', this.value)">' + opts + '</select></div>';
      }).join('');
    }

    function setMap(label, key) {
      if (!key) delete state.fieldMappings[label];
      else state.fieldMappings[label] = key;
    }

