    // ---------- 3. ADD COMPANY WIZARD ----------
    function openAddCompany() {
      document.getElementById('co-step1-form').reset();
      document.getElementById('co-step2-form').reset();
      state.pendingCompany = null;
      state.regDocs = {};
      showCompanyStep(1);
      navigate('add-company');
    }

    function showCompanyStep(step) {
      document.getElementById('co-step1-form').classList.toggle('hidden', step !== 1);
      document.getElementById('co-step2-form').classList.toggle('hidden', step !== 2);
      document.getElementById('co-step3-box').classList.toggle('hidden', step !== 3);
      [1, 2, 3].forEach(n => {
        const pill = document.getElementById('co-step' + n + '-pill');
        if (n < step) pill.className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 whitespace-nowrap';
        else if (n === step) pill.className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-700 text-white whitespace-nowrap';
        else pill.className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 whitespace-nowrap';
      });
      if (step === 3) renderRegDocs();
    }

    function onCompanyStep1(e) {
      e.preventDefault();
      state.pendingCompany = {
        id: 'co_' + Date.now(),
        name: document.getElementById('co-name').value.trim(),
        industry: document.getElementById('co-industry').value.trim(),
        fy: document.getElementById('co-fy').value
      };
      document.getElementById('co-display-name').textContent = state.pendingCompany.name;
      showCompanyStep(2);
    }

    function onCompanyStep2(e) {
      e.preventDefault();
      state.pendingCompany = Object.assign({}, state.pendingCompany, {
        gstin: document.getElementById('co-gst').value.trim().toUpperCase(),
        pan: document.getElementById('co-pan').value.trim().toUpperCase(),
        tan: document.getElementById('co-tan').value.trim().toUpperCase(),
        cin: document.getElementById('co-cin').value.trim().toUpperCase(),
        email: document.getElementById('co-email').value.trim(),
        phone: document.getElementById('co-phone').value.trim(),
        address: document.getElementById('co-address').value.trim()
      });
      showCompanyStep(3);
    }

    function renderRegDocs() {
      const total = REG_CATEGORIES.reduce((s, c) => s + c.docs.length, 0);
      const list = document.getElementById('reg-docs-list');
      list.innerHTML = REG_CATEGORIES.map((cat, ci) => {
        const items = cat.docs.map((doc, di) => {
          const key = ci + '_' + di;
          const up = state.regDocs[key];
          return (
            '<div class="px-4 py-2.5 flex items-center justify-between gap-2 ' + (up ? 'bg-green-50/40' : 'hover:bg-slate-50') + '">' +
              '<div class="flex items-center gap-2.5 min-w-0">' +
                (up ? '<span class="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">✓</span>' : '<span class="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0"></span>') +
                '<div class="min-w-0"><div class="text-sm font-medium text-slate-800">' + esc(doc) + '</div>' + (up ? '<div class="text-[11px] text-slate-500 truncate max-w-[220px]">' + esc(up.name) + '</div>' : '') + '</div>' +
              '</div>' +
              '<label class="cursor-pointer shrink-0">' +
                '<span class="px-3 py-1.5 rounded-lg text-xs font-semibold border ' + (up ? 'bg-white border-green-300 text-green-700' : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100') + '">' + (up ? 'Replace' : 'Upload') + '</span>' +
                '<input type="file" accept=".pdf,.xlsx,.xls,.csv,.png,.jpg,.jpeg" class="hidden" onchange="onRegDocUpload(\'' + key + '\', this)" />' +
              '</label>' +
            '</div>'
          );
        }).join('');
        return '<div class="rounded-xl border border-slate-200 overflow-hidden"><div class="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase">' + esc(cat.name) + '</div><div class="divide-y divide-slate-100">' + items + '</div></div>';
      }).join('');

      const count = Object.keys(state.regDocs).length;
      const pct = Math.round((count / total) * 100);
      document.getElementById('reg-docs-progress-text').textContent = count + ' / ' + total + ' Uploaded (' + pct + '%)';
      document.getElementById('reg-docs-progress-bar').style.width = pct + '%';
      document.getElementById('btn-complete-company').disabled = count < total;
    }

    function onRegDocUpload(key, input) {
      if (!input.files || !input.files[0]) return;
      state.regDocs[key] = { name: input.files[0].name, size: input.files[0].size };
      renderRegDocs();
    }

    function completeCompanyRegistration() {
      if (!state.pendingCompany) return;
      const comp = Object.assign({}, state.pendingCompany, {
        docCount: Object.keys(state.regDocs).length,
        createdAt: new Date().toISOString()
      });
      state.companies.push(comp);
      writeLS(K_COMPANIES, state.companies);
      toast('Company "' + comp.name + '" registered successfully!');
      navigate('dashboard');
    }

