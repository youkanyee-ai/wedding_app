/**
 * Wedding Gift & Expense Management - Frontend Logic (js/app.js)
 */

// Active Google Apps Script Web App API URL
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbxMOBYHLId-pwQnV45Ch-RUEJ1OH_zMp2BW2qDb8fdsDy13bTwqXcPs6uiJQlP8rmzO/exec';

// Auto-migrate if user has the legacy API URL stored
let activeApiUrl = localStorage.getItem('wedding_app_api_url');
if (!activeApiUrl || activeApiUrl.includes('AKfycbwP4DvJEyBDOX3qMZsd-p-LSHDml65wwFMm5CS3yq4s6EwvdNjhaRp-t2mF7DgwNxmT')) {
  activeApiUrl = DEFAULT_API_URL;
  localStorage.setItem('wedding_app_api_url', DEFAULT_API_URL);
}

// Global Application State
const state = {
  apiUrl: activeApiUrl,
  user: JSON.parse(localStorage.getItem('wedding_user_session') || 'null'),
  gifts: [],
  expenses: [],
  locations: [],
  invitations: JSON.parse(localStorage.getItem('wedding_invitations') || '[]'),
  expenseCategories: [
    'ថ្លៃម្ហូបការ',
    'ថ្លៃរោងការ & តុ កៅអី',
    'ថ្លៃសំអាងការ & សម្លៀកបំពាក់',
    'ថ្លៃថតរូប & វីដេអូ',
    'ថ្លៃភ្លេងការ & ធុងបាស',
    'ថ្លៃភេសជ្ជៈ & ស្រាបៀរ',
    'ថ្លៃផ្លែឈើ & នំចំណី',
    'ថ្លៃផ្កាស្រស់ & ដេគ័រ',
    'ថ្លៃអាចារ្យ & ព្រះសង្ឃ',
    'ថ្លៃសំបុត្រការ',
    'ថ្លៃទីតាំង & សណ្ឋាគារ',
    'ចំណាយផ្សេងៗ'
  ],
  currentView: 'dashboard',
  editingGiftId: null,
  editingExpenseId: null,
  editingInvitationId: null,
  activeLocationTypeToAdd: 'Province',
  invPage: 1,
  invPageSize: 15,
  giftPage: 1,
  giftPageSize: 15
};

// Seed Cambodian Administrative Data (Default fallback for seamless offline/initial cascading)
const SEED_LOCATIONS = [
  // Provinces
  { id: 'PROV_01', parent_id: '', name_kh: 'រាជធានីភ្នំពេញ', type: 'Province' },
  { id: 'PROV_02', parent_id: '', name_kh: 'ពោធិ៍សាត់', type: 'Province' },
  { id: 'PROV_03', parent_id: '', name_kh: 'បាត់ដំបង', type: 'Province' },
  { id: 'PROV_04', parent_id: '', name_kh: 'សៀមរាប', type: 'Province' },
  { id: 'PROV_05', parent_id: '', name_kh: 'កណ្តាល', type: 'Province' },
  { id: 'PROV_06', parent_id: '', name_kh: 'កំពង់ចាម', type: 'Province' },
  { id: 'PROV_07', parent_id: '', name_kh: 'កំពង់ធំ', type: 'Province' },
  { id: 'PROV_08', parent_id: '', name_kh: 'កំពង់ឆ្នាំង', type: 'Province' },
  { id: 'PROV_09', parent_id: '', name_kh: 'កំពង់ស្ពឺ', type: 'Province' },
  { id: 'PROV_10', parent_id: '', name_kh: 'តាកែវ', type: 'Province' },
  { id: 'PROV_11', parent_id: '', name_kh: 'កំពត', type: 'Province' },
  { id: 'PROV_12', parent_id: '', name_kh: 'កែប', type: 'Province' },
  { id: 'PROV_13', parent_id: '', name_kh: 'ព្រះសីហនុ', type: 'Province' },
  { id: 'PROV_14', parent_id: '', name_kh: 'កោះកុង', type: 'Province' },
  { id: 'PROV_15', parent_id: '', name_kh: 'ព្រៃវែង', type: 'Province' },
  { id: 'PROV_16', parent_id: '', name_kh: 'ស្វាយរៀង', type: 'Province' },
  { id: 'PROV_17', parent_id: '', name_kh: 'បន្ទាយមានជ័យ', type: 'Province' },
  { id: 'PROV_18', parent_id: '', name_kh: 'ឧត្តរមានជ័យ', type: 'Province' },
  { id: 'PROV_19', parent_id: '', name_kh: 'ព្រះវិហារ', type: 'Province' },
  { id: 'PROV_20', parent_id: '', name_kh: 'ស្ទឹងត្រែង', type: 'Province' },
  { id: 'PROV_21', parent_id: '', name_kh: 'ក្រចេះ', type: 'Province' },
  { id: 'PROV_22', parent_id: '', name_kh: 'រតនគិរី', type: 'Province' },
  { id: 'PROV_23', parent_id: '', name_kh: 'មណ្ឌលគិរី', type: 'Province' },
  { id: 'PROV_24', parent_id: '', name_kh: 'ប៉ៃលិន', type: 'Province' },
  { id: 'PROV_25', parent_id: '', name_kh: 'ត្បូងឃ្មុំ', type: 'Province' },

  // Districts for Pursat (ពោធិ៍សាត់)
  { id: 'DIST_02_01', parent_id: 'PROV_02', name_kh: 'ក្រុងពោធិ៍សាត់', type: 'District' },
  { id: 'DIST_02_02', parent_id: 'PROV_02', name_kh: 'បាកាន', type: 'District' },
  { id: 'DIST_02_03', parent_id: 'PROV_02', name_kh: 'ក្រគរ', type: 'District' },
  { id: 'DIST_02_04', parent_id: 'PROV_02', name_kh: 'ភ្នំក្រវាញ', type: 'District' },
  { id: 'DIST_02_05', parent_id: 'PROV_02', name_kh: 'វាលវែង', type: 'District' },
  { id: 'DIST_02_06', parent_id: 'PROV_02', name_kh: 'តាលោសែនជ័យ', type: 'District' },

  // Districts for Phnom Penh (រាជធានីភ្នំពេញ)
  { id: 'DIST_01_01', parent_id: 'PROV_01', name_kh: 'ដូនពេញ', type: 'District' },
  { id: 'DIST_01_02', parent_id: 'PROV_01', name_kh: 'ចំការមន', type: 'District' },
  { id: 'DIST_01_03', parent_id: 'PROV_01', name_kh: 'ទួលគោក', type: 'District' },
  { id: 'DIST_01_04', parent_id: 'PROV_01', name_kh: '៧មករា', type: 'District' },
  { id: 'DIST_01_05', parent_id: 'PROV_01', name_kh: 'សែនសុខ', type: 'District' },
  { id: 'DIST_01_06', parent_id: 'PROV_01', name_kh: 'មានជ័យ', type: 'District' },
  { id: 'DIST_01_07', parent_id: 'PROV_01', name_kh: 'ច្បារអំពៅ', type: 'District' },
  { id: 'DIST_01_08', parent_id: 'PROV_01', name_kh: 'ឫស្សីកែវ', type: 'District' },

  // Communes for Bakan (បាកាន - ពោធិ៍សាត់)
  { id: 'COM_02_02_01', parent_id: 'DIST_02_02', name_kh: 'ត្រពាំងជង', type: 'Commune' },
  { id: 'COM_02_02_02', parent_id: 'DIST_02_02', name_kh: 'បឹងបត់កណ្តោល', type: 'Commune' },
  { id: 'COM_02_02_03', parent_id: 'DIST_02_02', name_kh: 'រំលេច', type: 'Commune' },
  { id: 'COM_02_02_04', parent_id: 'DIST_02_02', name_kh: 'ស្វាយដូនកែវ', type: 'Commune' },

  // Villages for Trapeang Chong (ត្រពាំងជង)
  { id: 'VIL_01', parent_id: 'COM_02_02_01', name_kh: 'ភូមិត្រពាំងជង', type: 'Village' },
  { id: 'VIL_02', parent_id: 'COM_02_02_01', name_kh: 'ភូមិកោះវត្ត', type: 'Village' },
  { id: 'VIL_03', parent_id: 'COM_02_02_01', name_kh: 'ភូមិព្រៃក្តី', type: 'Village' }
];

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  loadSavedCategories();
  initLocations();
  initEventListeners();
  loadSavedAvatar();
  renderGiftQuickLocations();
  checkAuth();
}

function initLocations() {
  const savedLocations = localStorage.getItem('wedding_custom_locations');
  if (savedLocations) {
    try {
      const parsed = JSON.parse(savedLocations);
      state.locations = [...SEED_LOCATIONS, ...parsed];
    } catch (e) {
      state.locations = [...SEED_LOCATIONS];
    }
  } else {
    state.locations = [...SEED_LOCATIONS];
  }
}

function loadSavedCategories() {
  const saved = localStorage.getItem('wedding_custom_categories');
  if (saved) {
    try {
      const list = JSON.parse(saved);
      state.expenseCategories = Array.from(new Set([...state.expenseCategories, ...list]));
    } catch (e) {}
  }
}

// ==========================================
// API & NETWORK HELPERS
// ==========================================

async function callBackend(action, method = 'GET', data = {}, silent = false) {
  if (!state.apiUrl) {
    if (!silent) {
      showToast('សូមកំណត់ Web App API URL នៅក្នុងការកំណត់ (Settings) ជាមុនសិន!', 'warning');
      openSettingsModal();
    }
    return null;
  }

  if (!silent) showLoader(true);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    let url = state.apiUrl;
    let options = {
      method: method,
      mode: 'cors',
      signal: controller.signal
    };

    if (method === 'GET') {
      const queryParam = url.includes('?') ? `&action=${action}` : `?action=${action}`;
      url += queryParam;
    } else {
      // Use text/plain with JSON string to avoid CORS Preflight OPTIONS in Google Apps Script!
      options.headers = {
        'Content-Type': 'text/plain;charset=utf-8'
      };
      options.body = JSON.stringify({ action: action, ...data });
    }

    const response = await fetch(url, options);
    const result = await response.json();
    return result;
  } catch (err) {
    console.error('API Error:', err);
    if (!silent) {
      const msg = err.name === 'AbortError'
        ? 'ការតភ្ជាប់យូរពេក (Timeout) សូមសាកល្បងម្តងទៀត!'
        : ('កំហុសក្នុងការតភ្ជាប់ API: ' + (err.message || 'សូមពិនិត្យមើល URL និងសិទ្ធិ Access'));
      showToast(msg, 'error');
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
    if (!silent) showLoader(false);
  }
}

// ==========================================
// AUTHENTICATION
// ==========================================

function checkAuth() {
  const authContainer = document.getElementById('auth-container');
  const mainAppContainer = document.getElementById('main-app-container');
  const currentUserDisplay = document.getElementById('current-user-display');

  loadSavedAvatar();

  if (state.user && state.user.username) {
    if (authContainer) authContainer.classList.add('hidden');
    if (mainAppContainer) mainAppContainer.classList.remove('hidden');
    if (currentUserDisplay) currentUserDisplay.textContent = state.user.username;
    
    // Auto-fetch data if API URL is set
    if (state.apiUrl) {
      fetchAllData();
    } else {
      populateProvinces();
      populateExpenseCategories();
      renderDashboard();
    }
  } else {
    if (authContainer) authContainer.classList.remove('hidden');
    if (mainAppContainer) mainAppContainer.classList.add('hidden');
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const usernameInput = document.getElementById('login-username').value.trim();
  const passwordInput = document.getElementById('login-password').value.trim();

  if (!usernameInput || !passwordInput) {
    showToast('សូមបញ្ចូល Username និង Password!', 'warning');
    return;
  }

  // If API URL is provided, call GAS backend
  if (state.apiUrl) {
    const res = await callBackend('login', 'POST', {
      username: usernameInput,
      password: passwordInput
    });

    if (res && res.success) {
      state.user = res.user;
      localStorage.setItem('wedding_user_session', JSON.stringify(res.user));
      showToast(res.message || 'ចូលប្រព័ន្ធបានជោគជ័យ!', 'success');
      checkAuth();
    } else {
      showToast(res ? res.message : 'ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!', 'error');
    }
  } else {
    // Offline / Demo Fallback Mode
    if ((usernameInput === 'admin' || usernameInput === 'wife') && (passwordInput === '123' || passwordInput === 'admin')) {
      const demoUser = { id: 'DEMO_1', username: usernameInput, role: 'Admin' };
      state.user = demoUser;
      localStorage.setItem('wedding_user_session', JSON.stringify(demoUser));
      showToast('ចូលប្រព័ន្ធក្នុងទម្រង់ Offline Demo ជោគជ័យ!', 'success');
      checkAuth();
    } else {
      showToast('Username ឬ Password មិនត្រឹមត្រូវ! (គណនីសាកល្បង: admin / 123)', 'error');
    }
  }
}

// Custom Logout Confirmation Modal
function openLogoutModal() {
  const modal = document.getElementById('logout-confirm-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeLogoutModal() {
  const modal = document.getElementById('logout-confirm-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function confirmLogoutAction() {
  closeLogoutModal();
  state.user = null;
  localStorage.removeItem('wedding_user_session');
  checkAuth();
  showToast('បានចាកចេញពីប្រព័ន្ធដោយជោគជ័យ!', 'info');
}

function handleLogout() {
  openLogoutModal();
}

// ==========================================
// AVATAR & PHOTO UPLOAD
// ==========================================

function loadSavedAvatar() {
  const savedAvatar = localStorage.getItem('wedding_app_avatar');
  const imgEl = document.getElementById('login-avatar-img');
  const placeholderEl = document.getElementById('login-avatar-placeholder');
  const headerAvatarEl = document.getElementById('header-user-avatar');

  if (savedAvatar) {
    if (imgEl && placeholderEl) {
      imgEl.src = savedAvatar;
      imgEl.classList.remove('hidden');
      placeholderEl.classList.add('hidden');
    }
    if (headerAvatarEl) {
      headerAvatarEl.src = savedAvatar;
      headerAvatarEl.classList.remove('hidden');
    }
  } else {
    if (imgEl && placeholderEl) {
      imgEl.classList.add('hidden');
      placeholderEl.classList.remove('hidden');
    }
    if (headerAvatarEl) {
      headerAvatarEl.classList.add('hidden');
    }
  }
}

function handleAvatarUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('សូមជ្រើសរើសឯកសារជារូបភាព (JPG, PNG...)!', 'warning');
    return;
  }

  showLoader(true);
  const reader = new FileReader();
  reader.onload = function(e) {
    const rawDataUrl = e.target.result;
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const maxDim = 400;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      try {
        localStorage.setItem('wedding_app_avatar', optimizedDataUrl);
        loadSavedAvatar();
        showToast('បានដាក់រូបភាពជោគជ័យ!', 'success');
      } catch (storageErr) {
        showToast('ទំហំរូបភាពធំពេកសម្រាប់ផ្ទុកក្នុង Browser!', 'warning');
      } finally {
        showLoader(false);
      }
    };
    img.onerror = function() {
      showLoader(false);
      showToast('បរាជ័យក្នុងការផ្ទុករូបភាព!', 'error');
    };
    img.src = rawDataUrl;
  };
  reader.onerror = function() {
    showLoader(false);
    showToast('បរាជ័យក្នុងការអានឯកសារ!', 'error');
  };
  reader.readAsDataURL(file);
}

// ==========================================
// DATA SYNC & FETCHING
// ==========================================

async function fetchAllData() {
  if (!state.apiUrl) return;

  try {
    const [giftsRes, expRes, locRes, invRes] = await Promise.all([
      callBackend('getGifts', 'GET'),
      callBackend('getExpenses', 'GET'),
      callBackend('getLocations', 'GET'),
      callBackend('getInvitations', 'GET')
    ]);

    if (giftsRes && giftsRes.success) {
      state.gifts = giftsRes.data || [];
    }
    if (invRes && invRes.success && Array.isArray(invRes.data)) {
      const serverInvs = invRes.data || [];
      const localInvs = JSON.parse(localStorage.getItem('wedding_invitations') || '[]');

      const serverIdSet = new Set(serverInvs.map(i => String(i.id)));
      // Only upload items genuinely created offline (_pendingSync === true),
      // so items deleted on another device are NEVER re-uploaded!
      const unsyncedLocals = localInvs.filter(
        i => i && (i._pendingSync === true || String(i.id || '').startsWith('INV_OFFLINE_')) && !serverIdSet.has(String(i.id))
      );

      if (unsyncedLocals.length > 0) {
        for (const inv of unsyncedLocals) {
          try {
            const payload = { ...inv };
            delete payload._pendingSync;
            const addRes = await callBackend('addInvitation', 'POST', payload, true);
            if (addRes && addRes.success) {
              inv.id = addRes.id || inv.id;
              delete inv._pendingSync;
            }
          } catch (e) {}
        }
      }

      state.invitations = [...serverInvs, ...unsyncedLocals];
      localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));
    }
    if (expRes && expRes.success) {
      state.expenses = expRes.data || [];
      // Synchronize all categories from existing expenses
      state.expenses.forEach(e => {
        if (e.expense_name && typeof e.expense_name === 'string') {
          const trimmed = e.expense_name.trim();
          if (trimmed && !state.expenseCategories.includes(trimmed)) {
            state.expenseCategories.push(trimmed);
          }
        }
      });
    }
    if (locRes && locRes.success && Array.isArray(locRes.data) && locRes.data.length > 0) {
      // Merge with seed locations to avoid duplicates
      const fetchedLocations = locRes.data;
      const map = new Map();
      SEED_LOCATIONS.forEach(l => map.set(l.id, l));
      fetchedLocations.forEach(l => map.set(l.id, l));
      state.locations = Array.from(map.values());
    }

    populateProvinces();
    populateExpenseCategories();
    initAddressSuggestions();
    renderDashboard();
    renderInvitationsTable();
    renderGiftsTable();
    renderExpensesTable();
    showToast('ទាញយកទិន្នន័យពី Google Sheets ជោគជ័យ!', 'success');
  } catch (e) {
    console.error('Fetch all error:', e);
  }
}

// ==========================================
// CASCADING DROPDOWNS LOGIC (CRITICAL)
// ==========================================

function normalizeLocationCompareKey(type, name) {
  let s = String(name || '').trim().replace(/\s+/g, '').toLowerCase();
  if (type === 'Province') s = s.replace(/^(រាជធានី|ខេត្ត)/, '');
  else if (type === 'District') s = s.replace(/^(ស្រុក|ខណ្ឌ)/, '');
  else if (type === 'Commune') s = s.replace(/^(ឃុំ|សង្កាត់)/, '');
  else if (type === 'Village') s = s.replace(/^ភូមិ/, '');
  return s;
}

function getEquivalentLocationIds(type, id) {
  const result = new Set();
  if (!id) return result;
  result.add(String(id));
  const target = state.locations.find(l => String(l.id) === String(id));
  if (!target) return result;
  const targetKey = normalizeLocationCompareKey(type || target.type, target.name_kh);
  if (!targetKey) return result;
  state.locations.forEach(l => {
    if (l.type === (type || target.type) && normalizeLocationCompareKey(l.type, l.name_kh) === targetKey) {
      result.add(String(l.id));
    }
  });
  return result;
}

function dedupeLocationsForDropdown(list, type, selectedIdOrName = '') {
  const selectedStr = String(selectedIdOrName || '').trim();
  const byKey = new Map();

  list.forEach(item => {
    const rawName = String(item?.name_kh || '').trim();
    if (!rawName) return;
    const key = normalizeLocationCompareKey(type, rawName);
    if (!key) return;

    if (!byKey.has(key)) {
      byKey.set(key, item);
      return;
    }

    const existing = byKey.get(key);
    const existingSelected = Boolean(selectedStr && (existing.id === selectedStr || existing.name_kh === selectedStr));
    const currentSelected = Boolean(selectedStr && (item.id === selectedStr || item.name_kh === selectedStr));

    if (currentSelected && !existingSelected) {
      byKey.set(key, item);
    } else if (!existingSelected && !currentSelected) {
      // Prefer shorter/cleaner name without redundant prefix (e.g. កោះវត្ត over ភូមិកោះវត្ត)
      const existingClean = String(existing.name_kh || '').trim();
      if (rawName.replace(/\s+/g, '').length < existingClean.replace(/\s+/g, '').length) {
        byKey.set(key, item);
      }
    }
  });

  return Array.from(byKey.values());
}

function populateProvinces(selectedProvinceId = '') {
  const select = document.getElementById('gift-province');
  if (!select) return;

  const provinces = dedupeLocationsForDropdown(
    state.locations.filter(l => l.type === 'Province'),
    'Province',
    selectedProvinceId
  );
  select.innerHTML = '<option value="">-- ជ្រើសរើសខេត្ត/ក្រុង --</option>';

  provinces.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.dataset.name = p.name_kh;
    opt.textContent = p.name_kh;
    if (p.id === selectedProvinceId || p.name_kh === selectedProvinceId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  // Reset children
  populateDistricts('');
}

function onProvinceChange() {
  const provinceSelect = document.getElementById('gift-province');
  const selectedProvinceId = provinceSelect ? provinceSelect.value : '';
  populateDistricts(selectedProvinceId);
}

function populateDistricts(provinceId, selectedDistrictId = '') {
  const select = document.getElementById('gift-district');
  if (!select) return;

  select.innerHTML = '<option value="">-- ជ្រើសរើសស្រុក/ខណ្ឌ --</option>';

  if (!provinceId) {
    populateCommunes('');
    return;
  }

  const provIds = getEquivalentLocationIds('Province', provinceId);
  const districts = dedupeLocationsForDropdown(
    state.locations.filter(l => l.type === 'District' && provIds.has(String(l.parent_id))),
    'District',
    selectedDistrictId
  );
  districts.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.dataset.name = d.name_kh;
    opt.textContent = d.name_kh;
    if (d.id === selectedDistrictId || d.name_kh === selectedDistrictId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  populateCommunes('');
}

function onDistrictChange() {
  const districtSelect = document.getElementById('gift-district');
  const selectedDistrictId = districtSelect ? districtSelect.value : '';
  populateCommunes(selectedDistrictId);
}

function getDistrictIdsForProvince(provinceId) {
  if (!provinceId) return new Set();
  const provIds = getEquivalentLocationIds('Province', provinceId);
  return new Set(
    state.locations
      .filter(l => l.type === 'District' && provIds.has(String(l.parent_id)))
      .map(l => String(l.id))
  );
}

function getCommuneIdsForScope(districtId, provinceId) {
  if (districtId) {
    const distIds = getEquivalentLocationIds('District', districtId);
    return new Set(
      state.locations
        .filter(l => l.type === 'Commune' && distIds.has(String(l.parent_id)))
        .map(l => String(l.id))
    );
  }
  if (provinceId) {
    const provIds = getEquivalentLocationIds('Province', provinceId);
    const distIds = getDistrictIdsForProvince(provinceId);
    return new Set(
      state.locations
        .filter(l => l.type === 'Commune' && (distIds.has(String(l.parent_id)) || provIds.has(String(l.parent_id))))
        .map(l => String(l.id))
    );
  }
  return new Set();
}

function getAllowedVillageParentIds(communeId, districtId, provinceId) {
  const parentIds = new Set();
  if (communeId) {
    getEquivalentLocationIds('Commune', communeId).forEach(id => parentIds.add(id));
    return parentIds;
  }
  if (districtId) {
    getEquivalentLocationIds('District', districtId).forEach(id => parentIds.add(id));
    getCommuneIdsForScope(districtId, provinceId).forEach(id => parentIds.add(id));
    return parentIds;
  }
  if (provinceId) {
    getEquivalentLocationIds('Province', provinceId).forEach(id => parentIds.add(id));
    getDistrictIdsForProvince(provinceId).forEach(id => parentIds.add(id));
    getCommuneIdsForScope('', provinceId).forEach(id => parentIds.add(id));
  }
  return parentIds;
}

function populateCommunes(districtId, selectedCommuneId = '') {
  const select = document.getElementById('gift-commune');
  if (!select) return;

  select.innerHTML = '<option value="">-- ជ្រើសរើសឃុំ/សង្កាត់ --</option>';

  const provinceId = document.getElementById('gift-province')?.value || '';
  let rawCommunes = [];
  if (districtId) {
    const distIds = getEquivalentLocationIds('District', districtId);
    rawCommunes = state.locations.filter(l => l.type === 'Commune' && distIds.has(String(l.parent_id)));
  } else if (provinceId) {
    // District is optional: include communes under districts of the province OR attached directly to the province
    const provIds = getEquivalentLocationIds('Province', provinceId);
    const distIds = getDistrictIdsForProvince(provinceId);
    rawCommunes = state.locations.filter(l => l.type === 'Commune' && (distIds.has(String(l.parent_id)) || provIds.has(String(l.parent_id))));
  }
  const communes = dedupeLocationsForDropdown(rawCommunes, 'Commune', selectedCommuneId);

  communes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.dataset.name = c.name_kh;
    opt.textContent = c.name_kh;
    if (c.id === selectedCommuneId || c.name_kh === selectedCommuneId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  populateVillages('');
}

function onCommuneChange() {
  const communeSelect = document.getElementById('gift-commune');
  const selectedCommuneId = communeSelect ? communeSelect.value : '';
  populateVillages(selectedCommuneId);
}

function populateVillages(communeId, selectedVillageId = '') {
  const select = document.getElementById('gift-village');
  if (!select) return;

  select.innerHTML = '<option value="">-- ជ្រើសរើសភូមិ --</option>';

  const districtId = document.getElementById('gift-district')?.value || '';
  const provinceId = document.getElementById('gift-province')?.value || '';
  const allowedParentIds = getAllowedVillageParentIds(communeId, districtId, provinceId);
  const rawVillages = allowedParentIds.size > 0
    ? state.locations.filter(l => l.type === 'Village' && allowedParentIds.has(String(l.parent_id)))
    : [];
  const villages = dedupeLocationsForDropdown(rawVillages, 'Village', selectedVillageId);

  villages.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.dataset.name = v.name_kh;
    opt.textContent = v.name_kh;
    if (v.id === selectedVillageId || v.name_kh === selectedVillageId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  renderGiftQuickLocations();
}

// ==========================================
// GIFT QUICK LOCATION CHIPS (ខេត្ត / ស្រុក / ឃុំ / ភូមិ)
// ==========================================

function getGiftLevelChipsMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem('wedding_gift_level_chips') || '{}');
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function getHiddenGiftLevelChipsMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem('wedding_gift_hidden_level_chips') || '{}');
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function getGiftChipBucketKey(type, parentName = '') {
  const p = String(parentName || '').trim().replace(/^(រាជធានី|ខេត្ត)/, '').trim().toLowerCase();
  return type === 'Province' ? 'Province' : `${type}:${p}`;
}

function saveGiftLevelChip(type, name, parentName = '') {
  const cleanName = String(name || '').trim();
  if (!cleanName) return;
  const key = getGiftChipBucketKey(type, parentName);

  const map = getGiftLevelChipsMap();
  const list = Array.isArray(map[key]) ? map[key].filter(n => n !== cleanName) : [];
  list.unshift(cleanName);
  map[key] = list.slice(0, 20);
  localStorage.setItem('wedding_gift_level_chips', JSON.stringify(map));

  const hiddenMap = getHiddenGiftLevelChipsMap();
  if (Array.isArray(hiddenMap[key])) {
    hiddenMap[key] = hiddenMap[key].filter(n => n !== cleanName);
    localStorage.setItem('wedding_gift_hidden_level_chips', JSON.stringify(hiddenMap));
  }
}

function saveGiftQuickLocation(loc) {
  const prov = String(loc.province || '').trim();
  const dist = String(loc.district || '').trim();
  const com = String(loc.commune || '').trim();
  const vil = String(loc.village || '').trim();

  if (prov) saveGiftLevelChip('Province', prov);
  if (dist && prov) saveGiftLevelChip('District', dist, prov);
  if (com) saveGiftLevelChip('Commune', com, dist || prov);
  if (vil) saveGiftLevelChip('Village', vil, com || dist || prov);
}

function removeGiftLevelChip(type, name, parentName = '', isSelected = false) {
  const cleanName = String(name || '').trim();
  const key = getGiftChipBucketKey(type, parentName);

  const map = getGiftLevelChipsMap();
  if (Array.isArray(map[key])) {
    map[key] = map[key].filter(n => n !== cleanName);
    localStorage.setItem('wedding_gift_level_chips', JSON.stringify(map));
  }

  const hiddenMap = getHiddenGiftLevelChipsMap();
  const hiddenList = Array.isArray(hiddenMap[key]) ? hiddenMap[key] : [];
  if (!hiddenList.includes(cleanName)) {
    hiddenList.push(cleanName);
    hiddenMap[key] = hiddenList;
    localStorage.setItem('wedding_gift_hidden_level_chips', JSON.stringify(hiddenMap));
  }

  if (isSelected) {
    clearGiftLocationLevel(type.toLowerCase());
    return;
  }

  renderGiftQuickLocations();
  showToast(`បានលុប "${cleanName}" ចេញពីបញ្ជីទីតាំងរហ័ស`, 'info');
}

function matchGiftLocationOption(type, name, parentId = null) {
  if (!name) return null;
  const target = String(name).trim();
  const stripPrefix = s => s.replace(/^(រាជធានី|ខេត្ត)/, '').trim();
  const targetStripped = stripPrefix(target);

  return state.locations.find(l => {
    if (l.type !== type) return false;
    if (parentId !== null && l.parent_id !== parentId) return false;
    const candidate = String(l.name_kh || '').trim();
    return candidate === target || (type === 'Province' && stripPrefix(candidate) === targetStripped);
  }) || null;
}

function getGiftSelectedText(id) {
  const sel = document.getElementById(id);
  return sel && sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text.trim() : '';
}

function ensureGiftSelectOption(selectId, label) {
  const select = document.getElementById(selectId);
  if (!select || !label) return;
  const existing = Array.from(select.options).find(o => o.text.trim() === label);
  if (existing) {
    existing.selected = true;
    return;
  }
  const opt = document.createElement('option');
  opt.value = 'CUSTOM_' + label;
  opt.dataset.name = label;
  opt.textContent = label;
  opt.selected = true;
  select.appendChild(opt);
}

function selectGiftLevelChip(type, name) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return;

  if (type === 'Province') {
    const provObj = matchGiftLocationOption('Province', cleanName);
    if (provObj) {
      populateProvinces(provObj.id);
      populateDistricts(provObj.id);
    } else {
      ensureGiftSelectOption('gift-province', cleanName);
      populateDistricts('');
    }
    renderGiftQuickLocations();
    showToast(`បានជ្រើសរើសខេត្ត "${cleanName}"`, 'info');
  } else if (type === 'District') {
    const provId = document.getElementById('gift-province')?.value || '';
    const distObj = matchGiftLocationOption('District', cleanName, provId || null);
    if (distObj) {
      populateDistricts(distObj.parent_id, distObj.id);
      populateCommunes(distObj.id);
    } else {
      ensureGiftSelectOption('gift-district', cleanName);
      populateCommunes('');
    }
    renderGiftQuickLocations();
    showToast(`បានជ្រើសរើសស្រុក "${cleanName}"`, 'info');
  } else if (type === 'Commune') {
    const provId = document.getElementById('gift-province')?.value || '';
    const distId = document.getElementById('gift-district')?.value || '';
    const comParents = new Set();
    if (distId) {
      getEquivalentLocationIds('District', distId).forEach(id => comParents.add(id));
    } else if (provId) {
      getEquivalentLocationIds('Province', provId).forEach(id => comParents.add(id));
      getDistrictIdsForProvince(provId).forEach(id => comParents.add(id));
    }
    const comKey = normalizeLocationCompareKey('Commune', cleanName);
    const comObj = state.locations.find(l => l.type === 'Commune' && normalizeLocationCompareKey('Commune', l.name_kh) === comKey && (comParents.size === 0 || comParents.has(String(l.parent_id))))
      || matchGiftLocationOption('Commune', cleanName, distId || null);
    if (comObj) {
      populateCommunes(distId, comObj.id);
      populateVillages(comObj.id);
    } else {
      ensureGiftSelectOption('gift-commune', cleanName);
      populateVillages('');
    }
    renderGiftQuickLocations();
    showToast(`បានជ្រើសរើសឃុំ "${cleanName}"`, 'info');
  } else if (type === 'Village') {
    const provId = document.getElementById('gift-province')?.value || '';
    const distId = document.getElementById('gift-district')?.value || '';
    const comId = document.getElementById('gift-commune')?.value || '';
    const allowedParents = getAllowedVillageParentIds(comId, distId, provId);
    const vilKey = normalizeLocationCompareKey('Village', cleanName);
    const vilObj = state.locations.find(l => l.type === 'Village' && normalizeLocationCompareKey('Village', l.name_kh) === vilKey && (allowedParents.size === 0 || allowedParents.has(String(l.parent_id))))
      || matchGiftLocationOption('Village', cleanName, null);
    if (vilObj) {
      populateVillages(comId, vilObj.id);
    } else {
      ensureGiftSelectOption('gift-village', cleanName);
    }
    renderGiftQuickLocations();
    showToast(`បានជ្រើសរើសភូមិ "${cleanName}"`, 'info');
  }
}

function clearGiftLocationLevel(level) {
  if (level === 'province') {
    const el = document.getElementById('gift-province');
    if (el) el.value = '';
    onProvinceChange();
  } else if (level === 'district') {
    const el = document.getElementById('gift-district');
    if (el) el.value = '';
    onDistrictChange();
  } else if (level === 'commune') {
    const el = document.getElementById('gift-commune');
    if (el) el.value = '';
    onCommuneChange();
  } else if (level === 'village') {
    const el = document.getElementById('gift-village');
    if (el) el.value = '';
    renderGiftQuickLocations();
  }
}

function renderGiftChipRow({ containerId, type, parentName, selectedValue, items }) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const key = getGiftChipBucketKey(type, parentName);
  const hiddenMap = getHiddenGiftLevelChipsMap();
  const hidden = new Set(Array.isArray(hiddenMap[key]) ? hiddenMap[key] : []);
  const savedMap = getGiftLevelChipsMap();
  const saved = Array.isArray(savedMap[key]) ? savedMap[key] : [];

  const seen = new Set();
  const finalItems = [];
  const addItem = raw => {
    const val = String(raw || '').trim();
    if (!val) return;
    const normKey = normalizeLocationCompareKey(type, val);
    if (!normKey || seen.has(normKey)) return;
    // Always keep the currently selected value visible even if previously hidden
    if (hidden.has(val) && val !== selectedValue) return;
    seen.add(normKey);
    finalItems.push(val);
  };

  if (selectedValue) addItem(selectedValue);
  saved.forEach(addItem);
  items.forEach(addItem);

  container.innerHTML = '';
  finalItems.slice(0, 12).forEach(label => {
    const isSelected = Boolean(selectedValue && label === selectedValue);
    const pill = document.createElement('div');
    pill.className = isSelected
      ? 'inline-flex items-center bg-pink-100 border border-pink-400 rounded-lg overflow-hidden text-[11px] font-semibold text-pink-800 shadow-[0_1px_1px_rgba(219,39,119,0.08)] transition'
      : 'inline-flex items-center bg-white hover:bg-pink-50 border border-gray-200/80 rounded-lg overflow-hidden text-[11px] font-medium text-gray-700 transition';

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'pl-2 pr-1.5 py-0.5 hover:text-pink-700 cursor-pointer flex items-center gap-1';
    selectBtn.innerHTML = `<i class="fa-solid fa-location-dot text-[9px] ${isSelected ? 'text-pink-600' : 'text-pink-500'}"></i> <span>${escapeHtml(label)}</span>`;
    selectBtn.onclick = () => {
      if (isSelected) return;
      selectGiftLevelChip(type, label);
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.title = isSelected ? 'ដកទីតាំងនេះចេញ' : 'លុបទីតាំងនេះចេញ';
    delBtn.className = isSelected
      ? 'px-1.5 py-0.5 text-pink-500 hover:text-rose-700 hover:bg-rose-100/80 border-l border-pink-200 cursor-pointer transition'
      : 'px-1.5 py-0.5 text-gray-400 hover:text-rose-600 hover:bg-rose-100/70 border-l border-gray-200/80 cursor-pointer transition';
    delBtn.innerHTML = '<i class="fa-solid fa-xmark text-[10px]"></i>';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      removeGiftLevelChip(type, label, parentName, isSelected);
    };

    pill.appendChild(selectBtn);
    pill.appendChild(delBtn);
    container.appendChild(pill);
  });
}

