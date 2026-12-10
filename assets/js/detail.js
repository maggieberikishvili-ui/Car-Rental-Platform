document.addEventListener('DOMContentLoaded', () => {
  const mainImg = document.getElementById('gallery-main-img');
  const thumbButtons = document.querySelectorAll('.gallery-thumb-btn');

  thumbButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextSrc = button.getAttribute('data-src');
      const nextAlt = button.getAttribute('data-alt');

      if (mainImg && nextSrc) {
        mainImg.src = nextSrc;
        if (nextAlt) {
          mainImg.alt = nextAlt;
        }
      }

      thumbButtons.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-pressed', 'false');
      });

      button.classList.add('is-active');
      button.setAttribute('aria-pressed', 'true');
    });
  });

  const priceSlider = document.getElementById('price-range');
  const priceLimitValue = document.getElementById('price-limit-value');

  if (priceSlider && priceLimitValue) {
    priceSlider.addEventListener('input', () => {
      const val = Number(priceSlider.value).toFixed(2);
      priceLimitValue.textContent = `$${val}`;
    });
  }

  const favoriteButtons = document.querySelectorAll('.btn-favorite, .btn-favorite-card');
  favoriteButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const isActive = button.classList.toggle('is-active');
      button.setAttribute('aria-pressed', String(isActive));
      button.textContent = isActive ? '♥' : '♡';
    });
  });

  const showAllBtn = document.querySelector('.btn-show-all');
  const extraReviews = document.querySelectorAll('.review-item--extra');

  if (showAllBtn && extraReviews.length > 0) {
    showAllBtn.addEventListener('click', () => {
      const expanded = showAllBtn.getAttribute('aria-expanded') === 'true';
      const nextState = !expanded;

      extraReviews.forEach((item) => {
        item.hidden = !nextState;
      });

      showAllBtn.setAttribute('aria-expanded', String(nextState));
      showAllBtn.innerHTML = nextState
        ? 'Show Less <span aria-hidden="true">⌃</span>'
        : 'Show All <span aria-hidden="true">⌄</span>';
    });
  }
});
