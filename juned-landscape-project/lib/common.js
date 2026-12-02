/* Juned Landscape Project - helper bersama untuk modul (Proyek, Tanaman). */
(function () {
  'use strict';
  var JLP = window.JLP = window.JLP || {};
  var inFrame = false;
  try { inFrame = window.parent !== window; } catch (_) { inFrame = true; }
  JLP.embed = inFrame || /[?&]embed=1/.test(location.search);
  if (JLP.embed) document.documentElement.classList.add('embed');

  JLP.shell = function () { try { return window.parent !== window ? (window.parent.JLPShell || null) : null; } catch (_) { return null; } };

  JLP.isStandalone = function () {
    try { return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; } catch (_) { return false; }
  };

  // Simpan/bagikan file. Di PWA iOS (layar utama) unduhan blob sering gagal -> pakai lembar Bagikan.
  JLP.saveBlob = async function (blob, filename) {
    try {
      if (JLP.isStandalone() && navigator.canShare) {
        var f = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
        if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: filename }); return true; }
      }
    } catch (e) { if (e && e.name === 'AbortError') return false; }
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return true;
  };

  var xlsxP = null;
  JLP.loadXLSX = function () {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (xlsxP) return xlsxP;
    xlsxP = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = '../lib/xlsx.full.min.js';
      s.onload = function () { res(window.XLSX); };
      s.onerror = function () { xlsxP = null; rej(new Error('Pustaka Excel gagal dimuat')); };
      document.head.appendChild(s);
    });
    return xlsxP;
  };

  // Bantuan lapangan untuk Survei (Flutter memanggil lewat js_interop). Semua mengembalikan null bila tidak tersedia atau gagal.
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  JLP.canDictate = !!SR;
  JLP.dictate = function () {
    return new Promise(function (ok) {
      if (!SR) return ok(null);
      try { if (rec) rec.abort(); } catch (_) {}
      var r = rec = new SR(), text = null;
      r.lang = "id-ID"; r.interimResults = false; r.continuous = false; r.maxAlternatives = 1;
      r.onresult = function (e) { text = Array.prototype.map.call(e.results, function (x) { return x[0].transcript; }).join(" ").trim() || null; };
      r.onerror = function () { text = null; };
      r.onend = function () { if (rec === r) rec = null; ok(text); };
      try { r.start(); } catch (_) { rec = null; ok(null); }
    });
  };
  JLP.dictateStop = function () { try { if (rec) rec.stop(); } catch (_) {} };
  JLP.canLocate = !!navigator.geolocation;
  JLP.locate = function () {
    return new Promise(function (ok) {
      if (!navigator.geolocation) return ok(null);
      navigator.geolocation.getCurrentPosition(function (p) { ok([p.coords.latitude, p.coords.longitude]); }, function () { ok(null); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
    });
  };
  JLP.openUrl = function (u) { if (/^https:\/\//.test(u)) window.open(u, "_blank", "noopener"); };
  JLP.flush = function () { return window.KV ? KV.flush() : Promise.resolve(); };
  JLP.markReady = function () {
    window.__jlpReady = true;
    try { var sh = JLP.shell(); if (sh && sh.moduleReady) sh.moduleReady(window); } catch (_) {}
  };


  // Beritahu shell bila data berubah (untuk sinkron antar perangkat)
  (function () {
    if (!JLP.embed) return;
    function sig(k) { try { var sh = JLP.shell(); if (sh && sh.localChanged) sh.localChanged(k); } catch (_) {} }
    if (window.KV) KV.onWrite = function (k) { sig(k); };
    if (window.IDBObjectStore) {
      ['put', 'add', 'delete', 'clear'].forEach(function (m) {
        var o = IDBObjectStore.prototype[m];
        IDBObjectStore.prototype[m] = function () { if (this.name !== 'kv' && this.name !== 'settings') sig('fin'); return o.apply(this, arguments); };
      });
    }
  })();

  document.addEventListener('visibilitychange', function () { if (document.hidden) JLP.flush(); });
  window.addEventListener('pagehide', function () { JLP.flush(); });
})();