function renderGiftQuickLocations() {
  const provId = document.getElementById('gift-province')?.value || '';
  const distId = document.getElementById('gift-district')?.value || '';
  const comId = document.getElementById('gift-commune')?.value || '';

  const provName = getGiftSelectedText('gift-province');
  const distName = getGiftSelectedText('gift-district');
  const comName = getGiftSelectedText('gift-commune');
  const vilName = getGiftSelectedText('gift-village');

  const stripPrefix = s => String(s || '').replace(/^(រាជធានី|ខេត្ត)/, '').trim().toLowerCase();
  const sameText = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const sameProv = (a, b) => stripPrefix(a) === stripPrefix(b);

  // 1. Province chips (right under ខេត្ត dropdown)
  const defaultProvinces = ['រាជធានីភ្នំពេញ', 'ពោធិ៍សាត់', 'បាត់ដំបង', 'សៀមរាប', 'កំពង់ចាម', 'កណ្តាល'];
  const giftProvinces = (state.gifts || []).map(g => g && g.province).filter(Boolean);
  renderGiftChipRow({
    containerId: 'gift-province-chips',
    type: 'Province',
    parentName: '',
    selectedValue: provName,
    items: [...giftProvinces, ...defaultProvinces]
  });

  // 2. District chips (right under ស្រុក dropdown — scoped to selected Province)
  const distItems = provId
    ? [
        ...state.locations.filter(l => l.type === 'District' && l.parent_id === provId).map(l => l.name_kh),
        ...(state.gifts || []).filter(g => g && g.district && sameProv(g.province, provName)).map(g => g.district)
      ]
    : [];
  renderGiftChipRow({
    containerId: 'gift-district-chips',
    type: 'District',
    parentName: provName,
    selectedValue: distName,
    items: distItems
  });

  // 3. Commune chips (right under ឃុំ dropdown — scoped to selected District, or Province if District skipped)
  const comScopeParentIds = new Set();
  if (distId) {
    getEquivalentLocationIds('District', distId).forEach(id => comScopeParentIds.add(id));
  } else if (provId) {
    getEquivalentLocationIds('Province', provId).forEach(id => comScopeParentIds.add(id));
    getDistrictIdsForProvince(provId).forEach(id => comScopeParentIds.add(id));
  }
  const comItems = comScopeParentIds.size > 0 || (provId && provName)
    ? [
        ...state.locations.filter(l => l.type === 'Commune' && comScopeParentIds.has(String(l.parent_id))).map(l => l.name_kh),
        ...(state.gifts || []).filter(g => g && g.commune && (distId ? sameText(g.district, distName) : sameProv(g.province, provName))).map(g => g.commune)
      ]
    : [];
  renderGiftChipRow({
    containerId: 'gift-commune-chips',
    type: 'Commune',
    parentName: distName || provName,
    selectedValue: comName,
    items: comItems
  });

  // 4. Village chips (right under ភូមិ dropdown — scoped to selected Commune, District, or Province)
  const vilAllowedParentIds = getAllowedVillageParentIds(comId, distId, provId);
  const vilItems = vilAllowedParentIds.size > 0 || (provId && provName)
    ? [
        ...state.locations.filter(l => l.type === 'Village' && vilAllowedParentIds.has(String(l.parent_id))).map(l => l.name_kh),
        ...(state.gifts || []).filter(g => g && g.village && (
          comId ? sameText(g.commune, comName) : (distId ? sameText(g.district, distName) : sameProv(g.province, provName))
        )).map(g => g.village)
      ]
    : [];
  renderGiftChipRow({
    containerId: 'gift-village-chips',
    type: 'Village',
    parentName: comName || distName || provName,
    selectedValue: vilName,
    items: vilItems
  });
}

// ==========================================
// [+] ADD LOCATION MODAL DYNAMICS
// ==========================================

