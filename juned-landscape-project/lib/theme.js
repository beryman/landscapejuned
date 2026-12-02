/* Tema terang/gelap untuk shell dan semua modul (satu sumber: localStorage "jlp:theme").
   Nilai: "light" (bawaan), "dark", atau "auto" (ikut perangkat). Pilihan per perangkat, tidak disinkron.
   Dimuat di <head> sebelum CSS dipakai supaya tidak ada kilatan terang. Modul di iframe ikut berubah
   lewat event "storage" (terpicu di dokumen lain dengan asal yang sama). */
(function () {
  var K = 'jlp:theme', mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null, fns = [];
  function pref() { try { return localStorage.getItem(K) || 'light'; } catch (e) { return 'light'; } }
  function isDark() { var v = pref(); return v === 'dark' || (v === 'auto' && !!(mq && mq.matches)); }
  function apply() {
    var d = isDark(), r = document.documentElement;
    r.setAttribute('data-theme', d ? 'dark' : 'light');
    r.style.colorScheme = d ? 'dark' : 'light';
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { if (!m.dataset.light) m.dataset.light = m.content; m.content = d ? '#0c110f' : m.dataset.light; }
    fns.forEach(function (f) { try { f(d); } catch (e) {} });
  }
  apply();
  addEventListener('storage', function (e) { if (e.key === K) apply(); });
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', apply);   // meta theme-color bisa belum ada saat <head> dibaca
  window.JLPTheme = {
    get: pref,
    isDark: isDark,
    set: function (v) { try { localStorage.setItem(K, v); } catch (e) {} apply(); },
    onChange: function (f) { fns.push(f); }
  };
})();
