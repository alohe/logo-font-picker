// State management
const state = {
  logoImage: null,
  logoText: '',
  logoSize: 24,
  fontSize: 24,
  fontWeight: 400,
  letterSpacing: 0,
  logoGap: 12,
  bookmarkedFonts: [],
  darkMode: false,
  previewBackground: '#ffffff',
  fonts: [],
  filteredFonts: [],
  searchQuery: '',
  showBookmarksOnly: false,
  loadedFonts: new Set(),
  focusIndex: -1,
  focusLogoSize: 64,
  focusFontSize: 48,
  focusLetterSpacing: 0,
  focusGap: 12,
  heroMode: false,
};

// DOM Elements
const elements = {
  uploadZone: document.getElementById('uploadZone'),
  logoInput: document.getElementById('logoInput'),
  uploadPlaceholder: document.getElementById('uploadPlaceholder'),
  uploadPreview: document.getElementById('uploadPreview'),
  logoPreview: document.getElementById('logoPreview'),
  removeLogo: document.getElementById('removeLogo'),
  logoText: document.getElementById('logoText'),
  logoSize: document.getElementById('logoSize'),
  logoSizeValue: document.getElementById('logoSizeValue'),
  fontSize: document.getElementById('fontSize'),
  fontSizeValue: document.getElementById('fontSizeValue'),
  fontWeight: document.getElementById('fontWeight'),
  letterSpacing: document.getElementById('letterSpacing'),
  letterSpacingValue: document.getElementById('letterSpacingValue'),
  logoGap: document.getElementById('logoGap'),
  logoGapValue: document.getElementById('logoGapValue'),
  fontSearch: document.getElementById('fontSearch'),
  bookmarkFilter: document.getElementById('bookmarkFilter'),
  bgColor: document.getElementById('bgColor'),
  themeToggle: document.getElementById('themeToggle'),
  fontsGrid: document.getElementById('fontsGrid'),
  loading: document.getElementById('loading'),
  noResults: document.getElementById('noResults'),
  // Focus modal elements
  focusModal: document.getElementById('focusModal'),
  focusBackdrop: document.getElementById('focusBackdrop'),
  focusLogo: document.getElementById('focusLogo'),
  focusText: document.getElementById('focusText'),
  focusFontName: document.getElementById('focusFontName'),
  focusBookmark: document.getElementById('focusBookmark'),
  focusPrev: document.getElementById('focusPrev'),
  focusNext: document.getElementById('focusNext'),
  focusClose: document.getElementById('focusClose'),
  focusLogoSize: document.getElementById('focusLogoSize'),
  focusLogoSizeValue: document.getElementById('focusLogoSizeValue'),
  focusFontSize: document.getElementById('focusFontSize'),
  focusFontSizeValue: document.getElementById('focusFontSizeValue'),
  focusLetterSpacing: document.getElementById('focusLetterSpacing'),
  focusLetterSpacingValue: document.getElementById('focusLetterSpacingValue'),
  focusGap: document.getElementById('focusGap'),
  focusGapValue: document.getElementById('focusGapValue'),
  focusModeToggle: document.getElementById('focusModeToggle'),
  focusLogoView: document.getElementById('focusLogoView'),
  heroSimulation: document.getElementById('heroSimulation'),
  heroLogo: document.getElementById('heroLogo'),
  heroLogoText: document.getElementById('heroLogoText'),
  heroNavLogo: document.querySelector('.hero-nav-logo'),
};

// LocalStorage keys
const STORAGE_KEY = 'logoFontPicker';

// Initialize app
function init() {
  loadFromStorage();
  applyTheme();
  applyPreviewBackground();
  setupEventListeners();
  fetchGoogleFonts();
}

// Load state from localStorage
function loadFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      Object.assign(state, data);
      
      // Apply loaded state to UI
      if (state.logoImage) {
        elements.logoPreview.src = state.logoImage;
        elements.uploadPlaceholder.hidden = true;
        elements.uploadPreview.hidden = false;
        elements.uploadZone.classList.add('has-logo');
      }
      
      elements.logoText.value = state.logoText;
      elements.logoSize.value = state.logoSize;
      elements.logoSizeValue.textContent = `${state.logoSize}px`;
      elements.fontSize.value = state.fontSize;
      elements.fontSizeValue.textContent = `${state.fontSize}px`;
      elements.fontWeight.value = state.fontWeight;
      elements.letterSpacing.value = state.letterSpacing;
      elements.letterSpacingValue.textContent = `${state.letterSpacing}px`;
      elements.logoGap.value = state.logoGap;
      elements.logoGapValue.textContent = `${state.logoGap}px`;
      elements.bgColor.value = state.previewBackground;
    }
  } catch (e) {
    console.error('Failed to load from storage:', e);
  }
}

