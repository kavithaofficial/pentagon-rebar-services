/**
 * PENTAGON REBAR SERVICES — INTERACTION CONTROLLER
 * Architectural & Preconstruction Estimation System Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileDrawer();
  initFaqAccordion();
  initBackToTop();
  initSmoothScroll();
  initContactForm();
});

/* --------------------------------------------------------------------------
   1. Navbar Scroll & Blur States
   -------------------------------------------------------------------------- */
function initNavbar() {
  const header = document.querySelector('.header-main');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* --------------------------------------------------------------------------
   2. Mobile Drawer Navigation
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const overlay = document.querySelector('.mobile-drawer-overlay');
  const closeBtn = document.querySelector('.mobile-drawer-close');

  if (!toggleBtn || !drawer || !overlay) return;

  const openDrawer = () => {
    drawer.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);

  const drawerLinks = drawer.querySelectorAll('.mobile-drawer-link');
  drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));
}

/* --------------------------------------------------------------------------
   3. FAQ Accordion
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqCards = document.querySelectorAll('.faq-card');
  if (!faqCards.length) return;

  faqCards.forEach(card => {
    const trigger = card.querySelector('.faq-header-btn');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = card.classList.contains('open');

      // Close other cards in same container for clean accordion behavior
      faqCards.forEach(c => c.classList.remove('open'));

      if (!isOpen) {
        card.classList.add('open');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. Back to Top Button
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const backToTopBtn = document.querySelector('.back-to-top');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   5. Smooth Anchor Scrolling
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const anchors = document.querySelectorAll('a[href^="#"]');
  anchors.forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId) return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerHeight = 85;
        const targetPos = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* --------------------------------------------------------------------------
   6. Estimate Request Form (Formspree Submission & Validation)
   -------------------------------------------------------------------------- */
function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function initContactForm() {
  const form = document.getElementById('contact-rfq-form');
  if (!form) return;

  const submitBtn = document.getElementById('contact-submit-btn');
  const successBox = document.getElementById('form-success-message');
  const errorBox = document.getElementById('form-error-message');
  const errorText = document.getElementById('form-error-text');
  const linkInput = document.getElementById('contact-link');
  const linkError = document.getElementById('contact-link-error');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

  let isSubmitting = false;

  if (linkInput && linkError) {
    linkInput.addEventListener('input', () => {
      linkError.style.display = 'none';
      linkError.textContent = '';
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (successBox) successBox.style.display = 'none';
    if (errorBox) errorBox.style.display = 'none';
    if (linkError) {
      linkError.style.display = 'none';
      linkError.textContent = '';
    }

    if (!form.reportValidity()) {
      return;
    }

    if (linkInput) {
      const linkVal = linkInput.value.trim();
      if (linkVal && !isValidHttpUrl(linkVal)) {
        if (linkError) {
          linkError.textContent = 'Please enter a valid URL starting with https:// or http:// (e.g. https://drive.google.com/...).';
          linkError.style.display = 'block';
        }
        linkInput.focus();
        return;
      }
      linkInput.value = linkVal;
    }

    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.style.opacity = '0.75';
      submitBtn.textContent = 'SUBMITTING REQUEST...';
    }

    try {
      const formData = new FormData(form);
      const fileInput = document.getElementById('contact-file');
      if (fileInput && fileInput.files && fileInput.files.length === 0) {
        formData.delete('drawing_file');
      }
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = data && Array.isArray(data.errors) && data.errors.length
          ? data.errors.map(err => err.message).join(' ')
          : 'We were unable to submit your request. Please check your entries and try again.';
        throw new Error(message);
      }

      form.reset();
      if (successBox) {
        successBox.style.display = 'block';
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (err) {
      if (errorText) {
        errorText.textContent = err && err.message
          ? err.message
          : 'A network error occurred while submitting your request. Please try again.';
      }
      if (errorBox) {
        errorBox.style.display = 'block';
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.style.opacity = '';
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}
