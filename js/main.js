/* High Roofing Leads - Main Script */

// Light / Dark Mode Toggle
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

const vidLight = document.getElementById('vidLight');
const vidDark = document.getElementById('vidDark');
function syncVideo(isDark) {
  const on = isDark ? vidDark : vidLight;
  const off = isDark ? vidLight : vidDark;
  on.play().catch(() => {});
  setTimeout(() => off.pause(), 750);
}

function applyTheme(isDark) {
  syncVideo(isDark);
  document.body.classList.toggle('dark-mode', isDark);
  themeIcon.textContent = isDark ? '☀️' : '🌙';
  themeText.textContent = isDark ? 'Light' : 'Dark';
  localStorage.setItem('hrl_theme', isDark ? 'dark' : 'light');
}

const savedTheme = localStorage.getItem('hrl_theme');
if (savedTheme === 'dark') applyTheme(true);

themeToggle.addEventListener('click', () => {
  applyTheme(!document.body.classList.contains('dark-mode'));
});

// Scroll Progress + Staggered Reveal
const scrollProgress = document.getElementById('scrollProgress');
const reveals = document.querySelectorAll('.reveal');

function handleScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';

  reveals.forEach((el, idx) => {
    if (el.getBoundingClientRect().top < window.innerHeight - 65) {
      setTimeout(() => el.classList.add('show'), (idx % 3) * 70);
    }
  });
}
window.addEventListener('scroll', handleScroll);
handleScroll();

// Stats Counter
let statsDone = false;
function handleStats() {
  if (statsDone) return;
  const bar = document.querySelector('.stats');
  if (bar.getBoundingClientRect().top < window.innerHeight - 40) {
    statsDone = true;
    document.querySelectorAll('.stat-num').forEach(el => {
      const target = +el.dataset.target;
      let cur = 0;
      const step = target / 45;
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) {
          el.innerText = target.toLocaleString() + (target === 14200 ? '+' : '');
          clearInterval(t);
        } else {
          el.innerText = Math.floor(cur).toLocaleString();
        }
      }, 25);
    });
  }
}
window.addEventListener('scroll', handleStats);
handleStats();

// Audio Players (waveform + live motion while playing)
let activeAudio = null;
const fmt = s => isNaN(s) ? '0:00' : `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const ICON_PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';

document.querySelectorAll('.play-btn').forEach(btn => {
  const id = btn.dataset.audio;
  const audio = document.getElementById(id);
  const card = btn.closest('.call-card');
  const wrap = card.querySelector('.prog-bar');
  const cur = document.getElementById('c-' + id);
  const dur = document.getElementById('d-' + id);
  const peaks = (window.HRL_WAVES || {})[id] || Array.from({ length: 56 }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i * 0.7)));

  wrap.innerHTML = peaks.map((p, i) => `<span class="bar" style="--h:${p};--i:${i}"></span>`).join('');
  const bars = wrap.querySelectorAll('.bar');
  card.querySelector('.call-tag').insertAdjacentHTML('beforeend', '<span class="eq"><i></i><i></i><i></i><i></i></span>');
  btn.innerHTML = ICON_PLAY;

  const setPlaying = on => {
    card.classList.toggle('is-playing', on);
    btn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
  };
  const paint = () => {
    const n = Math.round((audio.currentTime / (audio.duration || 1)) * bars.length);
    bars.forEach((b, i) => b.classList.toggle('on', i < n));
    cur.innerText = fmt(audio.currentTime);
  };

  audio.addEventListener('loadedmetadata', () => dur.innerText = fmt(audio.duration));
  audio.addEventListener('timeupdate', paint);
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { setPlaying(false); audio.currentTime = 0; paint(); });

  btn.addEventListener('click', () => {
    if (activeAudio && activeAudio !== audio) activeAudio.pause();
    if (audio.paused) {
      audio.play().catch(() => console.warn('Audio file not found: ' + audio.getAttribute('src')));
      activeAudio = audio;
    } else {
      audio.pause();
    }
  });

  wrap.addEventListener('click', e => {
    if (!isNaN(audio.duration)) {
      const rect = wrap.getBoundingClientRect();
      audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
      paint();
    }
  });
});

// ROI Calculator
const rAppts = document.getElementById('r-appts');
const rClose = document.getElementById('r-close');
const rJob = document.getElementById('r-job');
function calcROI() {
  const a = +rAppts.value, c = +rClose.value, j = +rJob.value;
  document.getElementById('l-appts').innerText = a;
  document.getElementById('l-close').innerText = c + '%';
  document.getElementById('l-job').innerText = '$' + j.toLocaleString();
  const deals = a * (c / 100);
  document.getElementById('out-deals').innerText = deals.toFixed(1) + ' jobs';
  document.getElementById('out-rev').innerText = '$' + Math.round(deals * j).toLocaleString();
}
[rAppts, rClose, rJob].forEach(i => i.addEventListener('input', calcROI));
calcROI();

// Form Submit
document.getElementById('bookForm').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('doneBox').style.display = 'block';
  e.target.reset();
});

// Footer Year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