// Save state to localStorage
function saveToStorage() {
  try {
    const data = {
      logoImage: state.logoImage,
      logoText: state.logoText,
      logoSize: state.logoSize,
      fontSize: state.fontSize,
      fontWeight: state.fontWeight,
      letterSpacing: state.letterSpacing,
      logoGap: state.logoGap,
      bookmarkedFonts: state.bookmarkedFonts,
      darkMode: state.darkMode,
      previewBackground: state.previewBackground,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to storage:', e);
  }
}

// Apply theme
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
}

// Apply preview background color
function applyPreviewBackground() {
  document.documentElement.style.setProperty('--preview-bg', state.previewBackground);
  
  // Calculate contrast for text color
  const rgb = hexToRgb(state.previewBackground);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  const textColor = luminance > 0.5 ? '#000000' : '#ffffff';
  document.documentElement.style.setProperty('--preview-text', textColor);
}

// Convert hex to RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : { r: 255, g: 255, b: 255 };
}

// Setup event listeners
function setupEventListeners() {
  // Upload zone
  elements.uploadZone.addEventListener('click', (e) => {
    if (e.target !== elements.removeLogo && !elements.removeLogo.contains(e.target)) {
      elements.logoInput.click();
    }
  });
  
  elements.uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.uploadZone.classList.add('dragover');
  });
  
  elements.uploadZone.addEventListener('dragleave', () => {
    elements.uploadZone.classList.remove('dragover');
  });
  
  elements.uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.uploadZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file);
    }
  });
  
  elements.logoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file);
    }
  });
  
  elements.removeLogo.addEventListener('click', (e) => {
    e.stopPropagation();
    removeLogo();
  });
  
  // Logo text
  elements.logoText.addEventListener('input', debounce((e) => {
    state.logoText = e.target.value;
    saveToStorage();
    updateAllFontCards();
  }, 150));
  
  // Size controls
  elements.logoSize.addEventListener('input', (e) => {
    state.logoSize = parseInt(e.target.value, 10);
    elements.logoSizeValue.textContent = `${state.logoSize}px`;
    saveToStorage();
    updateAllFontCards();
  });
  
  elements.fontSize.addEventListener('input', (e) => {
    state.fontSize = parseInt(e.target.value, 10);
    elements.fontSizeValue.textContent = `${state.fontSize}px`;
    saveToStorage();
    updateAllFontCards();
  });
  
  elements.fontWeight.addEventListener('change', (e) => {
    state.fontWeight = parseInt(e.target.value, 10);
    saveToStorage();
    updateAllFontCards();
  });

  elements.letterSpacing.addEventListener('input', (e) => {
    state.letterSpacing = parseInt(e.target.value, 10);
    elements.letterSpacingValue.textContent = `${state.letterSpacing}px`;
    saveToStorage();
    updateAllFontCards();
  });

  elements.logoGap.addEventListener('input', (e) => {
    state.logoGap = parseInt(e.target.value, 10);
    elements.logoGapValue.textContent = `${state.logoGap}px`;
    saveToStorage();
    updateAllFontCards();
  });
  
  // Search
  elements.fontSearch.addEventListener('input', debounce((e) => {
    state.searchQuery = e.target.value.toLowerCase();
    filterAndRenderFonts();
  }, 200));
  
  // Bookmark filter
  elements.bookmarkFilter.addEventListener('click', () => {
    state.showBookmarksOnly = !state.showBookmarksOnly;
    elements.bookmarkFilter.classList.toggle('active', state.showBookmarksOnly);
    filterAndRenderFonts();
  });
  
  // Background color
  elements.bgColor.addEventListener('input', (e) => {
    state.previewBackground = e.target.value;
    applyPreviewBackground();
    saveToStorage();
  });
  
  // Theme toggle
  elements.themeToggle.addEventListener('click', () => {
    state.darkMode = !state.darkMode;
    applyTheme();
    saveToStorage();
  });

  // Focus modal
  elements.focusBackdrop.addEventListener('click', closeFocusModal);
  elements.focusClose.addEventListener('click', closeFocusModal);
  elements.focusPrev.addEventListener('click', () => navigateFocus(-1));
  elements.focusNext.addEventListener('click', () => navigateFocus(1));
  elements.focusBookmark.addEventListener('click', toggleFocusBookmark);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (state.focusIndex === -1) return;
    
    if (e.key === 'Escape') {
      closeFocusModal();
    } else if (e.key === 'ArrowLeft') {
      navigateFocus(-1);
    } else if (e.key === 'ArrowRight') {
      navigateFocus(1);
    }
  });

  // Focus modal size controls
  elements.focusLogoSize.addEventListener('input', (e) => {
    state.focusLogoSize = parseInt(e.target.value, 10);
    elements.focusLogoSizeValue.textContent = `${state.focusLogoSize}px`;
    elements.focusLogo.style.width = `${state.focusLogoSize}px`;
    elements.focusLogo.style.height = `${state.focusLogoSize}px`;
    // Also update hero logo
    elements.heroLogo.style.width = `${state.focusLogoSize}px`;
    elements.heroLogo.style.height = `${state.focusLogoSize}px`;
  });

  elements.focusFontSize.addEventListener('input', (e) => {
    state.focusFontSize = parseInt(e.target.value, 10);
    elements.focusFontSizeValue.textContent = `${state.focusFontSize}px`;
    elements.focusText.style.fontSize = `${state.focusFontSize}px`;
    // Also update hero logo text
    elements.heroLogoText.style.fontSize = `${state.focusFontSize}px`;
  });

  elements.focusLetterSpacing.addEventListener('input', (e) => {
    state.focusLetterSpacing = parseInt(e.target.value, 10);
    elements.focusLetterSpacingValue.textContent = `${state.focusLetterSpacing}px`;
    elements.focusText.style.letterSpacing = `${state.focusLetterSpacing}px`;
    elements.heroLogoText.style.letterSpacing = `${state.focusLetterSpacing}px`;
  });

  elements.focusGap.addEventListener('input', (e) => {
    state.focusGap = parseInt(e.target.value, 10);
    elements.focusGapValue.textContent = `${state.focusGap}px`;
    elements.focusLogoView.style.gap = `${state.focusGap}px`;
    elements.heroNavLogo.style.gap = `${state.focusGap}px`;
  });

  // Hero mode toggle
  elements.focusModeToggle.addEventListener('click', toggleHeroMode);
}

