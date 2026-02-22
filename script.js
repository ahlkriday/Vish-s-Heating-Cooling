/**
 * Vish's Heating & Cooling — script.js
 * Handles: Navbar scroll, hamburger menu, scroll reveal, active nav links, form submission
 */

'use strict';

/* ── DOM REFERENCES ── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const navLinks  = document.querySelectorAll('.nav-link');
const revealEls = document.querySelectorAll('.reveal');
const bookingForm = document.getElementById('booking-form');
const formSuccess = document.getElementById('form-success');
const sections  = document.querySelectorAll('section[id]');

/* ── NAVBAR SCROLL STATE ── */
function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

/* ── HAMBURGER MENU ── */
hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  mobileMenu.setAttribute('aria-hidden', !isOpen);

  const spans = hamburger.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

/* Close mobile menu on link click */
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ── SCROLL REVEAL with IntersectionObserver ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── ACTIVE NAV LINK (Intersection Observer) ── */
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(section => sectionObserver.observe(section));

/* ── SMOOTH SCROLL for all anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = navbar.getBoundingClientRect().height;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── FORM SUBMISSION (Frontend Validation + Mock Submit) ── */
bookingForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const submitBtn = bookingForm.querySelector('[type="submit"]');
  const fname = bookingForm.querySelector('#fname').value.trim();
  const phone = bookingForm.querySelector('#phone').value.trim();
  const service = bookingForm.querySelector('#service').value;

  /* Basic validation */
  if (!fname || !phone || !service) {
    showFormError('Please fill in all required fields.');
    return;
  }

  /* Phone validation */
  const phoneClean = phone.replace(/\D/g, '');
  if (phoneClean.length < 10) {
    showFormError('Please enter a valid phone number.');
    return;
  }

  /* Loading state */
  submitBtn.textContent = 'Sending…';
  submitBtn.disabled = true;
  submitBtn.style.opacity = '0.7';

  /* Simulate API call (replace with actual endpoint) */
  await new Promise(resolve => setTimeout(resolve, 1200));

  /* Success state */
  bookingForm.reset();
  formSuccess.removeAttribute('hidden');
  formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  submitBtn.textContent = 'Send Booking Request';
  submitBtn.disabled = false;
  submitBtn.style.opacity = '';

  setTimeout(() => formSuccess.setAttribute('hidden', ''), 8000);
});

function showFormError(msg) {
  const existing = bookingForm.querySelector('.form-error');
  if (existing) existing.remove();
  const err = document.createElement('p');
  err.className = 'form-error';
  err.style.cssText = 'color:#ff6060;font-size:13px;margin-top:8px;text-align:center;';
  err.setAttribute('role', 'alert');
  err.textContent = msg;
  bookingForm.appendChild(err);
  setTimeout(() => err.remove(), 4000);
}

/* ── PHONE NUMBER FORMATTING ── */
const phoneInput = document.getElementById('phone');
if (phoneInput) {
  phoneInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 6) {
      val = `(${val.slice(0,3)}) ${val.slice(3,6)}-${val.slice(6,10)}`;
    } else if (val.length >= 3) {
      val = `(${val.slice(0,3)}) ${val.slice(3)}`;
    }
    e.target.value = val;
  });
}

/* ── LAZY LOAD images (future-proofing) ── */
if ('loading' in HTMLImageElement.prototype) {
  document.querySelectorAll('img[data-src]').forEach(img => {
    img.src = img.dataset.src;
  });
} else {
  const lazyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        lazyObserver.unobserve(img);
      }
    });
  });
  document.querySelectorAll('img[data-src]').forEach(img => lazyObserver.observe(img));
}

/* ── TEMPERATURE BAR ANIMATION re-trigger ── */
const tempBar = document.querySelector('.temp-fill');
if (tempBar) {
  const tempObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animation = 'none';
        e.target.offsetHeight; /* reflow */
        e.target.style.animation = '';
      }
    });
  }, { threshold: 0.5 });
  tempObserver.observe(tempBar);
}
