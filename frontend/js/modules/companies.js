    // ---------- 4. COMPANIES & AUDIT TYPES ----------
    function renderCompanies() {
      const grid = document.getElementById('companies-grid');
      if (!state.companies.length) {
        grid.innerHTML = '<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">No companies registered yet. Return to Dashboard to register a company.</div>';
        return;
      }
      grid.innerHTML = state.companies.map(c => (
        '<button type="button" onclick="selectCompany(\'' + esc(c.id) + '\')" class="text-left bg-white rounded-2xl border border-slate-200 hover:border-blue-600 p-6 card-shadow hover:card-shadow-lg transition-all">' +
          '<div class="flex items-start justify-between gap-2 mb-3">' +
            '<div class="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-base">' + esc((c.name || 'C').charAt(0).toUpperCase()) + '</div>' +
            badge(c.fy, 'blue') +
          '</div>' +
          '<h3 class="text-base font-bold text-slate-900">' + esc(c.name) + '</h3>' +
          '<p class="text-xs text-slate-500 mt-1">GSTIN: <span class="font-mono text-slate-700">' + esc(c.gstin) + '</span></p>' +
          '<div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">' +
            '<span>' + esc(c.industry || 'Corporate') + '</span>' +
            '<span class="font-semibold text-green-700">' + esc(c.docCount || 27) + ' Docs</span>' +
          '</div>' +
        '</button>'
      )).join('');
    }

    function selectCompany(id) {
      state.selectedCompany = state.companies.find(c => c.id === id) || null;
      if (state.selectedCompany) navigate('audit-types');
    }

    function renderAuditTypes() {
      const c = state.selectedCompany;
      if (!c) return navigate('companies');
      document.getElementById('sel-comp-initial').textContent = (c.name || 'C').charAt(0).toUpperCase();
      document.getElementById('sel-comp-name').textContent = c.name;
      document.getElementById('sel-comp-meta').innerHTML = '<span>GSTIN: <strong>' + esc(c.gstin) + '</strong></span><span>FY: <strong>' + esc(c.fy) + '</strong></span><span>Industry: <strong>' + esc(c.industry || 'Corporate') + '</strong></span>';

      document.getElementById('audit-types-grid').innerHTML = AUDIT_TYPES.map((a, idx) => (
        '<button type="button" onclick="selectAuditType(\'' + esc(a.id) + '\')" class="text-left group bg-white rounded-2xl border border-slate-200 hover:border-blue-600 p-5 card-shadow hover:card-shadow-lg transition-all">' +
          '<div class="flex items-center justify-between mb-2">' +
            '<span class="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">' + (idx + 1) + '</span>' +
            '<span class="text-[11px] font-semibold text-slate-500">' + a.docs.length + ' Documents</span>' +
          '</div>' +
          '<h3 class="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">' + esc(a.name) + '</h3>' +
          '<p class="text-xs text-slate-500 mt-1 line-clamp-2">' + esc(a.wp) + '</p>' +
        '</button>'
      )).join('');
    }

    function selectAuditType(id) {
      state.selectedAudit = AUDIT_TYPES.find(a => a.id === id) || null;
      state.auditUploads = {};
      state.fieldMappings = {};
      state.verified = {};
      if (state.selectedAudit) navigate('checklist');
    }

