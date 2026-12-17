window.Game = (() => {
  const STORAGE_KEY = 'minigame_secret_v1';
  const state = {
    stage: 'intro',
    clues: [null, null, null, null],
    muted: false,
    clipEnd: null,
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.clues) && saved.stage && saved.stage !== 'finale') {
        state.stage = saved.stage;
        state.clues = saved.clues.slice(0, 4);
      }
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        stage: state.stage,
        clues: state.clues,
      }));
    } catch (_) {}
  }

  let toastTimer = null;
  function toast(msg, ms = 2200) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function renderClueBar() {
    const bar = document.getElementById('clue-bar');
    const label = document.getElementById('stage-label');
    if (state.stage === 'intro') {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    label.textContent = state.stage === 'finale'
      ? '终章 · 拼出那句话'
      : `第 ${state.stage} / 4 关`;
    document.querySelectorAll('.clue-slot').forEach((slot, i) => {
      const valEl = slot.querySelector('.slot-val');
      if (state.clues[i]) {
        slot.classList.add('unlocked');
        valEl.textContent = state.clues[i];
      } else {
        slot.classList.remove('unlocked');
        valEl.textContent = '?';
      }
    });
  }

  function unlockClue(idx, value) {
    state.clues[idx] = value;
    saveState();
    renderClueBar();
    toast(`已收集线索 ${idx + 1}：${value}`);
  }

  const audio = {
    el: () => document.getElementById('bgm-audio'),
    ensurePlaying() {
      const a = this.el();
      const btn = document.getElementById('btn-audio-toggle');
      btn.classList.remove('hidden');
      state.clipEnd = null;
      a.loop = true;
      a.muted = state.muted;
      if (a.paused) a.play().catch(() => {});
    },
    playClip(startSec = 0) {
      const a = this.el();
      const btn = document.getElementById('btn-audio-toggle');
      btn.classList.remove('hidden');
      state.clipEnd = null;
      a.loop = true;
      try { a.currentTime = startSec; } catch (_) {}
      a.muted = state.muted;
      a.play().catch(() => {});
    },
    playFull() {
      this.ensurePlaying();
    },
    stop() {
      const a = this.el();
      state.clipEnd = null;
      a.pause();
    },
    toggleMute() {
      const a = this.el();
      state.muted = !state.muted;
      a.muted = state.muted;
      document.getElementById('btn-audio-toggle').textContent = state.muted ? '🔇' : '🔊';
    },
  };

  function renderIntro(root) {
    root.innerHTML = `
      <section class="intro-wrap">
        <div class="intro-badge">4 个小游戏 · 1 句想对你说的话</div>
        <h1>有一句话，<br/>想让你亲手拼出来</h1>
        <p style="margin: 14px auto 22px; max-width: 300px;">
          接下来你会依次经过 4 个小关卡，每一关都会得到一条线索，并自动记录在屏幕顶部。开始前，请先确认你的身份：
        </p>
        <div style="max-width: 300px; margin: 0 auto 14px;">
          <input id="intro-name" class="text-input" type="text" placeholder="请输入你的名字..." autocomplete="off" style="text-align:center;" />
        </div>
        <button id="btn-start" class="btn btn-primary" style="max-width: 300px;">开始旅程</button>
      </section>
    `;
    const nameInput = document.getElementById('intro-name');
    const tryStart = () => {
      const name = nameInput.value.trim();
      if (name === '梁高博') {
        audio.playClip(0);
        toast('欢迎你，梁高博');
        go(1);
      } else if (!name) {
        toast('请先输入你的名字哦~');
        nameInput.focus();
      } else {
        toast('这个小游戏只为特定的人准备哦，请确认名字再试~');
        nameInput.focus();
      }
    };
    document.getElementById('btn-start').onclick = tryStart;
    nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') tryStart(); });
  }

  function go(stage) {
    state.stage = stage;
    saveState();
    renderClueBar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const root = document.getElementById('app');
    root.innerHTML = '';
    if (stage === 'intro') return renderIntro(root);
    if (stage === 1) return window.Stage1.render(root);
    if (stage === 2) return window.Stage2.render(root);
    if (stage === 3) return window.Stage3.render(root);
    if (stage === 4) return window.Stage4.render(root);
    if (stage === 'finale') return window.Finale.render(root);
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    state.stage = 'intro';
    state.clues = [null, null, null, null];
    audio.stop();
    document.getElementById('btn-audio-toggle').classList.add('hidden');
    go('intro');
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadState();
    const a = audio.el();
    a.addEventListener('timeupdate', () => {
      if (state.clipEnd !== null && a.currentTime >= state.clipEnd) {
        a.pause();
      }
    });
    document.addEventListener('pointerdown', () => {
      if (state.stage !== 'intro' && !state.muted && a.paused) {
        audio.ensurePlaying();
      }
    }, { passive: true });
    document.getElementById('btn-audio-toggle').onclick = () => audio.toggleMute();
    document.getElementById('btn-reset').onclick = () => {
      if (confirm('确定要清空线索从头开始玩吗？')) resetAll();
    };
    go(state.stage);
  });

  return { state, go, unlockClue, toast, audio, resetAll };
})();