// Handle image upload
function handleImageUpload(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    state.logoImage = e.target.result;
    elements.logoPreview.src = state.logoImage;
    elements.uploadPlaceholder.hidden = true;
    elements.uploadPreview.hidden = false;
    elements.uploadZone.classList.add('has-logo');
    saveToStorage();
    updateAllFontCards();
  };
  reader.readAsDataURL(file);
}

// Remove logo
function removeLogo() {
  state.logoImage = null;
  elements.logoPreview.src = '';
  elements.uploadPlaceholder.hidden = false;
  elements.uploadPreview.hidden = true;
  elements.uploadZone.classList.remove('has-logo');
  elements.logoInput.value = '';
  saveToStorage();
  updateAllFontCards();
}

// Fetch Google Fonts
async function fetchGoogleFonts() {
  try {
    // Using Google Fonts Developer API (free, no key needed for font list)
    const response = await fetch('https://www.googleapis.com/webfonts/v1/webfonts?key=AIzaSyBwIX97bVWr3-6AIUvGkcNnmFgirefZ6Sw&sort=popularity');
    const data = await response.json();
    
    state.fonts = data.items.map(font => ({
      family: font.family,
      variants: font.variants,
      category: font.category,
    }));
    
    state.filteredFonts = [...state.fonts];
    elements.loading.hidden = true;
    renderFonts();
  } catch (error) {
    console.error('Failed to fetch fonts:', error);
    elements.loading.innerHTML = '<span>Failed to load fonts. Please refresh.</span>';
  }
}

// Filter and render fonts
function filterAndRenderFonts() {
  let filtered = [...state.fonts];
  
  // Apply search filter
  if (state.searchQuery) {
    filtered = filtered.filter(font => 
      font.family.toLowerCase().includes(state.searchQuery)
    );
  }
  
  // Apply bookmark filter
  if (state.showBookmarksOnly) {
    filtered = filtered.filter(font => 
      state.bookmarkedFonts.includes(font.family)
    );
  }
  
  state.filteredFonts = filtered;
  renderFonts();
}

