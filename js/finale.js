window.Finale = (() => {
  function render() {
    Game.audio.playFull();
    launchDanmaku();
  }

  function launchDanmaku() {
    const existing = document.getElementById('danmaku-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'danmaku-overlay';
    overlay.className = 'danmaku-overlay';
    overlay.innerHTML = `
      <div class="danmaku-header">
        <div class="danmaku-title">I AM A GAY</div>
        <p style="margin-top:6px;font-size:13px;color:var(--muted);">谢谢你愿意一路走到这里，读完我想说的话</p>
      </div>
      <div id="danmaku-stage" class="danmaku-stage"></div>
      <div class="danmaku-controls">
        <button id="dm-replay" class="btn btn-secondary">🔁 重播</button>
        <button id="dm-full" class="btn btn-primary">📜 手写信</button>
        <button id="dm-restart" class="btn btn-secondary" style="width:auto;padding:13px 14px;">重玩</button>
      </div>
    `;
    document.body.appendChild(overlay);

    const stage = document.getElementById('danmaku-stage');
    const stripSrcs = [
      'assets/note/line1.png',
      'assets/note/line2.png',
      'assets/note/line3.png',
      'assets/note/line4.png',
      'assets/note/line5.png',
    ];

    function startRoll() {
      stage.innerHTML = '';
      const track = document.createElement('div');
      track.className = 'danmaku-marquee';
      stripSrcs.forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.className = 'danmaku-strip';
        track.appendChild(img);
      });
      track.style.animation = 'danmakuRoll 38s linear 0.4s infinite';
      stage.appendChild(track);
    }

    startRoll();
    document.getElementById('dm-replay').onclick = startRoll;
    document.getElementById('dm-restart').onclick = () => {
      overlay.remove();
      Game.resetAll();
    };
    document.getElementById('dm-full').onclick = () => {
      const modal = document.createElement('div');
      modal.className = 'note-modal';
      modal.innerHTML = `
        <img src="assets/note/full.jpg" alt="手写信" />
        <button class="btn btn-secondary" style="max-width:220px;">返回弹幕画面</button>
      `;
      modal.querySelector('button').onclick = () => modal.remove();
      modal.onclick = e => { if (e.target === modal) modal.remove(); };
      document.body.appendChild(modal);
    };
  }

  return { render };
})();
