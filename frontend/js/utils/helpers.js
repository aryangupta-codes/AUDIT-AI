    // ---------- HELPERS ----------
    function esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function readLS(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function writeLS(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    let toastTimer = null;
    function toast(msg, type = 'success') {
      const el = document.getElementById('toast');
      if (!el) return;
      const cls = {
        success: 'bg-green-50 border-green-200 text-green-900',
        info: 'bg-blue-50 border-blue-200 text-blue-900',
        error: 'bg-red-50 border-red-200 text-red-900'
      };
      el.className = 'fixed top-5 right-5 z-[70] max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg no-print ' + (cls[type] || cls.success);
      el.textContent = msg;
      el.classList.remove('hidden');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    }

    function parseNum(val) {
      if (val === null || val === undefined || val === '') return null;
      if (typeof val === 'number') return isFinite(val) ? val : null;
      let s = String(val).trim();
      const neg = /^\(.*\)$/.test(s);
      s = s.replace(/[₹$,\s()]/g, '').replace(/Cr|Dr|CR|DR/g, '');
      if (!s || isNaN(Number(s))) return null;
      return neg ? -Math.abs(Number(s)) : Number(s);
    }

    function fmtINR(n) {
      if (n === null || n === undefined || isNaN(n)) return '—';
      return '₹ ' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function badge(text, color = 'slate') {
      const map = {
        green: 'bg-green-100 text-green-800 border-green-200',
        amber: 'bg-amber-100 text-amber-800 border-amber-200',
        red: 'bg-red-100 text-red-800 border-red-200',
        blue: 'bg-blue-100 text-blue-800 border-blue-200',
        indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        slate: 'bg-slate-100 text-slate-700 border-slate-200'
      };
      return '<span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border ' + (map[color] || map.slate) + '">' + esc(text) + '</span>';
    }

    function insufficientBox(title, reason) {
      return (
        '<div class="bg-white rounded-2xl border border-amber-200 p-5 card-shadow print-break">' +
          '<h3 class="text-sm font-bold text-slate-900">' + esc(title) + '</h3>' +
          '<p class="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">Data is insufficient to make this calculation.</p>' +
          '<p class="text-xs text-slate-500 mt-1.5">' + esc(reason) + '</p>' +
        '</div>'
      );
    }

