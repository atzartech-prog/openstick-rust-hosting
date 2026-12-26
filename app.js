(() => {
  'use strict';

  /* ========================================================================
     1. Default Config & LocalStorage Keys
     ======================================================================== */
  const STORAGE_KEYS = {
    theme: 'openstick_theme_v1',
    progress: 'openstick_progress_v1',
    config: 'openstick_config_v1',
  };

  const DEFAULT_CONFIG = {
    domain: 'app.domainku.my.id',
    sshUser: 'root',
    openstickIp: '192.168.68.1',
    appName: 'mini-host',
    port: '3000',
    tunnelName: 'openstick-tunnel',
  };

  const TOTAL_STEPS = 7;

  let userConfig = loadJson(STORAGE_KEYS.config, DEFAULT_CONFIG);
  let completedSteps = new Set(loadJson(STORAGE_KEYS.progress, []));

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      const parsed = JSON.parse(raw);
      return Array.isArray(fallback)
        ? (Array.isArray(parsed) ? parsed : fallback)
        : { ...fallback, ...parsed };
    } catch {
      return structuredClone(fallback);
    }
  }

  /* ========================================================================
     2. Toast Helper
     ======================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ========================================================================
     3. Theme Toggle (Dark / Light)
     ======================================================================== */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      /* ignore storage errors */
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      return null;
    }
  })();
  applyTheme(savedTheme || 'dark');

  themeToggle?.addEventListener('click', () => {
    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  /* ========================================================================
     4. Dynamic Config Substitution Across Entire Page
     ======================================================================== */
  function renderTemplates() {
    const replacements = {
      '{{DOMAIN}}': userConfig.domain,
      '{{SSH_USER}}': userConfig.sshUser,
      '{{OPENSTICK_IP}}': userConfig.openstickIp,
      '{{APP_NAME}}': userConfig.appName,
      '{{PORT}}': userConfig.port,
      '{{TUNNEL_NAME}}': userConfig.tunnelName,
    };

    document.querySelectorAll('code[data-tpl]').forEach((codeEl) => {
      let text = codeEl.getAttribute('data-tpl') || '';
      for (const [token, value] of Object.entries(replacements)) {
        text = text.split(token).join(value);
      }
      codeEl.textContent = text;
    });

    document.querySelectorAll('.cfg-domain').forEach((el) => (el.textContent = userConfig.domain));
    document.querySelectorAll('.cfg-ssh').forEach((el) => (el.textContent = `${userConfig.sshUser}@${userConfig.openstickIp}`));
    document.querySelectorAll('.cfg-port').forEach((el) => (el.textContent = userConfig.port));
    document.querySelectorAll('.cfg-app').forEach((el) => (el.textContent = userConfig.appName));
    document.querySelectorAll('.cfg-tunnel').forEach((el) => (el.textContent = userConfig.tunnelName));

    // Re-render active architecture node if it displays dynamic values
    const activeNode = document.querySelector('.arch-node.active')?.dataset.node || 'visitor';
    renderArchDetail(activeNode);
  }

  /* ========================================================================
     5. Config Modal Controls
     ======================================================================== */
  const configModal = document.getElementById('configModal');
  const configModalBtn = document.getElementById('configModalBtn');
  const closeConfigModal = document.getElementById('closeConfigModal');
  const configForm = document.getElementById('configForm');
  const resetConfigBtn = document.getElementById('resetConfigBtn');

  function openConfigModal() {
    document.getElementById('cfgDomain').value = userConfig.domain;
    document.getElementById('cfgSshUser').value = userConfig.sshUser;
    document.getElementById('cfgIp').value = userConfig.openstickIp;
    document.getElementById('cfgAppName').value = userConfig.appName;
    document.getElementById('cfgPort').value = userConfig.port;
    document.getElementById('cfgTunnel').value = userConfig.tunnelName;
    configModal.classList.remove('hidden');
    document.getElementById('cfgDomain').focus();
  }

  function hideConfigModal() {
    configModal.classList.add('hidden');
  }

  configModalBtn?.addEventListener('click', openConfigModal);
  closeConfigModal?.addEventListener('click', hideConfigModal);
  configModal?.addEventListener('click', (e) => {
    if (e.target === configModal) hideConfigModal();
  });

  configForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    userConfig = {
      domain: document.getElementById('cfgDomain').value.trim() || DEFAULT_CONFIG.domain,
      sshUser: document.getElementById('cfgSshUser').value.trim() || DEFAULT_CONFIG.sshUser,
      openstickIp: document.getElementById('cfgIp').value.trim() || DEFAULT_CONFIG.openstickIp,
      appName: document.getElementById('cfgAppName').value.trim() || DEFAULT_CONFIG.appName,
      port: String(document.getElementById('cfgPort').value).trim() || DEFAULT_CONFIG.port,
      tunnelName: document.getElementById('cfgTunnel').value.trim() || DEFAULT_CONFIG.tunnelName,
    };
    try {
      localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(userConfig));
    } catch {
      /* ignore */
    }
    renderTemplates();
    hideConfigModal();
    showToast('✅ Semua perintah di tutorial sudah disesuaikan!');
  });

  resetConfigBtn?.addEventListener('click', () => {
    userConfig = { ...DEFAULT_CONFIG };
    try {
      localStorage.removeItem(STORAGE_KEYS.config);
    } catch {
      /* ignore */
    }
    renderTemplates();
    hideConfigModal();
    showToast('↺ Konfigurasi dikembalikan ke default.');
  });

  /* ========================================================================
     6. Interactive Architecture Diagram Explorer
     ======================================================================== */
  const archDetailCard = document.getElementById('archDetailCard');

  function getArchNodes() {
    return {
      visitor: {
        title: '🌍 Pengunjung (Browser / API Client)',
        tag: 'HTTPS · TLS 1.3',
        desc: `Pengguna membuka https://${userConfig.domain} dari HP atau laptop di mana saja di dunia. Pengunjung melihat sertifikat SSL HTTPS resmi dan tidak pernah mengetahui IP rumah/modem OpenStick kamu.`,
        bullets: [
          'Kecepatan akses cepat karena diterminasi oleh data center Cloudflare terdekat (termasuk PoP Jakarta/Singapura).',
          'Mendukung HTTP/2 & HTTP/3 otomatis dari edge Cloudflare.',
        ],
      },
      cloudflare: {
        title: '☁️ Cloudflare Edge (DNS, SSL, CDN, WAF)',
        tag: 'Biaya: Rp0 / Gratis',
        desc: `Domain murah kamu (${userConfig.domain}) diarahkan Nameserver-nya ke Cloudflare Free Plan. Cloudflare mengurus DNS CNAME tunnel, enkripsi SSL/TLS gratis, caching file statis, dan mitigasi DDoS otomatis.`,
        bullets: [
          'Beban request file statis (CSS, JS, gambar) ditahan oleh CDN Cloudflare sehingga CPU OpenStick tetap adem.',
          'IP asli koneksi internet rumah/SIM card 4G kamu sepenuhnya tersembunyi.',
        ],
      },
      tunnel: {
        title: '🚇 Cloudflare Tunnel (cloudflared ARM64)',
        tag: 'RAM: ~20–30 MB · Anti-CGNAT',
        desc: `Daemon ringan cloudflared berjalan di dalam OpenStick dan membuka koneksi keluar (outbound) terenkripsi menuju server Cloudflare. Tidak perlu IP Publik, tidak perlu DDNS, dan tidak perlu buka port di router!`,
        bullets: [
          'Tembus CGNAT IndiHome, Biznet, MyRepublic, maupun jaringan seluler 4G Telkomsel/XL/Indosat/By.U.',
          'Meneruskan trafik domain secara aman langsung ke http://127.0.0.1:' + userConfig.port + '.',
        ],
      },
      rust: {
        title: `🦀 Aplikasi Web Rust (${userConfig.appName})`,
        tag: 'RAM: ~6–12 MB · Binary ~4 MB',
        desc: 'Ditulis memakai Rust + Axum + Tokio, lalu di-cross-compile ke binary statis ARM64 (aarch64-unknown-linux-musl). Tanpa garbage collector, tanpa interpreter berat, dan start-up kurang dari 0.1 detik.',
        bullets: [
          `Hanya listen di 127.0.0.1:${userConfig.port} (loopback lokal), sehingga aman dari akses langsung jaringan luar.`,
          'Dikelola oleh systemd dengan MemoryMax=128M dan auto-restart otomatis.',
        ],
      },
      sqlite: {
        title: '🗄️ Database SQLite (WAL Mode)',
        tag: 'Zero Daemon · 1 File .db',
        desc: 'Seluruh data tersimpan rapi dalam 1 file (/opt/' + userConfig.appName + '/data/app.db). Tidak butuh server database terpisah seperti MySQL/PostgreSQL yang menyedot ratusan MB RAM.',
        bullets: [
          'PRAGMA journal_mode=WAL memungkinkan banyak pembacaan bersamaan tanpa blocking penulisan.',
          'Backup harian sangat mudah cukup 1 perintah sqlite3 .backup dan dikompresi gzip.',
        ],
      },
    };
  }

  function renderArchDetail(nodeKey) {
    const data = getArchNodes()[nodeKey];
    if (!data || !archDetailCard) return;

    archDetailCard.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'arch-detail-head';

    const h3 = document.createElement('h3');
    h3.textContent = data.title;

    const tag = document.createElement('span');
    tag.className = 'arch-tag';
    tag.textContent = data.tag;

    head.append(h3, tag);

    const p = document.createElement('p');
    p.textContent = data.desc;

    const ul = document.createElement('ul');
    ul.className = 'check-list';
    data.bullets.forEach((b) => {
      const li = document.createElement('li');
      li.textContent = b;
      ul.appendChild(li);
    });

    archDetailCard.append(head, p, ul);
  }

  document.querySelectorAll('.arch-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.arch-node').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderArchDetail(btn.dataset.node);
    });
  });

  /* ========================================================================
     7. Interactive Cost & Power Calculator (OpenStick vs VPS)
     ======================================================================== */
  const calcInputs = {
    hardware: document.getElementById('calcHardware'),
    watt: document.getElementById('calcWatt'),
    tariff: document.getElementById('calcTariff'),
    domain: document.getElementById('calcDomain'),
    vps: document.getElementById('calcVps'),
  };

  const idrFmt = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  });

  function updateCalculator() {
    if (!calcInputs.hardware) return;

    const hardware = Number(calcInputs.hardware.value);
    const watt = Number(calcInputs.watt.value);
    const tariff = Number(calcInputs.tariff.value);
    const domain = Number(calcInputs.domain.value);
    const vpsMonth = Number(calcInputs.vps.value);

    // Update slider labels
    document.getElementById('valHardware').textContent = idrFmt.format(hardware);
    document.getElementById('valWatt').textContent = `${watt.toFixed(1)} Watt`;
    document.getElementById('valTariff').textContent = idrFmt.format(tariff);
    document.getElementById('valDomain').textContent = idrFmt.format(domain);
    document.getElementById('valVps').textContent = idrFmt.format(vpsMonth);

    // Power math: 24 hours * 30 days = 720 hours / month
    const kwhMonth = (watt * 720) / 1000;
    const powerMonth = kwhMonth * tariff;
    const powerYear = powerMonth * 12;

    const osYear1 = hardware + powerYear + domain;
    const vpsYear1 = vpsMonth * 12 + domain;

    const osYear3 = hardware + powerYear * 3 + domain * 3;
    const vpsYear3 = vpsMonth * 36 + domain * 3;

    const save1 = Math.max(0, vpsYear1 - osYear1);
    const save3 = Math.max(0, vpsYear3 - osYear3);

    const monthlyDelta = vpsMonth - powerMonth;
    const bepMonths = monthlyDelta > 0 ? hardware / monthlyDelta : Infinity;

    document.getElementById('resPowerMonth').textContent = idrFmt.format(Math.round(powerMonth));
    document.getElementById('resKwhMonth').textContent = `${kwhMonth.toFixed(2)} kWh / bulan`;
    document.getElementById('resBep').textContent =
      Number.isFinite(bepMonths) ? `${bepMonths.toFixed(1)} Bulan` : 'N/A';

    document.getElementById('resOsYear1').textContent = idrFmt.format(Math.round(osYear1));
    document.getElementById('resVpsYear1').textContent = idrFmt.format(Math.round(vpsYear1));

    document.getElementById('resSave1').textContent = idrFmt.format(Math.round(save1));
    document.getElementById('resSave3').textContent = idrFmt.format(Math.round(save3));

    const maxBar = Math.max(osYear1, vpsYear1, 1);
    document.getElementById('barOs1').style.width = `${Math.max(6, (osYear1 / maxBar) * 100)}%`;
    document.getElementById('barVps1').style.width = `${Math.max(6, (vpsYear1 / maxBar) * 100)}%`;
  }

  Object.values(calcInputs).forEach((el) => el?.addEventListener('input', updateCalculator));
  updateCalculator();

  /* ========================================================================
     8. Progress Tracker Checklist
     ======================================================================== */
  const progressPct = document.getElementById('progressPct');
  const progressFill = document.getElementById('progressFill');
  const progressCount = document.getElementById('progressCount');
  const resetProgressBtn = document.getElementById('resetProgressBtn');

  function syncProgressUI() {
    const count = completedSteps.size;
    const pct = Math.round((count / TOTAL_STEPS) * 100);

    if (progressPct) progressPct.textContent = `${pct}%`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressCount) progressCount.textContent = `${count} / ${TOTAL_STEPS} tahap selesai`;

    document.querySelectorAll('.step-check').forEach((cb) => {
      cb.checked = completedSteps.has(cb.dataset.step);
    });

    document.querySelectorAll('.toc-link[data-step]').forEach((link) => {
      link.classList.toggle('completed', completedSteps.has(link.dataset.step));
    });
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify([...completedSteps]));
    } catch {
      /* ignore */
    }
  }

  document.querySelectorAll('.step-check').forEach((cb) => {
    cb.addEventListener('change', () => {
      const step = cb.dataset.step;
      if (cb.checked) {
        completedSteps.add(step);
        if (completedSteps.size === TOTAL_STEPS) {
          showToast('🎉 Mantap! Semua 7 tahap OpenStick Rust Hosting selesai!');
        }
      } else {
        completedSteps.delete(step);
      }
      saveProgress();
      syncProgressUI();
    });
  });

  resetProgressBtn?.addEventListener('click', () => {
    completedSteps.clear();
    saveProgress();
    syncProgressUI();
    showToast('↺ Progres checklist di-reset.');
  });

  syncProgressUI();

  /* ========================================================================
     9. Tabs Controller
     ======================================================================== */
  document.querySelectorAll('.tabs').forEach((tabGroup) => {
    const buttons = tabGroup.querySelectorAll('.tab-btn');
    const panels = tabGroup.querySelectorAll('.tab-panel');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });
  });

  /* ========================================================================
     10. Copy Code Buttons
     ======================================================================== */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const codeEl = btn.closest('.code-block')?.querySelector('pre code');
      if (!codeEl) return;
      const text = codeEl.textContent || '';

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      const prev = btn.textContent;
      btn.textContent = '✓ Tersalin';
      btn.classList.add('copied');
      showToast('📋 Kode berhasil disalin ke clipboard.');
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1700);
    });
  });

  /* ========================================================================
     11. Search Filter & Keyboard Shortcuts
     ======================================================================== */
  const searchInput = document.getElementById('searchInput');
  const searchStatus = document.getElementById('searchStatus');
  const searchStatusText = document.getElementById('searchStatusText');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const sections = [...document.querySelectorAll('main .section')];

  function runSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      sections.forEach((s) => s.classList.remove('hidden'));
      searchStatus?.classList.add('hidden');
      return;
    }

    let matches = 0;
    sections.forEach((sec) => {
      const haystack = `${sec.dataset.searchable || ''} ${sec.textContent || ''}`.toLowerCase();
      const hit = haystack.includes(q);
      sec.classList.toggle('hidden', !hit);
      if (hit) matches++;
    });

    if (searchStatus && searchStatusText) {
      searchStatus.classList.remove('hidden');
      searchStatusText.textContent = matches > 0
        ? `Menampilkan ${matches} bagian yang cocok untuk "${query.trim()}".`
        : `Tidak ditemukan bagian yang cocok untuk "${query.trim()}".`;
    }
  }

  searchInput?.addEventListener('input', (e) => runSearch(e.target.value));
  clearSearchBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    runSearch('');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === 'Escape') {
      if (!configModal?.classList.contains('hidden')) {
        hideConfigModal();
      } else if (document.activeElement === searchInput) {
        searchInput.value = '';
        runSearch('');
        searchInput.blur();
      }
    }
  });

  /* ========================================================================
     12. Mobile Sidebar Drawer & Scroll-Spy TOC
     ======================================================================== */
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const menuToggle = document.getElementById('menuToggle');
  const tocLinks = [...document.querySelectorAll('.toc-link')];

  function closeDrawer() {
    sidebar?.classList.remove('open');
    sidebarBackdrop?.classList.remove('open');
  }

  menuToggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
    sidebarBackdrop?.classList.toggle('open');
  });

  sidebarBackdrop?.addEventListener('click', closeDrawer);
  tocLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((l) => l.classList.toggle('active', l.dataset.section === id));
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Initial render
  renderTemplates();
})();
