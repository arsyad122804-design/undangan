/**
 * APPLICATION LOGIC:
 * - Dynamic Guest Name from URL (?to=Nama+Tamu)
 * - Cover Unlock & Romantic Audio Player (Audio element + Web Audio Synth Fallback)
 * - Real-time Countdown Timer
 * - RSVP Form & Guestbook with LocalStorage
 * - Digital Envelope (Copy Rekening + Toast)
 * - Gallery Lightbox
 * - Add to Calendar
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // 1. DYNAMIC GUEST NAME (?to=Budi+Santoso)
  const urlParams = new URLSearchParams(window.location.search);
  const guestNameParam = urlParams.get('to') || urlParams.get('guest') || urlParams.get('u');
  const guestDisplayEl = document.getElementById('guest-name-display');
  const rsvpNameInput = document.getElementById('rsvp-name');

  if (guestNameParam) {
    const formattedName = decodeURIComponent(guestNameParam.replace(/\+/g, ' '));
    if (guestDisplayEl) guestDisplayEl.textContent = formattedName;
    if (rsvpNameInput) rsvpNameInput.value = formattedName;
  }

  // 2. ROMANTIC AUDIO SYNTHESIS & AUDIO ELEMENT
  const audioEl = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  let isMusicPlaying = false;
  let audioContext = null;
  let synthInterval = null;

  function initWebAudioSynth() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = new AudioCtx();

      // Canon in D / Romantic Wedding Piano Chords arpeggio
      const notes = [
        261.63, 329.63, 392.00, 523.25, // C maj
        196.00, 246.94, 293.66, 392.00, // G maj
        220.00, 261.63, 329.63, 440.00, // A min
        164.81, 220.00, 261.63, 329.63, // E min
        174.61, 220.00, 261.63, 349.23, // F maj
        130.81, 164.81, 196.00, 261.63, // C maj
        174.61, 220.00, 261.63, 349.23, // F maj
        196.00, 246.94, 293.66, 392.00  // G maj
      ];
      let noteIndex = 0;

      synthInterval = setInterval(() => {
        if (!isMusicPlaying || !audioContext) return;
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }

        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        // Soft sine wave for warm electric piano timbre
        osc.type = 'sine';
        const freq = notes[noteIndex % notes.length];
        noteIndex++;
        osc.frequency.setValueAtTime(freq, audioContext.currentTime);

        // Envelope
        gain.gain.setValueAtTime(0.001, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.06, audioContext.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.start();
        osc.stop(audioContext.currentTime + 1.2);
      }, 450);
    } catch (e) {
      console.warn('Web Audio Synth notice:', e);
    }
  }

  function playMusic() {
    isMusicPlaying = true;
    if (musicToggleBtn) {
      musicToggleBtn.classList.add('playing');
      musicToggleBtn.innerHTML = '🎵';
      musicToggleBtn.setAttribute('title', 'Jeda Musik');
    }

    if (audioEl) {
      const playPromise = audioEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to Web Audio romantic synth
          if (!synthInterval) initWebAudioSynth();
        });
      }
    } else {
      if (!synthInterval) initWebAudioSynth();
    }
  }

  function pauseMusic() {
    isMusicPlaying = false;
    if (musicToggleBtn) {
      musicToggleBtn.classList.remove('playing');
      musicToggleBtn.innerHTML = '🔇';
      musicToggleBtn.setAttribute('title', 'Putar Musik');
    }
    if (audioEl) audioEl.pause();
    if (audioContext && audioContext.state === 'running') {
      audioContext.suspend();
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      if (isMusicPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  // 3. COVER UNLOCK (Buka Undangan)
  const coverOverlay = document.getElementById('cover-overlay');
  const btnOpenInvitation = document.getElementById('btn-open-invitation');

  if (btnOpenInvitation && coverOverlay) {
    btnOpenInvitation.addEventListener('click', () => {
      coverOverlay.classList.add('opened');
      document.body.style.overflow = 'auto';
      playMusic();

      // Trigger scroll down to hero smoothly
      setTimeout(() => {
        coverOverlay.style.display = 'none';
        initScrollAnimations();
      }, 1000);
    });
  }

  // 4. LIVE WEDDING COUNTDOWN TIMER
  // Wedding Date: 12 Desember 2026, 08:00:00 WIB (UTC+7)
  const weddingTargetDate = new Date('2026-12-12T08:00:00+07:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = weddingTargetDate - now;

    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');

    if (distance < 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 5. TOAST NOTIFICATION
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  // 6. COPY ACCOUNT NUMBER (Amplop Digital)
  const copyButtons = document.querySelectorAll('.btn-copy');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`✓ Nomor rekening (${textToCopy}) berhasil disalin!`);
        }).catch(() => {
          fallbackCopy(textToCopy);
        });
      } else {
        fallbackCopy(textToCopy);
      }
    });
  });

  function fallbackCopy(text) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast(`✓ Nomor rekening (${text}) berhasil disalin!`);
  }

  // 7. RSVP FORM & GUESTBOOK (Buku Tamu & Ucapan)
  const rsvpForm = document.getElementById('rsvp-form');
  const wishesContainer = document.getElementById('wishes-container');

  const defaultWishes = [
    {
      name: 'Rian & Sarah',
      status: 'Hadir',
      message: 'Selamat berbahagia Jon & Mega! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Lancar sampai hari H yaa!',
      time: '1 jam yang lalu'
    },
    {
      name: 'Keluarga Bpk. Dimas',
      status: 'Hadir',
      message: 'Happy wedding Jon & Mega! Semoga cinta kalian berdua senantiasa mekar abadi dalam berkah dan kebahagiaan.',
      time: '3 jam yang lalu'
    },
    {
      name: 'Anisa Rahmawati',
      status: 'Hadir',
      message: 'Masya Allah cantiknya Mega dan gantengnya Jon! Doa terbaik untuk kalian berdua, langgeng sampai kakek nenek ❤️',
      time: 'Kemarin'
    }
  ];

  function getStoredWishes() {
    try {
      const stored = localStorage.getItem('wedding_jon_mega_wishes');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('LocalStorage access note:', e);
    }
    return defaultWishes;
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem('wedding_jon_mega_wishes', JSON.stringify(wishes));
    } catch (e) {
      console.warn('LocalStorage save note:', e);
    }
  }

  function renderWishes() {
    if (!wishesContainer) return;
    const wishes = getStoredWishes();
    wishesContainer.innerHTML = '';

    wishes.forEach((item) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'wish-item';

      let statusClass = 'status-hadir';
      if (item.status === 'Tidak Hadir') statusClass = 'status-tidak';
      if (item.status === 'Ragu-ragu') statusClass = 'status-ragu';

      itemEl.innerHTML = `
        <div class="wish-header">
          <span class="wish-author">${escapeHtml(item.name)}</span>
          <span class="wish-status ${statusClass}">${escapeHtml(item.status)}</span>
        </div>
        <p class="wish-text">${escapeHtml(item.message)}</p>
        <span class="wish-time">${item.time || 'Baru saja'}</span>
      `;
      wishesContainer.appendChild(itemEl);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function (m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[m];
    });
  }

  renderWishes();

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('rsvp-name').value.trim();
      const attendance = document.getElementById('rsvp-attendance').value;
      const guests = document.getElementById('rsvp-guests').value;
      const message = document.getElementById('rsvp-message').value.trim();

      if (!name || !message) {
        showToast('Mohon lengkapi nama dan ucapan Anda.');
        return;
      }

      const newWish = {
        name: name,
        status: attendance,
        message: message,
        time: 'Baru saja'
      };

      const wishes = getStoredWishes();
      wishes.unshift(newWish);
      saveWishes(wishes);
      renderWishes();

      document.getElementById('rsvp-message').value = '';
      showToast('✓ Terima kasih atas doa & konfirmasi kehadiran Anda!');
    });
  }

  // 8. PHOTO GALLERY LIGHTBOX
  const galleryItems = document.querySelectorAll('.gallery-item');
  const galleryModal = document.getElementById('gallery-modal');
  const modalImg = document.getElementById('gallery-modal-img');
  const modalClose = document.getElementById('gallery-modal-close');

  if (galleryItems && galleryModal && modalImg) {
    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (img) {
          modalImg.src = img.src;
          galleryModal.classList.add('show');
        }
      });
    });

    if (modalClose) {
      modalClose.addEventListener('click', () => {
        galleryModal.classList.remove('show');
      });
    }

    galleryModal.addEventListener('click', (e) => {
      if (e.target === galleryModal) {
        galleryModal.classList.remove('show');
      }
    });
  }

  // 9. ADD TO CALENDAR BUTTON
  const btnCalendar = document.getElementById('btn-add-calendar');
  if (btnCalendar) {
    btnCalendar.addEventListener('click', () => {
      // Event: 12 Desember 2026, 08:00 - 14:00 WIB (UTC: 20261212T010000Z - 20261212T070000Z)
      const title = encodeURIComponent('Pernikahan Jon & Mega');
      const details = encodeURIComponent('Pernikahan Jonathan & Mega Aurelia. Mohon kehadiran dan doa restu.');
      const location = encodeURIComponent('Grand Ballroom The Ritz-Carlton, Mega Kuningan, Jakarta');
      const dates = '20261212T010000Z/20261212T070000Z';
      const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
      window.open(googleCalUrl, '_blank');
    });
  }

  // 10. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
  function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-aos="fade-up"]');
    if (!('IntersectionObserver' in window)) {
      animatedElements.forEach(el => el.classList.add('aos-animate'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
  }

  initScrollAnimations();
});
