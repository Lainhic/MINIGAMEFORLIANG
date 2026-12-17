window.Stage3 = (() => {
  const N = 9;
  const MINES = 13;
  const SECRET = 'ASCII01000001'; // 13 chars -> 13 mine positions

  function render(root) {
    let mode = 'dig';
    let initialized = false;
    let gameOver = false;
    let won = false;
    let board = [];
    let mineCharMap = new Map();

    function initEmpty() {
      initialized = false;
      gameOver = false;
      won = false;
      mineCharMap = new Map();
      board = Array.from({ length: N }, () =>
        Array.from({ length: N }, () => ({ mine: false, open: false, flag: false, adj: 0 }))
      );
    }

    function placeMines(safeR, safeC) {
      const pool = [];
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
          pool.push([r, c]);
        }
      }
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const chosen = pool.slice(0, MINES).sort((a, b) => (a[0] * N + a[1]) - (b[0] * N + b[1]));
      chosen.forEach(([r, c], idx) => {
        board[r][c].mine = true;
        mineCharMap.set(`${r},${c}`, SECRET[idx]);
      });
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc].mine) cnt++;
            }
          }
          board[r][c].adj = cnt;
        }
      }
    }

    function floodOpen(r, c) {
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        const cell = board[cr][cc];
        if (cell.open || cell.flag) continue;
        cell.open = true;
        if (cell.adj === 0 && !cell.mine) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = cr + dr, nc = cc + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && !board[nr][nc].open) {
                stack.push([nr, nc]);
              }
            }
          }
        }
      }
    }

    root.innerHTML = `
      <section class="card">
        <h2>关卡③ · 扫雷寻码</h2>
        <p>排清这片 <strong>9×9</strong> 区域里的 <strong>${MINES} 颗地雷</strong>（首步绝对安全，点击已翻开数字可快速展开周围）。通关后，13 颗雷的位置会亮出隐藏编码！</p>
        <div class="ms-toolbar">
          <div class="ms-mode">
            <button id="m-dig" class="active">⛏️ 翻开</button>
            <button id="m-flag">🚩 插旗 (<span id="ms-flags">0</span>/${MINES})</button>
          </div>
          <button id="ms-restart" class="text-btn">🔄 重开</button>
        </div>
        <div id="ms-grid" class="ms-grid"></div>
      </section>
      <section id="s3-decode" class="card hidden">
        <h2>排雷成功！编码已亮出</h2>
        <p>请按<strong>从上到下、从左到右</strong>的顺序，读出棋盘上 13 颗发光地雷位置组成的编码，查出它对应的字母并输入下方：</p>
        <div class="input-row">
          <input id="s3-ans" class="text-input" type="text" placeholder="输入对应字母..." autocomplete="off" />
          <button id="s3-submit" class="btn btn-primary" style="width:auto;white-space:nowrap;">确认</button>
        </div>
        <div class="hint-box">
          <button id="s3-hint-btn" class="hint-toggle">💡 需要提示？点此展开 ASCII 二进制速查工具</button>
          <div id="s3-hint-body" class="hint-content hidden">
            <p style="margin-bottom:8px;">把雷位亮出的 8 位二进制（或对应十进制）填入查询：</p>
            <div class="input-row">
              <input id="asc-try" class="text-input" style="padding:8px 10px;font-size:14px;" placeholder="例如 01000001" />
              <button id="asc-run" class="btn btn-secondary" style="width:auto;padding:8px 12px;font-size:13px;">查询</button>
            </div>
            <div id="asc-out" style="margin-top:8px;color:var(--accent);font-weight:700;"></div>
          </div>
        </div>
      </section>
    `;

    const gridEl = document.getElementById('ms-grid');
    const decodeEl = document.getElementById('s3-decode');
    const flagsEl = document.getElementById('ms-flags');
    const numColors = ['', '#6cb8ff', '#7ee0a8', '#ff8e99', '#d2a8ff', '#f4c27f', '#7de3e3', '#ffb380', '#ffffff'];

    function checkWin() {
      let opened = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (board[r][c].open && !board[r][c].mine) opened++;
        }
      }
      if (opened === N * N - MINES) {
        won = true;
        gameOver = true;
        decodeEl.classList.remove('hidden');
        Game.toast('排雷成功！13 颗雷的位置已亮出编码');
        setTimeout(() => decodeEl.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
      }
    }

    function draw() {
      gridEl.innerHTML = '';
      let flagCnt = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const cell = board[r][c];
          if (cell.flag && !cell.open) flagCnt++;
          const btn = document.createElement('button');
          btn.className = 'ms-cell';
          if (won) {
            if (cell.mine) {
              btn.classList.add('win-mine');
              btn.textContent = mineCharMap.get(`${r},${c}`) || '';
            } else {
              btn.classList.add('win-dim');
              btn.textContent = cell.adj > 0 ? cell.adj : '';
            }
          } else if (cell.open) {
            btn.classList.add('open');
            if (cell.mine) { btn.classList.add('mine'); btn.textContent = '💣'; }
            else if (cell.adj > 0) { btn.textContent = cell.adj; btn.style.color = numColors[cell.adj]; }
          } else if (cell.flag) {
            btn.classList.add('flag');
            btn.textContent = '🚩';
          }
          btn.onclick = () => onTap(r, c, false);
          btn.oncontextmenu = e => { e.preventDefault(); onTap(r, c, true); };
          gridEl.appendChild(btn);
        }
      }
      flagsEl.textContent = flagCnt;
    }

    function hitMine() {
      board.forEach(row => row.forEach(x => { if (x.mine) x.open = true; }));
      gameOver = true;
      draw();
      Game.toast('踩到雷啦！点右上角「重开」再来一次~');
    }

    function onTap(r, c, forceFlag) {
      if (gameOver) return;
      const cell = board[r][c];
      if (cell.open) {
        // Chord-click: if flagged neighbors == adj, open remaining unflagged neighbors
        if (cell.adj > 0) {
          let f = 0;
          const nbrs = [];
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && (dr || dc)) {
                if (board[nr][nc].flag) f++;
                else if (!board[nr][nc].open) nbrs.push([nr, nc]);
              }
            }
          }
          if (f === cell.adj && nbrs.length) {
            for (const [nr, nc] of nbrs) {
              if (board[nr][nc].mine) return hitMine();
              floodOpen(nr, nc);
            }
            checkWin();
            draw();
          }
        }
        return;
      }
      if (forceFlag || mode === 'flag') { cell.flag = !cell.flag; return draw(); }
      if (cell.flag) return;
      if (!initialized) { placeMines(r, c); initialized = true; }
      if (cell.mine) return hitMine();
      floodOpen(r, c);
      checkWin();
      draw();
    }

    document.getElementById('m-dig').onclick = () => {
      mode = 'dig';
      document.getElementById('m-dig').classList.add('active');
      document.getElementById('m-flag').classList.remove('active');
    };
    document.getElementById('m-flag').onclick = () => {
      mode = 'flag';
      document.getElementById('m-flag').classList.add('active');
      document.getElementById('m-dig').classList.remove('active');
    };
    document.getElementById('ms-restart').onclick = () => { initEmpty(); draw(); };
    document.getElementById('s3-hint-btn').onclick = () => {
      document.getElementById('s3-hint-body').classList.toggle('hidden');
    };
    document.getElementById('asc-run').onclick = () => {
      const v = document.getElementById('asc-try').value.trim();
      const out = document.getElementById('asc-out');
      const code = /^[01]{8}$/.test(v) ? parseInt(v, 2) : (/^\d+$/.test(v) ? parseInt(v, 10) : NaN);
      out.textContent = (code >= 32 && code <= 126)
        ? `对应 ASCII 字符：${String.fromCharCode(code)}`
        : '请输入 8 位二进制（如 01000001）或十进制数字';
    };

    function submit() {
      if (document.getElementById('s3-ans').value.trim().toUpperCase() === 'A') {
        Game.unlockClue(2, 'A');
        setTimeout(() => Game.go(4), 500);
      } else {
        Game.toast('不对哦，按从上到下、从左到右读出雷位上的编码再查一下~');
      }
    }
    document.getElementById('s3-submit').onclick = submit;
    document.getElementById('s3-ans').addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });

    initEmpty();
    draw();
  }

  return { render };
})();
