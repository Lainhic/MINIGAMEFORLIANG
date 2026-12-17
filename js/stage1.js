window.Stage1 = (() => {
  const MAP = [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,2,1],
    [1,1,1,0,1,0,1,1,1],
    [1,2,0,0,0,0,0,2,1],
    [1,0,1,1,1,1,1,0,1],
    [1,0,0,2,1,0,0,0,1],
    [1,1,1,0,1,0,1,1,1],
    [1,2,0,0,0,0,0,3,1],
    [1,1,1,1,1,1,1,1,1],
  ];

  function render(root) {
    const grid = MAP.map(r => r.slice());
    let pos = { r: 1, c: 1 };
    let collected = 0;
    const total = 5;

    root.innerHTML = `
      <section class="card">
        <h2>关卡① · 碎片迷宫</h2>
        <p>滑动迷宫或点击方向键，捡齐全部 <strong>5 块发光碎片</strong> 后抵达绿色出口。</p>
        <div class="maze-wrap">
          <div style="font-size:13px;color:var(--accent);">已收集碎片：<strong id="s1-cnt">0</strong> / ${total}</div>
          <div id="maze-grid" class="maze-grid"></div>
          <div class="dpad">
            <div></div><button class="dpad-btn" data-dir="up">▲</button><div></div>
            <button class="dpad-btn" data-dir="left">◀</button>
            <button class="dpad-btn" data-dir="down">▼</button>
            <button class="dpad-btn" data-dir="right">▶</button>
          </div>
        </div>
      </section>
    `;

    const gridEl = document.getElementById('maze-grid');
    const cntEl = document.getElementById('s1-cnt');

    function draw() {
      gridEl.innerHTML = '';
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const d = document.createElement('div');
          const v = grid[r][c];
          if (r === pos.r && c === pos.c) {
            d.className = 'maze-cell maze-player';
            d.textContent = '●';
          } else if (v === 1) {
            d.className = 'maze-cell maze-wall';
          } else if (v === 2) {
            d.className = 'maze-cell maze-shard';
            d.textContent = '✦';
          } else if (v === 3) {
            d.className = 'maze-cell maze-exit';
            d.textContent = '🏁';
          } else {
            d.className = 'maze-cell maze-floor';
          }
          gridEl.appendChild(d);
        }
      }
      cntEl.textContent = collected;
    }

    function move(dr, dc) {
      const nr = pos.r + dr, nc = pos.c + dc;
      if (grid[nr][nc] === 1) return;
      pos = { r: nr, c: nc };
      if (grid[nr][nc] === 2) {
        grid[nr][nc] = 0;
        collected++;
        Game.toast(`捡到第 ${collected} 块碎片！`);
      }
      draw();
      if (grid[nr][nc] === 3) {
        if (collected < total) {
          Game.toast(`还差 ${total - collected} 块碎片没捡完哦！`);
        } else {
          window.removeEventListener('keydown', onKey);
          renderPuzzle(root);
        }
      }
    }

    const dirs = { up: [-1,0], down: [1,0], left: [0,-1], right: [0,1] };
    root.querySelectorAll('.dpad-btn').forEach(b => {
      b.onclick = () => move(...dirs[b.dataset.dir]);
    });

    let tx = 0, ty = 0;
    gridEl.addEventListener('touchstart', e => {
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    gridEl.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
      else move(dy > 0 ? 1 : -1, 0);
    }, { passive: true });

    function onKey(e) {
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
      if (map[e.key]) { e.preventDefault(); move(...dirs[map[e.key]]); }
    }
    window.addEventListener('keydown', onKey);
    draw();
  }

  function renderPuzzle(root) {
    const pieces = [
      { id: 0, type: 'bar', label: '━━━ 横梁' },
      { id: 1, type: 'stem', label: '┃ 竖杆' },
      { id: 2, type: 'stem', label: '┃ 竖杆' },
      { id: 3, type: 'stem', label: '┃ 竖杆' },
      { id: 4, type: 'bar', label: '━━━ 横梁' },
    ];
    let selectedId = null;
    const placed = {};

    root.innerHTML = `
      <section class="card" style="text-align:center;">
        <h2>拼合碎片</h2>
        <p>先点选下方一块碎片，再点击虚线槽位，把 5 块碎片拼成一个字母！</p>
        <div class="puzzle-board" style="grid-template-rows:repeat(5,40px);gap:6px;">
          <div class="p-cell p-slot" data-slot="0" data-need="bar" style="grid-column:1/4;">横梁槽</div>
          <div></div><div class="p-cell p-slot" data-slot="1" data-need="stem">竖槽</div><div></div>
          <div></div><div class="p-cell p-slot" data-slot="2" data-need="stem">竖槽</div><div></div>
          <div></div><div class="p-cell p-slot" data-slot="3" data-need="stem">竖槽</div><div></div>
          <div class="p-cell p-slot" data-slot="4" data-need="bar" style="grid-column:1/4;">横梁槽</div>
        </div>
        <div class="p-tray" id="p-tray"></div>
        <div id="p-done" class="hidden" style="margin-top:16px;">
          <p style="color:var(--ok);font-weight:700;">✨ 拼出来了！它就是字母 <span class="code-pill">I</span></p>
          <button id="s1-next" class="btn btn-primary">收下线索「I」，进入下一关</button>
        </div>
      </section>
    `;

    const tray = document.getElementById('p-tray');
    function drawTray() {
      tray.innerHTML = '';
      pieces.forEach(p => {
        const used = Object.values(placed).includes(p.id);
        const btn = document.createElement('button');
        btn.className = 'p-piece' + (used ? ' used' : '') + (selectedId === p.id ? ' selected' : '');
        btn.textContent = p.label;
        btn.onclick = () => { selectedId = p.id; drawTray(); };
        tray.appendChild(btn);
      });
    }

    root.querySelectorAll('.p-slot').forEach(slot => {
      slot.onclick = () => {
        const sId = slot.dataset.slot;
        if (placed[sId] !== undefined) return;
        if (selectedId === null) return Game.toast('请先点选下方一块碎片');
        const piece = pieces.find(p => p.id === selectedId);
        if (piece.type !== slot.dataset.need) return Game.toast('这块碎片形状不太对，换个槽位试试~');
        placed[sId] = piece.id;
        selectedId = null;
        slot.classList.add('filled');
        slot.textContent = piece.type === 'bar' ? '━━━━━━' : '┃';
        drawTray();
        if (Object.keys(placed).length === 5) {
          Game.unlockClue(0, 'I');
          document.getElementById('p-done').classList.remove('hidden');
          document.getElementById('s1-next').onclick = () => Game.go(2);
        }
      };
    });
    drawTray();
  }

  return { render };
})();