function openAddLocationModal(type) {
  state.activeLocationTypeToAdd = type;
  const modal = document.getElementById('location-modal');
  const title = document.getElementById('location-modal-title');
  const typeSelect = document.getElementById('modal-loc-type');
  const parentContainer = document.getElementById('modal-loc-parent-container');
  const parentSelect = document.getElementById('modal-loc-parent');
  const nameInput = document.getElementById('modal-loc-name');

  if (nameInput) nameInput.value = '';
  if (typeSelect) typeSelect.value = type;

  // Title translation
  const typeNames = {
    'Province': 'ខេត្ត/ក្រុង',
    'District': 'ស្រុក/ខណ្ឌ',
    'Commune': 'ឃុំ/សង្កាត់',
    'Village': 'ភូមិ'
  };
  if (title) title.textContent = `[+] បន្ថែម ${typeNames[type] || type} ថ្មី`;

  // Handle Parent Selection (smartly scoped to current form selection so it never jumps to wrong province)
  if (type === 'Province') {
    parentContainer.classList.add('hidden');
  } else {
    parentContainer.classList.remove('hidden');
    parentSelect.innerHTML = '';

    const selProvId = document.getElementById('gift-province')?.value || '';
    const selDistId = document.getElementById('gift-district')?.value || '';
    const selComId = document.getElementById('gift-commune')?.value || '';

    const findById = id => state.locations.find(l => String(l.id) === String(id));
    const formatParentLabel = loc => {
      const chain = [];
      let curr = loc;
      let guard = 0;
      while (curr && guard < 4) {
        chain.push(curr.name_kh);
        curr = curr.parent_id ? findById(curr.parent_id) : null;
        guard++;
      }
      return chain.join(' • ');
    };

    const appendOpt = (loc, suffix = '', isSelected = false) => {
      const opt = document.createElement('option');
      opt.value = loc.id;
      opt.textContent = suffix ? `${formatParentLabel(loc)} ${suffix}` : `${formatParentLabel(loc)} (${loc.type})`;
      if (isSelected) opt.selected = true;
      parentSelect.appendChild(opt);
    };

    const addedIds = new Set();
    const pushUnique = (loc, suffix = '', isSelected = false) => {
      if (!loc || addedIds.has(String(loc.id))) return;
      addedIds.add(String(loc.id));
      appendOpt(loc, suffix, isSelected);
    };

    if (type === 'District') {
      const provs = dedupeLocationsForDropdown(state.locations.filter(l => l.type === 'Province'), 'Province', selProvId);
      provs.forEach(p => pushUnique(p, '(ខេត្ត/ក្រុង)', String(p.id) === String(selProvId)));
    } else if (type === 'Commune') {
      if (selDistId) {
        const curDist = findById(selDistId);
        if (curDist) pushUnique(curDist, '(ស្រុកបច្ចុប្បន្ន)', true);
      } else if (selProvId) {
        const curProv = findById(selProvId);
        if (curProv) pushUnique(curProv, '(ភ្ជាប់ផ្ទាល់ក្រោមខេត្ត)', true);
      }
      if (selProvId) {
        const provIds = getEquivalentLocationIds('Province', selProvId);
        state.locations
          .filter(l => l.type === 'District' && provIds.has(String(l.parent_id)))
          .forEach(d => pushUnique(d, '(District)', String(d.id) === String(selDistId)));
      }
      state.locations.filter(l => l.type === 'District').forEach(d => pushUnique(d, '(District)', false));
    } else if (type === 'Village') {
      if (selComId) {
        const curCom = findById(selComId);
        if (curCom) pushUnique(curCom, '(ឃុំបច្ចុប្បន្ន)', true);
      } else if (selDistId) {
        const curDist = findById(selDistId);
        if (curDist) pushUnique(curDist, '(ភ្ជាប់ផ្ទាល់ក្រោមស្រុក)', true);
      } else if (selProvId) {
        const curProv = findById(selProvId);
        if (curProv) pushUnique(curProv, '(ភ្ជាប់ផ្ទាល់ក្រោមខេត្ត)', true);
      }

      const scopeComIds = getCommuneIdsForScope(selDistId, selProvId);
      if (scopeComIds.size > 0) {
        state.locations
          .filter(l => l.type === 'Commune' && scopeComIds.has(String(l.id)))
          .forEach(c => pushUnique(c, '(Commune)', String(c.id) === String(selComId)));
      }
      state.locations.filter(l => l.type === 'Commune').forEach(c => pushUnique(c, '(Commune)', false));
    }
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  checkLocationDuplicateLive();
  setTimeout(() => { if (nameInput) nameInput.focus(); }, 50);
}

function closeLocationModal() {
  const modal = document.getElementById('location-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  const warnBox = document.getElementById('modal-loc-dup-warning');
  if (warnBox) {
    warnBox.classList.add('hidden');
    warnBox.innerHTML = '';
  }
}

function findDuplicateLocationMatches(type, parentId, nameKh) {
  const targetKey = normalizeLocationCompareKey(type, nameKh);
  if (!targetKey) return { sameParent: [], otherParent: [] };

  const selectedParentObj = parentId ? state.locations.find(l => String(l.id) === String(parentId)) : null;
  const parentType = selectedParentObj ? selectedParentObj.type : '';
  const equivParents = parentId ? getEquivalentLocationIds(parentType, parentId) : new Set();

  const sameParent = [];
  const otherParent = [];

  state.locations.forEach(l => {
    if (l.type !== type) return;
    if (normalizeLocationCompareKey(type, l.name_kh) !== targetKey) return;
    if (type === 'Province' || equivParents.has(String(l.parent_id))) {
      sameParent.push(l);
    } else {
      otherParent.push(l);
    }
  });

  return { sameParent, otherParent };
}

function getLocationParentName(loc) {
  if (!loc || !loc.parent_id) return '';
  const chain = [];
  let curr = state.locations.find(l => String(l.id) === String(loc.parent_id));
  let guard = 0;
  while (curr && guard < 4) {
    chain.push(curr.name_kh);
    curr = curr.parent_id ? state.locations.find(l => String(l.id) === String(curr.parent_id)) : null;
    guard++;
  }
  return chain.join(' • ');
}

function checkLocationDuplicateLive() {
  const type = document.getElementById('modal-loc-type')?.value || '';
  const parentId = type === 'Province' ? '' : (document.getElementById('modal-loc-parent')?.value || '');
  const nameKh = document.getElementById('modal-loc-name')?.value.trim() || '';
  const warnBox = document.getElementById('modal-loc-dup-warning');
  if (!warnBox) return;

  const { sameParent, otherParent } = findDuplicateLocationMatches(type, parentId, nameKh);
  if (sameParent.length === 0 && otherParent.length === 0) {
    warnBox.classList.add('hidden');
    warnBox.innerHTML = '';
    return;
  }

  warnBox.classList.remove('hidden');
  if (sameParent.length > 0) {
    warnBox.className = 'mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1';
    warnBox.innerHTML = `
      <div class="font-bold flex items-center gap-1.5">
        <i class="fa-solid fa-circle-exclamation text-rose-500"></i>
        <span>ឈ្មោះ «${escapeHtml(sameParent[0].name_kh)}» មានរួចហើយ! មិនអាចបន្ថែមស្ទួនបានទេ។</span>
      </div>
    `;
  } else {
    const parentInfo = otherParent.map(o => getLocationParentName(o)).filter(Boolean);
    warnBox.className = 'mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1';
    warnBox.innerHTML = `
      <div class="font-bold flex items-center gap-1.5">
        <i class="fa-solid fa-triangle-exclamation text-amber-600"></i>
        <span>មានឈ្មោះស្រដៀង/ដូចគ្នា «${escapeHtml(otherParent[0].name_kh)}» រួចហើយ${parentInfo.length ? ` (${escapeHtml(parentInfo.slice(0, 2).join(', '))})` : ''}។</span>
      </div>
    `;
  }
}

async function handleSaveNewLocation(e) {
  e.preventDefault();
  const type = document.getElementById('modal-loc-type').value;
  const parentId = type === 'Province' ? '' : document.getElementById('modal-loc-parent').value;
  const nameKh = document.getElementById('modal-loc-name').value.trim();

  if (!nameKh) {
    showToast('សូមបញ្ចូលឈ្មោះទីតាំង!', 'warning');
    return;
  }

  if (type !== 'Province' && !parentId) {
    showToast('សូមជ្រើសរើសទីតាំងមេ (Parent Location)!', 'warning');
    return;
  }

  const { sameParent, otherParent } = findDuplicateLocationMatches(type, parentId, nameKh);
  if (sameParent.length > 0) {
    const existing = sameParent[0];
    checkLocationDuplicateLive();
    showToast(`ឈ្មោះ "${existing.name_kh}" មានរួចហើយ! មិនអាចបន្ថែមស្ទួនបានទេ`, 'warning');
    return;
  }

  if (otherParent.length > 0) {
    const existing = otherParent[0];
    const pName = getLocationParentName(existing);
    openDeleteConfirmModal({
      title: 'រកឃើញឈ្មោះទីតាំងដូចគ្នា',
      message: `ឈ្មោះ "${existing.name_kh}" មានរួចហើយ${pName ? ` នៅក្នុង "${pName}"` : ''}។ តើបងពិតជាចង់បន្ថែមឈ្មោះនេះម្តងទៀតមែនទេ?`,
      itemName: nameKh,
      confirmText: 'បន្ថែមដដែល',
      variant: 'warning',
      onConfirm: () => executeSaveNewLocation(type, parentId, nameKh)
    });
    return;
  }

  await executeSaveNewLocation(type, parentId, nameKh);
}

async function executeSaveNewLocation(type, parentId, nameKh) {
  const newLocId = 'LOC_' + Date.now().toString().slice(-6);
  const newLocationObj = {
    id: newLocId,
    parent_id: parentId,
    name_kh: nameKh,
    type: type
  };

  // 1. Send to Backend if API connected
  if (state.apiUrl) {
    const res = await callBackend('addLocation', 'POST', newLocationObj);
    if (res && res.success) {
      if (res.data && res.data.id) newLocationObj.id = res.data.id;
    }
  }

  // 2. Add to active memory & LocalStorage
  state.locations.push(newLocationObj);
  const savedCustom = JSON.parse(localStorage.getItem('wedding_custom_locations') || '[]');
  savedCustom.push(newLocationObj);
  localStorage.setItem('wedding_custom_locations', JSON.stringify(savedCustom));

  showToast(`បានបន្ថែម ${nameKh} ជោគជ័យ!`, 'success');
  closeLocationModal();

  // 3. Refresh dropdowns and pre-select the full parent chain + newly added item
  const findLoc = id => state.locations.find(l => String(l.id) === String(id));
  if (type === 'Province') {
    saveGiftLevelChip('Province', nameKh);
    populateProvinces(newLocationObj.id);
  } else if (type === 'District') {
    const prov = findLoc(parentId);
    if (prov) saveGiftLevelChip('District', nameKh, prov.name_kh);
    populateProvinces(parentId);
    populateDistricts(parentId, newLocationObj.id);
  } else if (type === 'Commune') {
    const parentObj = findLoc(parentId);
    if (parentObj) {
      saveGiftLevelChip('Commune', nameKh, parentObj.name_kh);
      if (parentObj.type === 'District' && parentObj.parent_id) {
        populateProvinces(parentObj.parent_id);
        populateDistricts(parentObj.parent_id, parentObj.id);
        populateCommunes(parentObj.id, newLocationObj.id);
      } else if (parentObj.type === 'Province') {
        populateProvinces(parentObj.id);
        populateDistricts(parentObj.id);
        populateCommunes('', newLocationObj.id);
      } else {
        populateCommunes(parentId, newLocationObj.id);
      }
    } else {
      populateCommunes(parentId, newLocationObj.id);
    }
  } else if (type === 'Village') {
    const parentObj = findLoc(parentId);
    if (parentObj) {
      saveGiftLevelChip('Village', nameKh, parentObj.name_kh);
      if (parentObj.type === 'Commune') {
        const dist = findLoc(parentObj.parent_id);
        if (dist && dist.type === 'District' && dist.parent_id) {
          populateProvinces(dist.parent_id);
          populateDistricts(dist.parent_id, dist.id);
          populateCommunes(dist.id, parentObj.id);
        } else if (dist && dist.type === 'Province') {
          populateProvinces(dist.id);
          populateDistricts(dist.id);
          populateCommunes('', parentObj.id);
        }
        populateVillages(parentObj.id, newLocationObj.id);
      } else if (parentObj.type === 'District') {
        if (parentObj.parent_id) {
          populateProvinces(parentObj.parent_id);
          populateDistricts(parentObj.parent_id, parentObj.id);
        }
        populateCommunes(parentObj.id);
        populateVillages('', newLocationObj.id);
      } else if (parentObj.type === 'Province') {
        populateProvinces(parentObj.id);
        populateDistricts(parentObj.id);
        populateVillages('', newLocationObj.id);
      } else {
        populateVillages(parentId, newLocationObj.id);
      }
    } else {
      populateVillages(parentId, newLocationObj.id);
    }
  }
}

// ==========================================
// EXPENSE & AUTO-CALCULATION LOGIC
// ==========================================

function populateExpenseCategories(selectedCategory = '') {
  const select = document.getElementById('expense-name');
  if (!select) return;

  const trimmedSelected = (selectedCategory || '').trim();
  select.innerHTML = '<option value="">-- ជ្រើសរើសឈ្មោះចំណាយ --</option>';

  state.expenseCategories.forEach(cat => {
    const trimmedCat = (cat || '').trim();
    if (!trimmedCat) return;
    const opt = document.createElement('option');
    opt.value = trimmedCat;
    opt.textContent = trimmedCat;
    if (trimmedSelected && trimmedCat.toLowerCase() === trimmedSelected.toLowerCase()) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  // If selectedCategory is provided but was not in state.expenseCategories, add it dynamically
  if (trimmedSelected && !Array.from(select.options).some(o => o.value.toLowerCase() === trimmedSelected.toLowerCase())) {
    const customOpt = document.createElement('option');
    customOpt.value = trimmedSelected;
    customOpt.textContent = trimmedSelected;
    customOpt.selected = true;
    select.appendChild(customOpt);
  }
}

function openAddCategoryModal() {
  const modal = document.getElementById('category-modal');
  const input = document.getElementById('modal-category-name');
  if (input) input.value = '';
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      if (input) input.focus();
    }, 50);
  }
}

function closeAddCategoryModal() {
  const modal = document.getElementById('category-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleSaveNewCategory(e) {
  e.preventDefault();
  const input = document.getElementById('modal-category-name');
  const newCat = input ? input.value.trim() : '';

  if (!newCat) {
    showToast('សូមបញ្ចូលឈ្មោះចំណាយ!', 'warning');
    return;
  }

  if (!state.expenseCategories.includes(newCat)) {
    state.expenseCategories.push(newCat);
    const saved = JSON.parse(localStorage.getItem('wedding_custom_categories') || '[]');
    saved.push(newCat);
    localStorage.setItem('wedding_custom_categories', JSON.stringify(saved));
    populateExpenseCategories(newCat);
    showToast(`បានបន្ថែមឈ្មោះចំណាយ "${newCat}" ជោគជ័យ!`, 'success');
  } else {
    populateExpenseCategories(newCat);
    showToast(`ឈ្មោះចំណាយ "${newCat}" មានរួចហើយ!`, 'info');
  }

  closeAddCategoryModal();
}

function updateExpenseBalanceCalculation() {
  const totalInput = document.getElementById('expense-total');
  const depositInput = document.getElementById('expense-deposit');
  const balanceInput = document.getElementById('expense-balance');

  const total = parseFloat(totalInput ? totalInput.value : 0) || 0;
  const deposit = parseFloat(depositInput ? depositInput.value : 0) || 0;
  const balance = total - deposit;

  if (balanceInput) {
    balanceInput.value = balance >= 0 ? balance : 0;
  }
}

function setExpensePaidInFull() {
  const totalInput = document.getElementById('expense-total');
  const depositInput = document.getElementById('expense-deposit');
  if (!totalInput || !depositInput) return;
  const total = parseFloat(totalInput.value) || 0;
  if (total <= 0) {
    showToast('សូមបញ្ចូលថ្លៃសរុប (Total Amount) ជាមុនសិន!', 'warning');
    totalInput.focus();
    return;
  }
  depositInput.value = total;
  updateExpenseBalanceCalculation();
  showToast('បានកំណត់បង់គ្រប់រួចរាល់! ប្រាក់នៅសល់ = 0', 'success');
}

// ==========================================
// FORM SUBMISSIONS (GIFTS & EXPENSES)
// ==========================================

async function handleGiftSubmit(e) {
  e.preventDefault();

  const guestName = document.getElementById('gift-guest-name').value.trim();
  const gender = document.getElementById('gift-gender').value;
  const guestSide = document.getElementById('gift-side').value;
  const relation = document.getElementById('gift-relation').value;
  const inviteMethod = document.getElementById('gift-invite-method').value;
  const amount = parseFloat(document.getElementById('gift-amount').value) || 0;
  const currency = document.getElementById('gift-currency').value;
  const status = document.getElementById('gift-status').value;

  const provSelect = document.getElementById('gift-province');
  const distSelect = document.getElementById('gift-district');
  const comSelect = document.getElementById('gift-commune');
  const vilSelect = document.getElementById('gift-village');

  const province = provSelect.selectedIndex > 0 ? provSelect.options[provSelect.selectedIndex].text : '';
  const district = distSelect.selectedIndex > 0 ? distSelect.options[distSelect.selectedIndex].text : '';
  const commune = comSelect.selectedIndex > 0 ? comSelect.options[comSelect.selectedIndex].text : '';
  const village = vilSelect.selectedIndex > 0 ? vilSelect.options[vilSelect.selectedIndex].text : '';
  const note = document.getElementById('gift-note').value.trim();

  if (!guestName) {
    showToast('សូមបញ្ចូលឈ្មោះភ្ញៀវ!', 'warning');
    return;
  }
  if (amount <= 0) {
    showToast('សូមបញ្ចូលចំនួនទឹកប្រាក់ដែលត្រឹមត្រូវ!', 'warning');
    return;
  }

  const giftData = {
    guest_name: guestName,
    gender: gender,
    guest_side: guestSide,
    relation: relation,
    invite_method: inviteMethod,
    amount: amount,
    currency: currency,
    status: status,
    province: province,
    district: district,
    commune: commune,
    village: village,
    note: note
  };

  if (province || district || commune || village) {
    saveGiftQuickLocation({ province, district, commune, village });
  }

  if (state.editingGiftId) {
    // UPDATE OPERATION
    giftData.id = state.editingGiftId;
    if (state.apiUrl) {
      const res = await callBackend('updateGift', 'POST', giftData);
      if (res && res.success) {
        showToast(res.message || 'កែប្រែចំណងដៃជោគជ័យ!', 'success');
      }
    }
    // Update local state
    const index = state.gifts.findIndex(g => String(g.id) === String(state.editingGiftId));
    if (index !== -1) {
      state.gifts[index] = { ...state.gifts[index], ...giftData };
    }
    state.editingGiftId = null;
    const submitBtn = document.getElementById('gift-form-submit-btn');
    if (submitBtn) submitBtn.textContent = 'រក្សាទុកចំណងដៃ';
    const heading = document.getElementById('gift-form-heading');
    if (heading) heading.textContent = 'កត់ត្រាចំណងដៃ (Gift Entry Form)';
    const cancelBtn = document.getElementById('gift-cancel-edit-btn');
    if (cancelBtn) cancelBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> <span>ត្រឡប់ក្រោយ (Back)</span>';
  } else {
    // ADD NEW OPERATION
    if (state.apiUrl) {
      const res = await callBackend('addGift', 'POST', giftData);
      if (res && res.success) {
        giftData.id = res.id;
        showToast(res.message || 'រក្សាទុកចំណងដៃជោគជ័យ!', 'success');
      }
    } else {
      giftData.id = 'GIFT_' + Date.now();
      showToast('រក្សាទុកចំណងដៃក្នុងទម្រង់ Offline ជោគជ័យ!', 'success');
    }
    giftData.created_at = new Date().toLocaleString('km-KH');
    state.gifts.unshift(giftData);
  }

  resetGiftForm();
  renderDashboard();
  renderGiftsTable();
  switchView('gifts-table-view');
}

function resetGiftForm() {
  const form = document.getElementById('gift-form');
  if (form) form.reset();
  state.editingGiftId = null;
  const submitBtn = document.getElementById('gift-form-submit-btn');
  if (submitBtn) submitBtn.textContent = 'រក្សាទុកចំណងដៃ';
  const heading = document.getElementById('gift-form-heading');
  if (heading) heading.textContent = 'កត់ត្រាចំណងដៃ (Gift Entry Form)';
  const cancelBtn = document.getElementById('gift-cancel-edit-btn');
  if (cancelBtn) cancelBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> <span>ត្រឡប់ក្រោយ (Back)</span>';
  const sideEl = document.getElementById('gift-side');
  if (sideEl) sideEl.value = 'ខាងប្រុស';
  const relEl = document.getElementById('gift-relation');
  if (relEl) relEl.value = 'មិត្តភក្តិ';
  const invEl = document.getElementById('gift-invite-method');
  if (invEl) invEl.value = 'ផ្ទាល់';
  populateProvinces();
}

function cancelGiftEditAndBack() {
  resetGiftForm();
  switchView('gifts-table-view');
}

function editGift(id) {
  const gift = state.gifts.find(g => String(g.id) === String(id));
  if (!gift) return;

  state.editingGiftId = id;
  switchView('gift-entry-view');

  document.getElementById('gift-guest-name').value = gift.guest_name || '';
  document.getElementById('gift-gender').value = gift.gender || 'ប្រុស';
  const sideEl = document.getElementById('gift-side');
  if (sideEl) sideEl.value = gift.guest_side || 'ខាងប្រុស';
  const relEl = document.getElementById('gift-relation');
  if (relEl) relEl.value = gift.relation || 'មិត្តភក្តិ';
  const invEl = document.getElementById('gift-invite-method');
  if (invEl) invEl.value = gift.invite_method || 'ផ្ទាល់';
  document.getElementById('gift-amount').value = gift.amount || 0;
  document.getElementById('gift-currency').value = gift.currency || 'USD';
  document.getElementById('gift-status').value = gift.status || 'ជំពាក់ដៃយើង';
  document.getElementById('gift-note').value = gift.note || '';

  // Match locations (District & Commune are optional; supports items attached directly to Province/District)
  const provObj = matchGiftLocationOption('Province', gift.province);
  if (provObj) {
    populateProvinces(provObj.id);
    populateDistricts(provObj.id);
    const provIds = getEquivalentLocationIds('Province', provObj.id);
    const distObj = gift.district
      ? state.locations.find(l => l.type === 'District' && provIds.has(String(l.parent_id)) && normalizeLocationCompareKey('District', l.name_kh) === normalizeLocationCompareKey('District', gift.district))
      : null;
    if (distObj) {
      populateDistricts(provObj.id, distObj.id);
      populateCommunes(distObj.id);
    } else if (gift.district) {
      ensureGiftSelectOption('gift-district', gift.district);
    }

    const comScopeParents = new Set();
    if (distObj) {
      getEquivalentLocationIds('District', distObj.id).forEach(id => comScopeParents.add(id));
    } else {
      provIds.forEach(id => comScopeParents.add(id));
      getDistrictIdsForProvince(provObj.id).forEach(id => comScopeParents.add(id));
    }
    const comObj = gift.commune
      ? state.locations.find(l => l.type === 'Commune' && comScopeParents.has(String(l.parent_id)) && normalizeLocationCompareKey('Commune', l.name_kh) === normalizeLocationCompareKey('Commune', gift.commune))
      : null;
    if (comObj) {
      populateCommunes(distObj ? distObj.id : '', comObj.id);
    } else if (gift.commune) {
      ensureGiftSelectOption('gift-commune', gift.commune);
    }

    const vilAllowedParents = getAllowedVillageParentIds(comObj ? comObj.id : '', distObj ? distObj.id : '', provObj.id);
    const vilObj = gift.village
      ? state.locations.find(l => l.type === 'Village' && vilAllowedParents.has(String(l.parent_id)) && normalizeLocationCompareKey('Village', l.name_kh) === normalizeLocationCompareKey('Village', gift.village))
      : null;
    if (vilObj) {
      populateVillages(comObj ? comObj.id : '', vilObj.id);
    } else if (gift.village) {
      ensureGiftSelectOption('gift-village', gift.village);
    }
    renderGiftQuickLocations();
  }

  const submitBtn = document.getElementById('gift-form-submit-btn');
  if (submitBtn) submitBtn.textContent = 'កែប្រែចំណងដៃ (Update)';
  const heading = document.getElementById('gift-form-heading');
  if (heading) heading.textContent = 'កែប្រែចំណងដៃ (Edit Gift)';
  const cancelBtn = document.getElementById('gift-cancel-edit-btn');
  if (cancelBtn) {
    cancelBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> <span>បោះបង់ការកែប្រែ (Cancel)</span>';
    cancelBtn.classList.remove('hidden');
  }
}

function deleteGift(id) {
  const gift = state.gifts.find(g => String(g.id) === String(id));
  openDeleteConfirmModal({
    title: 'បញ្ជាក់ការលុបចំណងដៃ',
    message: 'តើបងពិតជាចង់លុបទិន្នន័យចំណងដៃនេះចេញពីបញ្ជីមែនទេ?',
    itemName: gift ? gift.guest_name : '',
    onConfirm: async () => {
      if (state.apiUrl) {
        const res = await callBackend('deleteGift', 'POST', { id: id });
        if (res && res.success) {
          showToast('លុបទិន្នន័យចំណងដៃជោគជ័យ!', 'success');
        }
      } else {
        showToast('លុបក្នុងទម្រង់ Offline ជោគជ័យ!', 'info');
      }

      state.gifts = state.gifts.filter(g => String(g.id) !== String(id));
      renderDashboard();
      renderGiftsTable();
    }
  });
}

async function handleExpenseSubmit(e) {
  e.preventDefault();

  const expenseName = document.getElementById('expense-name').value;
  const totalAmount = parseFloat(document.getElementById('expense-total').value) || 0;
  const deposit = parseFloat(document.getElementById('expense-deposit').value) || 0;
  const balance = totalAmount - deposit;
  const currency = document.getElementById('expense-currency').value;
  const date = document.getElementById('expense-date').value;
  const paymentMethod = document.getElementById('expense-payment-method').value;
  const note = document.getElementById('expense-note').value.trim();

  if (!expenseName) {
    showToast('សូមជ្រើសរើស ឬបញ្ចូលឈ្មោះចំណាយ!', 'warning');
    return;
  }
  if (totalAmount <= 0) {
    showToast('សូមបញ្ចូលថ្លៃសរុបឱ្យបានត្រឹមត្រូវ!', 'warning');
    return;
  }

  const expenseData = {
    expense_name: expenseName,
    total_amount: totalAmount,
    deposit: deposit,
    balance: balance,
    currency: currency,
    date: date,
    payment_method: paymentMethod,
    note: note
  };

  if (state.editingExpenseId) {
    expenseData.id = state.editingExpenseId;
    if (state.apiUrl) {
      const res = await callBackend('updateExpense', 'POST', expenseData);
      if (res && res.success) {
        showToast(res.message || 'កែប្រែការចំណាយជោគជ័យ!', 'success');
      }
    }
    const idx = state.expenses.findIndex(e => String(e.id) === String(state.editingExpenseId));
    if (idx !== -1) {
      state.expenses[idx] = { ...state.expenses[idx], ...expenseData };
    }
    state.editingExpenseId = null;
    const submitBtn = document.getElementById('expense-form-submit-btn');
    if (submitBtn) submitBtn.textContent = 'រក្សាទុកការចំណាយ';
    const heading = document.getElementById('expense-form-heading');
    if (heading) heading.textContent = 'កត់ត្រាការចំណាយ (Expense Entry Form)';
    const cancelBtn = document.getElementById('expense-cancel-edit-btn');
    if (cancelBtn) cancelBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> <span>ត្រឡប់ក្រោយ (Back)</span>';
  } else {
    if (state.apiUrl) {
      const res = await callBackend('addExpense', 'POST', expenseData);
      if (res && res.success) {
        expenseData.id = res.id;
        showToast(res.message || 'រក្សាទុកការចំណាយជោគជ័យ!', 'success');
      }
    } else {
      expenseData.id = 'EXP_' + Date.now();
      showToast('រក្សាទុកការចំណាយក្នុងទម្រង់ Offline ជោគជ័យ!', 'success');
    }
    expenseData.created_at = new Date().toLocaleString('km-KH');
    state.expenses.unshift(expenseData);
  }

  resetExpenseForm();
  renderDashboard();
  renderExpensesTable();
  switchView('expenses-table-view');
}

function resetExpenseForm() {
  const form = document.getElementById('expense-form');
  if (form) form.reset();
  state.editingExpenseId = null;
  const submitBtn = document.getElementById('expense-form-submit-btn');
  if (submitBtn) submitBtn.textContent = 'រក្សាទុកការចំណាយ';
  const heading = document.getElementById('expense-form-heading');
  if (heading) heading.textContent = 'កត់ត្រាការចំណាយ (Expense Entry Form)';
  const cancelBtn = document.getElementById('expense-cancel-edit-btn');
  if (cancelBtn) cancelBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i> <span>ត្រឡប់ក្រោយ (Back)</span>';
  const dateInput = document.getElementById('expense-date');
  if (dateInput) dateInput.valueAsDate = new Date();
  populateExpenseCategories();
  updateExpenseBalanceCalculation();
}

function cancelExpenseEditAndBack() {
  resetExpenseForm();
  switchView('expenses-table-view');
}

function editExpense(id) {
  const expense = state.expenses.find(e => String(e.id) === String(id));
  if (!expense) return;

  state.editingExpenseId = id;
  switchView('expense-entry-view');

  const expName = expense.expense_name ? String(expense.expense_name).trim() : '';
  if (expName && !state.expenseCategories.includes(expName)) {
    state.expenseCategories.push(expName);
  }
  populateExpenseCategories(expName);

  const nameSelect = document.getElementById('expense-name');
  if (nameSelect) {
    nameSelect.value = expName;
    if (expName && nameSelect.value !== expName) {
      const opt = document.createElement('option');
      opt.value = expName;
      opt.textContent = expName;
      opt.selected = true;
      nameSelect.appendChild(opt);
      nameSelect.value = expName;
    }
  }

  document.getElementById('expense-total').value = expense.total_amount != null ? expense.total_amount : 0;
  document.getElementById('expense-deposit').value = expense.deposit != null ? expense.deposit : 0;
  document.getElementById('expense-balance').value = expense.balance != null ? expense.balance : 0;
  document.getElementById('expense-currency').value = expense.currency || 'USD';
  document.getElementById('expense-date').value = expense.date ? expense.date.substring(0, 10) : '';
  document.getElementById('expense-payment-method').value = expense.payment_method || 'សាច់ប្រាក់';
  document.getElementById('expense-note').value = expense.note || '';

  const submitBtn = document.getElementById('expense-form-submit-btn');
  if (submitBtn) submitBtn.textContent = 'កែប្រែការចំណាយ (Update)';

  const heading = document.getElementById('expense-form-heading');
  if (heading) heading.textContent = 'កែប្រែការចំណាយ (Edit Expense)';

  const cancelBtn = document.getElementById('expense-cancel-edit-btn');
  if (cancelBtn) {
    cancelBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> <span>បោះបង់ការកែប្រែ (Cancel)</span>';
    cancelBtn.classList.remove('hidden');
  }
}

function deleteExpense(id) {
  const expense = state.expenses.find(e => String(e.id) === String(id));
  openDeleteConfirmModal({
    title: 'បញ្ជាក់ការលុបការចំណាយ',
    message: 'តើបងពិតជាចង់លុបទិន្នន័យចំណាយនេះចេញពីបញ្ជីមែនទេ?',
    itemName: expense ? expense.expense_name : '',
    onConfirm: async () => {
      if (state.apiUrl) {
        const res = await callBackend('deleteExpense', 'POST', { id: id });
        if (res && res.success) {
          showToast('លុបទិន្នន័យចំណាយជោគជ័យ!', 'success');
        }
      } else {
        showToast('លុបក្នុងទម្រង់ Offline ជោគជ័យ!', 'info');
      }

      state.expenses = state.expenses.filter(e => String(e.id) !== String(id));
      renderDashboard();
      renderExpensesTable();
    }
  });
}

// ==========================================
// DASHBOARD & SUMMARY CALCULATIONS
// ==========================================

function renderDashboard() {
  let giftUSD = 0, giftKHR = 0;
  let expUSD = 0, expKHR = 0;
  let depositUSD = 0, depositKHR = 0;
  let dueUSD = 0, dueKHR = 0;

  state.gifts.forEach(g => {
    const val = parseFloat(g.amount) || 0;
    if (String(g.currency).toUpperCase() === 'USD' || String(g.currency) === '$') {
      giftUSD += val;
    } else {
      giftKHR += val;
    }
  });

  state.expenses.forEach(e => {
    const total = parseFloat(e.total_amount) || 0;
    const dep = parseFloat(e.deposit) || 0;
    const bal = parseFloat(e.balance != null ? e.balance : (total - dep)) || 0;

    if (String(e.currency).toUpperCase() === 'USD' || String(e.currency) === '$') {
      expUSD += total;
      depositUSD += dep;
      dueUSD += bal;
    } else {
      expKHR += total;
      depositKHR += dep;
      dueKHR += bal;
    }
  });

  const netUSD = giftUSD - expUSD;
  const netKHR = giftKHR - expKHR;

  // Format Display: Gifts Total
  const giftUsdEl = document.getElementById('dash-gift-usd');
  const giftKhrEl = document.getElementById('dash-gift-khr');
  const giftCountEl = document.getElementById('dash-gift-count');
  if (giftUsdEl) giftUsdEl.textContent = '$' + giftUSD.toLocaleString();
  if (giftKhrEl) giftKhrEl.textContent = giftKHR.toLocaleString() + ' ៛';
  if (giftCountEl) giftCountEl.textContent = state.gifts.length;

  // Expenses Total
  const expUsdEl = document.getElementById('dash-exp-usd');
  const expKhrEl = document.getElementById('dash-exp-khr');
  const expCountEl = document.getElementById('dash-exp-count');
  if (expUsdEl) expUsdEl.textContent = '$' + expUSD.toLocaleString();
  if (expKhrEl) expKhrEl.textContent = expKHR.toLocaleString() + ' ៛';
  if (expCountEl) expCountEl.textContent = state.expenses.length;

  // Total Paid (បានទូទាត់រួច - កក់ & បង់គ្រប់)
  const depUsdEl = document.getElementById('dash-deposit-usd');
  const depKhrEl = document.getElementById('dash-deposit-khr');
  if (depUsdEl) depUsdEl.textContent = '$' + depositUSD.toLocaleString();
  if (depKhrEl) depKhrEl.textContent = depositKHR.toLocaleString() + ' ៛';

  // Remaining Due to Vendors (នៅសល់ត្រូវសងគេ / នៅខ្វះ)
  const dueUsdEl = document.getElementById('dash-due-usd');
  const dueKhrEl = document.getElementById('dash-due-khr');
  if (dueUsdEl) dueUsdEl.textContent = '$' + dueUSD.toLocaleString();
  if (dueKhrEl) dueKhrEl.textContent = dueKHR.toLocaleString() + ' ៛';

  // Net Profit/Loss (តុល្យភាពសុទ្ធ: ចំណូលដកចំណាយ)
  const netUsdEl = document.getElementById('dash-net-usd');
  const netKhrEl = document.getElementById('dash-net-khr');

  if (netUsdEl) {
    netUsdEl.textContent = (netUSD >= 0 ? '+$' : '-$') + Math.abs(netUSD).toLocaleString();
    netUsdEl.className = netUSD >= 0 ? 'text-lg sm:text-2xl font-extrabold text-emerald-600' : 'text-lg sm:text-2xl font-extrabold text-rose-600';
  }

  if (netKhrEl) {
    netKhrEl.textContent = (netKHR >= 0 ? '+' : '-') + Math.abs(netKHR).toLocaleString() + ' ៛';
    netKhrEl.className = netKHR >= 0 ? 'text-xs sm:text-sm font-semibold text-emerald-600' : 'text-xs sm:text-sm font-semibold text-rose-600';
  }

  // Returned Gifts Total (បានសងដៃគេវិញ — uses returnAmount when recorded, else original amount)
  const returnedTotals = getSettledReturnTotals();
  const retUsdEl = document.getElementById('dash-returned-usd');
  const retKhrEl = document.getElementById('dash-returned-khr');
  const retCountEl = document.getElementById('dash-returned-count');
  if (retUsdEl) retUsdEl.textContent = '$' + returnedTotals.usd.toLocaleString();
  if (retKhrEl) retKhrEl.textContent = returnedTotals.khr.toLocaleString() + ' ៛';
  if (retCountEl) retCountEl.textContent = returnedTotals.count;

  // Recent Gifts Preview (Desktop Table)
  const recentGiftsList = document.getElementById('dash-recent-gifts');
  if (recentGiftsList) {
    if (state.gifts.length === 0) {
      recentGiftsList.innerHTML = '<tr><td colspan="4" class="px-4 py-4 text-center text-gray-400">មិនទាន់មានទិន្នន័យចំណងដៃនៅឡើយទេ</td></tr>';
    } else {
      const recents = state.gifts.slice(0, 5);
      recentGiftsList.innerHTML = recents.map(g => {
        const isSettled = g.status === 'សងដៃរួច';
        return `
        <tr class="border-b hover:bg-pink-50/50 ${isSettled ? 'bg-emerald-50/30 opacity-80' : ''}">
          <td class="px-4 py-3 font-medium text-gray-800 ${isSettled ? 'gift-settled-strike' : ''}">${escapeHtml(g.guest_name)}</td>
          <td class="px-4 py-3 text-sm text-gray-500">${escapeHtml(g.province || '—')}</td>
          <td class="px-4 py-3 font-semibold ${g.currency === 'USD' ? 'text-emerald-700' : 'text-amber-700'} ${isSettled ? 'gift-settled-strike' : ''}">
            ${g.currency === 'USD' ? '$' : ''}${Number(g.amount).toLocaleString()}${g.currency === 'USD' ? '' : ' ៛'}
          </td>
          <td class="px-4 py-3">
            <span class="px-2 py-0.5 text-xs rounded-full ${getStatusBadgeClass(g.status)}">${getGiftStatusLabel(g.status)}</span>
          </td>
        </tr>
      `;
      }).join('');
    }
  }

  // Recent Gifts Preview (Mobile List)
  const recentMobile = document.getElementById('dash-recent-gifts-mobile');
  if (recentMobile) {
    if (state.gifts.length === 0) {
      recentMobile.innerHTML = '<div class="py-4 text-center text-gray-400 text-xs">មិនទាន់មានទិន្នន័យចំណងដៃនៅឡើយទេ</div>';
    } else {
      const recents = state.gifts.slice(0, 5);
      recentMobile.innerHTML = recents.map(g => {
        const isSettled = g.status === 'សងដៃរួច';
        return `
        <div class="py-2.5 px-1 flex items-center justify-between border-b border-gray-100 last:border-b-0 hover:bg-pink-50/30 transition ${isSettled ? 'bg-emerald-50/25 opacity-80' : ''}">
          <div class="flex items-center gap-2.5 min-w-0 pr-2">
            <div class="w-8 h-8 rounded-full ${g.guest_side === 'ខាងស្រី' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
              ${escapeHtml((g.guest_name || 'ភ្').substring(0, 1))}
            </div>
            <div class="min-w-0">
              <div class="font-bold text-gray-900 text-xs sm:text-sm truncate ${isSettled ? 'gift-settled-strike' : ''}">${escapeHtml(g.guest_name)}</div>
              <div class="text-[10px] text-gray-500 flex items-center gap-1 truncate mt-0.5">
                <i class="fa-solid fa-location-dot text-pink-500 text-[9px]"></i>
                <span class="truncate">${escapeHtml(g.province || '—')}</span>
                ${g.guest_side ? `<span class="text-gray-300">•</span><span class="${g.guest_side === 'ខាងស្រី' ? 'text-pink-600' : 'text-blue-600'} font-semibold">${escapeHtml(g.guest_side)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="font-bold text-xs sm:text-sm ${g.currency === 'USD' ? 'text-emerald-600' : 'text-amber-600'} whitespace-nowrap ${isSettled ? 'gift-settled-strike' : ''}">
              ${g.currency === 'USD' ? '+$' : '+'}${Number(g.amount).toLocaleString()}${g.currency === 'USD' ? '' : ' ៛'}
            </div>
            <span class="inline-block px-2 py-0.5 text-[9px] rounded-full font-medium ${getStatusBadgeClass(g.status)} mt-0.5 whitespace-nowrap">
              ${getGiftStatusLabel(g.status)}
            </span>
          </div>
        </div>
      `;
      }).join('');
    }
  }

  renderDashboardUpcomingReturns();
}

// ==========================================
// RETURN GIFT / UPCOMING EVENTS (ណាត់ទៅសងដៃ)
// ==========================================

const RETURN_EVENT_TYPES = [
  { key: 'ការ', label: '💍 ការ', icon: '💍' },
  { key: 'ឡើងផ្ទះ', label: '🏠 ឡើងផ្ទះ', icon: '🏠' },
  { key: 'បង្កក់កូន', label: '👶 បង្កក់កូន', icon: '👶' },
  { key: 'ភ្ជាប់ពាក្យ', label: '💐 ភ្ជាប់ពាក្យ', icon: '💐' },
  { key: 'ខួបកំណើត', label: '🎂 ខួបកំណើត', icon: '🎂' },
  { key: 'បុណ្យ', label: '🙏 បុណ្យ', icon: '🙏' },
  { key: 'ផ្សេងៗ', label: '📌 ផ្សេងៗ', icon: '📌' }
];

const KHMER_MONTH_MAP = {
  'មករា': 1, 'កុម្ភៈ': 2, 'កុម្ភះ': 2, 'មីនា': 3, 'មេសា': 4,
  'ឧសភា': 5, 'មិថុនា': 6, 'កក្កដា': 7, 'សីហា': 8,
  'កញ្ញា': 9, 'តុលា': 10, 'វិច្ឆិកា': 11, 'ធ្នូ': 12
};

function getReturnEventMeta(eventType) {
  const clean = String(eventType || '').replace('បង្កាកកូន', 'បង្កក់កូន').trim();
  return RETURN_EVENT_TYPES.find(t => t.key === clean) || { key: clean || 'ផ្សេងៗ', label: `📌 ${clean || 'ផ្សេងៗ'}`, icon: '📌' };
}

const KHMER_MONTH_NAMES = [
  'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
];

function parseSingleReturnEventTag(content, gift) {
  const parts = String(content || '').split('|').map(p => p.trim());
  const eventType = (parts[0] || 'ការ').replace('បង្កាកកូន', 'បង្កក់កូន');
  const eventDate = (parts[1] && /^\d{4}-\d{2}-\d{2}$/.test(parts[1])) ? parts[1] : '';
  let returnAmount = null;
  let returnCurrency = String(gift?.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';

  if (parts[2]) {
    if (parts[2].includes('$') || /USD/i.test(parts[2])) returnCurrency = 'USD';
    else if (parts[2].includes('៛') || /KHR/i.test(parts[2])) returnCurrency = 'KHR';
    const numVal = parseFloat(parts[2].replace(/[^\d.]/g, ''));
    if (!isNaN(numVal) && numVal > 0) returnAmount = numVal;
  }

  let done = gift?.status === 'សងដៃរួច';
  if (parts[3] !== undefined && parts[3] !== '') {
    done = /^(រួច|done|paid|settled|សងរួច|សងដៃរួច)$/i.test(parts[3]);
  }

  return { eventType, eventDate, returnAmount, returnCurrency, done };
}

function parseGiftReturnEvents(gift) {
  const rawNote = String(gift?.note || '').trim();
  if (!rawNote) return { events: [], plainNote: '', isStructured: false };

  // 1. Parse ALL structured [សងដៃ: ...] tags (supports unlimited events across years!)
  const tagRegex = /\[សងដៃ:\s*([^\]]+)\]/g;
  const events = [];
  let match;
  while ((match = tagRegex.exec(rawNote)) !== null) {
    events.push(parseSingleReturnEventTag(match[1], gift));
  }

  if (events.length > 0) {
    const plainNote = rawNote.replace(/\[សងដៃ:\s*[^\]]+\]/g, '').replace(/\s{2,}/g, ' ').trim();
    return { events, plainNote, isStructured: true };
  }

  // 2. Smart auto-detect from plain-text notes (e.g. "ការ ថ្ងៃទី 03 មករា ឆ្នាំ 2027")
  const normalized = rawNote.replace(/[\u17e0-\u17e9]/g, ch => String(ch.charCodeAt(0) - 0x17e0));
  let detectedType = '';
  const typeCandidates = ['បង្កក់កូន', 'បង្កាកកូន', 'ភ្ជាប់ពាក្យ', 'ខួបកំណើត', 'ឡើងផ្ទះ', 'បុណ្យ', 'ការ'];
  for (const t of typeCandidates) {
    if (normalized.includes(t)) {
      detectedType = t === 'បង្កាកកូន' ? 'បង្កក់កូន' : t;
      break;
    }
  }

  let detectedDate = '';
  const khDateMatch = normalized.match(/(\d{1,2})\s*(មករា|កុម្ភៈ|កុម្ភះ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ)\s*(?:ឆ្នាំ\s*)?(\d{4})/);
  if (khDateMatch) {
    const d = String(parseInt(khDateMatch[1], 10)).padStart(2, '0');
    const m = String(KHMER_MONTH_MAP[khDateMatch[2]]).padStart(2, '0');
    detectedDate = `${khDateMatch[3]}-${m}-${d}`;
  } else {
    const isoMatch = normalized.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    const dmyMatch = normalized.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (isoMatch) {
      detectedDate = `${isoMatch[1]}-${String(isoMatch[2]).padStart(2, '0')}-${String(isoMatch[3]).padStart(2, '0')}`;
    } else if (dmyMatch) {
      detectedDate = `${dmyMatch[3]}-${String(dmyMatch[2]).padStart(2, '0')}-${String(dmyMatch[1]).padStart(2, '0')}`;
    }
  }

  if (detectedType && detectedDate) {
    return {
      events: [{
        eventType: detectedType,
        eventDate: detectedDate,
        returnAmount: null,
        returnCurrency: String(gift?.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR',
        done: gift?.status === 'សងដៃរួច'
      }],
      plainNote: rawNote,
      isStructured: false
    };
  }

  return { events: [], plainNote: rawNote, isStructured: false };
}

function parseGiftReturnInfo(gift) {
  const parsed = parseGiftReturnEvents(gift);
  if (parsed.events.length === 0) return null;
  // Return soonest pending event, else latest event
  const pending = parsed.events.filter(e => !e.done)
    .sort((a, b) => (a.eventDate || '9999-12-31').localeCompare(b.eventDate || '9999-12-31'));
  const primary = pending.length > 0 ? pending[0] : parsed.events[parsed.events.length - 1];
  return {
    ...primary,
    events: parsed.events,
    plainNote: parsed.plainNote,
    isStructured: parsed.isStructured
  };
}

function buildGiftNoteWithEvents(events, extraNote = '') {
  const cleanExtra = String(extraNote || '').trim();
  const tags = (events || []).map(ev => {
    const parts = [ev.eventType || 'ការ', ev.eventDate || ''];
    const amtNum = Number(ev.returnAmount) || 0;
    const amtStr = amtNum > 0
      ? (ev.returnCurrency === 'USD' ? `$${amtNum.toLocaleString()}` : `${amtNum.toLocaleString()} ៛`)
      : '';
    parts.push(amtStr);
    parts.push(ev.done ? 'រួច' : 'រង់ចាំ');
    return `[សងដៃ: ${parts.join(' | ')}]`;
  });
  return [...tags, cleanExtra].filter(Boolean).join(' ');
}

function getReturnDaysDiff(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function formatReturnDateDisplay(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function formatReturnMoney(amount, currency) {
  const num = Number(amount) || 0;
  return currency === 'USD' ? `$${num.toLocaleString()}` : `${num.toLocaleString()} ៛`;
}

function renderGiftReturnBadgesHtml(gift, compact = false) {
  const parsed = parseGiftReturnEvents(gift);
  if (parsed.events.length === 0) return '';

  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
  let totalUSD = 0;
  let totalKHR = 0;

  const lines = parsed.events.map((ev, idx) => {
    const meta = getReturnEventMeta(ev.eventType);
    const isDone = ev.done || gift.status === 'សងដៃរួច';
    const diff = ev.eventDate ? getReturnDaysDiff(ev.eventDate) : null;

    let countdownHtml = '';
    if (!isDone && diff !== null) {
      if (diff < 0) {
        countdownHtml = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-300 whitespace-nowrap">⚠️ ហួស ${Math.abs(diff)} ថ្ងៃ</span>`;
      } else if (diff === 0) {
        countdownHtml = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white animate-pulse whitespace-nowrap">🔥 ថ្ងៃនេះ!</span>`;
      } else if (diff <= 7) {
        countdownHtml = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-orange-100 text-orange-800 border border-orange-300 whitespace-nowrap">⏰ នៅសល់ ${diff} ថ្ងៃ</span>`;
      } else {
        countdownHtml = `<span class="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">📅 នៅសល់ ${diff} ថ្ងៃ</span>`;
      }
    }

    let amountHtml = '';
    if (ev.returnAmount && Number(ev.returnAmount) > 0) {
      if (ev.returnCurrency === 'USD') totalUSD += Number(ev.returnAmount);
      else totalKHR += Number(ev.returnAmount);

      let diffTag = '';
      if (parsed.events.length === 1 && origCurr === ev.returnCurrency) {
        const delta = Number(ev.returnAmount) - (Number(gift.amount) || 0);
        if (delta > 0) diffTag = ` (+${formatReturnMoney(delta, origCurr)})`;
        else if (delta < 0) diffTag = ` (${formatReturnMoney(delta, origCurr)})`;
      }
      amountHtml = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isDone ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'} whitespace-nowrap">${isDone ? '✅ បានសង' : 'សង'} ${formatReturnMoney(ev.returnAmount, ev.returnCurrency)}${diffTag}</span>`;
    } else if (isDone) {
      amountHtml = `<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap">✅ រួច</span>`;
    }

    const roundPrefix = parsed.events.length > 1 ? `<span class="text-[10px] font-bold text-gray-500">${idx + 1}.</span>` : '';
    return `
      <div class="flex flex-wrap items-center gap-1 ${compact ? '' : 'mt-0.5'}">
        ${roundPrefix}
        <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isDone ? 'bg-gray-100 text-gray-500 border border-gray-200 gift-settled-strike' : 'bg-amber-100 text-amber-800 border border-amber-200'} whitespace-nowrap">
          ${meta.icon} ${escapeHtml(meta.key)}${ev.eventDate ? ' • ' + formatReturnDateDisplay(ev.eventDate) : ''}
        </span>
        ${countdownHtml}
        ${amountHtml}
      </div>
    `;
  });

  if (parsed.events.length >= 2 && (totalUSD > 0 || totalKHR > 0)) {
    lines.push(`
      <div class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-bold text-indigo-800">
        Σ សរុប ${parsed.events.length} ដង៖ ${formatBudgetSummary(totalUSD, totalKHR)}
      </div>
    `);
  }

  return lines.join('');
}

function getUpcomingReturnStats() {
  const items = [];
  let budgetUSD = 0;
  let budgetKHR = 0;

  state.gifts.forEach(g => {
    const parsed = parseGiftReturnEvents(g);
    parsed.events.forEach((ev, idx) => {
      if (ev.done || g.status === 'សងដៃរួច') return;
      const diff = ev.eventDate ? getReturnDaysDiff(ev.eventDate) : null;
      const origCurr = String(g.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
      const planAmt = ev.returnAmount && ev.returnAmount > 0 ? Number(ev.returnAmount) : (Number(g.amount) || 0);
      const planCurr = ev.returnAmount && ev.returnAmount > 0 ? ev.returnCurrency : origCurr;
      if (planCurr === 'USD') budgetUSD += planAmt;
      else budgetKHR += planAmt;
      items.push({ gift: g, info: ev, eventIndex: idx, diff, planAmt, planCurr });
    });
  });

  items.sort((a, b) => {
    const da = a.info.eventDate || '9999-12-31';
    const db = b.info.eventDate || '9999-12-31';
    return da.localeCompare(db);
  });

  return { items, budgetUSD, budgetKHR };
}

function formatBudgetSummary(usd, khr) {
  const parts = [];
  if (usd > 0) parts.push('$' + usd.toLocaleString());
  if (khr > 0) parts.push(khr.toLocaleString() + ' ៛');
  return parts.join(' + ');
}

function renderDashboardUpcomingReturns() {
  const section = document.getElementById('dash-upcoming-returns-section');
  const listEl = document.getElementById('dash-upcoming-returns-list');
  const budgetEl = document.getElementById('dash-upcoming-budget-text');
  if (!section || !listEl) return;

  const { items, budgetUSD, budgetKHR } = getUpcomingReturnStats();
  if (items.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  const budgetText = formatBudgetSummary(budgetUSD, budgetKHR);
  if (budgetEl) {
    budgetEl.textContent = `មាន ${items.length} កម្មវិធី${budgetText ? ` • ត្រៀមថវិកាសងសរុប ≈ ${budgetText}` : ''}`;
  }

  listEl.innerHTML = items.slice(0, 5).map(({ gift, info, diff, planAmt, planCurr }) => {
    const meta = getReturnEventMeta(info.eventType);
    let badgeClass = 'bg-sky-50 text-sky-700 border-sky-200';
    let badgeText = diff !== null ? `នៅសល់ ${diff} ថ្ងៃ` : 'មិនទាន់កំណត់ថ្ងៃ';
    if (diff !== null) {
      if (diff < 0) { badgeClass = 'bg-rose-100 text-rose-800 border-rose-300'; badgeText = `⚠️ ហួស ${Math.abs(diff)} ថ្ងៃ`; }
      else if (diff === 0) { badgeClass = 'bg-rose-500 text-white border-rose-500 animate-pulse'; badgeText = '🔥 ថ្ងៃនេះ!'; }
      else if (diff <= 7) { badgeClass = 'bg-orange-100 text-orange-800 border-orange-300'; badgeText = `⏰ នៅសល់ ${diff} ថ្ងៃ`; }
    }
    return `
      <div class="p-3 rounded-2xl bg-white border border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-amber-50/40 transition">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-bold text-gray-900 text-xs sm:text-sm">${escapeHtml(gift.guest_name)}</span>
            <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">${meta.icon} ${escapeHtml(meta.key)}</span>
            <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full border ${badgeClass}">${badgeText}</span>
          </div>
          <div class="text-[11px] text-gray-500 mt-0.5">
            ${info.eventDate ? `ថ្ងៃកម្មវិធី: ${formatReturnDateDisplay(info.eventDate)} • ` : ''}គេចងដើម: ${formatReturnMoney(gift.amount, gift.currency === 'USD' ? 'USD' : 'KHR')}
            ${info.returnAmount ? ` → <strong class="text-emerald-700">សង ${formatReturnMoney(planAmt, planCurr)}</strong>` : ''}
          </div>
        </div>
        <button type="button" onclick="openReturnGiftModal('${gift.id}')" class="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition whitespace-nowrap self-start sm:self-auto cursor-pointer">
          <i class="fa-solid fa-calendar-check mr-1"></i> សងដៃ
        </button>
      </div>
    `;
  }).join('');
}

function getSettledReturnTotals() {
  let count = 0;
  let usd = 0;
  let khr = 0;
  let topupUSD = 0;
  let topupKHR = 0;

  state.gifts.forEach(g => {
    const origCurr = String(g.currency || '').toUpperCase() === 'USD' || g.currency === '$' ? 'USD' : 'KHR';
    const origAmt = Number(g.amount) || 0;
    const parsed = parseGiftReturnEvents(g);
    const doneEvents = parsed.events.filter(ev => ev.done);

    if (doneEvents.length > 0) {
      count += (g.status === 'សងដៃរួច' ? 1 : doneEvents.length);
      doneEvents.forEach(ev => {
        const paidAmt = (ev.returnAmount && Number(ev.returnAmount) > 0) ? Number(ev.returnAmount) : origAmt;
        const paidCurr = (ev.returnAmount && Number(ev.returnAmount) > 0) ? ev.returnCurrency : origCurr;
        if (paidCurr === 'USD') usd += paidAmt;
        else khr += paidAmt;
        if (origCurr === paidCurr && paidAmt > origAmt) {
          if (paidCurr === 'USD') topupUSD += (paidAmt - origAmt);
          else topupKHR += (paidAmt - origAmt);
        }
      });
    } else if (g.status === 'សងដៃរួច') {
      count++;
      if (origCurr === 'USD') usd += origAmt;
      else khr += origAmt;
    }
  });

  return { count, usd, khr, topupUSD, topupKHR };
}

function openSettledReturnsFromDashboard() {
  switchView('gifts-table-view');
  filterGiftsByCard('សងដៃរួច');
}

function openUpcomingReturnsFromDashboard() {
  switchView('gifts-table-view');
  filterGiftsByCard('__upcoming__');
}

function renderReturnEventTypePills(selectedType) {
  const container = document.getElementById('rg-event-type-pills');
  const hiddenInput = document.getElementById('rg-event-type');
  if (!container) return;
  const active = selectedType || 'ការ';
  if (hiddenInput) hiddenInput.value = active;

  container.innerHTML = RETURN_EVENT_TYPES.map(t => {
    const isSelected = t.key === active;
    return `
      <button type="button" onclick="selectReturnEventType('${t.key}')"
        class="px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
          isSelected
            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-amber-50 hover:border-amber-300'
        }">
        ${t.label}
      </button>
    `;
  }).join('');
}

function selectReturnEventType(typeKey) {
  renderReturnEventTypePills(typeKey);
}

function renderReturnQuickTopupButtons(currency, originalAmount) {
  const container = document.getElementById('rg-quick-topup-btns');
  if (!container) return;
  const isNewGuest = document.getElementById('rg-is-new-guest')?.value === '1';

  if (isNewGuest) {
    const presets = currency === 'USD'
      ? [{ label: '$10', val: 10 }, { label: '$20', val: 20 }, { label: '$25', val: 25 }, { label: '$50', val: 50 }, { label: '$100', val: 100 }]
      : [{ label: '50,000 ៛', val: 50000 }, { label: '60,000 ៛', val: 60000 }, { label: '80,000 ៛', val: 80000 }, { label: '100,000 ៛', val: 100000 }, { label: '120,000 ៛', val: 120000 }];
    container.innerHTML = presets.map(p => `
      <button type="button" onclick="setNewGuestInviteAmount(${p.val})"
        class="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold transition cursor-pointer">
        ${p.label}
      </button>
    `).join('');
    return;
  }

  const base = Number(originalAmount) || 0;
  const steps = currency === 'USD'
    ? [{ label: 'ស្មើដើម', add: 0 }, { label: '+$5', add: 5 }, { label: '+$10', add: 10 }, { label: '+$20', add: 20 }]
    : [{ label: 'ស្មើដើម', add: 0 }, { label: '+10,000 ៛', add: 10000 }, { label: '+20,000 ៛', add: 20000 }, { label: '+50,000 ៛', add: 50000 }];

  container.innerHTML = steps.map(st => `
    <button type="button" onclick="applyReturnTopup(${st.add})"
      class="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold transition cursor-pointer">
      ${st.label}
    </button>
  `).join('');
}

function setNewGuestInviteAmount(val) {
  const amtInput = document.getElementById('rg-return-amount');
  if (amtInput) amtInput.value = val;
  updateReturnAmountDiffBadge();
}

function applyReturnTopup(addAmount) {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  const amtInput = document.getElementById('rg-return-amount');
  if (!gift || !amtInput) return;
  const base = Number(gift.amount) || 0;
  amtInput.value = base + Number(addAmount || 0);
  updateReturnAmountDiffBadge();
}

function updateReturnAmountDiffBadge() {
  const badge = document.getElementById('rg-diff-badge');
  const isNewGuest = document.getElementById('rg-is-new-guest')?.value === '1';
  if (isNewGuest) {
    if (badge) badge.classList.add('hidden');
    return;
  }
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  const retAmt = parseFloat(document.getElementById('rg-return-amount')?.value || '0') || 0;
  const retCurr = document.getElementById('rg-return-currency')?.value || 'KHR';
  if (!badge || !gift || retAmt <= 0) {
    if (badge) badge.classList.add('hidden');
    return;
  }
  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
  if (origCurr !== retCurr) {
    badge.classList.add('hidden');
    return;
  }
  const delta = retAmt - (Number(gift.amount) || 0);
  badge.classList.remove('hidden');
  if (delta > 0) {
    badge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200';
    badge.textContent = `ថែមទឹក +${formatReturnMoney(delta, retCurr)}`;
  } else if (delta === 0) {
    badge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200';
    badge.textContent = 'ស្មើដើម';
  } else {
    badge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200';
    badge.textContent = `${formatReturnMoney(delta, retCurr)}`;
  }
}

function renderReturnGiftHistoryInModal(gift, activeEditIdx = -1) {
  const box = document.getElementById('rg-events-history-box');
  const listEl = document.getElementById('rg-events-history-list');
  const headingEl = document.getElementById('rg-history-heading');
  if (!box || !listEl) return;

  const parsed = parseGiftReturnEvents(gift);
  if (parsed.events.length === 0) {
    box.classList.add('hidden');
    return;
  }

  box.classList.remove('hidden');
  if (headingEl) {
    headingEl.textContent = `ប្រវត្តិកម្មវិធីសង/ចងដៃ (${parsed.events.length} លើក)`;
  }

  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
  listEl.innerHTML = parsed.events.map((ev, idx) => {
    const meta = getReturnEventMeta(ev.eventType);
    const isEditingThis = idx === activeEditIdx;
    const amt = ev.returnAmount && ev.returnAmount > 0 ? ev.returnAmount : gift.amount;
    const curr = ev.returnAmount && ev.returnAmount > 0 ? ev.returnCurrency : origCurr;
    return `
      <div class="p-2 rounded-xl border flex items-center justify-between gap-2 ${
        isEditingThis
          ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-300'
          : (ev.done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-gray-200')
      }">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[10px] font-bold text-gray-500">លើកទី ${idx + 1}</span>
            <span class="text-xs font-bold ${ev.done ? 'text-gray-500 gift-settled-strike' : 'text-gray-900'}">${meta.icon} ${escapeHtml(meta.key)}</span>
            ${ev.eventDate ? `<span class="text-[11px] text-gray-500">• ${formatReturnDateDisplay(ev.eventDate)}</span>` : ''}
            <span class="text-[11px] font-bold ${ev.done ? 'text-emerald-700' : 'text-amber-700'}">${formatReturnMoney(amt, curr)}</span>
            <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full ${ev.done ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${ev.done ? '✅ រួច' : '⏰ រង់ចាំ'}</span>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="toggleReturnEventDone(${idx})" title="${ev.done ? 'ប្តូរទៅរង់ចាំវិញ' : 'បញ្ជាក់សងរួច'}"
            class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${ev.done ? 'bg-gray-100 hover:bg-gray-200 text-gray-600' : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'}">
            ${ev.done ? '↩️' : '✅'}
          </button>
          <button type="button" onclick="editReturnEventInModal(${idx})" title="កែប្រែកម្មវិធីនេះ"
            class="px-2 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 text-[11px] font-bold cursor-pointer transition">
            ✏️
          </button>
          <button type="button" onclick="deleteReturnEventInModal(${idx})" title="លុបកម្មវិធីនេះ"
            class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer transition">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function setReturnModalFormMode(labelText = '', isNew = true) {
  const modeEl = document.getElementById('rg-form-mode-label');
  if (!modeEl) return;
  if (!labelText) {
    modeEl.classList.add('hidden');
    return;
  }
  modeEl.classList.remove('hidden');
  modeEl.className = isNew
    ? 'text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-1.5'
    : 'text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5';
  modeEl.textContent = labelText;
}

function editReturnEventInModal(idx) {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;
  const parsed = parseGiftReturnEvents(gift);
  const ev = parsed.events[idx];
  if (!ev) return;

  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
  document.getElementById('rg-edit-index').value = String(idx);
  renderReturnEventTypePills(ev.eventType || 'ការ');
  document.getElementById('rg-event-date').value = ev.eventDate || '';
  const currSel = document.getElementById('rg-return-currency');
  currSel.value = ev.returnCurrency || origCurr;
  document.getElementById('rg-return-amount').value = (ev.returnAmount && ev.returnAmount > 0) ? ev.returnAmount : (Number(gift.amount) || '');
  document.getElementById('rg-extra-note').value = parsed.isStructured ? parsed.plainNote : '';

  renderReturnQuickTopupButtons(currSel.value, gift.amount);
  updateReturnAmountDiffBadge();
  renderReturnGiftHistoryInModal(gift, idx);
  setReturnModalFormMode(`✏️ កំពុងកែប្រែកម្មវិធី លើកទី ${idx + 1} (${ev.eventType})`, false);
}

function startNewReturnEventInModal() {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;
  const parsed = parseGiftReturnEvents(gift);
  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';

  document.getElementById('rg-edit-index').value = '-1';
  renderReturnEventTypePills('បង្កក់កូន');
  document.getElementById('rg-event-date').value = '';
  const currSel = document.getElementById('rg-return-currency');
  currSel.value = origCurr;
  document.getElementById('rg-return-amount').value = Number(gift.amount) || '';
  document.getElementById('rg-extra-note').value = parsed.isStructured ? parsed.plainNote : '';

  renderReturnQuickTopupButtons(currSel.value, gift.amount);
  updateReturnAmountDiffBadge();
  renderReturnGiftHistoryInModal(gift, -1);
  setReturnModalFormMode(`➕ កំពុងបន្ថែមកម្មវិធីថ្មី (លើកទី ${parsed.events.length + 1})`, true);
}

async function persistGiftEventsUpdate(gift, events, plainNote, successMsg) {
  const newNote = buildGiftNoteWithEvents(events, plainNote);
  let newStatus = gift.status || 'ជំពាក់ដៃយើង';
  if (events.length > 0) {
    const doneCount = events.filter(e => e.done).length;
    if (doneCount === events.length) newStatus = 'សងដៃរួច';
    else if (doneCount > 0) newStatus = 'សងខ្លះ';
    else if (newStatus === 'សងដៃរួច') {
      newStatus = Number(gift.amount) === 0 ? 'ជំពាក់គេ' : 'ជំពាក់ដៃយើង';
    }
  }

  gift.note = newNote;
  gift.status = newStatus;

  renderDashboard();
  renderGiftsTable();
  if (!document.getElementById('monthly-events-modal')?.classList.contains('hidden')) {
    renderMonthlyEventsReport();
  }
  if (successMsg) showToast(successMsg, 'success');

  if (state.apiUrl) {
    callBackend('updateGift', 'POST', { id: gift.id, note: newNote, status: newStatus }, true).then(res => {
      if (!res || !res.success) {
        showToast('ចំណាំ៖ ការរក្សាទុកទៅ Google Sheet មានបញ្ហាបណ្តោះអាសន្ន', 'warning');
      }
    });
  }
}

async function toggleReturnEventDone(idx) {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;
  const parsed = parseGiftReturnEvents(gift);
  if (!parsed.events[idx]) return;

  parsed.events[idx].done = !parsed.events[idx].done;
  const plainNote = parsed.isStructured ? parsed.plainNote : '';
  await persistGiftEventsUpdate(
    gift,
    parsed.events,
    plainNote,
    parsed.events[idx].done ? `✅ បានបញ្ជាក់សងរួច (លើកទី ${idx + 1})` : `↩️ បានប្តូរទៅរង់ចាំ (លើកទី ${idx + 1})`
  );
  renderReturnGiftHistoryInModal(gift, Number(document.getElementById('rg-edit-index')?.value));
}

async function deleteReturnEventInModal(idx) {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;
  const parsed = parseGiftReturnEvents(gift);
  if (!parsed.events[idx]) return;

  parsed.events.splice(idx, 1);
  const plainNote = parsed.isStructured ? parsed.plainNote : '';
  await persistGiftEventsUpdate(gift, parsed.events, plainNote, 'បានលុបកម្មវិធីនោះចេញពីប្រវត្តិ');
  if (parsed.events.length === 0) {
    document.getElementById('rg-edit-index').value = '-1';
    setReturnModalFormMode('');
  }
  renderReturnGiftHistoryInModal(gift, -1);
}

function openNewGuestInviteModal() {
  document.getElementById('rg-gift-id').value = '';
  document.getElementById('rg-is-new-guest').value = '1';
  document.getElementById('rg-edit-index').value = '-1';

  const titleEl = document.getElementById('rg-modal-title');
  const subEl = document.getElementById('rg-modal-subtitle');
  const iconEl = document.getElementById('rg-modal-icon');
  if (titleEl) titleEl.textContent = 'បន្ថែមភ្ញៀវថ្មីមកហៅ';
  if (subEl) subEl.textContent = 'កត់ត្រាកម្មវិធីថ្មី (មិនបំប៉ោងចំណងដៃសរុបលើ Dashboard)';
  if (iconEl) iconEl.className = 'fa-solid fa-user-plus';

  document.getElementById('rg-guest-summary-box')?.classList.add('hidden');
  document.getElementById('rg-events-history-box')?.classList.add('hidden');
  document.getElementById('rg-clear-btn')?.classList.add('hidden');
  document.getElementById('rg-new-guest-fields')?.classList.remove('hidden');
  setReturnModalFormMode('');

  document.getElementById('rg-new-guest-name').value = '';
  document.getElementById('rg-new-guest-location').value = '';
  document.getElementById('rg-new-guest-side').value = 'ខាងប្រុស';

  renderReturnEventTypePills('ការ');
  document.getElementById('rg-event-date').value = '';
  const currSel = document.getElementById('rg-return-currency');
  currSel.value = 'KHR';
  document.getElementById('rg-return-amount').value = '';
  document.getElementById('rg-extra-note').value = '';

  renderReturnQuickTopupButtons('KHR', 0);
  updateReturnAmountDiffBadge();

  const modal = document.getElementById('return-gift-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => document.getElementById('rg-new-guest-name')?.focus(), 50);
  }
}

function openReturnGiftModal(giftId, focusEventIndex = null) {
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;

  document.getElementById('rg-is-new-guest').value = '0';
  const titleEl = document.getElementById('rg-modal-title');
  const subEl = document.getElementById('rg-modal-subtitle');
  const iconEl = document.getElementById('rg-modal-icon');
  if (titleEl) titleEl.textContent = 'កត់ត្រាការណាត់ទៅសងដៃ';
  if (subEl) subEl.textContent = 'កំណត់ប្រភេទកម្មវិធី ថ្ងៃកម្មវិធី និងទឹកប្រាក់ត្រូវសងគេវិញ';
  if (iconEl) iconEl.className = 'fa-solid fa-calendar-check';
  document.getElementById('rg-guest-summary-box')?.classList.remove('hidden');
  document.getElementById('rg-new-guest-fields')?.classList.add('hidden');

  const origCurr = String(gift.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
  const parsed = parseGiftReturnEvents(gift);

  document.getElementById('rg-gift-id').value = gift.id;
  document.getElementById('rg-guest-name').textContent = gift.guest_name || '—';
  document.getElementById('rg-guest-location').textContent = [gift.village, gift.commune, gift.district, gift.province].filter(Boolean).join(', ') || 'មិនកំណត់ទីតាំង';
  document.getElementById('rg-original-amount').textContent = formatReturnMoney(gift.amount, origCurr);

  const clearBtn = document.getElementById('rg-clear-btn');
  if (clearBtn) {
    if (parsed.isStructured && parsed.events.length > 0) clearBtn.classList.remove('hidden');
    else clearBtn.classList.add('hidden');
  }

  let initialIdx = -1;
  if (focusEventIndex !== null && parsed.events[focusEventIndex]) {
    initialIdx = focusEventIndex;
  } else if (parsed.events.length > 0) {
    const firstPending = parsed.events.findIndex(e => !e.done);
    initialIdx = firstPending !== -1 ? firstPending : -1;
  }

  const modal = document.getElementById('return-gift-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  if (initialIdx !== -1) {
    editReturnEventInModal(initialIdx);
  } else {
    document.getElementById('rg-edit-index').value = '-1';
    renderReturnEventTypePills(parsed.events.length > 0 ? 'បង្កក់កូន' : 'ការ');
    document.getElementById('rg-event-date').value = '';
    const currSel = document.getElementById('rg-return-currency');
    currSel.value = origCurr;
    document.getElementById('rg-return-amount').value = Number(gift.amount) || '';
    document.getElementById('rg-extra-note').value = parsed.events.length > 0
      ? (parsed.isStructured ? parsed.plainNote : '')
      : (gift.note || '');
    renderReturnQuickTopupButtons(currSel.value, gift.amount);
    updateReturnAmountDiffBadge();
    renderReturnGiftHistoryInModal(gift, -1);
    setReturnModalFormMode(parsed.events.length > 0 ? `➕ កំពុងបន្ថែមកម្មវិធីថ្មី (លើកទី ${parsed.events.length + 1})` : '', true);
  }
}

function closeReturnGiftModal() {
  const modal = document.getElementById('return-gift-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function saveReturnGiftPlan(markSettled = false) {
  const isNewGuest = document.getElementById('rg-is-new-guest')?.value === '1';
  const eventType = document.getElementById('rg-event-type')?.value || 'ការ';
  const eventDate = document.getElementById('rg-event-date')?.value || '';
  const returnAmount = parseFloat(document.getElementById('rg-return-amount')?.value || '0') || 0;
  const returnCurrency = document.getElementById('rg-return-currency')?.value || 'KHR';
  const extraNote = document.getElementById('rg-extra-note')?.value.trim() || '';

  if (isNewGuest) {
    const guestName = document.getElementById('rg-new-guest-name')?.value.trim() || '';
    const guestLocation = document.getElementById('rg-new-guest-location')?.value.trim() || '';
    const guestSide = document.getElementById('rg-new-guest-side')?.value || 'ខាងប្រុស';

    if (!guestName) {
      showToast('សូមបញ្ចូលឈ្មោះភ្ញៀវថ្មី!', 'warning');
      document.getElementById('rg-new-guest-name')?.focus();
      return;
    }
    if (returnAmount <= 0) {
      showToast('សូមបញ្ចូលទឹកប្រាក់ត្រូវចងគេ!', 'warning');
      document.getElementById('rg-return-amount')?.focus();
      return;
    }

    const newNote = buildGiftNoteWithEvents(
      [{ eventType, eventDate, returnAmount, returnCurrency, done: markSettled }],
      extraNote
    );
    const giftData = {
      guest_name: guestName,
      gender: 'ប្រុស',
      guest_side: guestSide,
      relation: 'ភ្ញៀវថ្មី',
      invite_method: 'ផ្ទាល់',
      amount: 0,
      currency: returnCurrency,
      status: markSettled ? 'សងដៃរួច' : 'ជំពាក់គេ',
      province: guestLocation,
      district: '',
      commune: '',
      village: '',
      note: newNote
    };

    if (state.apiUrl) {
      const res = await callBackend('addGift', 'POST', giftData);
      if (res && res.success) giftData.id = res.id;
      else giftData.id = 'GIFT_' + Date.now();
    } else {
      giftData.id = 'GIFT_' + Date.now();
    }
    giftData.created_at = new Date().toLocaleString('km-KH');
    state.gifts.unshift(giftData);

    closeReturnGiftModal();
    renderDashboard();
    renderGiftsTable();
    if (!document.getElementById('monthly-events-modal')?.classList.contains('hidden')) {
      renderMonthlyEventsReport();
    }
    showToast(
      markSettled
        ? `✅ បានកត់ត្រាចងដៃភ្ញៀវថ្មី "${guestName}" រួចរាល់!`
        : `➕ បានបន្ថែមភ្ញៀវថ្មីមកហៅ "${guestName}" ជោគជ័យ!`,
      'success'
    );
    return;
  }

  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;

  const editIdx = parseInt(document.getElementById('rg-edit-index')?.value || '-1', 10);

  const parsed = parseGiftReturnEvents(gift);
  const events = [...parsed.events];
  const existingDone = (editIdx >= 0 && events[editIdx]) ? events[editIdx].done : false;
  const newEvent = {
    eventType,
    eventDate,
    returnAmount: returnAmount > 0 ? returnAmount : null,
    returnCurrency,
    done: markSettled ? true : existingDone
  };

  if (editIdx >= 0 && events[editIdx]) {
    events[editIdx] = newEvent;
  } else {
    events.push(newEvent);
  }

  closeReturnGiftModal();
  await persistGiftEventsUpdate(
    gift,
    events,
    extraNote,
    markSettled
      ? `✅ បានបញ្ជាក់សងដៃ "${gift.guest_name}" រួចរាល់!`
      : (editIdx >= 0
          ? `📅 បានកែប្រែកម្មវិធីលើកទី ${editIdx + 1} ជោគជ័យ!`
          : `📅 បានបន្ថែមកម្មវិធីថ្មី (លើកទី ${events.length}) ជោគជ័យ!`)
  );
}

async function clearGiftReturnPlan() {
  const giftId = document.getElementById('rg-gift-id')?.value;
  const gift = state.gifts.find(g => String(g.id) === String(giftId));
  if (!gift) return;
  const parsed = parseGiftReturnEvents(gift);
  const cleanNote = parsed.plainNote || '';

  gift.note = cleanNote;
  closeReturnGiftModal();
  renderDashboard();
  renderGiftsTable();
  if (!document.getElementById('monthly-events-modal')?.classList.contains('hidden')) {
    renderMonthlyEventsReport();
  }
  showToast(`បានលុបការណាត់សងដៃទាំងអស់ "${gift.guest_name}"`, 'info');

  if (state.apiUrl) {
    callBackend('updateGift', 'POST', { id: gift.id, note: cleanNote }, true);
  }
}

// ==========================================
// MONTHLY / YEARLY RETURN EVENTS REPORT (មករា – ធ្នូ)
// ==========================================

let activeMonthlyReportMonth = 'all';

function getAllReturnEventsFlattened() {
  const all = [];
  state.gifts.forEach(g => {
    const parsed = parseGiftReturnEvents(g);
    const origCurr = String(g.currency || '').toUpperCase() === 'USD' ? 'USD' : 'KHR';
    parsed.events.forEach((ev, idx) => {
      let year = '';
      let month = 0;
      if (ev.eventDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.eventDate)) {
        year = ev.eventDate.slice(0, 4);
        month = parseInt(ev.eventDate.slice(5, 7), 10);
      }
      const amt = (ev.returnAmount && Number(ev.returnAmount) > 0) ? Number(ev.returnAmount) : (Number(g.amount) || 0);
      const curr = (ev.returnAmount && Number(ev.returnAmount) > 0) ? ev.returnCurrency : origCurr;
      all.push({
        gift: g,
        eventIndex: idx,
        eventType: ev.eventType || 'ការ',
        eventDate: ev.eventDate || '',
        year,
        month,
        amount: amt,
        currency: curr,
        hasExplicitAmount: Boolean(ev.returnAmount && Number(ev.returnAmount) > 0),
        done: Boolean(ev.done)
      });
    });
  });
  return all;
}

function openMonthlyEventsModal(defaultMonth = 'all') {
  activeMonthlyReportMonth = defaultMonth;
  const yearSel = document.getElementById('me-year-filter');
  if (yearSel) {
    const allEvents = getAllReturnEventsFlattened();
    const curYear = String(new Date().getFullYear());
    const years = Array.from(new Set([curYear, ...allEvents.map(e => e.year).filter(Boolean)])).sort();
    yearSel.innerHTML = '<option value="all">ឆ្នាំទាំងអស់</option>' +
      years.map(y => `<option value="${y}" ${y === curYear ? 'selected' : ''}>ឆ្នាំ ${y}</option>`).join('');
  }
  const typeSel = document.getElementById('me-type-filter');
  if (typeSel) typeSel.value = 'all';
  const statusSel = document.getElementById('me-status-filter');
  if (statusSel) statusSel.value = 'all';

  renderMonthlyEventsReport();
  const modal = document.getElementById('monthly-events-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeMonthlyEventsModal() {
  const modal = document.getElementById('monthly-events-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function selectMonthlyReportMonth(m) {
  activeMonthlyReportMonth = m;
  renderMonthlyEventsReport();
}

function selectMonthlyReportType(typeKey) {
  const sel = document.getElementById('me-type-filter');
  if (sel) sel.value = sel.value === typeKey ? 'all' : typeKey;
  renderMonthlyEventsReport();
}

function renderMonthlyEventsReport() {
  const yearFilter = document.getElementById('me-year-filter')?.value || 'all';
  const typeFilter = document.getElementById('me-type-filter')?.value || 'all';
  const statusFilter = document.getElementById('me-status-filter')?.value || 'all';

  const allEvents = getAllReturnEventsFlattened();
  const yearScoped = allEvents.filter(e =>
    (yearFilter === 'all' || e.year === yearFilter) &&
    (typeFilter === 'all' || e.eventType === typeFilter) &&
    (statusFilter === 'all' || (statusFilter === 'done' ? e.done : !e.done))
  );

  // Build month counts for pill badges
  const monthCounts = Array(13).fill(0);
  yearScoped.forEach(e => { if (e.month >= 1 && e.month <= 12) monthCounts[e.month]++; });

  const pillsEl = document.getElementById('me-month-pills');
  if (pillsEl) {
    const allActive = activeMonthlyReportMonth === 'all';
    const pills = [
      `<button type="button" onclick="selectMonthlyReportMonth('all')" class="px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
        allActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-indigo-50'
      }">ទាំងអស់ ១២ ខែ (${yearScoped.length})</button>`
    ];
    for (let m = 1; m <= 12; m++) {
      const isAct = String(activeMonthlyReportMonth) === String(m);
      const cnt = monthCounts[m];
      pills.push(`
        <button type="button" onclick="selectMonthlyReportMonth(${m})" class="px-2.5 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer ${
          isAct
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : (cnt > 0 ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 font-bold' : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50')
        }">${KHMER_MONTH_NAMES[m - 1]}${cnt > 0 ? ` (${cnt})` : ''}</button>
      `);
    }
    pillsEl.innerHTML = pills.join('');
  }

  const filtered = activeMonthlyReportMonth === 'all'
    ? yearScoped
    : yearScoped.filter(e => e.month === Number(activeMonthlyReportMonth));

  // Compute totals
  let doneCount = 0, pendingCount = 0;
  let totalUSD = 0, totalKHR = 0;
  let paidUSD = 0, paidKHR = 0;
  let pendUSD = 0, pendKHR = 0;
  const byType = new Map();

  filtered.forEach(e => {
    if (e.done) {
      doneCount++;
      if (e.currency === 'USD') paidUSD += e.amount;
      else paidKHR += e.amount;
    } else {
      pendingCount++;
      if (e.currency === 'USD') pendUSD += e.amount;
      else pendKHR += e.amount;
    }
    if (e.currency === 'USD') totalUSD += e.amount;
    else totalKHR += e.amount;

    if (!byType.has(e.eventType)) byType.set(e.eventType, { count: 0, usd: 0, khr: 0 });
    const t = byType.get(e.eventType);
    t.count++;
    if (e.currency === 'USD') t.usd += e.amount;
    else t.khr += e.amount;
  });

  const sumCountEl = document.getElementById('me-sum-count');
  const sumCountSubEl = document.getElementById('me-sum-count-sub');
  const sumTotalEl = document.getElementById('me-sum-total');
  const sumPaidEl = document.getElementById('me-sum-paid');
  const sumPendingEl = document.getElementById('me-sum-pending');
  if (sumCountEl) sumCountEl.textContent = `${filtered.length} កម្មវិធី`;
  if (sumCountSubEl) sumCountSubEl.textContent = `✅ សងរួច: ${doneCount} • ⏰ រង់ចាំ: ${pendingCount}`;
  if (sumTotalEl) sumTotalEl.textContent = formatBudgetSummary(totalUSD, totalKHR) || '0 ៛';
  if (sumPaidEl) sumPaidEl.textContent = `✅ សងរួច: ${formatBudgetSummary(paidUSD, paidKHR) || '0'}`;
  if (sumPendingEl) sumPendingEl.textContent = `⏰ នៅត្រៀម: ${formatBudgetSummary(pendUSD, pendKHR) || '0'}`;

  // Type breakdown chips
  const typeBreakEl = document.getElementById('me-type-breakdown');
  if (typeBreakEl) {
    typeBreakEl.innerHTML = Array.from(byType.entries()).map(([tKey, tVal]) => {
      const meta = getReturnEventMeta(tKey);
      const isActive = typeFilter === tKey;
      const tMoney = formatBudgetSummary(tVal.usd, tVal.khr);
      return `
        <button type="button" onclick="selectMonthlyReportType('${escapeHtml(tKey)}')"
          class="px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
            isActive ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-amber-50'
          }">
          ${meta.icon} ${escapeHtml(meta.key)}: ${tVal.count} (${tMoney || '0'})
        </button>
      `;
    }).join('');
  }

  const contentEl = document.getElementById('me-report-content');
  if (!contentEl) return;

  if (activeMonthlyReportMonth === 'all') {
    // 12-Month Summary Table
    const rows = [];
    for (let m = 1; m <= 12; m++) {
      const mEvents = yearScoped.filter(e => e.month === m);
      let mDone = 0, mPend = 0, mUSD = 0, mKHR = 0;
      const mTypes = new Map();
      mEvents.forEach(e => {
        if (e.done) mDone++; else mPend++;
        if (e.currency === 'USD') mUSD += e.amount; else mKHR += e.amount;
        mTypes.set(e.eventType, (mTypes.get(e.eventType) || 0) + 1);
      });
      const typeBadges = Array.from(mTypes.entries()).map(([tk, tc]) => {
        const meta = getReturnEventMeta(tk);
        return `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 whitespace-nowrap">${meta.icon} ${escapeHtml(meta.key)} ${tc}</span>`;
      }).join(' ');
      rows.push(`
        <tr onclick="selectMonthlyReportMonth(${m})" class="border-b cursor-pointer transition ${mEvents.length > 0 ? 'bg-amber-50/30 hover:bg-amber-100/50' : 'hover:bg-gray-50 text-gray-400'}">
          <td class="px-3 py-2.5 font-bold whitespace-nowrap">ខែ${KHMER_MONTH_NAMES[m - 1]}</td>
          <td class="px-3 py-2.5 text-center font-extrabold ${mEvents.length > 0 ? 'text-indigo-700' : 'text-gray-300'}">${mEvents.length}</td>
          <td class="px-3 py-2.5"><div class="flex flex-wrap gap-1">${typeBadges || '—'}</div></td>
          <td class="px-3 py-2.5 text-center text-xs font-bold text-emerald-700">${mDone || '—'}</td>
          <td class="px-3 py-2.5 text-center text-xs font-bold text-amber-700">${mPend || '—'}</td>
          <td class="px-3 py-2.5 text-right font-bold whitespace-nowrap ${mEvents.length > 0 ? 'text-gray-900' : 'text-gray-300'}">${formatBudgetSummary(mUSD, mKHR) || '—'}</td>
        </tr>
      `);
    }
    contentEl.innerHTML = `
      <div class="overflow-x-auto rounded-2xl border border-gray-200">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 text-gray-600 uppercase font-bold">
            <tr>
              <th class="px-3 py-2.5">ខែ</th>
              <th class="px-3 py-2.5 text-center">ចំនួន</th>
              <th class="px-3 py-2.5">ប្រភេទកម្មវិធី</th>
              <th class="px-3 py-2.5 text-center">សងរួច</th>
              <th class="px-3 py-2.5 text-center">រង់ចាំ</th>
              <th class="px-3 py-2.5 text-right">ចំណាយសរុប</th>
            </tr>
          </thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </div>
    `;
  } else {
    // Detailed List for Selected Month
    if (filtered.length === 0) {
      contentEl.innerHTML = `<div class="p-8 text-center text-gray-400 text-sm bg-gray-50 rounded-2xl border border-gray-100">មិនមានកម្មវិធីត្រូវនឹងខែ${KHMER_MONTH_NAMES[Number(activeMonthlyReportMonth) - 1]} ទេ</div>`;
      return;
    }
    const sorted = [...filtered].sort((a, b) => (a.eventDate || '9999-12-31').localeCompare(b.eventDate || '9999-12-31'));
    contentEl.innerHTML = `
      <div class="space-y-2">
        ${sorted.map(e => {
          const meta = getReturnEventMeta(e.eventType);
          const loc = [e.gift.village, e.gift.commune, e.gift.district, e.gift.province].filter(Boolean).join(', ');
          return `
            <div class="p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${e.done ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-amber-200'}">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-bold text-gray-900 text-sm ${e.done ? 'gift-settled-strike text-gray-500' : ''}">${escapeHtml(e.gift.guest_name)}</span>
                  <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">${meta.icon} ${escapeHtml(meta.key)}</span>
                  <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full ${e.done ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'}">${e.done ? '✅ បានសងរួច' : '⏰ រង់ចាំ'}</span>
                </div>
                <div class="text-[11px] text-gray-500 mt-0.5">
                  ${e.eventDate ? `📅 ${formatReturnDateDisplay(e.eventDate)}` : ''}${loc ? ` • 📍 ${escapeHtml(loc)}` : ''}
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="font-extrabold text-sm ${e.done ? 'text-emerald-700 gift-settled-strike' : 'text-amber-800'}">${formatReturnMoney(e.amount, e.currency)}</span>
                <button type="button" onclick="openReturnGiftModal('${e.gift.id}', ${e.eventIndex})" class="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition cursor-pointer">
                  <i class="fa-solid fa-calendar-check mr-1"></i> សងដៃ
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
}

// ==========================================
// DATA TABLES RENDERING & FILTERS
// ==========================================

function getGiftGuestKey(record) {
  const nameKey = normalizeGuestBaseName(record?.guest_name || '');
  const rawLoc = record?.province || '';
  const locKey = String(rawLoc).replace(/^(រាជធានី|ខេត្ត)/, '').trim().replace(/\s+/g, '').toLowerCase();
  return nameKey ? `${nameKey}|${locKey}` : '';
}

function getGiftDebtSummaryMap() {
  const byKey = new Map();
  const byNameOnly = new Map();

  // Traverse oldest -> newest so round numbers (លើកទី 1, 2, 3...) stay chronological
  const ordered = [...state.gifts].reverse();
  ordered.forEach(g => {
    const key = getGiftGuestKey(g);
    const nameOnly = normalizeGuestBaseName(g?.guest_name || '');
    if (!nameOnly) return;

    if (!byKey.has(key)) {
      byKey.set(key, {
        key,
        owedCount: 0,
        partialCount: 0,
        settledCount: 0,
        iOweCount: 0,
        totalRecords: 0,
        owedUSD: 0,
        owedKHR: 0,
        roundById: new Map()
      });
    }
    const entry = byKey.get(key);
    entry.totalRecords++;
    const amt = Number(g.amount) || 0;
    const isUSD = String(g.currency || '').toUpperCase() === 'USD' || g.currency === '$';

    if (g.status === 'សងដៃរួច') {
      entry.settledCount++;
    } else if (g.status === 'សងខ្លះ') {
      entry.partialCount++;
      entry.owedCount++;
      entry.roundById.set(String(g.id), entry.owedCount);
      if (isUSD) entry.owedUSD += amt;
      else entry.owedKHR += amt;
    } else if (g.status === 'ជំពាក់គេ') {
      entry.iOweCount++;
    } else {
      entry.owedCount++;
      entry.roundById.set(String(g.id), entry.owedCount);
      if (isUSD) entry.owedUSD += amt;
      else entry.owedKHR += amt;
    }

    if (!byNameOnly.has(nameOnly)) {
      byNameOnly.set(nameOnly, { owedCount: 0, settledCount: 0, owedUSD: 0, owedKHR: 0 });
    }
    const nEntry = byNameOnly.get(nameOnly);
    if (g.status === 'សងដៃរួច') {
      nEntry.settledCount++;
    } else if (g.status !== 'ជំពាក់គេ') {
      nEntry.owedCount++;
      if (isUSD) nEntry.owedUSD += amt;
      else nEntry.owedKHR += amt;
    }
  });

  return { byKey, byNameOnly };
}

function getGiftMultiDebtBadgeHtml(info, giftId = null) {
  if (!info || info.owedCount < 2) return '';
  const totalParts = [];
  if (info.owedUSD > 0) totalParts.push('$' + info.owedUSD.toLocaleString());
  if (info.owedKHR > 0) totalParts.push(info.owedKHR.toLocaleString() + ' ៛');
  const totalText = totalParts.join(' + ');
  const roundNum = giftId !== null ? info.roundById.get(String(giftId)) : null;
  const titleText = `ជំពាក់ដៃ ${info.owedCount} ដង${totalText ? ' • សរុប ' + totalText : ''}${roundNum ? ` (លើកទី ${roundNum})` : ''}`;

  if (info.owedCount >= 3) {
    return `<span class="px-1.5 py-0.5 text-[10px] rounded-full font-bold bg-rose-100 text-rose-800 border border-rose-300 inline-flex items-center gap-0.5 whitespace-nowrap" title="${escapeHtml(titleText)}">🔥 ជំពាក់ ×${info.owedCount}${roundNum ? ` (${roundNum}/${info.owedCount})` : ''}</span>`;
  }
  return `<span class="px-1.5 py-0.5 text-[10px] rounded-full font-bold bg-orange-100 text-orange-800 border border-orange-300 inline-flex items-center gap-0.5 whitespace-nowrap" title="${escapeHtml(titleText)}">⚠️ ជំពាក់ ×${info.owedCount}${roundNum ? ` (${roundNum}/${info.owedCount})` : ''}</span>`;
}

function filterGiftsByCard(cardType) {
  state.giftPage = 1;
  const statusEl = document.getElementById('gift-status-filter');
  if (statusEl) statusEl.value = cardType;
  renderGiftsTable();
}

function updateGiftCardHighlights(statusFilter) {
  ['gift-card-all', 'gift-card-owed', 'gift-card-upcoming', 'gift-card-multi', 'gift-card-settled'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('ring-2', 'ring-pink-500', 'ring-blue-500', 'ring-amber-500', 'ring-rose-500', 'ring-emerald-500');
  });
  if (statusFilter === 'ជំពាក់ដៃយើង') {
    document.getElementById('gift-card-owed')?.classList.add('ring-2', 'ring-blue-500');
  } else if (statusFilter === '__upcoming__') {
    document.getElementById('gift-card-upcoming')?.classList.add('ring-2', 'ring-amber-500');
  } else if (statusFilter === '__multi__') {
    document.getElementById('gift-card-multi')?.classList.add('ring-2', 'ring-rose-500');
  } else if (statusFilter === 'សងដៃរួច') {
    document.getElementById('gift-card-settled')?.classList.add('ring-2', 'ring-emerald-500');
  } else if (statusFilter === 'all') {
    document.getElementById('gift-card-all')?.classList.add('ring-2', 'ring-pink-500');
  }
}

// Canonical village spelling aliases (unifies typos & whitespace variants)
const GIFT_VILLAGE_ALIASES = {
  'បាកព្រីង': 'បាក់ព្រីង',
  'ត្រពាងសង្កែ': 'ត្រពាំងសង្កែ',
  'អណ្តុងសំបូរ': 'អណ្តូងសំបួរ',
  'អណ្តូងសំបូរ': 'អណ្តូងសំបួរ'
};

function normalizeGiftVillageFilterKey(raw) {
  let k = String(raw || '').trim().replace(/\s+/g, '').toLowerCase()
    .replace(/^(ភូមិ|ឃុំ|សង្កាត់)/, '');
  if (!k) return '';
  const aliasTarget = GIFT_VILLAGE_ALIASES[k];
  return aliasTarget ? aliasTarget.replace(/\s+/g, '').toLowerCase() : k;
}

function getCanonicalGiftVillageLabel(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  const stripped = clean.replace(/\s+/g, '').toLowerCase().replace(/^(ភូមិ|ឃុំ|សង្កាត់)/, '');
  if (GIFT_VILLAGE_ALIASES[stripped]) return GIFT_VILLAGE_ALIASES[stripped];
  return clean.replace(/^(ភូមិ|ឃុំ|សង្កាត់)\s*/, '').trim() || clean;
}

function getGiftVillageGroups() {
  const groups = new Map();
  state.gifts.forEach(g => {
    const rowSeen = new Set();
    [g.village, g.commune].forEach(fieldVal => {
      const raw = String(fieldVal || '').trim();
      if (!raw) return;
      const key = normalizeGiftVillageFilterKey(raw);
      if (!key || rowSeen.has(key)) return;
      rowSeen.add(key);

      if (!groups.has(key)) {
        groups.set(key, { key, label: getCanonicalGiftVillageLabel(raw), count: 0, labelCounts: new Map(), rawVariants: new Set() });
      }
      const entry = groups.get(key);
      entry.count++;
      entry.rawVariants.add(raw);
      const canon = getCanonicalGiftVillageLabel(raw);
      entry.labelCounts.set(canon, (entry.labelCounts.get(canon) || 0) + 1);
    });
  });

  return Array.from(groups.values()).map(entry => {
    let bestLabel = entry.label;
    let bestScore = -1;
    entry.labelCounts.forEach((cnt, lbl) => {
      const score = cnt * 100 - (lbl.match(/\s/g) || []).length;
      if (score > bestScore) {
        bestScore = score;
        bestLabel = lbl;
      }
    });
    return { key: entry.key, label: bestLabel, count: entry.count, rawVariants: Array.from(entry.rawVariants) };
  }).sort((a, b) => a.label.localeCompare(b.label, 'km'));
}

function populateGiftLocationFilter(selectedValue = 'all') {
  const select = document.getElementById('gift-location-filter');
  if (!select) return;

  const villageGroups = getGiftVillageGroups();
  const distMap = new Map();
  const provMap = new Map();
  let emptyCount = 0;

  state.gifts.forEach(g => {
    const v = String(g.village || '').trim();
    const c = String(g.commune || '').trim();
    const d = String(g.district || '').trim();
    const p = String(g.province || '').trim();
    if (!v && !c && !d && !p) emptyCount++;

    if (d) {
      const norm = normalizeInvLocationKey(d);
      if (!distMap.has(norm)) distMap.set(norm, { norm, label: d, count: 0 });
      distMap.get(norm).count++;
    }
    if (p) {
      const norm = normalizeInvLocationKey(p);
      if (!provMap.has(norm)) provMap.set(norm, { norm, label: p, count: 0 });
      provMap.get(norm).count++;
    }
  });

  select.innerHTML = '<option value="all">📍 ភូមិ/ស្រុក/ខេត្តទាំងអស់</option>';
  let hasSelected = selectedValue === 'all';

  if (villageGroups.length > 0) {
    const group = document.createElement('optgroup');
    group.label = 'ភូមិ (រួមបញ្ចូលឃុំ/សង្កាត់)';
    villageGroups.forEach(item => {
      const opt = document.createElement('option');
      const val = `village:${item.key}`;
      opt.value = val;
      opt.textContent = `📍 ${item.label} (${item.count})`;
      if (selectedValue === val) {
        opt.selected = true;
        hasSelected = true;
      }
      group.appendChild(opt);
    });
    select.appendChild(group);
  }

  [
    { key: 'district', label: 'ស្រុក/ខណ្ឌ (District)', map: distMap },
    { key: 'province', label: 'ខេត្ត/ក្រុង (Province)', map: provMap }
  ].forEach(lvl => {
    const entries = Array.from(lvl.map.values()).sort((a, b) => a.label.localeCompare(b.label, 'km'));
    if (entries.length === 0) return;

    const group = document.createElement('optgroup');
    group.label = lvl.label;
    entries.forEach(item => {
      const opt = document.createElement('option');
      const val = `${lvl.key}:${item.norm}`;
      opt.value = val;
      opt.textContent = `📍 ${item.label} (${item.count})`;
      if (selectedValue === val) {
        opt.selected = true;
        hasSelected = true;
      }
      group.appendChild(opt);
    });
    select.appendChild(group);
  });

  if (emptyCount > 0) {
    const opt = document.createElement('option');
    opt.value = '__empty__';
    opt.textContent = `មិនទាន់កំណត់ទីតាំង (${emptyCount})`;
    if (selectedValue === '__empty__') {
      opt.selected = true;
      hasSelected = true;
    }
    select.appendChild(opt);
  }

  if (!hasSelected) select.value = 'all';
}

function getGiftAutoCleanPlan() {
  const updates = [];
  let moveCount = 0;
  let dedupeCount = 0;

  state.gifts.forEach(g => {
    const origV = String(g.village || '').trim();
    const origC = String(g.commune || '').trim();
    let newV = origV;
    let newC = origC;
    let changed = false;

    if (!origV && origC) {
      newV = getCanonicalGiftVillageLabel(origC);
      newC = '';
      moveCount++;
      changed = true;
    } else if (origV) {
      const canonV = getCanonicalGiftVillageLabel(origV);
      if (canonV !== origV) {
        newV = canonV;
        dedupeCount++;
        changed = true;
      }
      if (origC && normalizeGiftVillageFilterKey(origC) === normalizeGiftVillageFilterKey(newV)) {
        newC = '';
        changed = true;
      }
    }

    if (changed) {
      updates.push({ id: g.id, village: newV, commune: newC, origV, origC });
    }
  });

  return { updates, moveCount, dedupeCount };
}

function openGiftLocationsManagerModal() {
  renderGiftLocationsManagerList();
  const modal = document.getElementById('gift-locations-manager-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeGiftLocationsManagerModal() {
  const modal = document.getElementById('gift-locations-manager-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function renderGiftLocationsManagerList() {
  const autoBox = document.getElementById('gift-locations-auto-clean-box');
  const container = document.getElementById('gift-locations-manager-list');
  if (!container) return;

  const plan = getGiftAutoCleanPlan();
  if (autoBox) {
    if (plan.updates.length > 0) {
      autoBox.innerHTML = `
        <div class="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="text-xs text-amber-900">
            <div class="font-bold flex items-center gap-1.5">
              <i class="fa-solid fa-wand-magic-sparkles text-amber-600"></i>
              <span>រកឃើញទិន្នន័យត្រូវរៀបចំ ${plan.updates.length} កំណត់ត្រា</span>
            </div>
            <div class="text-[11px] text-amber-800 mt-0.5">
              ផ្ទេរ ឃុំ→ភូមិ: <strong>${plan.moveCount}</strong> • កែឈ្មោះស្ទួន: <strong>${plan.dedupeCount}</strong>
            </div>
          </div>
          <button type="button" onclick="confirmAutoCleanGiftVillages()"
            class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white text-xs font-bold shadow-sm transition whitespace-nowrap cursor-pointer">
            🧹 បង្រួមស្វ័យប្រវត្តិ
          </button>
        </div>
      `;
    } else {
      autoBox.innerHTML = `
        <div class="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
          <i class="fa-solid fa-circle-check text-emerald-600"></i>
          <span>ឈ្មោះភូមិស្អាតរួចរាល់! មិនមានឈ្មោះស្ទួន ឬឃុំទទេត្រូវផ្ទេរទេ។</span>
        </div>
      `;
    }
  }

  const villageGroups = getGiftVillageGroups();
  if (villageGroups.length === 0) {
    container.innerHTML = '<div class="p-6 text-center text-gray-400 text-xs">មិនទាន់មានឈ្មោះភូមិក្នុងបញ្ជីចំណងដៃនៅឡើយទេ</div>';
    return;
  }

  const datalistId = 'gift-loc-mgr-datalist';
  const datalistHtml = `
    <datalist id="${datalistId}">
      ${villageGroups.map(l => `<option value="${escapeHtml(l.label)}">`).join('')}
    </datalist>
  `;

  container.innerHTML = datalistHtml + villageGroups.map((loc, idx) => `
    <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-6 h-6 rounded-lg bg-pink-100 text-pink-700 text-xs font-bold flex items-center justify-center shrink-0">${idx + 1}</span>
        <div class="min-w-0">
          <div class="font-bold text-gray-900 text-sm truncate">${escapeHtml(loc.label)}</div>
          <div class="text-[11px] text-gray-500">
            ចំនួន <strong>${loc.count}</strong> ភ្ញៀវ${loc.rawVariants.length > 1 ? ` • <span class="text-amber-700">ឈ្មោះស្ទួន: ${escapeHtml(loc.rawVariants.join(', '))}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
        <input type="text" id="gift-loc-rename-input-${idx}" list="${datalistId}" value="${escapeHtml(loc.label)}"
          placeholder="ប្តូរទៅឈ្មោះថ្មី..."
          class="w-full sm:w-40 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-500">
        <button type="button" onclick="renameOrMergeGiftVillage('${escapeHtml(loc.key).replace(/'/g, "\\'")}', 'gift-loc-rename-input-${idx}')"
          class="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition whitespace-nowrap cursor-pointer" title="ប្តូរ ឬបង្រួមចូលឈ្មោះថ្មី">
          <i class="fa-solid fa-pen"></i> ប្តូរ
        </button>
      </div>
    </div>
  `).join('');
}

async function applyGiftVillageBatchUpdates(updates, successMsg) {
  if (!updates.length) return;
  updates.forEach(u => {
    const g = state.gifts.find(item => String(item.id) === String(u.id));
    if (g) {
      g.village = u.village;
      g.commune = u.commune;
    }
  });

  if (state.apiUrl) {
    showLoader(true);
    try {
      const batchSize = 5;
      for (let i = 0; i < updates.length; i += batchSize) {
        const chunk = updates.slice(i, i + batchSize);
        await Promise.all(chunk.map(u =>
          callBackend('updateGift', 'POST', { id: u.id, village: u.village, commune: u.commune }, true)
        ));
      }
    } finally {
      showLoader(false);
    }
  }

  renderGiftLocationsManagerList();
  renderGiftsTable();
  renderGiftQuickLocations();
  showToast(successMsg, 'success');
}

function confirmAutoCleanGiftVillages() {
  const plan = getGiftAutoCleanPlan();
  if (plan.updates.length === 0) return;

  openDeleteConfirmModal({
    title: 'បង្រួមឈ្មោះភូមិ & ផ្ទេរឃុំ→ភូមិ',
    message: `ប្រព័ន្ធនឹងកែប្រែ ${plan.updates.length} កំណត់ត្រាក្នុង Google Sheets (ផ្ទេរ ឃុំ→ភូមិ ${plan.moveCount} ជួរ ដែលប្រអប់ភូមិទទេ និងបង្រួមឈ្មោះស្ទួនដូចជា បាកព្រីង→បាក់ព្រីង, ត្រពាងសង្កែ→ត្រពាំងសង្កែ, អណ្តុង សំបូរ→អណ្តូងសំបួរ, អណ្តូង ក្រសាំង→អណ្តូងក្រសាំង)។`,
    itemName: `${plan.updates.length} កំណត់ត្រា`,
    confirmText: 'បង្រួមឥឡូវ',
    variant: 'warning',
    onConfirm: () => applyGiftVillageBatchUpdates(plan.updates, `បានបង្រួមឈ្មោះភូមិ ${plan.updates.length} កំណត់ត្រាជោគជ័យ!`)
  });
}

async function renameOrMergeGiftVillage(oldKey, inputId) {
  const input = document.getElementById(inputId);
  const newName = input ? input.value.trim() : '';
  if (!newName) {
    showToast('សូមបញ្ចូលឈ្មោះភូមិថ្មី!', 'warning');
    return;
  }

  const updates = [];
  state.gifts.forEach(g => {
    const vMatch = g.village && normalizeGiftVillageFilterKey(g.village) === oldKey;
    const cMatch = g.commune && normalizeGiftVillageFilterKey(g.commune) === oldKey;
    if (!vMatch && !cMatch) return;

    let newV = String(g.village || '').trim();
    let newC = String(g.commune || '').trim();
    if (vMatch) {
      newV = newName;
      if (cMatch) newC = '';
    } else if (cMatch && !newV) {
      newV = newName;
      newC = '';
    } else if (cMatch) {
      newC = newName;
    }
    updates.push({ id: g.id, village: newV, commune: newC });
  });

  if (updates.length === 0) return;

  const locSelect = document.getElementById('gift-location-filter');
  if (locSelect && locSelect.value === `village:${oldKey}`) {
    locSelect.value = `village:${normalizeGiftVillageFilterKey(newName)}`;
  }

  await applyGiftVillageBatchUpdates(updates, `បានប្តូរ/បង្រួមភូមិ ${updates.length} កំណត់ត្រាទៅ "${newName}" ជោគជ័យ!`);
}

function renderGiftsTable() {
  const tbody = document.getElementById('gifts-table-body');
  if (!tbody) return;

  const searchQuery = (document.getElementById('gift-search-input')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('gift-status-filter')?.value || 'all';
  const currencyFilter = document.getElementById('gift-currency-filter')?.value || 'all';
  const sideFilter = document.getElementById('gift-side-filter')?.value || 'all';
  const locSelect = document.getElementById('gift-location-filter');
  const locFilterRaw = locSelect?.value || 'all';

  populateGiftLocationFilter(locFilterRaw);
  const effectiveLocFilter = locSelect?.value || 'all';

  const { byKey: debtByKey } = getGiftDebtSummaryMap();

  // Update summary strip counters
  let owedRecords = 0;
  let settledRecords = 0;
  let multiPeople = 0;
  let multiRecords = 0;
  state.gifts.forEach(g => {
    const st = g.status || 'ជំពាក់ដៃយើង';
    if (st === 'សងដៃរួច') settledRecords++;
    else if (st === 'ជំពាក់ដៃយើង' || st === 'សងខ្លះ') owedRecords++;
  });
  debtByKey.forEach(info => {
    if (info.owedCount >= 2) {
      multiPeople++;
      multiRecords += info.owedCount;
    }
  });
  const upcomingStats = getUpcomingReturnStats();
  const sumTotalEl = document.getElementById('gift-sum-total');
  const sumOwedEl = document.getElementById('gift-sum-owed');
  const sumUpcomingEl = document.getElementById('gift-sum-upcoming');
  const sumUpcomingBudgetEl = document.getElementById('gift-sum-upcoming-budget');
  const sumMultiPeopleEl = document.getElementById('gift-sum-multi-people');
  const sumMultiRecEl = document.getElementById('gift-sum-multi-records');
  const sumSettledEl = document.getElementById('gift-sum-settled');
  const sumSettledTotalEl = document.getElementById('gift-sum-settled-total');
  const returnedTotals = getSettledReturnTotals();
  if (sumTotalEl) sumTotalEl.textContent = state.gifts.length;
  if (sumOwedEl) sumOwedEl.textContent = owedRecords;
  if (sumUpcomingEl) sumUpcomingEl.textContent = upcomingStats.items.length;
  if (sumUpcomingBudgetEl) {
    const bTxt = formatBudgetSummary(upcomingStats.budgetUSD, upcomingStats.budgetKHR);
    sumUpcomingBudgetEl.textContent = bTxt ? `ត្រៀម ≈ ${bTxt}` : 'ត្រៀមថវិកាសងគេ';
  }
  if (sumMultiPeopleEl) sumMultiPeopleEl.textContent = multiPeople;
  if (sumMultiRecEl) sumMultiRecEl.textContent = multiPeople > 0 ? `នាក់ (${multiRecords} កំណត់ត្រា)` : 'នាក់ (×2, ×3 ឡើង)';
  if (sumSettledEl) sumSettledEl.textContent = settledRecords;
  if (sumSettledTotalEl) {
    const retTxt = formatBudgetSummary(returnedTotals.usd, returnedTotals.khr);
    sumSettledTotalEl.textContent = retTxt ? `សរុប ${retTxt}` : 'ដាក់បន្ទាត់ឆូតក្រហម';
  }
  updateGiftCardHighlights(statusFilter);

  const filtered = state.gifts.filter(g => {
    const matchName = String(g.guest_name || '').toLowerCase().includes(searchQuery) ||
                      String(g.village || '').toLowerCase().includes(searchQuery) ||
                      String(g.commune || '').toLowerCase().includes(searchQuery) ||
                      String(g.district || '').toLowerCase().includes(searchQuery) ||
                      String(g.province || '').toLowerCase().includes(searchQuery) ||
                      String(g.relation || '').toLowerCase().includes(searchQuery) ||
                      String(g.invite_method || '').toLowerCase().includes(searchQuery) ||
                      String(g.guest_side || '').toLowerCase().includes(searchQuery) ||
                      String(g.note || '').toLowerCase().includes(searchQuery);
    const info = debtByKey.get(getGiftGuestKey(g));
    const returnInfo = parseGiftReturnInfo(g);
    const matchStatus = statusFilter === 'all' ||
                        (statusFilter === '__upcoming__'
                          ? Boolean(returnInfo && g.status !== 'សងដៃរួច')
                          : (statusFilter === '__multi__'
                              ? Boolean(info && info.owedCount >= 2 && g.status !== 'សងដៃរួច' && g.status !== 'ជំពាក់គេ')
                              : (g.status || 'ជំពាក់ដៃយើង') === statusFilter));
    const matchCurrency = currencyFilter === 'all' || g.currency === currencyFilter;
    const matchSide = sideFilter === 'all' || g.guest_side === sideFilter;
    let matchLoc = true;
    if (effectiveLocFilter === '__empty__') {
      matchLoc = !String(g.village || g.commune || g.district || g.province || '').trim();
    } else if (effectiveLocFilter !== 'all' && effectiveLocFilter.includes(':')) {
      const colonIdx = effectiveLocFilter.indexOf(':');
      const lvlKey = effectiveLocFilter.slice(0, colonIdx);
      const targetNorm = effectiveLocFilter.slice(colonIdx + 1);
      if (lvlKey === 'village') {
        matchLoc = normalizeGiftVillageFilterKey(g.village) === targetNorm ||
                   normalizeGiftVillageFilterKey(g.commune) === targetNorm;
      } else {
        matchLoc = normalizeInvLocationKey(g[lvlKey]) === targetNorm;
      }
    }
    return matchName && matchStatus && matchCurrency && matchSide && matchLoc;
  });

  if (statusFilter === '__upcoming__') {
    filtered.sort((a, b) => {
      const da = parseGiftReturnInfo(a)?.eventDate || '9999-12-31';
      const db = parseGiftReturnInfo(b)?.eventDate || '9999-12-31';
      return da.localeCompare(db);
    });
  }

  document.getElementById('gift-filter-count').textContent = `បង្ហាញ ${filtered.length} នៃចំណងដៃសរុប ${state.gifts.length}`;

  const mobileList = document.getElementById('gifts-mobile-list');
  const paginationEl = document.getElementById('gifts-pagination');

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="px-4 py-8 text-center text-gray-400">មិនមានទិន្នន័យត្រូវនឹងការស្វែងរកទេ</td></tr>';
    if (mobileList) mobileList.innerHTML = '<div class="p-6 text-center text-gray-400 text-sm">មិនមានទិន្នន័យត្រូវនឹងការស្វែងរកទេ</div>';
    if (paginationEl) paginationEl.innerHTML = '';
    return;
  }

  const pageSize = state.giftPageSize === 'all' ? filtered.length : (Number(state.giftPageSize) || 15);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (state.giftPage > totalPages) state.giftPage = totalPages;
  if (state.giftPage < 1) state.giftPage = 1;
  const startIndex = (state.giftPage - 1) * pageSize;
  const pageItems = filtered.slice(startIndex, startIndex + pageSize);

  // 1. Render Desktop Table Rows
  tbody.innerHTML = pageItems.map((g, idx) => {
    const isSettled = g.status === 'សងដៃរួច';
    const debtInfo = debtByKey.get(getGiftGuestKey(g));
    const returnInfo = parseGiftReturnInfo(g);
    const returnBadgesHtml = renderGiftReturnBadgesHtml(g);
    const displayNote = returnInfo ? (returnInfo.isStructured ? returnInfo.plainNote : '') : (g.note || '');
    const multiBadge = (!isSettled && g.status !== 'ជំពាក់គេ') ? getGiftMultiDebtBadgeHtml(debtInfo, g.id) : '';
    const isNewInvite = Number(g.amount) === 0 && Boolean(returnInfo);
    const rowBg = isSettled
      ? 'bg-emerald-50/35 hover:bg-emerald-50/60'
      : (returnInfo ? 'bg-amber-50/40 hover:bg-amber-50/70' : (debtInfo && debtInfo.owedCount >= 3 && g.status !== 'ជំពាក់គេ' ? 'bg-rose-50/35 hover:bg-rose-50/60' : 'hover:bg-pink-50/40'));
    return `
    <tr class="border-b transition ${rowBg}">
      <td class="px-4 py-3 text-sm text-gray-400">${startIndex + idx + 1}</td>
      <td class="px-4 py-3">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="font-semibold ${isSettled ? 'text-gray-500 gift-settled-strike' : 'text-gray-800'}">${escapeHtml(g.guest_name)}</span>
          <span class="px-2 py-0.5 text-[10px] rounded-full font-bold ${g.guest_side === 'ខាងស្រី' ? 'bg-pink-100 text-pink-700 border border-pink-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}">
            ${escapeHtml(g.guest_side || 'ខាងប្រុស')}
          </span>
          ${isNewInvite ? '<span class="px-1.5 py-0.5 text-[10px] rounded-full font-bold bg-violet-100 text-violet-800 border border-violet-200">🆕 ភ្ញៀវថ្មី</span>' : ''}
          ${multiBadge}
        </div>
        <div class="text-xs text-gray-500 mt-0.5">
          ${escapeHtml(g.gender || '')} • ${escapeHtml(g.relation || 'ភ្ញៀវ')} • <span class="text-gray-400">តាម:</span> ${escapeHtml(g.invite_method || 'ផ្ទាល់')}
        </div>
      </td>
      <td class="px-4 py-3 font-bold ${isSettled ? 'text-gray-500 gift-settled-strike' : (g.currency === 'USD' ? 'text-emerald-700' : 'text-amber-700')}">
        ${g.currency === 'USD' ? '$' : ''}${Number(g.amount).toLocaleString()}${g.currency === 'USD' ? '' : ' ៛'}
      </td>
      <td class="px-4 py-3">
        <span class="px-2.5 py-1 text-xs rounded-full font-medium whitespace-nowrap ${getStatusBadgeClass(g.status)}">
          ${getGiftStatusLabel(g.status)}
        </span>
      </td>
      <td class="px-4 py-3 text-xs text-gray-600">
        ${[g.village, g.commune, g.district, g.province].filter(Boolean).join(', ') || '—'}
      </td>
      <td class="px-4 py-3 text-xs text-gray-500 max-w-xs">
        ${returnBadgesHtml}
        ${displayNote ? `<div class="truncate ${returnBadgesHtml ? 'mt-0.5 text-[11px] text-gray-500' : ''}" title="${escapeHtml(displayNote)}">${escapeHtml(displayNote)}</div>` : (!returnBadgesHtml ? '—' : '')}
      </td>
      <td class="px-4 py-3 text-xs text-gray-400">${g.created_at ? g.created_at.substring(0, 16) : '—'}</td>
      <td class="px-4 py-3 text-right space-x-1 whitespace-nowrap">
        <button onclick="openReturnGiftModal('${g.id}')" class="px-2.5 py-1 text-xs font-semibold ${returnInfo && !isSettled ? 'text-amber-900 bg-amber-200 hover:bg-amber-300' : 'text-amber-700 bg-amber-100 hover:bg-amber-200'} rounded-md transition cursor-pointer" title="ណាត់ទៅសងដៃ / កំណត់ទឹកប្រាក់ត្រូវសង">
          <i class="fa-solid fa-calendar-check"></i> សងដៃ
        </button>
        <button onclick="editGift('${g.id}')" class="px-2.5 py-1 text-xs font-medium text-pink-700 bg-pink-100 hover:bg-pink-200 rounded-md transition cursor-pointer" title="កែប្រែ">
          <i class="fa-solid fa-pen-to-square"></i> កែ
        </button>
        <button onclick="deleteGift('${g.id}')" class="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-100 hover:bg-rose-200 rounded-md transition cursor-pointer" title="លុប">
          <i class="fa-solid fa-trash-can"></i> លុប
        </button>
      </td>
    </tr>
  `;
  }).join('');

  // 2. Render Mobile Responsive Cards
  if (mobileList) {
    mobileList.innerHTML = pageItems.map(g => {
      const isSettled = g.status === 'សងដៃរួច';
      const debtInfo = debtByKey.get(getGiftGuestKey(g));
      const returnInfo = parseGiftReturnInfo(g);
      const returnBadgesHtml = renderGiftReturnBadgesHtml(g, true);
      const displayNote = returnInfo ? (returnInfo.isStructured ? returnInfo.plainNote : '') : (g.note || '');
      const multiBadge = (!isSettled && g.status !== 'ជំពាក់គេ') ? getGiftMultiDebtBadgeHtml(debtInfo, g.id) : '';
      const isNewInvite = Number(g.amount) === 0 && Boolean(returnInfo);
      const cardBg = isSettled
        ? 'bg-emerald-50/35'
        : (returnInfo ? 'bg-amber-50/40' : (debtInfo && debtInfo.owedCount >= 3 && g.status !== 'ជំពាក់គេ' ? 'bg-rose-50/35' : ''));
      return `
      <div class="p-4 hover:bg-pink-50/30 transition border-b border-gray-100 last:border-b-0 space-y-2.5 ${cardBg}">
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-base leading-tight ${isSettled ? 'text-gray-500 gift-settled-strike' : 'text-gray-900'}">${escapeHtml(g.guest_name)}</span>
              <span class="px-2 py-0.5 text-[10px] rounded-full font-bold whitespace-nowrap ${g.guest_side === 'ខាងស្រី' ? 'bg-pink-100 text-pink-700 border border-pink-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}">
                ${escapeHtml(g.guest_side || 'ខាងប្រុស')}
              </span>
              ${isNewInvite ? '<span class="px-1.5 py-0.5 text-[10px] rounded-full font-bold bg-violet-100 text-violet-800 border border-violet-200">🆕 ភ្ញៀវថ្មី</span>' : ''}
              ${multiBadge}
            </div>
            <div class="text-xs text-gray-500 mt-0.5">
              ${escapeHtml(g.gender || '')} • ${escapeHtml(g.relation || 'ភ្ញៀវ')} • <span class="text-gray-400">អញ្ជើញ:</span> ${escapeHtml(g.invite_method || 'ផ្ទាល់')}
            </div>
          </div>
          
          <div class="text-right whitespace-nowrap">
            <div class="text-lg font-extrabold ${isSettled ? 'text-gray-500 gift-settled-strike' : (g.currency === 'USD' ? 'text-emerald-700' : 'text-amber-700')}">
              ${g.currency === 'USD' ? '$' : ''}${Number(g.amount).toLocaleString()}${g.currency === 'USD' ? '' : ' ៛'}
            </div>
            <span class="inline-block px-2 py-0.5 text-[11px] rounded-full font-medium ${getStatusBadgeClass(g.status)} mt-0.5">
              ${getGiftStatusLabel(g.status)}
            </span>
          </div>
        </div>

        ${returnBadgesHtml ? `<div class="p-2 rounded-xl bg-amber-50/80 border border-amber-200/70">${returnBadgesHtml}</div>` : ''}

        ${(g.province || g.district || g.commune || g.village || displayNote) ? `
          <div class="text-xs text-gray-600 bg-pink-50/40 p-2.5 rounded-xl border border-pink-100/50 space-y-1">
            ${(g.province || g.district || g.commune || g.village) ? `
              <div class="flex items-center gap-1.5 text-gray-700">
                <i class="fa-solid fa-location-dot text-pink-500 text-[11px]"></i>
                <span>${[g.village, g.commune, g.district, g.province].filter(Boolean).join(', ')}</span>
              </div>
            ` : ''}
            ${displayNote ? `
              <div class="flex items-start gap-1.5 text-gray-500">
                <i class="fa-regular fa-comment-dots text-gray-400 text-[11px] mt-0.5"></i>
                <span class="italic">${escapeHtml(displayNote)}</span>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="flex items-center justify-between pt-1 text-xs text-gray-400">
          <span class="text-[11px]">${g.created_at ? g.created_at.substring(0, 16) : ''}</span>
          <div class="flex items-center gap-1.5">
            <button onclick="openReturnGiftModal('${g.id}')" class="px-2.5 py-1.5 text-xs font-semibold ${returnInfo && !isSettled ? 'text-amber-900 bg-amber-200' : 'text-amber-800 bg-amber-50 hover:bg-amber-100'} rounded-lg transition flex items-center gap-1 cursor-pointer">
              <i class="fa-solid fa-calendar-check"></i> សងដៃ
            </button>
            <button onclick="editGift('${g.id}')" class="px-2.5 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
              <i class="fa-solid fa-pen-to-square"></i> កែ
            </button>
            <button onclick="deleteGift('${g.id}')" class="px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
              <i class="fa-solid fa-trash-can"></i> លុប
            </button>
          </div>
        </div>
      </div>
    `;
    }).join('');
  }

  renderPaginationBar({
    containerId: 'gifts-pagination',
    currentPage: state.giftPage,
    pageSize: state.giftPageSize,
    totalItems: filtered.length,
    onPageChangeName: 'setGiftPage',
    onPageSizeChangeName: 'setGiftPageSize'
  });
}

function renderExpensesTable() {
  const tbody = document.getElementById('expenses-table-body');
  if (!tbody) return;

  const searchQuery = (document.getElementById('expense-search-input')?.value || '').toLowerCase();
  const paymentFilter = document.getElementById('expense-payment-filter')?.value || 'all';
  const statusFilter = document.getElementById('expense-status-filter')?.value || 'all';

  const filtered = state.expenses.filter(e => {
    const matchName = String(e.expense_name || '').toLowerCase().includes(searchQuery) ||
                      String(e.note || '').toLowerCase().includes(searchQuery);
    const matchPayment = paymentFilter === 'all' || e.payment_method === paymentFilter;

    const total = parseFloat(e.total_amount) || 0;
    const deposit = parseFloat(e.deposit) || 0;
    const balance = parseFloat(e.balance != null ? e.balance : (total - deposit)) || 0;

    let matchStatus = true;
    if (statusFilter === 'paid') {
      matchStatus = balance <= 0 && total > 0;
    } else if (statusFilter === 'partial') {
      matchStatus = deposit > 0 && balance > 0;
    } else if (statusFilter === 'unpaid') {
      matchStatus = deposit <= 0 && total > 0;
    }

    return matchName && matchPayment && matchStatus;
  });

  document.getElementById('expense-filter-count').textContent = `បង្ហាញ ${filtered.length} នៃចំណាយសរុប ${state.expenses.length}`;

  const expMobileList = document.getElementById('expenses-mobile-list');

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="px-4 py-8 text-center text-gray-400">មិនមានទិន្នន័យចំណាយត្រូវនឹងការស្វែងរកទេ</td></tr>';
    if (expMobileList) expMobileList.innerHTML = '<div class="p-6 text-center text-gray-400 text-sm">មិនមានទិន្នន័យចំណាយត្រូវនឹងការស្វែងរកទេ</div>';
    return;
  }

  // 1. Desktop Table Rows
  tbody.innerHTML = filtered.map((e, idx) => {
    const total = parseFloat(e.total_amount) || 0;
    const deposit = parseFloat(e.deposit) || 0;
    const balance = parseFloat(e.balance != null ? e.balance : (total - deposit)) || 0;
    const currSym = e.currency === 'USD' ? '$' : '';
    const currPost = e.currency === 'USD' ? '' : ' ៛';

    let statusHtml = '';
    if (balance <= 0 && total > 0) {
      statusHtml = '<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1"><i class="fa-solid fa-check text-[10px]"></i> បង់គ្រប់</span>';
    } else if (deposit > 0 && balance > 0) {
      statusHtml = '<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1"><i class="fa-solid fa-clock text-[10px]"></i> កក់ខ្លះ</span>';
    } else {
      statusHtml = '<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1"><i class="fa-solid fa-circle-exclamation text-[10px]"></i> មិនទាន់បង់</span>';
    }

    return `
    <tr class="border-b hover:bg-amber-50/40 transition">
      <td class="px-4 py-3 text-sm text-gray-400">${idx + 1}</td>
      <td class="px-4 py-3 font-semibold text-gray-800">${escapeHtml(e.expense_name)}</td>
      <td class="px-4 py-3 font-bold text-gray-900">
        ${currSym}${Number(total).toLocaleString()}${currPost}
      </td>
      <td class="px-4 py-3 text-blue-700 font-semibold">
        ${currSym}${Number(deposit).toLocaleString()}${currPost}
      </td>
      <td class="px-4 py-3 font-bold ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'}">
        ${currSym}${Number(balance).toLocaleString()}${currPost}
      </td>
      <td class="px-4 py-3 text-center whitespace-nowrap">
        ${statusHtml}
      </td>
      <td class="px-4 py-3 text-xs">
        <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700">${escapeHtml(e.payment_method || 'សាច់ប្រាក់')}</span>
      </td>
      <td class="px-4 py-3 text-xs text-gray-500">${e.date ? e.date.substring(0, 10) : '—'}</td>
      <td class="px-4 py-3 text-right space-x-1 whitespace-nowrap">
        <button onclick="editExpense('${e.id}')" class="px-2.5 py-1 text-xs font-medium text-amber-700 bg-amber-100 hover:bg-amber-200 rounded-md transition cursor-pointer" title="កែប្រែ">
          <i class="fa-solid fa-pen-to-square"></i> កែ
        </button>
        <button onclick="deleteExpense('${e.id}')" class="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-100 hover:bg-rose-200 rounded-md transition cursor-pointer" title="លុប">
          <i class="fa-solid fa-trash-can"></i> លុប
        </button>
      </td>
    </tr>
    `;
  }).join('');

  // 2. Mobile Responsive Cards
  if (expMobileList) {
    expMobileList.innerHTML = filtered.map(e => {
      const total = parseFloat(e.total_amount) || 0;
      const deposit = parseFloat(e.deposit) || 0;
      const balance = parseFloat(e.balance != null ? e.balance : (total - deposit)) || 0;
      const currSym = e.currency === 'USD' ? '$' : '';
      const currPost = e.currency === 'USD' ? '' : ' ៛';

      let statusBadge = '';
      if (balance <= 0 && total > 0) {
        statusBadge = '<span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1"><i class="fa-solid fa-check text-[9px]"></i> បង់គ្រប់</span>';
      } else if (deposit > 0 && balance > 0) {
        statusBadge = '<span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1"><i class="fa-solid fa-clock text-[9px]"></i> កក់ខ្លះ</span>';
      } else {
        statusBadge = '<span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1"><i class="fa-solid fa-circle-exclamation text-[9px]"></i> មិនទាន់បង់</span>';
      }

      return `
      <div class="p-4 hover:bg-amber-50/30 transition border-b border-gray-100 last:border-b-0 space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-bold text-gray-900 text-base leading-tight">${escapeHtml(e.expense_name)}</span>
              ${statusBadge}
            </div>
            <div class="text-xs text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">${escapeHtml(e.payment_method || 'សាច់ប្រាក់')}</span>
              ${e.date ? `<span class="text-gray-400">📅 ${e.date.substring(0, 10)}</span>` : ''}
            </div>
          </div>
          <div class="text-right whitespace-nowrap">
            <div class="text-lg font-extrabold text-gray-900">
              ${currSym}${Number(total).toLocaleString()}${currPost}
            </div>
            <div class="text-xs font-semibold text-blue-700 mt-0.5">
              បានបង់: ${currSym}${Number(deposit).toLocaleString()}${currPost}
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs p-2.5 rounded-xl border ${balance <= 0 ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800' : 'bg-amber-50/70 border-amber-200 text-amber-900'}">
          <span class="font-medium">ប្រាក់នៅសល់ត្រូវទូទាត់:</span>
          <span class="font-bold text-sm ${balance > 0 ? 'text-rose-600' : 'text-emerald-700'}">
            ${currSym}${Number(balance).toLocaleString()}${currPost} ${balance <= 0 ? '(រួចរាល់)' : ''}
          </span>
        </div>

        ${e.note ? `
          <div class="text-xs text-gray-500 italic px-1">
            ចំណាំ: ${escapeHtml(e.note)}
          </div>
        ` : ''}

        <div class="flex items-center justify-end gap-2 pt-1">
          <button onclick="editExpense('${e.id}')" class="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition flex items-center gap-1 cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i> កែប្រែ
          </button>
          <button onclick="deleteExpense('${e.id}')" class="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
            <i class="fa-solid fa-trash-can"></i> លុប
          </button>
        </div>
      </div>
      `;
    }).join('');
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'ជំពាក់ដៃយើង':
      return 'bg-blue-100 text-blue-800 border border-blue-200';
    case 'ជំពាក់គេ':
      return 'bg-amber-100 text-amber-800 border border-amber-200';
    case 'សងខ្លះ':
      return 'bg-orange-100 text-orange-800 border border-orange-200';
    case 'សងដៃរួច':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getGiftStatusLabel(status) {
  switch (status) {
    case 'សងខ្លះ':
      return '⚖️ សងខ្លះ';
    case 'សងដៃរួច':
      return '✅ សងដៃរួច';
    case 'ជំពាក់គេ':
      return '🤝 ជំពាក់គេ';
    default:
      return escapeHtml(status || 'ជំពាក់ដៃយើង');
  }
}

// ==========================================
// INVITATIONS (ភ្ញៀវត្រៀមហៅ & RSVP) LOGIC
// ==========================================

function normalizeInvLocationKey(addr) {
  return String(addr || '').trim().replace(/\s+/g, '').toLowerCase();
}

function getInvLocationGroups() {
  const groups = new Map();
  let emptyCount = 0;

  state.invitations.forEach(inv => {
    const raw = String(inv.address || '').trim();
    if (!raw) {
      emptyCount++;
      return;
    }
    const key = normalizeInvLocationKey(raw);
    if (!groups.has(key)) {
      groups.set(key, { key, label: raw, count: 0, labelCounts: new Map() });
    }
    const entry = groups.get(key);
    entry.count++;
    entry.labelCounts.set(raw, (entry.labelCounts.get(raw) || 0) + 1);
  });

  const sortedLocations = Array.from(groups.values()).map(g => {
    let bestLabel = g.label;
    let bestScore = -1;
    g.labelCounts.forEach((cnt, lbl) => {
      const score = cnt * 100 - (lbl.match(/\s/g) || []).length;
      if (score > bestScore) {
        bestScore = score;
        bestLabel = lbl;
      }
    });
    return { key: g.key, label: bestLabel, count: g.count };
  }).sort((a, b) => a.label.localeCompare(b.label, 'km'));

  return { sortedLocations, emptyCount };
}

function populateInvLocationFilter(selectedValue = 'all') {
  const select = document.getElementById('inv-location-filter');
  if (!select) return;

  const { sortedLocations, emptyCount } = getInvLocationGroups();

  select.innerHTML = '<option value="all">📍 ស្រុក/ខេត្តទាំងអស់</option>';
  sortedLocations.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = loc.key;
    opt.textContent = `📍 ${loc.label} (${loc.count})`;
    if (selectedValue === loc.key) opt.selected = true;
    select.appendChild(opt);
  });

  if (emptyCount > 0) {
    const opt = document.createElement('option');
    opt.value = '__empty__';
    opt.textContent = `មិនទាន់កំណត់ទីតាំង (${emptyCount})`;
    if (selectedValue === '__empty__') opt.selected = true;
    select.appendChild(opt);
  }
}

function openInvLocationsManagerModal() {
  renderInvLocationsManagerList();
  const modal = document.getElementById('inv-locations-manager-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeInvLocationsManagerModal() {
  const modal = document.getElementById('inv-locations-manager-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function renderInvLocationsManagerList() {
  const container = document.getElementById('inv-locations-manager-list');
  if (!container) return;

  const { sortedLocations } = getInvLocationGroups();
  if (sortedLocations.length === 0) {
    container.innerHTML = '<div class="p-6 text-center text-gray-400 text-xs">មិនទាន់មានឈ្មោះស្រុក/ខេត្តក្នុងបញ្ជីភ្ញៀវនៅឡើយទេ</div>';
    return;
  }

  const datalistId = 'inv-loc-mgr-datalist';
  const datalistHtml = `
    <datalist id="${datalistId}">
      ${sortedLocations.map(l => `<option value="${escapeHtml(l.label)}">`).join('')}
    </datalist>
  `;

  container.innerHTML = datalistHtml + sortedLocations.map((loc, idx) => `
    <div class="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-6 h-6 rounded-lg bg-pink-100 text-pink-700 text-xs font-bold flex items-center justify-center shrink-0">${idx + 1}</span>
        <div class="min-w-0">
          <div class="font-bold text-gray-900 text-sm truncate">${escapeHtml(loc.label)}</div>
          <div class="text-[11px] text-gray-500">ភ្ញៀវចំនួន <strong>${loc.count}</strong> នាក់</div>
        </div>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
        <input type="text" id="loc-rename-input-${idx}" list="${datalistId}" value="${escapeHtml(loc.label)}"
          placeholder="ប្តូរទៅឈ្មោះថ្មី..."
          class="w-full sm:w-40 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-pink-500">
        <button type="button" onclick="renameOrMergeInvLocation('${loc.key}', 'loc-rename-input-${idx}')"
          class="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition whitespace-nowrap cursor-pointer" title="ប្តូរ ឬបង្រួមចូលឈ្មោះថ្មី">
          <i class="fa-solid fa-pen"></i> ប្តូរ
        </button>
        <button type="button" onclick="deleteInvLocationFromGuests('${loc.key}', '${escapeHtml(loc.label).replace(/'/g, "\\'")}', ${loc.count})"
          class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition whitespace-nowrap cursor-pointer" title="លុបឈ្មោះទីតាំងនេះចេញ">
          <i class="fa-solid fa-trash-can"></i> លុប
        </button>
      </div>
    </div>
  `).join('');
}

async function renameOrMergeInvLocation(oldKey, inputId) {
  const input = document.getElementById(inputId);
  const newName = input ? input.value.trim() : '';
  if (!newName) {
    showToast('សូមបញ្ចូលឈ្មោះទីតាំងថ្មី!', 'warning');
    return;
  }

  const targets = state.invitations.filter(i => normalizeInvLocationKey(i.address) === oldKey);
  if (targets.length === 0) return;

  targets.forEach(inv => {
    inv.address = newName;
  });
  localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));

  if (state.apiUrl) {
    showLoader(true);
    try {
      await Promise.all(targets.map(inv =>
        callBackend('updateInvitation', 'POST', { id: inv.id, address: newName }, true)
      ));
    } finally {
      showLoader(false);
    }
  }

  // Reset location filter to 'all' if oldKey was selected
  const locSelect = document.getElementById('inv-location-filter');
  if (locSelect && locSelect.value === oldKey) {
    locSelect.value = 'all';
  }

  renderInvLocationsManagerList();
  renderInvitationsTable();
  initAddressSuggestions();
  showToast(`បានប្តូរទីតាំងភ្ញៀវ ${targets.length} នាក់ ទៅ "${newName}" ជោគជ័យ!`, 'success');
}

function deleteInvLocationFromGuests(locKey, label, count) {
  openDeleteConfirmModal({
    title: 'បញ្ជាក់ការលុបឈ្មោះស្រុក/ខេត្ត',
    message: `តើបងពិតជាចង់លុបឈ្មោះទីតាំងនេះចេញពីភ្ញៀវទាំង ${count} នាក់មែនទេ? (ឈ្មោះភ្ញៀវនៅរក្សាដដែល លុបតែឈ្មោះទីតាំងប៉ុណ្ណោះ)`,
    itemName: `📍 ${label} (${count} នាក់)`,
    onConfirm: async () => {
      const targets = state.invitations.filter(i => normalizeInvLocationKey(i.address) === locKey);
      targets.forEach(inv => {
        inv.address = '';
      });
      localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));

      if (typeof removeSavedAddress === 'function') {
        let saved = [];
        try { saved = JSON.parse(localStorage.getItem('wedding_saved_addresses') || '[]'); } catch (e) {}
        saved = saved.filter(s => normalizeInvLocationKey(s) !== locKey);
        localStorage.setItem('wedding_saved_addresses', JSON.stringify(saved));
      }

      if (state.apiUrl && targets.length > 0) {
        showLoader(true);
        try {
          await Promise.all(targets.map(inv =>
            callBackend('updateInvitation', 'POST', { id: inv.id, address: '' }, true)
          ));
        } finally {
          showLoader(false);
        }
      }

      const locSelect = document.getElementById('inv-location-filter');
      if (locSelect && locSelect.value === locKey) {
        locSelect.value = 'all';
      }

      renderInvLocationsManagerList();
      renderInvitationsTable();
      initAddressSuggestions();
      showToast(`បានលុបឈ្មោះទីតាំង "${label}" ចេញជោគជ័យ!`, 'success');
    }
  });
}

function extractInvGuestHeadcount(note) {
  if (!note) return 0;
  // Convert Khmer digits ០-៩ to Arabic 0-9
  const normalized = String(note).replace(/[\u17e0-\u17e9]/g, ch => String(ch.charCodeAt(0) - 0x17e0));
  // Prefer explicit "<number> នាក់" pattern
  const neakMatch = normalized.match(/(\d+)\s*នាក់/);
  if (neakMatch) {
    const count = parseInt(neakMatch[1], 10);
    return count >= 2 ? count : 0;
  }
  // Fallback: standalone 1-2 digit number >= 2 (avoiding phone numbers like 012...)
  const numMatch = normalized.match(/(?:^|\s)([2-9]|[1-4]\d)(?:\s|$)/);
  if (numMatch) {
    return parseInt(numMatch[1], 10);
  }
  return 0;
}

function filterInvitationsByCard(cardType) {
  state.invPage = 1;
  const statusEl = document.getElementById('inv-status-filter');
  const debtEl = document.getElementById('inv-debt-filter');

  if (cardType === 'all') {
    if (statusEl) statusEl.value = 'all';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'invited') {
    if (statusEl) statusEl.value = '__invited__';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'not-invited') {
    if (statusEl) statusEl.value = 'មិនទាន់ផ្ញើ';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'family') {
    if (statusEl) statusEl.value = '__family__';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'owe-me') {
    if (statusEl) statusEl.value = 'all';
    if (debtEl) debtEl.value = 'ជំពាក់ដៃខ្ញុំ';
  } else if (cardType === 'seen') {
    if (statusEl) statusEl.value = 'ចូលមើល';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'seen-no-reply') {
    if (statusEl) statusEl.value = 'ចូលមើលហើយមិនតប';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'unseen') {
    if (statusEl) statusEl.value = 'មិនចូលមើល';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'absent-gift') {
    if (statusEl) statusEl.value = 'មិនមក/ផ្ញើចំណងដៃ';
    if (debtEl) debtEl.value = 'all';
  } else if (cardType === 'absent-no-gift') {
    if (statusEl) statusEl.value = 'មិនមក/មិនផ្ញើ';
    if (debtEl) debtEl.value = 'all';
  }

  renderInvitationsTable();
}

function updateInvCardHighlights(statusFilter, debtFilter) {
  const cardIds = [
    'inv-card-all', 'inv-card-invited', 'inv-card-not-invited', 'inv-card-family',
    'inv-card-owe-me', 'inv-card-seen', 'inv-card-seen-no-reply', 'inv-card-unseen',
    'inv-card-absent-gift', 'inv-card-absent-no-gift'
  ];
  cardIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('ring-2', 'ring-pink-500', 'ring-teal-500', 'ring-orange-500', 'ring-purple-500', 'ring-indigo-500', 'ring-emerald-500', 'ring-amber-500', 'ring-rose-500', 'ring-violet-500');
  });

  if (debtFilter === 'ជំពាក់ដៃខ្ញុំ' && statusFilter === 'all') {
    document.getElementById('inv-card-owe-me')?.classList.add('ring-2', 'ring-indigo-500');
  } else if (statusFilter === '__invited__') {
    document.getElementById('inv-card-invited')?.classList.add('ring-2', 'ring-teal-500');
  } else if (statusFilter === 'មិនទាន់ផ្ញើ') {
    document.getElementById('inv-card-not-invited')?.classList.add('ring-2', 'ring-orange-500');
  } else if (statusFilter === '__family__') {
    document.getElementById('inv-card-family')?.classList.add('ring-2', 'ring-purple-500');
  } else if (statusFilter === 'ចូលមើល') {
    document.getElementById('inv-card-seen')?.classList.add('ring-2', 'ring-emerald-500');
  } else if (statusFilter === 'ចូលមើលហើយមិនតប') {
    document.getElementById('inv-card-seen-no-reply')?.classList.add('ring-2', 'ring-amber-500');
  } else if (statusFilter === 'មិនចូលមើល') {
    document.getElementById('inv-card-unseen')?.classList.add('ring-2', 'ring-rose-500');
  } else if (statusFilter === 'មិនមក/ផ្ញើចំណងដៃ') {
    document.getElementById('inv-card-absent-gift')?.classList.add('ring-2', 'ring-violet-500');
  } else if (statusFilter === 'មិនមក/មិនផ្ញើ') {
    document.getElementById('inv-card-absent-no-gift')?.classList.add('ring-2', 'ring-rose-500');
  } else if (statusFilter === 'all' && debtFilter === 'all') {
    document.getElementById('inv-card-all')?.classList.add('ring-2', 'ring-pink-500');
  }
}

function normalizeGuestBaseName(name) {
  let s = String(name || '').trim().replace(/\s+/g, '').toLowerCase();
  // Strip common spouse/family suffixes (including common typos like និហស្វាមី)
  s = s.replace(/(និងស្វាមី|និហស្វាមី|និងភរិយា|និងគ្រួសារ|និងកូន|ព្រមទាំងគ្រួសារ)$/g, '');
  return s;
}

function getDuplicateInvitationIdSet() {
  const groups = new Map();
  state.invitations.forEach(inv => {
    const key = normalizeGuestBaseName(inv.guest_name);
    if (!key) return;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(String(inv.id));
  });
  const dupSet = new Set();
  groups.forEach(ids => {
    if (ids.length > 1) {
      ids.forEach(id => dupSet.add(id));
    }
  });
  return dupSet;
}

function findDuplicateInvitations(name, excludeId = null) {
  const targetKey = normalizeGuestBaseName(name);
  if (!targetKey || targetKey.length < 2) return [];
  return state.invitations.filter(inv => {
    if (excludeId && String(inv.id) === String(excludeId)) return false;
    return normalizeGuestBaseName(inv.guest_name) === targetKey;
  });
}

function toggleInvDuplicatesFilter() {
  state.showInvDuplicatesOnly = !state.showInvDuplicatesOnly;
  state.invPage = 1;
  const btn = document.getElementById('inv-dup-check-btn');
  if (btn) {
    if (state.showInvDuplicatesOnly) {
      btn.classList.add('ring-2', 'ring-amber-500', 'bg-amber-100');
    } else {
      btn.classList.remove('ring-2', 'ring-amber-500', 'bg-amber-100');
    }
  }
  renderInvitationsTable();
}

function checkInvDuplicateLive() {
  const input = document.getElementById('inv-guest-name');
  const warnBox = document.getElementById('inv-duplicate-warning');
  if (!input || !warnBox) return;

  const val = input.value.trim();
  const dups = findDuplicateInvitations(val, state.editingInvitationId);
  if (dups.length === 0) {
    warnBox.classList.add('hidden');
    warnBox.innerHTML = '';
    return;
  }

  warnBox.classList.remove('hidden');
  warnBox.innerHTML = `
    <div class="font-bold flex items-center gap-1.5 text-amber-900">
      <i class="fa-solid fa-triangle-exclamation text-amber-600"></i>
      <span>រកឃើញឈ្មោះស្រដៀង/ស្ទួនក្នុងបញ្ជី (${dups.length})៖</span>
    </div>
    <ul class="list-disc pl-5 space-y-0.5 text-[11px]">
      ${dups.slice(0, 4).map(d => `<li><strong>${escapeHtml(d.guest_name)}</strong> (${escapeHtml(d.address || 'មិនកំណត់ទីតាំង')} • ${escapeHtml(d.response_status || 'មិនទាន់ផ្ញើ')})</li>`).join('')}
    </ul>
  `;
}

function renderInvitationsTable() {
  const tbody = document.getElementById('invitations-table-body');
  if (!tbody) return;

  const searchQuery = (document.getElementById('inv-search-input')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('inv-status-filter')?.value || 'all';
  const viaFilter = document.getElementById('inv-via-filter')?.value || 'all';
  const debtFilter = document.getElementById('inv-debt-filter')?.value || 'all';
  const locSelect = document.getElementById('inv-location-filter');
  const locFilter = locSelect?.value || 'all';

  populateInvLocationFilter(locFilter);

  const duplicateIdSet = getDuplicateInvitationIdSet();
  const dupBadge = document.getElementById('inv-dup-count-badge');
  if (dupBadge) {
    dupBadge.textContent = duplicateIdSet.size;
    if (duplicateIdSet.size > 0) {
      dupBadge.className = 'px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white';
    } else {
      dupBadge.className = 'px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700';
    }
  }

  // Calculate summary metrics
  const totalCount = state.invitations.length;
  const notInvitedCount = state.invitations.filter(i => !i.response_status || i.response_status === 'មិនទាន់ផ្ញើ').length;
  const invitedCount = totalCount - notInvitedCount;
  let familyCount = 0;
  let familyTotalPeople = 0;
  state.invitations.forEach(i => {
    const hc = extractInvGuestHeadcount(i.note);
    if (hc >= 2) {
      familyCount++;
      familyTotalPeople += hc;
    }
  });
  const oweMeCount = state.invitations.filter(i => (i.debt_status || '') === 'ជំពាក់ដៃខ្ញុំ').length;
  const seenCount = state.invitations.filter(i => (i.response_status || '') === 'ចូលមើល').length;
  const seenNoReplyCount = state.invitations.filter(i => (i.response_status || '') === 'ចូលមើលហើយមិនតប').length;
  const unseenCount = state.invitations.filter(i => (i.response_status || '') === 'មិនចូលមើល').length;
  const absentGiftCount = state.invitations.filter(i => (i.response_status || '') === 'មិនមក/ផ្ញើចំណងដៃ').length;
  const absentNoGiftCount = state.invitations.filter(i => (i.response_status || '') === 'មិនមក/មិនផ្ញើ').length;

  const totalEl = document.getElementById('inv-count-total');
  const invitedEl = document.getElementById('inv-count-invited');
  const notInvitedEl = document.getElementById('inv-count-not-invited');
  const familyEl = document.getElementById('inv-count-family');
  const familyPeopleEl = document.getElementById('inv-count-family-people');
  const oweMeEl = document.getElementById('inv-count-owe-me');
  const seenEl = document.getElementById('inv-count-seen');
  const seenNoReplyEl = document.getElementById('inv-count-seen-no-reply');
  const unseenEl = document.getElementById('inv-count-unseen');
  const absentGiftEl = document.getElementById('inv-count-absent-gift');
  const absentNoGiftEl = document.getElementById('inv-count-absent-no-gift');

  if (totalEl) totalEl.textContent = totalCount;
  if (invitedEl) invitedEl.textContent = invitedCount;
  if (notInvitedEl) notInvitedEl.textContent = notInvitedCount;
  if (familyEl) familyEl.textContent = familyCount;
  if (familyPeopleEl) familyPeopleEl.textContent = `២នាក់+ • សរុប ${familyTotalPeople} នាក់`;
  if (oweMeEl) oweMeEl.textContent = oweMeCount;
  if (seenEl) seenEl.textContent = seenCount;
  if (seenNoReplyEl) seenNoReplyEl.textContent = seenNoReplyCount;
  if (unseenEl) unseenEl.textContent = unseenCount;
  if (absentGiftEl) absentGiftEl.textContent = absentGiftCount;
  if (absentNoGiftEl) absentNoGiftEl.textContent = absentNoGiftCount;

  updateInvCardHighlights(statusFilter, debtFilter);

  // Filter list
  const effectiveLocFilter = locSelect?.value || 'all';
  let filtered = state.invitations.filter(i => {
    if (state.showInvDuplicatesOnly && !duplicateIdSet.has(String(i.id))) return false;
    const matchSearch = String(i.guest_name || '').toLowerCase().includes(searchQuery) ||
                        String(i.address || '').toLowerCase().includes(searchQuery) ||
                        String(i.note || '').toLowerCase().includes(searchQuery);
    const respStatus = i.response_status || 'មិនទាន់ផ្ញើ';
    const matchStatus = statusFilter === 'all' ||
                        (statusFilter === '__invited__'
                          ? respStatus !== 'មិនទាន់ផ្ញើ'
                          : (statusFilter === '__family__'
                              ? extractInvGuestHeadcount(i.note) >= 2
                              : respStatus === statusFilter));
    const matchVia = viaFilter === 'all' || (i.invite_via || '') === viaFilter;
    const matchDebt = debtFilter === 'all' || (i.debt_status || '') === debtFilter;
    const addrKey = normalizeInvLocationKey(i.address);
    const matchLoc = effectiveLocFilter === 'all' ||
                     (effectiveLocFilter === '__empty__' ? addrKey === '' : addrKey === effectiveLocFilter);

    return matchSearch && matchStatus && matchVia && matchDebt && matchLoc;
  });

  if (state.showInvDuplicatesOnly) {
    filtered = [...filtered].sort((a, b) =>
      normalizeGuestBaseName(a.guest_name).localeCompare(normalizeGuestBaseName(b.guest_name), 'km')
    );
  }

  const countEl = document.getElementById('inv-filter-count');
  if (countEl) {
    countEl.textContent = state.showInvDuplicatesOnly
      ? `⚠️ កំពុងបង្ហាញឈ្មោះស្ទួន ${filtered.length} នាក់ (នៃសរុប ${totalCount})`
      : `បង្ហាញ ${filtered.length} នៃភ្ញៀវសរុប ${totalCount}`;
  }

  const mobileList = document.getElementById('invitations-mobile-list');
  const paginationEl = document.getElementById('invitations-pagination');

  if (filtered.length === 0) {
    const emptyMsg = state.showInvDuplicatesOnly
      ? '🎉 មិនមានឈ្មោះភ្ញៀវស្ទួនគ្នាទេ!'
      : 'មិនទាន់មានទិន្នន័យភ្ញៀវត្រៀមហៅនៅឡើយទេ';
    tbody.innerHTML = `<tr><td colspan="8" class="px-4 py-8 text-center text-gray-400">${emptyMsg}</td></tr>`;
    if (mobileList) mobileList.innerHTML = `<div class="p-6 text-center text-gray-400 text-sm">${emptyMsg}</div>`;
    if (paginationEl) paginationEl.innerHTML = '';
    return;
  }

  const pageSize = state.invPageSize === 'all' ? filtered.length : (Number(state.invPageSize) || 15);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (state.invPage > totalPages) state.invPage = totalPages;
  if (state.invPage < 1) state.invPage = 1;
  const startIndex = (state.invPage - 1) * pageSize;
  const pageItems = filtered.slice(startIndex, startIndex + pageSize);

  const { byNameOnly: giftDebtByName } = getGiftDebtSummaryMap();

  // 1. Desktop Rows
  tbody.innerHTML = pageItems.map((inv, idx) => {
    const isDup = duplicateIdSet.has(String(inv.id));
    const gInfo = giftDebtByName.get(normalizeGuestBaseName(inv.guest_name));
    const invMultiBadge = gInfo && gInfo.owedCount >= 2 ? getGiftMultiDebtBadgeHtml(gInfo) : '';
    const invAllSettled = Boolean(gInfo && gInfo.owedCount === 0 && gInfo.settledCount > 0);
    const isAbsentGift = inv.response_status === 'មិនមក/ផ្ញើចំណងដៃ';
    const isAbsentNoGift = inv.response_status === 'មិនមក/មិនផ្ញើ';
    const rowHighlight = isAbsentNoGift
      ? 'bg-rose-50/75 hover:bg-rose-100/70 border-l-4 border-l-rose-400'
      : (isAbsentGift
          ? 'bg-violet-50/75 hover:bg-violet-100/70 border-l-4 border-l-violet-500'
          : (isDup ? 'bg-amber-50/40' : (invAllSettled ? 'bg-emerald-50/25' : '')));
    return `
    <tr class="border-b hover:bg-pink-50/30 transition ${rowHighlight}">
      <td class="px-4 py-3 text-sm text-gray-400">${startIndex + idx + 1}</td>
      <td class="px-4 py-3 font-bold text-gray-900">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="${invAllSettled ? 'text-gray-500 gift-settled-strike' : (isAbsentNoGift ? 'text-rose-900' : (isAbsentGift ? 'text-violet-900' : ''))}">${escapeHtml(inv.guest_name)}</span>
          ${isAbsentGift ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-violet-100 text-violet-800 border border-violet-300">🎁 មិនមក • ផ្ញើដៃ</span>' : ''}
          ${isAbsentNoGift ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-300">🚫 មិនមក • មិនផ្ញើដៃ</span>' : ''}
          ${invMultiBadge}
          ${invAllSettled ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">✅ សងរួច</span>' : ''}
          ${isDup ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-300" title="មានឈ្មោះស្ទួន ឬស្រដៀងគ្នាក្នុងបញ្ជី">⚠️ ស្ទួន</span>' : ''}
        </div>
      </td>
      <td class="px-4 py-3 text-xs text-gray-600">${escapeHtml(inv.address || '—')}</td>
      <td class="px-4 py-3 text-center whitespace-nowrap">
        ${getInvDebtBadge(inv.debt_status)}
      </td>
      <td class="px-4 py-3 text-center whitespace-nowrap">
        ${getInvViaBadge(inv.invite_via)}
      </td>
      <td class="px-4 py-3 text-center whitespace-nowrap">
        ${getInvResponseDropdown(inv.id, inv.response_status)}
      </td>
      <td class="px-4 py-3 text-xs text-gray-500 max-w-xs truncate" title="${escapeHtml(inv.note || '')}">${escapeHtml(inv.note || '—')}</td>
      <td class="px-4 py-3 text-right space-x-1 whitespace-nowrap">
        <button onclick="convertInvitationToGift('${inv.id}')" class="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-md transition cursor-pointer" title="កត់ចំណងដៃ">
          <i class="fa-solid fa-gift"></i> ចងដៃ
        </button>
        <button onclick="editInvitation('${inv.id}')" class="px-2.5 py-1 text-xs font-medium text-pink-700 bg-pink-100 hover:bg-pink-200 rounded-md transition cursor-pointer" title="កែប្រែ">
          <i class="fa-solid fa-pen-to-square"></i> កែ
        </button>
        <button onclick="deleteInvitation('${inv.id}')" class="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-100 hover:bg-rose-200 rounded-md transition cursor-pointer" title="លុប">
          <i class="fa-solid fa-trash-can"></i> លុប
        </button>
      </td>
    </tr>
  `;
  }).join('');

  // 2. Mobile Cards
  if (mobileList) {
    mobileList.innerHTML = pageItems.map(inv => {
      const isDup = duplicateIdSet.has(String(inv.id));
      const gInfo = giftDebtByName.get(normalizeGuestBaseName(inv.guest_name));
      const invMultiBadge = gInfo && gInfo.owedCount >= 2 ? getGiftMultiDebtBadgeHtml(gInfo) : '';
      const invAllSettled = Boolean(gInfo && gInfo.owedCount === 0 && gInfo.settledCount > 0);
      const isAbsentGift = inv.response_status === 'មិនមក/ផ្ញើចំណងដៃ';
      const isAbsentNoGift = inv.response_status === 'មិនមក/មិនផ្ញើ';
      const cardHighlight = isAbsentNoGift
        ? 'bg-rose-50/75 border-l-4 border-l-rose-400'
        : (isAbsentGift
            ? 'bg-violet-50/75 border-l-4 border-l-violet-500'
            : (isDup ? 'bg-amber-50/40' : (invAllSettled ? 'bg-emerald-50/25' : '')));
      return `
      <div class="p-4 hover:bg-pink-50/20 transition border-b border-gray-100 last:border-b-0 space-y-2.5 ${cardHighlight}">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="font-bold text-gray-900 text-base leading-tight flex items-center gap-1.5 flex-wrap">
              <span class="${invAllSettled ? 'text-gray-500 gift-settled-strike' : (isAbsentNoGift ? 'text-rose-900' : (isAbsentGift ? 'text-violet-900' : ''))}">${escapeHtml(inv.guest_name)}</span>
              ${isAbsentGift ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-violet-100 text-violet-800 border border-violet-300">🎁 មិនមក • ផ្ញើដៃ</span>' : ''}
              ${isAbsentNoGift ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-100 text-rose-800 border border-rose-300">🚫 មិនមក • មិនផ្ញើដៃ</span>' : ''}
              ${invMultiBadge}
              ${invAllSettled ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">✅ សងរួច</span>' : ''}
              ${isDup ? '<span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-300">⚠️ ស្ទួន</span>' : ''}
            </div>
            <div class="text-xs text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
              <span>📍 ${escapeHtml(inv.address || 'មិនកំណត់ទីតាំង')}</span>
            </div>
          </div>
          <div>
            ${getInvDebtBadge(inv.debt_status)}
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 pt-1 border-t border-gray-50 text-xs">
          <div>
            ${getInvViaBadge(inv.invite_via)}
          </div>
          <div>
            ${getInvResponseDropdown(inv.id, inv.response_status)}
          </div>
        </div>

        ${inv.note ? `
          <div class="text-xs text-gray-500 italic bg-gray-50 p-2 rounded-lg">
            ចំណាំ: ${escapeHtml(inv.note)}
          </div>
        ` : ''}

        <div class="flex items-center justify-end gap-2 pt-1">
          <button onclick="convertInvitationToGift('${inv.id}')" class="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
            <i class="fa-solid fa-gift"></i> ចងដៃ
          </button>
          <button onclick="editInvitation('${inv.id}')" class="px-3 py-1.5 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
            <i class="fa-solid fa-pen-to-square"></i> កែប្រែ
          </button>
          <button onclick="deleteInvitation('${inv.id}')" class="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition flex items-center gap-1 cursor-pointer">
            <i class="fa-solid fa-trash-can"></i> លុប
          </button>
        </div>
      </div>
    `;
    }).join('');
  }

  renderPaginationBar({
    containerId: 'invitations-pagination',
    currentPage: state.invPage,
    pageSize: state.invPageSize,
    totalItems: filtered.length,
    onPageChangeName: 'setInvPage',
    onPageSizeChangeName: 'setInvPageSize'
  });
}

function setInvPage(page) {
  state.invPage = page;
  renderInvitationsTable();
}

function setInvPageSize(size) {
  state.invPageSize = size === 'all' ? 'all' : (Number(size) || 15);
  state.invPage = 1;
  renderInvitationsTable();
}

function setGiftPage(page) {
  state.giftPage = page;
  renderGiftsTable();
}

function setGiftPageSize(size) {
  state.giftPageSize = size === 'all' ? 'all' : (Number(size) || 15);
  state.giftPage = 1;
  renderGiftsTable();
}

function renderPaginationBar({ containerId, currentPage, pageSize, totalItems, onPageChangeName, onPageSizeChangeName }) {
  const el = document.getElementById(containerId);
  if (!el) return;

  if (totalItems === 0) {
    el.innerHTML = '';
    return;
  }

  const effSize = pageSize === 'all' ? totalItems : (Number(pageSize) || 15);
  const totalPages = Math.max(1, Math.ceil(totalItems / effSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * effSize + 1;
  const endItem = Math.min(totalItems, safePage * effSize);

  // Build page numbers with ellipsis for many pages
  const pages = [];
  if (totalPages <= 7) {
    for (let p = 1; p <= totalPages; p++) pages.push(p);
  } else {
    pages.push(1);
    if (safePage > 3) pages.push('...');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const pageButtonsHtml = pages.map(p => {
    if (p === '...') {
      return '<span class="px-2 py-1 text-xs text-gray-400">...</span>';
    }
    const isActive = p === safePage;
    return `
      <button type="button" onclick="${onPageChangeName}(${p})"
        class="min-w-[32px] h-8 px-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
          isActive
            ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white shadow-sm shadow-pink-200'
            : 'bg-white border border-gray-200 text-gray-700 hover:bg-pink-50 hover:border-pink-300'
        }">
        ${p}
      </button>
    `;
  }).join('');

  el.innerHTML = `
    <div class="flex items-center gap-2 text-xs text-gray-600">
      <span>បង្ហាញ <strong class="text-gray-900">${startItem}–${endItem}</strong> នៃ <strong class="text-pink-600">${totalItems}</strong></span>
      <select onchange="${onPageSizeChangeName}(this.value)" class="px-2 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer">
        <option value="15" ${String(pageSize) === '15' ? 'selected' : ''}>15 / ទំព័រ</option>
        <option value="30" ${String(pageSize) === '30' ? 'selected' : ''}>30 / ទំព័រ</option>
        <option value="50" ${String(pageSize) === '50' ? 'selected' : ''}>50 / ទំព័រ</option>
        <option value="all" ${String(pageSize) === 'all' ? 'selected' : ''}>ទាំងអស់</option>
      </select>
    </div>

    <div class="flex items-center gap-1 flex-wrap justify-center">
      <button type="button" onclick="${onPageChangeName}(${safePage - 1})" ${safePage <= 1 ? 'disabled' : ''}
        class="px-2.5 h-8 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-pink-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1">
        <i class="fa-solid fa-chevron-left text-[10px]"></i>
        <span class="hidden sm:inline">មុន</span>
      </button>

      ${pageButtonsHtml}

      <button type="button" onclick="${onPageChangeName}(${safePage + 1})" ${safePage >= totalPages ? 'disabled' : ''}
        class="px-2.5 h-8 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-pink-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-1">
        <span class="hidden sm:inline">បន្ទាប់</span>
        <i class="fa-solid fa-chevron-right text-[10px]"></i>
      </button>
    </div>
  `;
}

function getInvDebtBadge(status) {
  switch (status) {
    case 'ជំពាក់ដៃខ្ញុំ':
      return '<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 inline-block">ជំពាក់ដៃខ្ញុំ</span>';
    case 'ជំពាក់គេ':
      return '<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200 inline-block">ជំពាក់គេ</span>';
    default:
      return '<span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 inline-block">ភ្ញៀវទូទៅ</span>';
  }
}

function getInvViaBadge(via) {
  switch (via) {
    case 'Facebook':
      return '<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1"><i class="fa-brands fa-facebook"></i> Facebook</span>';
    case 'Telegram':
      return '<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-sky-50 text-sky-700 border border-sky-200 inline-flex items-center gap-1"><i class="fa-brands fa-telegram"></i> Telegram</span>';
    case 'LINE':
      return '<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-green-50 text-green-700 border border-green-200 inline-flex items-center gap-1"><i class="fa-brands fa-line"></i> LINE</span>';
    case 'ទូរស័ព្ទ':
      return '<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1"><i class="fa-solid fa-phone"></i> ទូរស័ព្ទ</span>';
    case 'ផ្ទាល់':
      return '<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1"><i class="fa-solid fa-envelope"></i> ផ្ទាល់</span>';
    default:
      return `<span class="px-2 py-0.5 text-xs font-semibold rounded-md bg-gray-100 text-gray-700 border border-gray-200">${escapeHtml(via || 'ផ្សេងៗ')}</span>`;
  }
}

function getInvResponseDropdown(id, currentStatus) {
  const status = currentStatus || 'មិនទាន់ផ្ញើ';
  let colorClass = 'bg-gray-50 border-gray-200 text-gray-700';

  if (status === 'ហៅរួច') {
    colorClass = 'bg-sky-50 border-sky-300 text-sky-800 font-bold';
  } else if (status === 'ចូលមើល') {
    colorClass = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold';
  } else if (status === 'មិនចូលមើល') {
    colorClass = 'bg-rose-50 border-rose-300 text-rose-800 font-bold';
  } else if (status === 'ចូលមើលហើយមិនតប') {
    colorClass = 'bg-amber-50 border-amber-300 text-amber-800 font-bold';
  } else if (status === 'បានតប/មក') {
    colorClass = 'bg-teal-50 border-teal-300 text-teal-800 font-bold';
  } else if (status === 'បានតប/មិនមក') {
    colorClass = 'bg-gray-100 border-gray-300 text-gray-600';
  } else if (status === 'មិនមក/ផ្ញើចំណងដៃ') {
    colorClass = 'bg-violet-100 border-violet-400 text-violet-900 font-bold';
  } else if (status === 'មិនមក/មិនផ្ញើ') {
    colorClass = 'bg-rose-100 border-rose-400 text-rose-900 font-bold';
  }

  return `
    <select onchange="updateInvitationStatus('${id}', this.value)" class="text-xs font-bold rounded-xl border px-2.5 py-1 transition focus:outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer ${colorClass}">
      <option value="មិនទាន់ផ្ញើ" ${status === 'មិនទាន់ផ្ញើ' ? 'selected' : ''}>⏳ មិនទាន់ផ្ញើ</option>
      <option value="ហៅរួច" ${status === 'ហៅរួច' ? 'selected' : ''}>📨 ហៅរួច</option>
      <option value="ចូលមើល" ${status === 'ចូលមើល' ? 'selected' : ''}>👁️ ចូលមើល</option>
      <option value="មិនចូលមើល" ${status === 'មិនចូលមើល' ? 'selected' : ''}>🙈 មិនចូលមើល</option>
      <option value="ចូលមើលហើយមិនតប" ${status === 'ចូលមើលហើយមិនតប' ? 'selected' : ''}>🤐 ចូលមើលហើយមិនតប</option>
      <option value="បានតប/មក" ${status === 'បានតប/មក' ? 'selected' : ''}>🎉 បានតប/មក</option>
      <option value="បានតប/មិនមក" ${status === 'បានតប/មិនមក' ? 'selected' : ''}>❌ បានតប/មិនមក</option>
      <option value="មិនមក/ផ្ញើចំណងដៃ" ${status === 'មិនមក/ផ្ញើចំណងដៃ' ? 'selected' : ''}>🎁 មិនមក/ផ្ញើចំណងដៃ</option>
      <option value="មិនមក/មិនផ្ញើ" ${status === 'មិនមក/មិនផ្ញើ' ? 'selected' : ''}>🚫 មិនមក/មិនផ្ញើ</option>
    </select>
  `;
}

// ==========================================
// INVITATION ADDRESS PICKER & SUGGESTIONS
// ==========================================

function removeSavedAddress(addr) {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('wedding_saved_addresses') || '[]');
  } catch (e) {}
  saved = saved.filter(item => item !== addr);
  localStorage.setItem('wedding_saved_addresses', JSON.stringify(saved));

  let hiddenPresets = [];
  try {
    hiddenPresets = JSON.parse(localStorage.getItem('wedding_hidden_preset_addresses') || '[]');
  } catch (e) {}
  if (!hiddenPresets.includes(addr)) {
    hiddenPresets.push(addr);
    localStorage.setItem('wedding_hidden_preset_addresses', JSON.stringify(hiddenPresets));
  }

  initAddressSuggestions();
  showToast(`បានលុប "${addr}" ចេញពីបញ្ជីទីតាំងរហ័ស`, 'info');
}

function initAddressSuggestions() {
  const datalist = document.getElementById('inv-address-datalist');
  const quickContainer = document.getElementById('inv-quick-addresses');
  const modalHistoryContainer = document.getElementById('picker-saved-addresses-list');

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('wedding_saved_addresses') || '[]');
  } catch(e) {}

  let hiddenPresets = [];
  try {
    hiddenPresets = JSON.parse(localStorage.getItem('wedding_hidden_preset_addresses') || '[]');
  } catch(e) {}

  const defaultPresets = ['រាជធានីភ្នំពេញ', 'ពោធិ៍សាត់', 'បាត់ដំបង', 'សៀមរាប', 'កំពង់ចាម', 'កណ្តាល']
    .filter(p => !hiddenPresets.includes(p));

  const allAddresses = Array.from(new Set([
    ...saved,
    ...(state.locations ? state.locations.filter(l => l.type === 'Province').map(p => p.name_kh) : []),
    ...(state.invitations ? state.invitations.map(i => i.address).filter(Boolean) : []),
    ...defaultPresets
  ]));

  // 1. Populate Datalist
  if (datalist) {
    datalist.innerHTML = '';
    allAddresses.slice(0, 50).forEach(addr => {
      const opt = document.createElement('option');
      opt.value = addr;
      datalist.appendChild(opt);
    });
  }

  // 2. Populate Quick Chips in Form (with Delete [x] button)
  if (quickContainer) {
    quickContainer.innerHTML = '';
    const topChips = Array.from(new Set([...saved, ...defaultPresets])).slice(0, 12);
    topChips.forEach(chip => {
      const pill = document.createElement('div');
      pill.className = 'inline-flex items-center bg-gray-100 hover:bg-pink-50 border border-gray-200/80 rounded-lg overflow-hidden text-[11px] font-medium text-gray-700 transition';

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'pl-2 pr-1.5 py-0.5 hover:text-pink-700 cursor-pointer flex items-center gap-1';
      selectBtn.innerHTML = `<i class="fa-solid fa-location-dot text-[9px] text-pink-500"></i> <span>${escapeHtml(chip)}</span>`;
      selectBtn.onclick = () => {
        const invAddr = document.getElementById('inv-address');
        if (invAddr) {
          invAddr.value = chip;
          showToast(`បានជ្រើសរើស "${chip}"`, 'info');
        }
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'លុបទីតាំងនេះចេញ';
      delBtn.className = 'px-1.5 py-0.5 text-gray-400 hover:text-rose-600 hover:bg-rose-100/70 border-l border-gray-200/80 cursor-pointer transition';
      delBtn.innerHTML = '<i class="fa-solid fa-xmark text-[10px]"></i>';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        removeSavedAddress(chip);
      };

      pill.appendChild(selectBtn);
      pill.appendChild(delBtn);
      quickContainer.appendChild(pill);
    });
  }

  // 3. Populate History in Picker Modal (with Delete [x] button)
  if (modalHistoryContainer) {
    modalHistoryContainer.innerHTML = '';
    const historyList = Array.from(new Set([...saved, ...defaultPresets])).slice(0, 20);
    if (historyList.length === 0) {
      modalHistoryContainer.innerHTML = '<span class="text-xs text-gray-400 italic px-1">មិនទាន់មានទីតាំងរក្សាទុកទេ</span>';
    }
    historyList.forEach(item => {
      const pill = document.createElement('div');
      pill.className = 'inline-flex items-center bg-white hover:bg-pink-50 border border-gray-200 hover:border-pink-300 rounded-lg overflow-hidden text-xs font-medium text-gray-700 transition';

      const badge = document.createElement('button');
      badge.type = 'button';
      badge.className = 'pl-2.5 pr-1.5 py-1 hover:text-pink-700 cursor-pointer flex items-center gap-1';
      badge.innerHTML = `<i class="fa-solid fa-check text-[10px] text-pink-500"></i> <span>${escapeHtml(item)}</span>`;
      badge.onclick = () => {
        setAndSaveSelectedAddress(item);
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'លុបទីតាំងនេះចេញ';
      delBtn.className = 'px-2 py-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 border-l border-gray-200 cursor-pointer transition';
      delBtn.innerHTML = '<i class="fa-solid fa-xmark text-[11px]"></i>';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        removeSavedAddress(item);
      };

      pill.appendChild(badge);
      pill.appendChild(delBtn);
      modalHistoryContainer.appendChild(pill);
    });
  }
}

function openAddressPickerModal() {
  populatePickerProvinces();
  initAddressSuggestions();
  const input = document.getElementById('picker-custom-address');
  if (input) input.value = '';
  const modal = document.getElementById('address-picker-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      input?.focus();
    }, 50);
  }
}

function closeAddressPickerModal() {
  const modal = document.getElementById('address-picker-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function populatePickerProvinces() {
  const select = document.getElementById('picker-province');
  if (!select) return;
  const provinces = state.locations ? state.locations.filter(l => l.type === 'Province') : [];
  select.innerHTML = '<option value="">-- ជ្រើសរើសខេត្ត/ក្រុង --</option>';
  provinces.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.dataset.name = p.name_kh;
    opt.textContent = p.name_kh;
    select.appendChild(opt);
  });

  const distSelect = document.getElementById('picker-district');
  if (distSelect) distSelect.innerHTML = '<option value="">-- ជ្រើសរើសស្រុក/ខណ្ឌ --</option>';
  const comSelect = document.getElementById('picker-commune');
  if (comSelect) comSelect.innerHTML = '<option value="">-- ជ្រើសរើសឃុំ/សង្កាត់ --</option>';
  const vilSelect = document.getElementById('picker-village');
  if (vilSelect) vilSelect.innerHTML = '<option value="">-- ជ្រើសរើសភូមិ --</option>';
}

function onPickerProvinceChange() {
  const provSelect = document.getElementById('picker-province');
  const distSelect = document.getElementById('picker-district');
  const comSelect = document.getElementById('picker-commune');
  const vilSelect = document.getElementById('picker-village');
  if (!provSelect || !distSelect) return;

  const provId = provSelect.value;
  distSelect.innerHTML = '<option value="">-- ជ្រើសរើសស្រុក/ខណ្ឌ --</option>';
  if (comSelect) comSelect.innerHTML = '<option value="">-- ជ្រើសរើសឃុំ/សង្កាត់ --</option>';
  if (vilSelect) vilSelect.innerHTML = '<option value="">-- ជ្រើសរើសភូមិ --</option>';

  if (!provId) return;

  const districts = state.locations ? state.locations.filter(l => l.type === 'District' && l.parent_id === provId) : [];
  districts.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.dataset.name = d.name_kh;
    opt.textContent = d.name_kh;
    distSelect.appendChild(opt);
  });
}

function onPickerDistrictChange() {
  const distSelect = document.getElementById('picker-district');
  const comSelect = document.getElementById('picker-commune');
  const vilSelect = document.getElementById('picker-village');
  if (!distSelect || !comSelect) return;

  const distId = distSelect.value;
  comSelect.innerHTML = '<option value="">-- ជ្រើសរើសឃុំ/សង្កាត់ --</option>';
  if (vilSelect) vilSelect.innerHTML = '<option value="">-- ជ្រើសរើសភូមិ --</option>';

  if (!distId) return;

  const communes = state.locations ? state.locations.filter(l => l.type === 'Commune' && l.parent_id === distId) : [];
  communes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.dataset.name = c.name_kh;
    opt.textContent = c.name_kh;
    comSelect.appendChild(opt);
  });
}

function onPickerCommuneChange() {
  const comSelect = document.getElementById('picker-commune');
  const vilSelect = document.getElementById('picker-village');
  if (!comSelect || !vilSelect) return;

  const comId = comSelect.value;
  vilSelect.innerHTML = '<option value="">-- ជ្រើសរើសភូមិ --</option>';

  if (!comId) return;

  const villages = state.locations ? state.locations.filter(l => l.type === 'Village' && l.parent_id === comId) : [];
  villages.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.dataset.name = v.name_kh;
    opt.textContent = v.name_kh;
    vilSelect.appendChild(opt);
  });
}

function applyCascadingAddress() {
  const provSelect = document.getElementById('picker-province');
  const distSelect = document.getElementById('picker-district');
  const comSelect = document.getElementById('picker-commune');
  const vilSelect = document.getElementById('picker-village');

  const prov = provSelect && provSelect.selectedIndex > 0 ? provSelect.options[provSelect.selectedIndex].text : '';
  const dist = distSelect && distSelect.selectedIndex > 0 ? distSelect.options[distSelect.selectedIndex].text : '';
  const com = comSelect && comSelect.selectedIndex > 0 ? comSelect.options[comSelect.selectedIndex].text : '';
  const vil = vilSelect && vilSelect.selectedIndex > 0 ? vilSelect.options[vilSelect.selectedIndex].text : '';

  const parts = [];
  if (vil) parts.push(`ភូមិ${vil}`);
  if (com) parts.push(`ឃុំ/សង្កាត់${com}`);
  if (dist) parts.push(`ស្រុក/ខណ្ឌ${dist}`);
  if (prov) parts.push(prov.startsWith('រាជធានី') || prov.startsWith('ខេត្ត') ? prov : `ខេត្ត${prov}`);

  const formatted = parts.join(' ');
  if (!formatted) {
    showToast('សូមជ្រើសរើសខេត្ត/ក្រុង ឬទីតាំងណាមួយ!', 'warning');
    return;
  }

  setAndSaveSelectedAddress(formatted);
}

function saveCustomAddressFromPicker() {
  const input = document.getElementById('picker-custom-address');
  const val = input ? input.value.trim() : '';
  if (!val) {
    showToast('សូមវាយបញ្ចូលឈ្មោះទីតាំង!', 'warning');
    return;
  }
  setAndSaveSelectedAddress(val);
}

function setAndSaveSelectedAddress(addr) {
  const invAddr = document.getElementById('inv-address');
  if (invAddr) invAddr.value = addr;

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('wedding_saved_addresses') || '[]');
  } catch(e) {}
  if (!saved.includes(addr)) {
    saved.unshift(addr);
    if (saved.length > 30) saved = saved.slice(0, 30);
    localStorage.setItem('wedding_saved_addresses', JSON.stringify(saved));
  }

  initAddressSuggestions();
  closeAddressPickerModal();
  showToast(`បានជ្រើសរើសទីតាំង "${addr}"`, 'success');
}

function openAddInvitationModal() {
  const form = document.getElementById('invitation-form');
  if (form) form.reset();
  state.editingInvitationId = null;
  const title = document.getElementById('inv-modal-title');
  if (title) title.textContent = 'បន្ថែមភ្ញៀវត្រៀមហៅ';
  const submitBtn = document.getElementById('inv-modal-submit-btn');
  if (submitBtn) submitBtn.textContent = 'រក្សាទុក';
  const editIdInput = document.getElementById('inv-edit-id');
  if (editIdInput) editIdInput.value = '';

  initAddressSuggestions();
  checkInvDuplicateLive();

  const modal = document.getElementById('invitation-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      document.getElementById('inv-guest-name')?.focus();
    }, 50);
  }
}

function closeInvitationModal() {
  const modal = document.getElementById('invitation-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function editInvitation(id) {
  const inv = state.invitations.find(i => String(i.id) === String(id));
  if (!inv) return;

  state.editingInvitationId = id;
  const editIdInput = document.getElementById('inv-edit-id');
  if (editIdInput) editIdInput.value = id;

  initAddressSuggestions();

  document.getElementById('inv-guest-name').value = inv.guest_name || '';
  document.getElementById('inv-address').value = inv.address || '';
  document.getElementById('inv-debt-status').value = inv.debt_status || 'ជំពាក់ដៃខ្ញុំ';
  document.getElementById('inv-invite-via').value = inv.invite_via || 'Facebook';
  document.getElementById('inv-response-status').value = inv.response_status || 'ចូលមើល';
  document.getElementById('inv-note').value = inv.note || '';

  const title = document.getElementById('inv-modal-title');
  if (title) title.textContent = 'កែប្រែព័ត៌មានភ្ញៀវត្រៀមហៅ';
  const submitBtn = document.getElementById('inv-modal-submit-btn');
  if (submitBtn) submitBtn.textContent = 'កែប្រែទិន្នន័យ';

  checkInvDuplicateLive();

  const modal = document.getElementById('invitation-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

async function handleInvitationSubmit(e) {
  e.preventDefault();

  const guestName = document.getElementById('inv-guest-name').value.trim();
  const address = document.getElementById('inv-address').value.trim();
  const debtStatus = document.getElementById('inv-debt-status').value;
  const inviteVia = document.getElementById('inv-invite-via').value;
  const responseStatus = document.getElementById('inv-response-status').value;
  const note = document.getElementById('inv-note').value.trim();

  if (!guestName) {
    showToast('សូមបញ្ចូលឈ្មោះភ្ញៀវ!', 'warning');
    return;
  }

  const invData = {
    guest_name: guestName,
    address: address,
    debt_status: debtStatus,
    invite_via: inviteVia,
    response_status: responseStatus,
    note: note
  };

  const dups = findDuplicateInvitations(guestName, state.editingInvitationId);
  if (dups.length > 0) {
    openDeleteConfirmModal({
      title: 'រកឃើញឈ្មោះភ្ញៀវស្ទួន / ស្រដៀងគ្នា',
      message: `មានឈ្មោះ "${dups[0].guest_name}" (${dups[0].address || 'មិនកំណត់ទីតាំង'}) នៅក្នុងបញ្ជីរួចហើយ។ តើបងពិតជាចង់រក្សាទុកឈ្មោះនេះបន្ថែមទៀតមែនទេ?`,
      itemName: guestName,
      confirmText: 'រក្សាទុកដដែល',
      variant: 'warning',
      onConfirm: () => executeSaveInvitation(invData)
    });
    return;
  }

  await executeSaveInvitation(invData);
}

async function executeSaveInvitation(invData) {
  if (state.editingInvitationId) {
    const editId = state.editingInvitationId;
    invData.id = editId;
    const idx = state.invitations.findIndex(i => String(i.id) === String(editId));
    if (idx !== -1) {
      state.invitations[idx] = { ...state.invitations[idx], ...invData };
    }
    state.editingInvitationId = null;

    localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));
    closeInvitationModal();
    renderInvitationsTable();
    showToast('កែប្រែព័ត៌មានភ្ញៀវជោគជ័យ!', 'success');

    // Sync to Google Sheets in background without blocking the UI
    if (state.apiUrl) {
      callBackend('updateInvitation', 'POST', invData, true).then(res => {
        if (!res || !res.success) {
          showToast('ចំណាំ៖ ការរក្សាទុកទៅ Google Sheet មានបញ្ហាបណ្តោះអាសន្ន', 'warning');
        }
      });
    }
    return;
  }

  // Adding new guest
  if (state.apiUrl) {
    const res = await callBackend('addInvitation', 'POST', invData);
    if (res && res.success) {
      invData.id = res.id;
      showToast(res.message || 'រក្សាទុកភ្ញៀវត្រៀមហៅជោគជ័យ!', 'success');
    } else {
      invData.id = 'INV_OFFLINE_' + Date.now();
      invData._pendingSync = true;
      showToast('រក្សាទុកបណ្តោះអាសន្នក្នុងឧបករណ៍ (Offline)!', 'warning');
    }
  } else {
    invData.id = 'INV_OFFLINE_' + Date.now();
    invData._pendingSync = true;
    showToast('រក្សាទុកក្នុងទម្រង់ Offline ជោគជ័យ!', 'success');
  }
  invData.created_at = new Date().toLocaleString('km-KH');
  state.invitations.unshift(invData);

  localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));
  closeInvitationModal();
  renderInvitationsTable();
}

function deleteInvitation(id) {
  const inv = state.invitations.find(i => String(i.id) === String(id));
  openDeleteConfirmModal({
    title: 'បញ្ជាក់ការលុបភ្ញៀវត្រៀមហៅ',
    message: 'តើបងពិតជាចង់លុបភ្ញៀវនេះចេញពីបញ្ជីត្រៀមហៅមែនទេ?',
    itemName: inv ? `${inv.guest_name}${inv.address ? ' • ' + inv.address : ''}` : '',
    onConfirm: async () => {
      state.invitations = state.invitations.filter(i => String(i.id) !== String(id));
      localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));
      renderInvitationsTable();
      showToast('លុបភ្ញៀវជោគជ័យ!', 'success');

      if (state.apiUrl) {
        callBackend('deleteInvitation', 'POST', { id: id }, true);
      }
    }
  });
}

async function updateInvitationStatus(id, newStatus) {
  const inv = state.invitations.find(i => String(i.id) === String(id));
  if (!inv) return;

  inv.response_status = newStatus;
  localStorage.setItem('wedding_invitations', JSON.stringify(state.invitations));

  if (state.apiUrl) {
    callBackend('updateInvitation', 'POST', { id: id, response_status: newStatus }, true);
  }

  renderInvitationsTable();
  showToast(`បានប្តូរស្ថានភាព "${inv.guest_name}" ទៅ "${newStatus}"`, 'success');
}

function convertInvitationToGift(id) {
  const inv = state.invitations.find(i => String(i.id) === String(id));
  if (!inv) return;

  switchView('gift-entry-view');
  document.getElementById('gift-guest-name').value = inv.guest_name || '';

  const statusEl = document.getElementById('gift-status');
  if (statusEl) {
    statusEl.value = (inv.debt_status === 'ជំពាក់ដៃខ្ញុំ') ? 'ជំពាក់ដៃយើង' : 'សងដៃរួច';
  }

  const noteEl = document.getElementById('gift-note');
  if (noteEl) {
    noteEl.value = (inv.address ? `អាស័យដ្ឋាន: ${inv.address} | ` : '') + (inv.note ? inv.note : '');
  }

  const amountInput = document.getElementById('gift-amount');
  if (amountInput) {
    amountInput.focus();
  }

  showToast(`បានផ្ទេរព័ត៌មាន "${inv.guest_name}" មកកាន់ទម្រង់កត់ចំណងដៃ!`, 'info');
}

function exportInvitationsToCSV() {
  if (state.invitations.length === 0) {
    showToast('មិនមានទិន្នន័យភ្ញៀវសម្រាប់ Export ទេ!', 'warning');
    return;
  }

  let csv = '\uFEFF'; // UTF-8 BOM
  csv += 'ល.រ,ឈ្មោះភ្ញៀវ,អាស័យដ្ឋាន,ស្ថានភាពជំពាក់ដៃ,ហៅតាមរយៈ,ស្ថានភាពឆ្លើយតប,កំណត់សម្គាល់,កាលបរិច្ឆេទ\r\n';

  state.invitations.forEach((inv, idx) => {
    const row = [
      idx + 1,
      `"${(inv.guest_name || '').replace(/"/g, '""')}"`,
      `"${(inv.address || '').replace(/"/g, '""')}"`,
      `"${(inv.debt_status || 'ជំពាក់ដៃខ្ញុំ').replace(/"/g, '""')}"`,
      `"${(inv.invite_via || 'Facebook').replace(/"/g, '""')}"`,
      `"${(inv.response_status || 'មិនទាន់ផ្ញើ').replace(/"/g, '""')}"`,
      `"${(inv.note || '').replace(/"/g, '""')}"`,
      `"${(inv.created_at || '').replace(/"/g, '""')}"`
    ];
    csv += row.join(',') + '\r\n';
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  link.setAttribute('href', url);
  link.setAttribute('download', `បញ្ជីភ្ញៀវត្រៀមហៅ_PEUNG_VIREAK_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('បានទាញយកបញ្ជីភ្ញៀវត្រៀមហៅជា Excel ជោគជ័យ!', 'success');
}

// ==========================================
// VIEW NAVIGATION
// ==========================================

function switchView(viewId) {
  state.currentView = viewId;
  const views = [
    'dashboard-view',
    'invitations-view',
    'gift-entry-view',
    'gifts-table-view',
    'expense-entry-view',
    'expenses-table-view'
  ];

  views.forEach(v => {
    const el = document.getElementById(v);
    if (el) {
      if (v === viewId) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  // Update navigation button active state
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.dataset.view === viewId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update mobile bottom navigation button active state
  document.querySelectorAll('.bottom-nav-btn').forEach(btn => {
    if (btn.dataset.view === viewId) {
      btn.classList.add('text-pink-600', 'font-bold');
      btn.classList.remove('text-gray-400');
    } else {
      btn.classList.remove('text-pink-600', 'font-bold');
      btn.classList.add('text-gray-400');
    }
  });

  // Re-render when switching views
  if (viewId === 'dashboard-view') renderDashboard();
  if (viewId === 'invitations-view') renderInvitationsTable();
  if (viewId === 'gifts-table-view') renderGiftsTable();
  if (viewId === 'expenses-table-view') renderExpensesTable();
}

// ==========================================
// SETTINGS & DATABASE SETUP MODAL
// ==========================================

function openSettingsModal() {
  const modal = document.getElementById('settings-modal');
  const input = document.getElementById('settings-api-url');
  if (input) input.value = state.apiUrl;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeSettingsModal() {
  const modal = document.getElementById('settings-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveSettings(e) {
  e.preventDefault();
  const input = document.getElementById('settings-api-url');
  const newUrl = input.value.trim();

  state.apiUrl = newUrl;
  localStorage.setItem('wedding_app_api_url', newUrl);
  showToast('បានរក្សាទុក Web App API URL ជោគជ័យ!', 'success');
  closeSettingsModal();

  if (newUrl) {
    fetchAllData();
  }
}

async function triggerDatabaseSetup() {
  if (!state.apiUrl) {
    showToast('សូមបញ្ចូល និងរក្សាទុក Web App URL ជាមុនសិន!', 'warning');
    return;
  }
  if (!confirm('តើបងចង់រៀបចំ Sheets ទាំង ៤ និង Users ដោយស្វ័យប្រវត្តិមែនទេ?')) return;

  const res = await callBackend('setup', 'GET');
  if (res && res.success) {
    showToast(res.message || 'បានរៀបចំ Database ក្នុង Google Sheets ជោគជ័យ!', 'success');
    fetchAllData();
  } else {
    showToast('បរាជ័យក្នុងការ setup: ' + (res ? res.error : 'សូមពិនិត្យ URL'), 'error');
  }
}

// ==========================================
// CHANGE PASSWORD MODAL & LOGIC
// ==========================================

function openChangePasswordModal() {
  const modal = document.getElementById('change-password-modal');
  const userField = document.getElementById('cp-username');
  const oldPass = document.getElementById('cp-old-password');
  const newPass = document.getElementById('cp-new-password');
  const confPass = document.getElementById('cp-confirm-password');

  if (state.user && state.user.username) {
    userField.value = state.user.username;
    userField.readOnly = true;
  } else {
    userField.value = 'admin';
    userField.readOnly = false;
  }

  if (oldPass) oldPass.value = '';
  if (newPass) newPass.value = '';
  if (confPass) confPass.value = '';

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeChangePasswordModal() {
  const modal = document.getElementById('change-password-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function togglePasswordVisibility(inputId, eyeId) {
  const input = document.getElementById(inputId);
  const eye = document.getElementById(eyeId);
  if (!input || !eye) return;

  if (input.type === 'password') {
    input.type = 'text';
    eye.classList.remove('fa-eye');
    eye.classList.add('fa-eye-slash');
  } else {
    input.type = 'password';
    eye.classList.remove('fa-eye-slash');
    eye.classList.add('fa-eye');
  }
}

async function handleChangePasswordSubmit(e) {
  e.preventDefault();

  const username = document.getElementById('cp-username').value.trim();
  const oldPassword = document.getElementById('cp-old-password').value.trim();
  const newPassword = document.getElementById('cp-new-password').value.trim();
  const confirmPassword = document.getElementById('cp-confirm-password').value.trim();

  if (!username || !oldPassword || !newPassword || !confirmPassword) {
    showToast('សូមបំពេញព័ត៌មានឱ្យបានគ្រប់ជ្រុងជ្រោយ!', 'warning');
    return;
  }

  if (newPassword !== confirmPassword) {
    showToast('លេខសម្ងាត់ថ្មី និងផ្ទៀងផ្ទាត់មិនដូចគ្នាទេ!', 'warning');
    return;
  }

  if (newPassword.length < 3) {
    showToast('លេខសម្ងាត់ថ្មីត្រូវមានយ៉ាងហោចណាស់ ៣ តួ!', 'warning');
    return;
  }

  showLoader(true);
  try {
    if (state.apiUrl) {
      const res = await callBackend('changePassword', 'POST', {
        username: username,
        old_password: oldPassword,
        new_password: newPassword
      });

      if (res && res.success) {
        showToast(res.message || 'ផ្លាស់ប្តូរលេខសម្ងាត់បានជោគជ័យ!', 'success');
        closeChangePasswordModal();
      } else {
        showToast(res ? res.message : 'បរាជ័យក្នុងការផ្លាស់ប្តូរលេខសម្ងាត់!', 'error');
      }
    } else {
      // Offline / Demo fallback
      if (oldPassword === '123' || oldPassword === 'admin') {
        showToast('ប្តូរលេខសម្ងាត់ក្នុងទម្រង់ Offline ជោគជ័យ!', 'success');
        closeChangePasswordModal();
      } else {
        showToast('លេខសម្ងាត់ចាស់មិនត្រឹមត្រូវទេ! (គណនីសាកល្បង: 123)', 'error');
      }
    }
  } catch (err) {
    showToast('កំហុសក្នុងការតភ្ជាប់ API!', 'error');
  } finally {
    showLoader(false);
  }
}

// ==========================================
// EXPORT WEDDING SOUVENIR BOOK & EXCEL
// ==========================================

function openExportBookModal() {
  const modal = document.getElementById('export-book-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    renderBookPreview();
  }
}

function closeExportBookModal() {
  const modal = document.getElementById('export-book-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function printWeddingBook() {
  window.print();
}

function renderBookPreview() {
  const container = document.getElementById('printable-book-area');
  if (!container) return;

  const sideFilter = document.getElementById('book-side-filter')?.value || 'all';
  const sortFilter = document.getElementById('book-sort-filter')?.value || 'time-asc';

  let list = [...state.gifts];

  if (sideFilter !== 'all') {
    list = list.filter(g => g.guest_side === sideFilter);
  }

  if (sortFilter === 'time-desc') {
    list.reverse();
  } else if (sortFilter === 'name') {
    list.sort((a, b) => String(a.guest_name || '').localeCompare(String(b.guest_name || ''), 'km'));
  } else if (sortFilter === 'amount-desc') {
    list.sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0));
  }

  // Calculate summary metrics for the book
  let totalUSD = 0;
  let totalKHR = 0;
  let groomCount = 0;
  let brideCount = 0;

  list.forEach(g => {
    if (g.currency === 'USD') totalUSD += Number(g.amount || 0);
    else totalKHR += Number(g.amount || 0);

    if (g.guest_side === 'ខាងស្រី') brideCount++;
    else groomCount++;
  });

  const todayStr = new Date().toLocaleDateString('km-KH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  container.innerHTML = `
    <!-- Book Cover Header Banner -->
    <div class="print-header-banner text-center border-2 border-pink-500 rounded-2xl p-5 mb-6 bg-gradient-to-r from-pink-50/70 via-rose-50/40 to-amber-50/70">
      <div class="text-xs uppercase tracking-widest text-pink-700 font-bold mb-1">
        សិរីសួស្តី ជ័យមង្គល វិបុលសុខ មហាប្រសើរ
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-gray-900 font-serif-title mb-1">
        សៀវភៅកត់ត្រាចំណងដៃអាពាហ៍ពិពាហ៍
      </h1>
      <p class="text-base sm:text-lg font-bold text-pink-700 mb-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span>កូនប្រុស៖ <strong class="text-gray-900 font-extrabold">ប៉ឹង វិរះ</strong></span>
        <span class="text-rose-400">♥</span>
        <span>កូនស្រី៖ <strong class="text-gray-900 font-extrabold">អោ ទូច</strong></span>
      </p>
      <div class="inline-block px-4 py-1.5 rounded-2xl bg-white border border-pink-200 text-xs text-gray-700 font-semibold leading-relaxed">
        <div>ថ្ងៃច័ន្ទ ១២កើត ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០</div>
        <div class="text-pink-700">ត្រូវនឹងថ្ងៃទី២១ ខែធ្នូ ឆ្នាំ២០២៦</div>
      </div>

      <!-- Quick Stats in Header -->
      <div class="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-pink-200/60 text-center">
        <div class="bg-white/90 p-2 rounded-xl border border-pink-100 shadow-sm">
          <div class="text-[11px] text-gray-500 font-medium">ភ្ញៀវសរុប</div>
          <div class="text-base font-bold text-gray-800">${list.length} នាក់</div>
          <div class="text-[10px] text-gray-400">ប្រុស: ${groomCount} | ស្រី: ${brideCount}</div>
        </div>
        <div class="bg-white/90 p-2 rounded-xl border border-pink-100 shadow-sm">
          <div class="text-[11px] text-gray-500 font-medium">ចំណងដៃដុល្លារ ($)</div>
          <div class="text-base font-extrabold text-emerald-700">$${totalUSD.toLocaleString()}</div>
        </div>
        <div class="bg-white/90 p-2 rounded-xl border border-pink-100 shadow-sm">
          <div class="text-[11px] text-gray-500 font-medium">ចំណងដៃរៀល (៛)</div>
          <div class="text-base font-extrabold text-amber-700">${totalKHR.toLocaleString()} ៛</div>
        </div>
      </div>
    </div>

    <!-- Book Records Table -->
    ${list.length === 0 ? `
      <div class="text-center py-12 text-gray-400 text-sm">មិនទាន់មានទិន្នន័យចំណងដៃត្រូវនឹងលក្ខខណ្ឌជ្រើសរើសទេ</div>
    ` : `
      <table class="print-table w-full text-left text-xs border border-gray-300">
        <thead class="bg-pink-100/70 text-gray-800 font-bold uppercase">
          <tr>
            <th class="border border-gray-300 px-2.5 py-2 text-center w-10">ល.រ</th>
            <th class="border border-gray-300 px-3 py-2">ឈ្មោះភ្ញៀវកិត្តិយស</th>
            <th class="border border-gray-300 px-2 py-2 text-center w-14">ភ្ញៀវ</th>
            <th class="border border-gray-300 px-2 py-2 text-center w-20">ត្រូវជា</th>
            <th class="border border-gray-300 px-3 py-2 text-right">ចំនួនទឹកប្រាក់</th>
            <th class="border border-gray-300 px-2 py-2 text-center w-20">ស្ថានភាព</th>
            <th class="border border-gray-300 px-3 py-2">ទីតាំង / អាសយដ្ឋាន</th>
            <th class="border border-gray-300 px-2 py-2 w-24">ចំណាំ</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          ${list.map((g, idx) => {
            const isSettled = g.status === 'សងដៃរួច';
            return `
            <tr class="${isSettled ? 'bg-emerald-50/30' : (idx % 2 === 1 ? 'bg-gray-50/50' : 'bg-white')} hover:bg-pink-50/30">
              <td class="border border-gray-300 px-2 py-2 text-center text-gray-500 font-semibold">${idx + 1}</td>
              <td class="border border-gray-300 px-3 py-2 font-bold ${isSettled ? 'text-gray-500 gift-settled-strike' : 'text-gray-900'}">
                ${escapeHtml(g.guest_name)}
                ${g.gender ? `<span class="text-[10px] text-gray-400 font-normal"> (${escapeHtml(g.gender)})</span>` : ''}
              </td>
              <td class="border border-gray-300 px-2 py-2 text-center font-medium ${g.guest_side === 'ខាងស្រី' ? 'text-pink-700' : 'text-blue-700'}">
                ${escapeHtml(g.guest_side || 'ខាងប្រុស')}
              </td>
              <td class="border border-gray-300 px-2 py-2 text-center text-gray-600">
                ${escapeHtml(g.relation || 'ភ្ញៀវ')}
              </td>
              <td class="border border-gray-300 px-3 py-2 text-right font-extrabold ${isSettled ? 'text-gray-500 gift-settled-strike' : (g.currency === 'USD' ? 'text-emerald-700' : 'text-amber-700')}">
                ${g.currency === 'USD' ? '$' : ''}${Number(g.amount).toLocaleString()}${g.currency === 'USD' ? '' : ' ៛'}
              </td>
              <td class="border border-gray-300 px-2 py-2 text-center">
                <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${getStatusBadgeClass(g.status)}">
                  ${getGiftStatusLabel(g.status)}
                </span>
              </td>
              <td class="border border-gray-300 px-3 py-2 text-gray-600 text-[11px]">
                ${[g.village, g.commune, g.district, g.province].filter(Boolean).join(', ') || '—'}
              </td>
              <td class="border border-gray-300 px-2 py-2 text-gray-400 text-[10px] italic">
                ${escapeHtml(g.note || '—')}
              </td>
            </tr>
          `;
          }).join('')}
        </tbody>
        <tfoot class="bg-gray-100 font-bold text-gray-800">
          <tr>
            <td colspan="4" class="border border-gray-300 px-3 py-2.5 text-right font-bold">
              សរុបរួម (${list.length} នាក់)៖
            </td>
            <td class="border border-gray-300 px-3 py-2.5 text-right font-extrabold text-sm text-pink-700">
              <div>$${totalUSD.toLocaleString()}</div>
              <div>${totalKHR.toLocaleString()} ៛</div>
            </td>
            <td colspan="3" class="border border-gray-300 px-3 py-2.5 text-gray-500 text-[11px]">
              ខាងប្រុស: ${groomCount} នាក់ | ខាងស្រី: ${brideCount} នាក់
            </td>
          </tr>
        </tfoot>
      </table>

      <!-- Formal Souvenir Book Blessing & Signatures Footer -->
      <div class="mt-8 pt-6 border-t border-gray-200 text-xs text-gray-600 flex justify-between items-end px-4">
        <div class="text-center w-48">
          <p class="font-medium mb-16">ហត្ថលេខាខាងកូនកំលោះ</p>
          <div class="border-t border-gray-400 pt-1">
            <strong>ប៉ឹង វិរះ</strong>
          </div>
        </div>
        <div class="text-center w-60 text-[11px] text-gray-500 italic pb-2">
          សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅបំផុត ចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តមរបស់ភ្ញៀវកិត្តិយសទាំងអស់!
        </div>
        <div class="text-center w-48">
          <p class="font-medium mb-16">ហត្ថលេខាខាងកូនក្រមុំ</p>
          <div class="border-t border-gray-400 pt-1">
            <strong>អោ ទូច</strong>
          </div>
        </div>
      </div>
    `}
  `;
}

function exportGiftsToExcel() {
  if (!state.gifts || state.gifts.length === 0) {
    showToast('មិនមានទិន្នន័យចំណងដៃសម្រាប់ Export ទេ!', 'warning');
    return;
  }

  const sideFilter = document.getElementById('book-side-filter')?.value || 'all';
  let giftsToExport = [...state.gifts];

  if (sideFilter !== 'all') {
    giftsToExport = giftsToExport.filter(g => g.guest_side === sideFilter);
  }

  // Build CSV Header with UTF-8 BOM
  let csvContent = '\uFEFF';
  csvContent += 'ល.រ,ឈ្មោះភ្ញៀវ,ភេទ,ភ្ញៀវ,ត្រូវជា,អញ្ជើញតាម,ចំនួនទឹកប្រាក់,រូបិយប័ណ្ណ,ស្ថានភាព,ខេត្ត/ក្រុង,ស្រុក/ខណ្ឌ,ឃុំ/សង្កាត់,ភូមិ,ចំណាំ,កាលបរិច្ឆេទ\r\n';

  giftsToExport.forEach((g, idx) => {
    const row = [
      idx + 1,
      `"${(g.guest_name || '').replace(/"/g, '""')}"`,
      `"${(g.gender || '').replace(/"/g, '""')}"`,
      `"${(g.guest_side || 'ខាងប្រុស').replace(/"/g, '""')}"`,
      `"${(g.relation || 'ភ្ញៀវ').replace(/"/g, '""')}"`,
      `"${(g.invite_method || 'ផ្ទាល់').replace(/"/g, '""')}"`,
      Number(g.amount || 0),
      `"${(g.currency || 'USD').replace(/"/g, '""')}"`,
      `"${(g.status || 'ជំពាក់ដៃយើង').replace(/"/g, '""')}"`,
      `"${(g.province || '').replace(/"/g, '""')}"`,
      `"${(g.district || '').replace(/"/g, '""')}"`,
      `"${(g.commune || '').replace(/"/g, '""')}"`,
      `"${(g.village || '').replace(/"/g, '""')}"`,
      `"${(g.note || '').replace(/"/g, '""')}"`,
      `"${(g.created_at || '').replace(/"/g, '""')}"`
    ];
    csvContent += row.join(',') + '\r\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  link.setAttribute('href', url);
  link.setAttribute('download', `សៀវភៅចំណងដៃ_PEUNG_VIREAK_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('បានទាញយកសៀវភៅចំណងដៃជា Excel ជោគជ័យ!', 'success');
}

// ==========================================
// EVENT LISTENERS & UI WIRING
// ==========================================

function initEventListeners() {
  // Login Form
  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  // Logout Buttons
  document.querySelectorAll('.btn-logout').forEach(b => b.addEventListener('click', handleLogout));

  // Navigation Buttons (Desktop Tabs & Mobile Bottom Bar)
  document.querySelectorAll('.nav-btn, .bottom-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view) switchView(view);
    });
  });

  // Gift Form & Cascading Events
  const giftForm = document.getElementById('gift-form');
  if (giftForm) giftForm.addEventListener('submit', handleGiftSubmit);

  const provSelect = document.getElementById('gift-province');
  if (provSelect) provSelect.addEventListener('change', onProvinceChange);

  const distSelect = document.getElementById('gift-district');
  if (distSelect) distSelect.addEventListener('change', onDistrictChange);

  const comSelect = document.getElementById('gift-commune');
  if (comSelect) comSelect.addEventListener('change', onCommuneChange);

  const vilSelect = document.getElementById('gift-village');
  if (vilSelect) vilSelect.addEventListener('change', renderGiftQuickLocations);

  const cancelGiftBtn = document.getElementById('gift-cancel-edit-btn');
  if (cancelGiftBtn) cancelGiftBtn.addEventListener('click', cancelGiftEditAndBack);

  // Expense Form & Calculation Events
  const expenseForm = document.getElementById('expense-form');
  if (expenseForm) expenseForm.addEventListener('submit', handleExpenseSubmit);

  const totalInput = document.getElementById('expense-total');
  const depositInput = document.getElementById('expense-deposit');
  if (totalInput) {
    totalInput.addEventListener('input', updateExpenseBalanceCalculation);
    totalInput.addEventListener('keyup', updateExpenseBalanceCalculation);
  }
  if (depositInput) {
    depositInput.addEventListener('input', updateExpenseBalanceCalculation);
    depositInput.addEventListener('keyup', updateExpenseBalanceCalculation);
  }

  const cancelExpBtn = document.getElementById('expense-cancel-edit-btn');
  if (cancelExpBtn) cancelExpBtn.addEventListener('click', cancelExpenseEditAndBack);

  // Default Today Date for Expense
  const expDate = document.getElementById('expense-date');
  if (expDate && !expDate.value) expDate.valueAsDate = new Date();

  // Search & Filter Events
  const giftSearch = document.getElementById('gift-search-input');
  if (giftSearch) giftSearch.addEventListener('input', () => { state.giftPage = 1; renderGiftsTable(); });
  const giftStatusFilter = document.getElementById('gift-status-filter');
  if (giftStatusFilter) giftStatusFilter.addEventListener('change', () => { state.giftPage = 1; renderGiftsTable(); });
  const giftCurrFilter = document.getElementById('gift-currency-filter');
  if (giftCurrFilter) giftCurrFilter.addEventListener('change', () => { state.giftPage = 1; renderGiftsTable(); });
  const giftSideFilter = document.getElementById('gift-side-filter');
  if (giftSideFilter) giftSideFilter.addEventListener('change', () => { state.giftPage = 1; renderGiftsTable(); });
  const giftLocationFilter = document.getElementById('gift-location-filter');
  if (giftLocationFilter) giftLocationFilter.addEventListener('change', () => { state.giftPage = 1; renderGiftsTable(); });

  const expSearch = document.getElementById('expense-search-input');
  if (expSearch) expSearch.addEventListener('input', renderExpensesTable);
  const expPayFilter = document.getElementById('expense-payment-filter');
  if (expPayFilter) expPayFilter.addEventListener('change', renderExpensesTable);
  const expStatusFilter = document.getElementById('expense-status-filter');
  if (expStatusFilter) expStatusFilter.addEventListener('change', renderExpensesTable);

  // Invitation Form & Search / Filters
  const invForm = document.getElementById('invitation-form');
  if (invForm) invForm.addEventListener('submit', handleInvitationSubmit);

  const invNameInput = document.getElementById('inv-guest-name');
  if (invNameInput) invNameInput.addEventListener('input', checkInvDuplicateLive);

  const invSearch = document.getElementById('inv-search-input');
  if (invSearch) invSearch.addEventListener('input', () => { state.invPage = 1; renderInvitationsTable(); });
  const invStatusFilter = document.getElementById('inv-status-filter');
  if (invStatusFilter) invStatusFilter.addEventListener('change', () => { state.invPage = 1; renderInvitationsTable(); });
  const invViaFilter = document.getElementById('inv-via-filter');
  if (invViaFilter) invViaFilter.addEventListener('change', () => { state.invPage = 1; renderInvitationsTable(); });
  const invDebtFilter = document.getElementById('inv-debt-filter');
  if (invDebtFilter) invDebtFilter.addEventListener('change', () => { state.invPage = 1; renderInvitationsTable(); });
  const invLocationFilter = document.getElementById('inv-location-filter');
  if (invLocationFilter) invLocationFilter.addEventListener('change', () => { state.invPage = 1; renderInvitationsTable(); });

  // Modal Form for Adding Location
  const locForm = document.getElementById('location-form');
  if (locForm) locForm.addEventListener('submit', handleSaveNewLocation);
  const locNameInput = document.getElementById('modal-loc-name');
  if (locNameInput) locNameInput.addEventListener('input', checkLocationDuplicateLive);
  const locParentSelect = document.getElementById('modal-loc-parent');
  if (locParentSelect) locParentSelect.addEventListener('change', checkLocationDuplicateLive);

  // Modal Form for Adding Expense Category
  const categoryForm = document.getElementById('category-form');
  if (categoryForm) categoryForm.addEventListener('submit', handleSaveNewCategory);

  // Settings Form
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) settingsForm.addEventListener('submit', saveSettings);

  // Change Password Form
  const changePassForm = document.getElementById('change-password-form');
  if (changePassForm) changePassForm.addEventListener('submit', handleChangePasswordSubmit);

  // Custom Delete / Confirm Modal OK Button
  const delConfirmBtn = document.getElementById('delete-confirm-ok-btn');
  if (delConfirmBtn) {
    delConfirmBtn.addEventListener('click', async () => {
      const action = pendingDeleteConfirmAction;
      closeDeleteConfirmModal();
      if (typeof action === 'function') {
        await action();
      }
    });
  }

  // Return Gift Modal Form & Live Calculations
  const returnGiftForm = document.getElementById('return-gift-form');
  if (returnGiftForm) {
    returnGiftForm.addEventListener('submit', e => {
      e.preventDefault();
      saveReturnGiftPlan(false);
    });
  }
  const rgAmtInput = document.getElementById('rg-return-amount');
  if (rgAmtInput) rgAmtInput.addEventListener('input', updateReturnAmountDiffBadge);
  const rgCurrSel = document.getElementById('rg-return-currency');
  if (rgCurrSel) {
    rgCurrSel.addEventListener('change', () => {
      const gId = document.getElementById('rg-gift-id')?.value;
      const g = state.gifts.find(item => String(item.id) === String(gId));
      renderReturnQuickTopupButtons(rgCurrSel.value, g ? g.amount : 0);
      updateReturnAmountDiffBadge();
    });
  }

  // Close modals when clicking backdrop
  ['location-modal', 'category-modal', 'settings-modal', 'logout-confirm-modal', 'delete-confirm-modal', 'change-password-modal', 'export-book-modal', 'invitation-modal', 'address-picker-modal', 'inv-locations-manager-modal', 'gift-locations-manager-modal', 'return-gift-modal', 'monthly-events-modal'].forEach(modalId => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) {
          modalEl.classList.add('hidden');
          modalEl.classList.remove('flex');
        }
      });
    }
  });

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['location-modal', 'category-modal', 'settings-modal', 'logout-confirm-modal', 'delete-confirm-modal', 'change-password-modal', 'export-book-modal', 'invitation-modal', 'address-picker-modal', 'inv-locations-manager-modal', 'gift-locations-manager-modal', 'return-gift-modal', 'monthly-events-modal'].forEach(modalId => {
        const modalEl = document.getElementById(modalId);
        if (modalEl && !modalEl.classList.contains('hidden')) {
          modalEl.classList.add('hidden');
          modalEl.classList.remove('flex');
        }
      });
    }
  });
}

// ==========================================
// CUSTOM DELETE / CONFIRM MODAL
// ==========================================

let pendingDeleteConfirmAction = null;

function openDeleteConfirmModal({ title, message, itemName = '', confirmText = 'លុបចោល', variant = 'danger', onConfirm }) {
  pendingDeleteConfirmAction = onConfirm || null;

  const titleEl = document.getElementById('delete-confirm-title');
  const msgEl = document.getElementById('delete-confirm-message');
  const itemBox = document.getElementById('delete-confirm-item-box');
  const iconWrap = document.getElementById('delete-confirm-icon-wrap');
  const iconEl = document.getElementById('delete-confirm-icon');
  const okBtn = document.getElementById('delete-confirm-ok-btn');

  if (titleEl) titleEl.textContent = title || 'បញ្ជាក់ការលុបទិន្នន័យ';
  if (msgEl) msgEl.textContent = message || 'តើបងពិតជាចង់លុបទិន្នន័យនេះមែនទេ?';

  if (itemBox) {
    if (itemName && itemName.trim()) {
      itemBox.textContent = itemName.trim();
      itemBox.classList.remove('hidden');
    } else {
      itemBox.classList.add('hidden');
    }
  }

  if (variant === 'warning') {
    if (iconWrap) iconWrap.className = 'w-16 h-16 mx-auto mb-3 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center text-2xl shadow-inner border border-amber-200';
    if (iconEl) iconEl.className = 'fa-solid fa-triangle-exclamation';
    if (itemBox) itemBox.className = 'mb-5 px-3.5 py-2.5 bg-amber-50/80 border border-amber-200 rounded-2xl text-sm font-bold text-amber-900 break-words';
    if (okBtn) {
      okBtn.className = 'flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-amber-200 transition flex items-center justify-center gap-1.5 cursor-pointer';
      okBtn.innerHTML = `<i class="fa-solid fa-check"></i> <span>${escapeHtml(confirmText)}</span>`;
    }
  } else {
    if (iconWrap) iconWrap.className = 'w-16 h-16 mx-auto mb-3 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-2xl shadow-inner border border-rose-100';
    if (iconEl) iconEl.className = 'fa-solid fa-trash-can';
    if (itemBox) itemBox.className = 'mb-5 px-3.5 py-2.5 bg-rose-50/70 border border-rose-200 rounded-2xl text-sm font-bold text-rose-800 break-words';
    if (okBtn) {
      okBtn.className = 'flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold text-xs shadow-md shadow-rose-200 transition flex items-center justify-center gap-1.5 cursor-pointer';
      okBtn.innerHTML = `<i class="fa-solid fa-trash-can"></i> <span>${escapeHtml(confirmText)}</span>`;
    }
  }

  const modal = document.getElementById('delete-confirm-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeDeleteConfirmModal() {
  pendingDeleteConfirmAction = null;
  const modal = document.getElementById('delete-confirm-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// ==========================================
// TOAST & UI NOTIFICATIONS
// ==========================================

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colors = {
    success: 'bg-emerald-600 text-white shadow-emerald-200',
    error: 'bg-rose-600 text-white shadow-rose-200',
    warning: 'bg-amber-500 text-white shadow-amber-200',
    info: 'bg-indigo-600 text-white shadow-indigo-200'
  };

  const icons = {
    success: 'fa-check-circle',
    error: 'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  const toast = document.createElement('div');
  toast.className = `flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg transition-all duration-300 transform translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} text-lg"></i>
    <span class="text-sm font-medium">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Animate out & remove
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-x-full');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function showLoader(show) {
  const loader = document.getElementById('global-loader');
  if (loader) {
    if (show) loader.classList.remove('hidden');
    else loader.classList.add('hidden');
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

