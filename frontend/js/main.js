    // ---------- INIT ----------
    document.addEventListener('DOMContentLoaded', function() {
      state.apiConfig = readLS(K_API, { url: 'http://localhost:8000', useBackend: false });
      const storedCompanies = readLS(K_COMPANIES, null);
      if (!Array.isArray(storedCompanies) || storedCompanies.length === 0) {
        state.companies = DEFAULT_COMPANIES.slice();
        writeLS(K_COMPANIES, state.companies);
      } else {
        state.companies = storedCompanies;
      }

      document.getElementById('signin-form').addEventListener('submit', onSignIn);
      document.getElementById('aud-reg-step2').addEventListener('submit', onAuditorRegister);
      document.getElementById('co-step1-form').addEventListener('submit', onCompanyStep1);
      document.getElementById('co-step2-form').addEventListener('submit', onCompanyStep2);
      document.getElementById('rem-step2').addEventListener('submit', onConfirmRemove);

      const savedSession = readLS(K_SESSION, null);
      if (savedSession && savedSession.fullName) {
        startSession(savedSession);
      }
    });
