    // ---------- 2. REMOVE COMPANY MODAL ----------
    function openRemoveModal() {
      if (!state.companies.length) {
        toast('No registered companies to remove.', 'info');
        return;
      }
      const sel = document.getElementById('rem-select');
      sel.innerHTML = state.companies.map(c =>
        '<option value="' + esc(c.id) + '">' + esc(c.name) + ' — GSTIN: ' + esc(c.gstin) + '</option>'
      ).join('');
      document.getElementById('rem-step1').classList.remove('hidden');
      document.getElementById('rem-step2').classList.add('hidden');
      document.getElementById('rem-password').value = '';
      document.getElementById('rem-error').classList.add('hidden');
      document.getElementById('modal-remove').classList.remove('hidden');
    }

    function closeRemoveModal() {
      document.getElementById('modal-remove').classList.add('hidden');
    }

    function removeNextStep() {
      const id = document.getElementById('rem-select').value;
      const comp = state.companies.find(c => c.id === id);
      if (!comp) return;
      state.removeTargetId = comp.id;
      document.getElementById('rem-target-name').textContent = comp.name;
      document.getElementById('rem-target-gst').textContent = comp.gstin;
      document.getElementById('rem-step1').classList.add('hidden');
      document.getElementById('rem-step2').classList.remove('hidden');
      document.getElementById('rem-password').focus();
    }

    function removePrevStep() {
      document.getElementById('rem-step2').classList.add('hidden');
      document.getElementById('rem-step1').classList.remove('hidden');
      document.getElementById('rem-error').classList.add('hidden');
    }

    function onConfirmRemove(e) {
      e.preventDefault();
      const entered = document.getElementById('rem-password').value;
      const err = document.getElementById('rem-error');
      if (!state.session || entered !== state.session.password) {
        err.textContent = 'Incorrect password. Deletion aborted.';
        err.classList.remove('hidden');
        return;
      }
      const target = state.companies.find(c => c.id === state.removeTargetId);
      state.companies = state.companies.filter(c => c.id !== state.removeTargetId);
      writeLS(K_COMPANIES, state.companies);
      closeRemoveModal();
      navigate('dashboard');
      toast('Removed "' + (target ? target.name : 'Company') + '".');
    }

