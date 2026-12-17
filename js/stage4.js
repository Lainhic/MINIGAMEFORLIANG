window.Stage4 = (() => {
  const LYRICS = [
    'Nobody knows who I really am',
    'I never felt this empty before',
    'And if I ever need someone to come along',
    'Who’s gonna comfort me and keep me strong',
    'We are all rowing the boat of fate',
    'The waves keep on coming and can’t escape',
    'But if we ever get lost on our way',
    'The waves would guide you through another day.',
  ];

  const DIFF_ROUNDS = [
    { group: 1, answer: 2, reward: 3 },
    { group: 2, answer: 4, reward: -1 },
    { group: 4, answer: 4, reward: 5 },
  ];

  const MATH_QS = [
    { q: 'log<sub>2</sub>8 + log<sub>3</sub>9 = ?', note: '对数速算', a: 5 },
    { q: '4sin²30° + 2cos0° = ?', note: '三角函数速算', a: 3 },
    { q: 'f(x) = x² − 2x + 2 的最小值 = ?', note: '二次函数最值', a: 1 },
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function render(root) {
    Game.audio.ensurePlaying();

    const state = {
      step: 0, // 0=diff, 1=math, 2=flash, 3=decode
      diffIdx: 0,
      diffNums: [],
      mathIdx: 0,
      mathNums: [],
      flashDone: false,
      flashRevealed: false,
    };

    root.innerHTML = `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h2 style="margin:0;">关卡④ · 歌声里的密码</h2>
          <button id="s4-replay-bgm" class="text-btn">🎵 播放片段</button>
        </div>
        <p>《Life is Like a Boat》前 8 句歌词里藏着 <strong>3 个字母</strong>。规则：<code>(第几行, 第几个词, 第几个字母)</code>，负数代表倒数。</p>
        <div class="lyrics-box">
          ${LYRICS.map((line, i) => `
            <div class="lyric-line">
              <span class="lyric-num">${i + 1}.</span>
              <span class="lyric-text">${line}</span>
            </div>
          `).join('')}
        </div>
        <div class="clue-chips" id="s4-chips"></div>
      </section>
      <section id="s4-challenge" class="card"></section>
    `;

    document.getElementById('s4-replay-bgm').onclick = () => {
      Game.audio.playClip(0, 48);
      Game.toast('正在播放前 8 句歌词片段 🎵');
    };

    const chipsEl = document.getElementById('s4-chips');
    const box = document.getElementById('s4-challenge');

    function drawChips() {
      const c1 = state.diffNums.length ? `组①: (${state.diffNums.join(', ')})` : '组①: 待解锁';
      const c2 = state.mathNums.length ? `组②: (${state.mathNums.join(', ')})` : '组②: 待解锁';
      const c3 = state.flashRevealed ? '组③: (-1, -1, 3)' : (state.flashDone ? '组③: 已闪现' : '组③: 待解锁');
      chipsEl.innerHTML = [c1, c2, c3].map(t => `<span class="num-chip">${t}</span>`).join('');
    }

    function renderDiff() {
      drawChips();
      const round = DIFF_ROUNDS[state.diffIdx];
      const ids = shuffle([1,2,3,4,5,6,7,8,9]);
      box.innerHTML = `
        <h3>小游戏 1/3 · 找出不同的一项（第 ${state.diffIdx + 1}/3 轮）</h3>
        <p>下面 9 张图中有 1 张与其他 8 张画风/角色不同，点击找出它！</p>
        <div class="diff-grid" id="diff-grid"></div>
      `;
      const grid = document.getElementById('diff-grid');
      ids.forEach(idx => {
        const btn = document.createElement('button');
        btn.className = 'diff-tile';
        btn.innerHTML = `<img src="assets/diff/${round.group}_${idx}.jpg" alt="选项" loading="lazy" />`;
        btn.onclick = () => {
          if (idx === round.answer) {
            btn.classList.add('correct');
            state.diffNums.push(round.reward);
            Game.toast(`找对了！获得数字：${round.reward}`);
            setTimeout(() => {
              state.diffIdx++;
              if (state.diffIdx < DIFF_ROUNDS.length) renderDiff();
              else { state.step = 1; renderMath(); }
            }, 550);
          } else {
            btn.classList.add('wrong');
            setTimeout(() => btn.classList.remove('wrong'), 350);
            Game.toast('不是这张哦，再仔细看看~');
          }
        };
        grid.appendChild(btn);
      });
    }

    function renderMath() {
      drawChips();
      const item = MATH_QS[state.mathIdx];
      box.innerHTML = `
        <h3>小游戏 2/3 · 高中数学速算（第 ${state.mathIdx + 1}/3 题）</h3>
        <p>算出精确结果，它将成为第二组歌词坐标的数字（${item.note}）：</p>
        <div style="text-align:center;font-size:26px;font-weight:800;color:var(--accent);margin:14px 0;letter-spacing:1px;">${item.q}</div>
        <div class="input-row">
          <input id="math-in" class="text-input" type="number" inputmode="numeric" placeholder="输入得数..." />
          <button id="math-go" class="btn btn-primary" style="width:auto;white-space:nowrap;">提交</button>
        </div>
      `;
      const inp = document.getElementById('math-in');
      const check = () => {
        if (Number(inp.value.trim()) === item.a) {
          state.mathNums.push(item.a);
          Game.toast(`答对啦！记录数字：${item.a}`);
          state.mathIdx++;
          if (state.mathIdx < MATH_QS.length) renderMath();
          else { state.step = 2; renderFlash(); }
        } else {
          Game.toast('再算一下哦~');
        }
      };
      document.getElementById('math-go').onclick = check;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    }

    function renderFlash() {
      drawChips();
      box.innerHTML = `
        <h3>小游戏 3/3 · 你离答案越来越近了</h3>
        <p>睁大眼睛！点击按钮后，屏幕会在一瞬间<strong>同时极速闪现 3 个数字</strong>，眨眼就会错过！</p>
        <div id="flash-stage" class="flash-stage" style="position:relative;overflow:hidden;">准备就绪</div>
        <div style="display:flex;gap:8px;">
          <button id="flash-play" class="btn btn-primary">⚡ 瞬间闪现</button>
          <button id="flash-next" class="btn btn-secondary hidden">看清了，去破译</button>
        </div>
      `;
      const stageEl = document.getElementById('flash-stage');
      const playBtn = document.getElementById('flash-play');
      const nextBtn = document.getElementById('flash-next');
      let running = false;

      function playSeq() {
        if (running) return;
        running = true;
        playBtn.disabled = true;
        stageEl.innerHTML = '<span style="font-size:15px;color:var(--muted);font-weight:500;">盯紧屏幕…</span>';
        const waitMs = 380 + Math.floor(Math.random() * 340);
        setTimeout(() => {
          const dx = Math.floor(Math.random() * 44) - 22;
          const dy = Math.floor(Math.random() * 32) - 16;
          stageEl.innerHTML = `<span style="display:inline-block;transform:translate(${dx}px,${dy}px);font-size:40px;letter-spacing:10px;opacity:0.92;">-1&nbsp;-1&nbsp;3</span>`;
          setTimeout(() => {
            stageEl.innerHTML = '<span style="font-size:16px;color:var(--muted);font-weight:600;">刚才闪过了什么？</span>';
            running = false;
            playBtn.disabled = false;
            playBtn.textContent = '🔁 再闪一次';
            state.flashDone = true;
            drawChips();
            nextBtn.classList.remove('hidden');
          }, 130);
        }, waitMs);
      }

      playBtn.onclick = playSeq;
      nextBtn.onclick = () => { state.step = 3; renderDecode(); };
    }

    function renderDecode() {
      drawChips();
      box.innerHTML = `
        <h3>破译歌词里的 3 个字母</h3>
        <p>根据上方 3 组数字 <code>(行, 词, 字母)</code>，从歌词中依次找出 3 个字母拼在一起：</p>
        <div class="input-row">
          <input id="s4-ans" class="text-input" type="text" maxlength="5" placeholder="输入 3 个字母..." autocomplete="off" />
          <button id="s4-submit" class="btn btn-primary" style="width:auto;white-space:nowrap;">确认</button>
        </div>
        <div class="hint-box">
          <button id="s4-help-btn" class="hint-toggle">💡 没看清闪现的数字，或需要寻字示例？点此查看</button>
          <div id="s4-help-body" class="hint-content hidden">
            <p>· 示例：<code>(3, -1, 5)</code> = 第 3 行 → 倒数第 1 个词 <em>along</em> → 第 5 个字母。</p>
            <p>· 刚才闪现的 3 个数字是：<strong>-1, -1, 3</strong>（倒数第 1 行 → 倒数第 1 个词 → 第 3 个字母）。</p>
          </div>
        </div>
      `;
      document.getElementById('s4-help-btn').onclick = () => {
        state.flashRevealed = true;
        drawChips();
        document.getElementById('s4-help-body').classList.toggle('hidden');
      };
      const submit = () => {
        const v = document.getElementById('s4-ans').value.trim().toUpperCase();
        if (v === 'GAY') {
          Game.unlockClue(3, 'GAY');
          setTimeout(() => Game.go('finale'), 500);
        } else {
          Game.toast('不对哦，再对照歌词数一数这 3 个字母~');
        }
      };
      document.getElementById('s4-submit').onclick = submit;
      document.getElementById('s4-ans').addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    }

    renderDiff();
  }

  return { render };
})();
