const initCategoryPage = () => {
  const grid = document.getElementById('car-catalog-grid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.category-card'));
  const typeCheckboxes = Array.from(document.querySelectorAll('input[data-filter-group="type"]'));
  const capacityCheckboxes = Array.from(document.querySelectorAll('input[data-filter-group="capacity"]'));
  const priceSlider = document.getElementById('max-price-range');
  const priceLabel = document.getElementById('max-price-value');
  const searchInput = document.getElementById('category-search-input');
  const searchForm = document.getElementById('category-search-form');
  const resetBtn = document.getElementById('reset-filters-btn');
  const showMoreBtn = document.getElementById('show-more-btn');
  const carCountLabel = document.getElementById('car-count-label');
  const emptyState = document.getElementById('empty-filter-state');
  const swapBtn = document.getElementById('swap-locations-btn');
  const filterToggleBtn = document.getElementById('filter-toggle-btn');
  const filterSidebar = document.getElementById('filter-sidebar');
  const mobileNavToggle = document.getElementById('mobile-nav-toggle');
  const categoryNav = document.getElementById('category-nav');

  let hasActiveUserFilter = false;
  let showAllCars = false;

  const updateRangeTrack = () => {
    if (!priceSlider) return;
    const min = Number(priceSlider.min) || 50;
    const max = Number(priceSlider.max) || 150;
    const val = Number(priceSlider.value) || 100;
    const pct = ((val - min) / (max - min)) * 100;
    priceSlider.style.setProperty('--slider-progress', `${pct}%`);
    if (priceLabel) {
      priceLabel.textContent = `$${val.toFixed(2)}`;
    }
  };

  const applyFilters = () => {
    const selectedTypes = typeCheckboxes
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);
    const selectedCapacities = capacityCheckboxes
      .filter((cb) => cb.checked)
      .map((cb) => Number(cb.value));
    const maxPrice = priceSlider ? Number(priceSlider.value) : 150;
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

    let visibleCount = 0;

    cards.forEach((card) => {
      const isExtra = card.classList.contains('is-extra-hidden');
      if (!hasActiveUserFilter && !showAllCars && isExtra) {
        card.hidden = true;
        return;
      }

      if (!hasActiveUserFilter && !query) {
        card.hidden = false;
        visibleCount += 1;
        return;
      }

      const cardType = card.dataset.type || '';
      const cardCap = Number(card.dataset.capacity || 0);
      const cardPrice = Number(card.dataset.price || 0);
      const cardText = card.textContent.toLowerCase();

      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(cardType);
      const matchesCap =
        selectedCapacities.length === 0 ||
        selectedCapacities.some((cap) => (cap === 8 ? cardCap >= 8 : cardCap === cap));
      const matchesPrice = cardPrice <= maxPrice;
      const matchesQuery = !query || cardText.includes(query);

      const isVisible = matchesType && matchesCap && matchesPrice && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    if (carCountLabel) {
      carCountLabel.textContent = hasActiveUserFilter || query ? `${visibleCount} Car` : '120 Car';
    }
  };

  const syncFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q && searchInput) {
      searchInput.value = q;
      hasActiveUserFilter = true;
    }

    const pickupLoc = params.get('pickup_location');
    const dropoffLoc = params.get('dropoff_location');
    if (pickupLoc) {
      const el = document.getElementById('pickup-location');
      if (el) el.value = pickupLoc;
    }
    if (dropoffLoc) {
      const el = document.getElementById('dropoff-location');
      if (el) el.value = dropoffLoc;
    }
  };

  [...typeCheckboxes, ...capacityCheckboxes].forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      hasActiveUserFilter = true;
      applyFilters();
    });
  });

  if (priceSlider) {
    updateRangeTrack();
    priceSlider.addEventListener('input', () => {
      hasActiveUserFilter = true;
      updateRangeTrack();
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      hasActiveUserFilter = true;
      applyFilters();
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      hasActiveUserFilter = true;
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      typeCheckboxes.forEach((cb) => {
        cb.checked = false;
      });
      capacityCheckboxes.forEach((cb) => {
        cb.checked = false;
      });
      if (priceSlider) {
        priceSlider.value = '100';
        updateRangeTrack();
      }
      if (searchInput) {
        searchInput.value = '';
      }
      hasActiveUserFilter = false;
      showAllCars = false;
      if (showMoreBtn) showMoreBtn.textContent = 'Show more car';
      applyFilters();
    });
  }

  if (showMoreBtn) {
    showMoreBtn.addEventListener('click', () => {
      showAllCars = !showAllCars;
      hasActiveUserFilter = false;
      showMoreBtn.textContent = showAllCars ? 'Show less car' : 'Show more car';
      applyFilters();
    });
  }

  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const pairs = [
        ['pickup-location', 'dropoff-location'],
        ['pickup-date', 'dropoff-date'],
        ['pickup-time', 'dropoff-time']
      ];
      pairs.forEach(([aId, bId]) => {
        const a = document.getElementById(aId);
        const b = document.getElementById(bId);
        if (a && b) {
          const temp = a.value;
          a.value = b.value;
          b.value = temp;
        }
      });
    });
  }

  grid.addEventListener('click', (event) => {
    const favBtn = event.target.closest('.category-fav-btn');
    if (!favBtn) return;

    const isPressed = favBtn.getAttribute('aria-pressed') === 'true';
    const nextPressed = !isPressed;
    favBtn.setAttribute('aria-pressed', String(nextPressed));

    const icon = favBtn.querySelector('img');
    if (icon) {
      icon.src = nextPressed
        ? '../images/icons/heart-filled.svg'
        : '../images/icons/heart-outline.svg';
    }
  });

  if (filterToggleBtn && filterSidebar) {
    filterToggleBtn.addEventListener('click', () => {
      const isOpen = filterSidebar.classList.toggle('is-open');
      filterToggleBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  if (mobileNavToggle && categoryNav) {
    mobileNavToggle.addEventListener('click', () => {
      const isOpen = categoryNav.classList.toggle('is-open');
      mobileNavToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  syncFromUrl();
  applyFilters();
};

document.addEventListener('DOMContentLoaded', initCategoryPage);
