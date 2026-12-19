
// === RECIPES PAGE INTERACTIVITY ===
const recipeFilterBtns = document.querySelectorAll('[data-recipe-cat]');
const recipeCards = document.querySelectorAll('.recipe-card');

if (recipeFilterBtns.length > 0 && recipeCards.length > 0) {
  // 1. Filter recipes by category (All / Pizza / Bakery / Desserts)
  recipeFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      recipeFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.recipeCat;

      recipeCards.forEach(card => {
        const matches = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden-recipe', !matches);
      });
    });
  });

  // 2. Per-card 1x / 2x Batch Scaler & Checkbox Reset
  recipeCards.forEach(card => {
    const scaleBtns = card.querySelectorAll('.scale-btn');
    const qtyEls = card.querySelectorAll('.qty');
    const yieldBadge = card.querySelector('.yield-badge');
    const resetBtn = card.querySelector('.reset-checks-btn');

    scaleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        scaleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const multiplier = Number(btn.dataset.scale);

        qtyEls.forEach(el => {
          const baseVal = Number(el.dataset.base);
          el.textContent = baseVal * multiplier;
        });

        if (yieldBadge) {
          const baseYield = yieldBadge.dataset.baseYield;
          yieldBadge.textContent = multiplier === 1 ? `Yield: ${baseYield}` : `Yield: ${baseYield} (Double Batch)`;
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        card.querySelectorAll('input[type="checkbox"]').forEach(cb => {
          cb.checked = false;
        });
      });
    }
  });
}
const printSingleBtn = card.querySelector('.print-single-btn');
if (printSingleBtn) {
  printSingleBtn.addEventListener('click', () => {
    document.body.classList.add('printing-single-recipe');
    card.classList.add('print-target');

    window.print();

    // Clean up classes after print dialog closes
    setTimeout(() => {
      document.body.classList.remove('printing-single-recipe');
      card.classList.remove('print-target');
    }, 500);
  });
}
(function() {
    const marquee = document.getElementById('js-marquee');
    const track = document.getElementById('js-track');
    const originalGroup = document.getElementById('original-group');

    // Automatically clone the original group for a seamless loop
    const clone = originalGroup.cloneNode(true);
    clone.removeAttribute('id'); // Avoid duplicate IDs in the DOM
    clone.setAttribute('aria-hidden', 'true'); // Hide duplicate from screen readers
    track.appendChild(clone);

    let position = 0;
    let isPaused = false;
    const speed = 1; // Increase for faster scrolling

    // Pause and resume on hover
    marquee.addEventListener('mouseenter', () => isPaused = true);
    marquee.addEventListener('mouseleave', () => isPaused = false);

    function animate() {
      if (!isPaused) {
        position -= speed;
        if (Math.abs(position) >= track.scrollWidth / 2) {
          position = 0;
        }
        track.style.transform = `translateX(${position}px)`;
      }
      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  })();
    let currentIndex = 0;
    let slideTimer;
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    function showSlide(index) {
      // Loop back to start or end if out of bounds
      if (index >= slides.length) currentIndex = 0;
      else if (index < 0) currentIndex = slides.length - 1;
      else currentIndex = index;

      // Hide all slides and deactivate all dots
      slides.forEach(slide => slide.style.display = "none");
      dots.forEach(dot => dot.classList.remove("active"));

      // Show current slide and highlight current dot
      slides[currentIndex].style.display = "block";
      dots[currentIndex].classList.add("active");
    }
    function changeSlide(step) {
      showSlide(currentIndex + step);
      resetTimer();
    }
    function goToSlide(index) {
      showSlide(index);
      resetTimer();
    }
    function resetTimer() {
      clearInterval(slideTimer);
      // Auto-advance every 4 seconds
      slideTimer = setInterval(() => changeSlide(1), 4000);
    }
    showSlide(currentIndex);

const loginModal = document.getElementById('loginModal');
if (loginModal) {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');
    const submitBtn = document.getElementById('submitBtn');
    const appContainer = document.getElementById('app');

    // Check if you already logged in during this browser tab session
    window.addEventListener('DOMContentLoaded', () => {
      const savedContent = sessionStorage.getItem('unlockedContent');

      if (savedContent) {
        // Restore content immediately without showing the popup
        appContainer.innerHTML = savedContent;
      } else {
        // New session: show the mandatory login popup
        loginModal.showModal();
      }
    });

    // Block closing with the Escape key
    loginModal.addEventListener('cancel', (event) => {
      event.preventDefault();
    }
    );
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorMsg.style.display = 'none';
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';

      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Save to sessionStorage so page refreshes stay logged in
          sessionStorage.setItem('unlockedContent', data.secretHtml);

          appContainer.innerHTML = data.secretHtml;
          loginModal.close();
        } else {
          errorMsg.textContent = data.message || 'Invalid credentials.';
          errorMsg.style.display = 'block';
        }
      } catch (err) {
        errorMsg.textContent = 'Connection error. Please try again.';
        errorMsg.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Unlock';
      }
    });}
