    // ---------- NAVIGATION ----------
    function navigate(view) {
      ['dashboard', 'add-company', 'companies', 'audit-types', 'checklist', 'verify', 'report'].forEach(v => {
        const el = document.getElementById('view-' + v);
        if (el) el.classList.add('hidden');
      });
      const target = document.getElementById('view-' + view);
      if (target) target.classList.remove('hidden');

      if (view === 'dashboard') {
        document.getElementById('stat-companies').textContent = String(state.companies.length);
      } else if (view === 'companies') {
        renderCompanies();
      } else if (view === 'audit-types') {
        renderAuditTypes();
      } else if (view === 'checklist') {
        renderChecklist();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