// Render fonts grid
function renderFonts() {
  elements.fontsGrid.innerHTML = '';
  
  if (state.filteredFonts.length === 0) {
    elements.noResults.hidden = false;
    return;
  }
  
  elements.noResults.hidden = true;
  
  // Create font cards
  state.filteredFonts.forEach(font => {
    const card = createFontCard(font);
    elements.fontsGrid.appendChild(card);
  });
  
  // Setup intersection observer for lazy loading
  setupLazyLoading();
}

// Create a font card
function createFontCard(font) {
  const card = document.createElement('div');
  card.className = 'font-card';
  card.dataset.font = font.family;
  card.style.gap = `${state.logoGap}px`;
  
  // Logo image or placeholder
  if (state.logoImage) {
    const img = document.createElement('img');
    img.src = state.logoImage;
    img.alt = 'Logo';
    img.className = 'font-card-logo';
    img.style.width = `${state.logoSize}px`;
    img.style.height = `${state.logoSize}px`;
    card.appendChild(img);
  } else {
    const placeholder = document.createElement('div');
    placeholder.className = 'font-card-logo placeholder';
    placeholder.style.width = `${state.logoSize}px`;
    placeholder.style.height = `${state.logoSize}px`;
    placeholder.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><title>Logo placeholder</title><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;
    card.appendChild(placeholder);
  }
  
  // Logo text
  const text = document.createElement('span');
  text.className = 'font-card-text';
  text.textContent = state.logoText || 'Brand';
  text.style.fontSize = `${state.fontSize}px`;
  text.style.fontWeight = state.fontWeight;
  text.style.letterSpacing = `${state.letterSpacing}px`;
  text.style.fontFamily = `"${font.family}", sans-serif`;
  text.style.color = 'var(--preview-text)';
  card.appendChild(text);
  
  // Font name
  const name = document.createElement('span');
  name.className = 'font-card-name';
  name.textContent = font.family;
  card.appendChild(name);
  
  // Bookmark button
  const bookmarkBtn = document.createElement('button');
  bookmarkBtn.type = 'button';
  bookmarkBtn.className = 'bookmark-btn';
  bookmarkBtn.title = 'Bookmark font';
  if (state.bookmarkedFonts.includes(font.family)) {
    bookmarkBtn.classList.add('active');
  }
  bookmarkBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><title>Bookmark</title><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
  bookmarkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBookmark(font.family, bookmarkBtn);
  });
  card.appendChild(bookmarkBtn);

  // Click to open focus modal
  card.addEventListener('click', () => {
    const index = state.filteredFonts.findIndex(f => f.family === font.family);
    openFocusModal(index);
  });
  
  return card;
}

// Toggle bookmark
function toggleBookmark(fontFamily, btn) {
  const index = state.bookmarkedFonts.indexOf(fontFamily);
  if (index === -1) {
    state.bookmarkedFonts.push(fontFamily);
    btn.classList.add('active');
  } else {
    state.bookmarkedFonts.splice(index, 1);
    btn.classList.remove('active');
  }
  saveToStorage();
  
  // If showing bookmarks only, re-filter
  if (state.showBookmarksOnly) {
    filterAndRenderFonts();
  }
}

// Setup lazy loading with Intersection Observer
function setupLazyLoading() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const fontFamily = card.dataset.font;
        
        if (!state.loadedFonts.has(fontFamily)) {
          loadFont(fontFamily);
          state.loadedFonts.add(fontFamily);
        }
        
        observer.unobserve(card);
      }
    });
  }, {
    rootMargin: '100px',
    threshold: 0,
  });
  
  document.querySelectorAll('.font-card').forEach(card => {
    observer.observe(card);
  });
}

