    // ---------- 1. AUTH ----------
    function switchAuthTab(tab) {
      const sBtn = document.getElementById('auth-tab-signin');
      const rBtn = document.getElementById('auth-tab-register');
      const sForm = document.getElementById('signin-form');
      const rBox = document.getElementById('register-auditor-box');
      document.getElementById('signin-error').classList.add('hidden');

      if (tab === 'signin') {
        sBtn.className = 'py-2.5 px-3 rounded-lg text-sm font-semibold transition bg-white text-blue-700 shadow-sm';
        rBtn.className = 'py-2.5 px-3 rounded-lg text-sm font-semibold transition text-slate-600 hover:text-slate-900';
        sForm.classList.remove('hidden');
        rBox.classList.add('hidden');
      } else {
        rBtn.className = 'py-2.5 px-3 rounded-lg text-sm font-semibold transition bg-white text-blue-700 shadow-sm';
        sBtn.className = 'py-2.5 px-3 rounded-lg text-sm font-semibold transition text-slate-600 hover:text-slate-900';
        sForm.classList.add('hidden');
        rBox.classList.remove('hidden');
      }
    }

    function handleAuditorPhoto(input) {
      if (!input.files || !input.files[0]) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        state.regPhoto = e.target.result || '';
        const img = document.getElementById('aud-photo-preview');
        const icon = document.getElementById('aud-photo-icon');
        if (state.regPhoto) {
          img.src = state.regPhoto;
          img.classList.remove('hidden');
          icon.classList.add('hidden');
        }
      };
      reader.readAsDataURL(input.files[0]);
    }

    function auditorNextStep() {
      const name = document.getElementById('aud-fullname').value.trim();
      const err = document.getElementById('aud-step1-err');
      if (!name) {
        err.textContent = 'Please enter your Full Name to continue.';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      document.getElementById('aud-reg-step1').classList.add('hidden');
      document.getElementById('aud-reg-step2').classList.remove('hidden');
      document.getElementById('aud-step1-pill').className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 whitespace-nowrap';
      document.getElementById('aud-step2-pill').className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-700 text-white whitespace-nowrap';
    }

    function auditorPrevStep() {
      document.getElementById('aud-reg-step2').classList.add('hidden');
      document.getElementById('aud-reg-step1').classList.remove('hidden');
      document.getElementById('aud-step1-pill').className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-700 text-white whitespace-nowrap';
      document.getElementById('aud-step2-pill').className = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 whitespace-nowrap';
    }

    function onAuditorRegister(e) {
      e.preventDefault();
      const err = document.getElementById('aud-step2-err');
      const fullName = document.getElementById('aud-fullname').value.trim();
      const membership = document.getElementById('aud-membership').value.trim().toUpperCase();
      const pass = document.getElementById('aud-pass').value;
      const confirm = document.getElementById('aud-confirm-pass').value;

      if (pass !== confirm) {
        err.textContent = 'Passwords do not match.';
        err.classList.remove('hidden');
        return;
      }

      const auditors = readLS(K_AUDITORS, []);
      if (auditors.some(a => a.membership.toUpperCase() === membership)) {
        err.textContent = 'An auditor with this Membership Number is already registered.';
        err.classList.remove('hidden');
        return;
      }

      err.classList.add('hidden');
      const auditor = {
        id: 'aud_' + Date.now(),
        fullName,
        photo: state.regPhoto || '',
        email: document.getElementById('aud-email').value.trim(),
        mobile: document.getElementById('aud-mobile').value.trim(),
        auditorType: document.getElementById('aud-type').value,
        membership,
        qualification: document.getElementById('aud-qualification').value.trim(),
        experience: document.getElementById('aud-experience').value.trim(),
        organization: document.getElementById('aud-org').value.trim(),
        specialization: document.getElementById('aud-spec').value.trim(),
        location: document.getElementById('aud-location').value.trim(),
        status: document.getElementById('aud-status').value,
        password: pass
      };
      auditors.push(auditor);
      writeLS(K_AUDITORS, auditors);
      startSession(auditor);
      toast('Registration successful. Welcome, ' + auditor.fullName + '!');
    }

    function onSignIn(e) {
      e.preventDefault();
      const id = document.getElementById('signin-identifier').value.trim();
      const pass = document.getElementById('signin-password').value;
      const err = document.getElementById('signin-error');

      const auditors = readLS(K_AUDITORS, []);
      if (!auditors.length) {
        err.textContent = 'No registered auditor found yet. Please switch to "Register as a New Auditor" to create your account first.';
        err.classList.remove('hidden');
        return;
      }

      const match = auditors.find(a =>
        (a.fullName.toLowerCase() === id.toLowerCase() || a.membership.toUpperCase() === id.toUpperCase()) &&
        a.password === pass
      );

      if (!match) {
        err.textContent = 'Invalid Auditor Name / Membership Number or Password.';
        err.classList.remove('hidden');
        return;
      }

      err.classList.add('hidden');
      startSession(match);
      toast('Welcome back, ' + match.fullName + '!');
    }

    function startSession(auditor) {
      state.session = auditor;
      writeLS(K_SESSION, auditor);
      state.companies = readLS(K_COMPANIES, []);

      document.getElementById('nav-auditor-name').textContent = auditor.fullName;
      document.getElementById('dash-auditor-name').textContent = auditor.fullName;
      document.getElementById('nav-membership').textContent = auditor.membership || '';

      const avatar = document.getElementById('nav-avatar');
      if (auditor.photo) {
        avatar.innerHTML = '<img src="' + auditor.photo + '" alt="Auditor" class="w-full h-full object-cover" />';
      } else {
        avatar.textContent = (auditor.fullName || 'A').charAt(0).toUpperCase();
      }

      document.getElementById('view-auth').classList.add('hidden');
      document.getElementById('app-shell').classList.remove('hidden');
      updateApiPill();
      navigate('dashboard');
    }

    function logout() {
      state.session = null;
      try { localStorage.removeItem(K_SESSION); } catch (e) {}
      document.getElementById('signin-password').value = '';
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('view-auth').classList.remove('hidden');
      switchAuthTab('signin');
    }

