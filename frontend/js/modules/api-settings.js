    // ---------- 5. API SETTINGS ----------
    function updateApiPill() {
      const dot = document.getElementById('nav-api-dot');
      const txt = document.getElementById('nav-api-text');
      if (state.apiConfig.useBackend) {
        dot.className = 'w-2 h-2 rounded-full bg-green-500';
        txt.textContent = 'Backend Connected';
      } else {
        dot.className = 'w-2 h-2 rounded-full bg-blue-600';
        txt.textContent = 'API Settings';
      }
    }

    function openApiModal() {
      document.getElementById('api-url-input').value = state.apiConfig.url || 'http://localhost:8000';
      document.getElementById('api-use-toggle').checked = Boolean(state.apiConfig.useBackend);
      document.getElementById('api-test-result').classList.add('hidden');
      document.getElementById('modal-api').classList.remove('hidden');
    }

    function closeApiModal() {
      document.getElementById('modal-api').classList.add('hidden');
    }

    function saveApiConfig() {
      state.apiConfig = {
        url: (document.getElementById('api-url-input').value || 'http://localhost:8000').trim().replace(/\/+$/, ''),
        useBackend: document.getElementById('api-use-toggle').checked
      };
      writeLS(K_API, state.apiConfig);
      updateApiPill();
      closeApiModal();
      toast('API Settings saved.');
    }

    async function testApiConnection() {
      const url = (document.getElementById('api-url-input').value || 'http://localhost:8000').trim().replace(/\/+$/, '');
      const res = document.getElementById('api-test-result');
      res.className = 'p-3 rounded-xl text-xs font-semibold border bg-blue-50 border-blue-200 text-blue-800';
      res.textContent = 'Testing connection...';
      res.classList.remove('hidden');
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 3500);
        const r = await fetch(url + '/health', { signal: ctrl.signal });
        clearTimeout(t);
        if (r.ok) {
          res.className = 'p-3 rounded-xl text-xs font-semibold border bg-green-50 border-green-200 text-green-800';
          res.textContent = 'Connected to Python FastAPI backend at ' + url;
        } else {
          throw new Error('HTTP ' + r.status);
        }
      } catch (e) {
        res.className = 'p-3 rounded-xl text-xs font-semibold border bg-amber-50 border-amber-200 text-amber-800';
        res.textContent = 'Backend unreachable. AuditAI will use client-side SheetJS / PDF.js fallback.';
      }
    }