// Load a font dynamically
function loadFont(fontFamily) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@100;200;300;400;500;600;700;800;900&display=swap`;
  document.head.appendChild(link);
}

// Update all font cards (when text/size changes)
function updateAllFontCards() {
  document.querySelectorAll('.font-card').forEach(card => {
    // Update gap
    card.style.gap = `${state.logoGap}px`;

    // Update logo
    const logo = card.querySelector('.font-card-logo');
    if (logo) {
      if (state.logoImage) {
        if (logo.tagName === 'IMG') {
          logo.src = state.logoImage;
        } else {
          // Replace placeholder with image
          const img = document.createElement('img');
          img.src = state.logoImage;
          img.alt = 'Logo';
          img.className = 'font-card-logo';
          logo.replaceWith(img);
        }
      }
      logo.style.width = `${state.logoSize}px`;
      logo.style.height = `${state.logoSize}px`;
    }
    
    // Update text
    const text = card.querySelector('.font-card-text');
    if (text) {
      text.textContent = state.logoText || 'Brand';
      text.style.fontSize = `${state.fontSize}px`;
      text.style.fontWeight = state.fontWeight;
      text.style.letterSpacing = `${state.letterSpacing}px`;
    }
  });
}

// Debounce utility
function debounce(fn, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Focus Modal Functions
function openFocusModal(index) {
  state.focusIndex = index;
  updateFocusModal();
  elements.focusModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeFocusModal() {
  state.focusIndex = -1;
  elements.focusModal.hidden = true;
  document.body.style.overflow = '';
}

function toggleHeroMode() {
  state.heroMode = !state.heroMode;
  elements.focusModal.classList.toggle('hero-mode', state.heroMode);
  elements.focusLogoView.hidden = state.heroMode;
  elements.heroSimulation.hidden = !state.heroMode;
}

function navigateFocus(direction) {
  const newIndex = state.focusIndex + direction;
  if (newIndex >= 0 && newIndex < state.filteredFonts.length) {
    state.focusIndex = newIndex;
    updateFocusModal();
  }
}

function updateFocusModal() {
  const font = state.filteredFonts[state.focusIndex];
  if (!font) return;

  // Load font if not already loaded
  if (!state.loadedFonts.has(font.family)) {
    loadFont(font.family);
    state.loadedFonts.add(font.family);
  }

  // Update logo
  if (state.logoImage) {
    elements.focusLogo.src = state.logoImage;
    elements.focusLogo.style.display = 'block';
    elements.focusLogo.style.width = `${state.focusLogoSize}px`;
    elements.focusLogo.style.height = `${state.focusLogoSize}px`;
    // Hero logo
    elements.heroLogo.src = state.logoImage;
  } else {
    elements.focusLogo.style.display = 'none';
    elements.heroLogo.src = '';
  }

  // Update text
  const brandText = state.logoText || 'Brand';
  elements.focusText.textContent = brandText;
  elements.focusText.style.fontFamily = `"${font.family}", sans-serif`;
  elements.focusText.style.fontWeight = state.fontWeight;
  elements.focusText.style.fontSize = `${state.focusFontSize}px`;

  // Update hero logo text
  elements.heroLogoText.textContent = brandText;
  elements.heroLogoText.style.fontFamily = `"${font.family}", sans-serif`;
  elements.heroLogoText.style.fontWeight = state.fontWeight;
  elements.heroLogoText.style.fontSize = `${state.focusFontSize}px`;

  // Update hero logo size
  elements.heroLogo.style.width = `${state.focusLogoSize}px`;
  elements.heroLogo.style.height = `${state.focusLogoSize}px`;

  // Update letter spacing and gap
  elements.focusText.style.letterSpacing = `${state.focusLetterSpacing}px`;
  elements.heroLogoText.style.letterSpacing = `${state.focusLetterSpacing}px`;
  elements.focusLogoView.style.gap = `${state.focusGap}px`;
  elements.heroNavLogo.style.gap = `${state.focusGap}px`;

  // Update size controls
  elements.focusLogoSize.value = state.focusLogoSize;
  elements.focusLogoSizeValue.textContent = `${state.focusLogoSize}px`;
  elements.focusFontSize.value = state.focusFontSize;
  elements.focusFontSizeValue.textContent = `${state.focusFontSize}px`;
  elements.focusLetterSpacing.value = state.focusLetterSpacing;
  elements.focusLetterSpacingValue.textContent = `${state.focusLetterSpacing}px`;
  elements.focusGap.value = state.focusGap;
  elements.focusGapValue.textContent = `${state.focusGap}px`;

  // Update font name
  elements.focusFontName.textContent = font.family;

  // Update bookmark state
  const isBookmarked = state.bookmarkedFonts.includes(font.family);
  elements.focusBookmark.classList.toggle('active', isBookmarked);
}

function toggleFocusBookmark() {
  const font = state.filteredFonts[state.focusIndex];
  if (!font) return;

  const index = state.bookmarkedFonts.indexOf(font.family);
  if (index === -1) {
    state.bookmarkedFonts.push(font.family);
  } else {
    state.bookmarkedFonts.splice(index, 1);
  }
  
  saveToStorage();
  updateFocusModal();

  // Update the card in the grid too
  const card = document.querySelector(`.font-card[data-font="${font.family}"]`);
  if (card) {
    const btn = card.querySelector('.bookmark-btn');
    if (btn) {
      btn.classList.toggle('active', state.bookmarkedFonts.includes(font.family));
    }
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
