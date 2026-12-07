(function () {
  'use strict';

  // 1. DOMAIN LOCK: Ganti dengan domain Vercel / Cloudflare Pages / custom domain Anda
  const ALLOWED_HOSTS = [
    'localhost',
    '127.0.0.1',
    '.vercel.app',
    '.pages.dev'
    // Tambahkan domain kustom Anda di sini, misal: 'fortcodes.pages.dev'
  ];

  const currentHost = window.location.hostname.toLowerCase();
  const isAllowedHost = ALLOWED_HOSTS.some(
    (domain) => currentHost === domain || currentHost.endsWith(domain)
  );

  if (!isAllowedHost) {
    document.body.innerHTML = '';
    return;
  }

  // 2. ANTI-INSPECT & SHORTCUT BLOCKER
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    if (
      key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['I', 'J', 'C', 'K'].includes(key)) ||
      (e.metaKey && e.altKey && ['I', 'J', 'C'].includes(key)) ||
      (e.ctrlKey && ['U', 'S', 'P'].includes(key)) ||
      (e.metaKey && ['U', 'S', 'P'].includes(key))
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  });

  // 3. INJECT CONTENT LOCKER SECARA DINAMIS (Tidak terlihat di View-Source HTML)
  window.UPHmA_fsh_xHOoFc = { it: 4644988, key: 'dc33d' };
  const lockerScript = document.createElement('script');
  lockerScript.src = atob('aHR0cHM6Ly9kMWNoYnU0c2ZvMnhodS5jbG91ZGZyb250Lm5ldC9jMjBjNjU1Lmpz');
  lockerScript.async = true;
  document.head.appendChild(lockerScript);

  // 4. LOGIKA UTAMA ITEM SHOP
  const SHOP_API_URL = atob('aHR0cHM6Ly9mb3J0bml0ZS1hcGkuY29tL3YyL3Nob3A=');
  const itemsGrid = document.getElementById('itemsGrid');
  const loader = document.getElementById('loader');
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');

  const PRIORITY_KEYWORDS = ['drake', 'miku', 'doki doki', 'one piece'];

  const CUSTOM_ITEMS = [
    {
      id: 'custom-bundle-1',
      name: 'Pirate shop token',
      bundleName: 'Pirate shop token',
      typeValue: 'bundle',
      typeLabel: 'Bundle',
      rarityValue: 'legendary',
      rarityLabel: 'Legendary',
      image: 'https://fortcodes.pages.dev/assets/shop/pirate-shop-token-username.png',
      priorityScore: 10,
      isPriority: true
    }
  ];

  let allShopItems = [];
  let currentFilter = 'priority';
  let selectedItem = null;

  function getPriorityScore(text) {
    const lower = (text || '').toLowerCase();
    for (let i = 0; i < PRIORITY_KEYWORDS.length; i++) {
      if (lower.includes(PRIORITY_KEYWORDS[i])) {
        return PRIORITY_KEYWORDS.length - i;
      }
    }
    return 0;
  }

  function extractEntriesToItems(entries) {
    const extracted = [];
    const seenIds = new Set();

    entries.forEach((entry) => {
      const bundleName = entry.bundle?.name || '';
      const bundleImage = entry.bundle?.image || '';
      const brItems = entry.brItems || [];
      const tracks = entry.tracks || [];
      const instruments = entry.instruments || [];
      const combinedSubList = [...brItems, ...tracks, ...instruments];

      if (entry.bundle && bundleName) {
        const img =
          bundleImage ||
          brItems[0]?.images?.featured ||
          brItems[0]?.images?.icon ||
          brItems[0]?.images?.smallIcon ||
          '';
        const searchBlob = `${bundleName} ${brItems.map((x) => x.name).join(' ')}`;
        const pScore = getPriorityScore(searchBlob);
        const uniqueKey = `bundle-${bundleName}-${img}`;

        if (img && !seenIds.has(uniqueKey)) {
          seenIds.add(uniqueKey);
          extracted.push({
            id: uniqueKey,
            name: bundleName,
            bundleName: `Featured Bundle (${combinedSubList.length} Items)`,
            typeValue: 'bundle',
            typeLabel: 'Bundle',
            rarityValue: brItems[0]?.rarity?.value || 'epic',
            rarityLabel: brItems[0]?.rarity?.displayValue || 'Bundle',
            image: img,
            priorityScore: pScore,
            isPriority: pScore > 0
          });
        }
      }

      combinedSubList.forEach((item) => {
        const img = item.images?.icon || item.images?.smallIcon || item.albumArt || '';
        const name = item.name || item.title || '';
        if (!img || !name) return;

        const searchBlob = `${name} ${bundleName} ${item.description || ''}`;
        const pScore = getPriorityScore(searchBlob);
        const key = item.id || `${name}-${img}`;

        if (!seenIds.has(key)) {
          seenIds.add(key);
          extracted.push({
            id: key,
            name,
            bundleName: bundleName ? `In: ${bundleName}` : '',
            typeValue: (item.type?.value || 'item').toLowerCase(),
            typeLabel: item.type?.displayValue || 'Shop Item',
            rarityValue: item.rarity?.value || 'rare',
            rarityLabel: item.rarity?.displayValue || 'Shop',
            image: img,
            priorityScore: pScore,
            isPriority: pScore > 0
          });
        }
      });
    });

    return extracted;
  }

  function sortShopItems(list) {
    return list.sort((a, b) => {
      if ((b.priorityScore || 0) !== (a.priorityScore || 0)) {
        return (b.priorityScore || 0) - (a.priorityScore || 0);
      }
      if (a.typeValue === 'bundle' && b.typeValue !== 'bundle') return -1;
      if (a.typeValue !== 'bundle' && b.typeValue === 'bundle') return 1;
      return 0;
    });
  }

  async function loadFortniteShop() {
    try {
      const res = await fetch(SHOP_API_URL);
      const json = await res.json();
      const entries = json?.data?.entries || [];

      const apiItems = extractEntriesToItems(entries);
      allShopItems = sortShopItems([...CUSTOM_ITEMS, ...apiItems]);

      loader.style.display = 'none';

      const hasAnyPriority = allShopItems.some((item) => item.isPriority);
      if (!hasAnyPriority && currentFilter === 'priority') {
        currentFilter = 'all';
        filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.type === 'all'));
      }

      renderItems();
    } catch (err) {
      allShopItems = sortShopItems([...CUSTOM_ITEMS]);
      loader.style.display = 'none';
      renderItems();
    }
  }

  function getRarityClass(rarityValue) {
    const val = (rarityValue || '').toLowerCase();
    if (val.includes('legendary')) return 'rarity-legendary';
    if (val.includes('epic')) return 'rarity-epic';
    if (val.includes('rare')) return 'rarity-rare';
    if (val.includes('uncommon')) return 'rarity-uncommon';
    if (val.includes('marvel')) return 'rarity-marvel';
    return 'rarity-icon';
  }

  function renderItems() {
    const keyword = searchInput.value.toLowerCase().trim();
    itemsGrid.innerHTML = '';

    const filtered = allShopItems.filter((item) => {
      const matchSearch =
        !keyword ||
        item.name.toLowerCase().includes(keyword) ||
        item.bundleName.toLowerCase().includes(keyword);

      if (!matchSearch) return false;

      if (currentFilter === 'priority') {
        return keyword ? true : item.isPriority;
      }
      if (currentFilter === 'all') return true;
      return item.typeValue === currentFilter;
    });

    if (filtered.length === 0) {
      itemsGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding: 36px 16px; color:#94a3b8;">
          <p style="margin-bottom:12px;">No matching items found in the current view.</p>
          <button type="button" class="filter-btn active" id="resetAllBtn">Show All Shop Items</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetAllBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentFilter = 'all';
          searchInput.value = '';
          filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.type === 'all'));
          renderItems();
        });
      }
      return;
    }

    filtered.forEach((item) => {
      const isBundle = item.typeValue === 'bundle';
      const rarityClass = getRarityClass(item.rarityValue);
      const card = document.createElement('div');
      card.className = `item-card ${rarityClass} ${isBundle ? 'is-bundle' : ''} ${
        item.isPriority ? 'is-priority' : ''
      }`;

      card.innerHTML = `
        <span class="item-rarity-tag">${item.rarityLabel}</span>
        ${item.isPriority ? '<span class="priority-ribbon">★ Priority</span>' : ''}
        <div class="item-img-wrap">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="item-info">
          <div class="item-text-group">
            <div class="item-sub">${item.bundleName || item.typeLabel}</div>
            <div class="item-name" title="${item.name}">${item.name}</div>
          </div>
          <button class="btn-select">Select</button>
        </div>
      `;

      card.addEventListener('click', () => openModal(item));
      itemsGrid.appendChild(card);
    });
  }

  searchInput.addEventListener('input', renderItems);
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.type;
      renderItems();
    });
  });

  // Modal Logic
  const modal = document.getElementById('claimModal');
  const closeModal = document.getElementById('closeModal');
  const stepForm = document.getElementById('stepForm');
  const stepProgress = document.getElementById('stepProgress');
  const stepFinal = document.getElementById('stepFinal');
  const progressFill = document.getElementById('progressFill');
  const statusLabel = document.getElementById('statusLabel');

  function openModal(item) {
    selectedItem = item;
    document.getElementById('modalImg').src = item.image;
    document.getElementById('modalItemName').textContent = item.name;
    document.getElementById('modalBundleTag').textContent = item.bundleName || item.typeLabel;

    stepForm.style.display = 'block';
    stepProgress.style.display = 'none';
    stepFinal.style.display = 'none';
    progressFill.style.width = '0%';
    modal.classList.add('open');
  }

  closeModal.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  document.querySelectorAll('.plat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });

  document.getElementById('startProcessBtn').addEventListener('click', () => {
    const username = document.getElementById('epicUser').value.trim();
    if (!username) {
      document.getElementById('epicUser').focus();
      return;
    }

    stepForm.style.display = 'none';
    stepProgress.style.display = 'block';

    const steps = [
      { pct: 30, text: `Locating user "${username}"...` },
      { pct: 65, text: `Preparing ${selectedItem.name}...` },
      { pct: 90, text: 'Verifying Item Shop eligibility...' },
      { pct: 100, text: 'Verification required!' }
    ];

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < steps.length) {
        progressFill.style.width = steps[idx].pct + '%';
        statusLabel.textContent = steps[idx].text;
        idx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          stepProgress.style.display = 'none';
          stepFinal.style.display = 'block';
          document.getElementById('finalItemTag').textContent = selectedItem.name;
          document.getElementById('finalUserTag').textContent = username;
        }, 400);
      }
    }, 750);
  });

  // Trigger Content Locker
  document.getElementById('verifyActionBtn').addEventListener('click', () => {
    if (typeof window._iI === 'function') {
      window._iI();
    } else if (typeof window.openLocker === 'function') {
      window.openLocker();
    } else if (typeof window.showLocker === 'function') {
      window.showLocker();
    } else if (typeof window.CPABuildLock === 'function') {
      window.CPABuildLock();
    } else if (typeof window.og_load === 'function') {
      window.og_load();
    }
  });

  loadFortniteShop();
})();
