window.Stage2 = (() => {
  const YEAR = String(new Date().getFullYear());
  const isPrime = n => {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };

  function getRules() {
    return [
      {
        id: 1,
        check: v => v.length >= 6 && /\d/.test(v),
        text: () => '规则 1：长度至少 6 位，且包含至少一个数字',
      },
      {
        id: 2,
        check: v => /[A-Z]/.test(v) && /[!@#$%^&*_+\-=?.]/.test(v),
        text: () => '规则 2：必须包含至少一个大写字母和一个特殊符号（如 ! @ # $ % & *）',
      },
      {
        id: 3,
        check: v => (v.match(/\d/g) || []).reduce((s, d) => s + Number(d), 0) === 15,
        text: v => {
          const sum = (v.match(/\d/g) || []).reduce((s, d) => s + Number(d), 0);
          return `规则 3：里面所有数字相加之和必须等于 <strong>15</strong>（当前：${sum}）`;
        },
      },
      {
        id: 4,
        check: v => v.includes('DHX'),
        text: () => '规则 4：必须包含出题人姓名的拼音首字母（必须全大写）',
      },
      {
        id: 5,
        check: v => v.includes(YEAR),
        text: () => `规则 5：必须包含今年的年份 <strong>${YEAR}</strong>`,
      },
      {
        id: 6,
        check: v => isPrime(v.length) && !/\s/.test(v) && !/[eE]/.test(v),
        text: v => `规则 6：总长度必须是<strong>质数</strong>（当前长度：${v.length}），且不能含空格或字母 E/e`,
      },
    ];
  }

  function render(root) {
    const rules = getRules();
    let maxUnlocked = 1;
    let passedAll = false;

    root.innerHTML = `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h2 style="margin:0;">关卡② · 进阶条件验证码</h2>
          <span id="s2-prog" style="font-size:12px;color:var(--accent);">条件 1 / ${rules.length}</span>
        </div>
        <p>规则会逐条解锁，后面的条件可能会破坏你前面写好的内容，必须<strong>同时满足</strong>所有已出现条件！</p>
        <input id="s2-captcha" class="text-input" type="text" placeholder="输入满足条件的验证码..." autocomplete="off" />
        <ul id="s2-rules" class="rule-list"></ul>
      </section>
      <section id="s2-decode-card" class="card hidden">
        <h2>全部 6 条通过！密文已生成</h2>
        <p>系统返回了一段 <strong>Base64 编码</strong>：</p>
        <div style="text-align:center;margin:12px 0;"><span class="code-pill">QU0=</span></div>
        <p>请查找这段 Base64 编码对应的英文内容，并输入下方：</p>
        <div class="input-row">
          <input id="s2-ans" class="text-input" type="text" placeholder="输入解码结果..." autocomplete="off" />
          <button id="s2-submit" class="btn btn-primary" style="width:auto;white-space:nowrap;">确认</button>
        </div>
        <div class="hint-box">
          <button id="s2-hint-btn" class="hint-toggle">💡 不方便切出网页查？点此展开 Base64 简易解码器</button>
          <div id="s2-hint-body" class="hint-content hidden">
            <div class="input-row">
              <input id="b64-try" class="text-input" style="padding:8px 10px;font-size:14px;" placeholder="输入 Base64 字符串" />
              <button id="b64-run" class="btn btn-secondary" style="width:auto;padding:8px 12px;font-size:13px;">解码</button>
            </div>
            <div id="b64-out" style="margin-top:8px;color:var(--accent);font-weight:700;"></div>
          </div>
        </div>
      </section>
    `;

    const inp = document.getElementById('s2-captcha');
    const listEl = document.getElementById('s2-rules');
    const progEl = document.getElementById('s2-prog');
    const decodeCard = document.getElementById('s2-decode-card');

    function evaluate() {
      const val = inp.value;
      // Unlock next rule only when all currently unlocked rules pass
      while (maxUnlocked < rules.length && rules.slice(0, maxUnlocked).every(r => r.check(val))) {
        maxUnlocked++;
      }
      const active = rules.slice(0, maxUnlocked).map(r => ({ ...r, ok: r.check(val) }));
      const ordered = [...active.filter(r => !r.ok), ...active.filter(r => r.ok)];
      progEl.textContent = `已解锁 ${maxUnlocked} / ${rules.length}`;
      listEl.innerHTML = ordered.map(r => `
        <li class="rule-item ${r.ok ? 'pass' : ''}">
          ${r.ok ? '✓' : '✗'} ${r.text(val)}
        </li>
      `).join('');

      if (maxUnlocked === rules.length && active.every(r => r.ok) && !passedAll) {
        passedAll = true;
        decodeCard.classList.remove('hidden');
        Game.toast('太强了！6 条条件全部满足，密文 QU0= 已出现');
        decodeCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    inp.addEventListener('input', evaluate);
    evaluate();

    document.getElementById('s2-hint-btn').onclick = () => {
      document.getElementById('s2-hint-body').classList.toggle('hidden');
    };
    document.getElementById('b64-run').onclick = () => {
      const raw = document.getElementById('b64-try').value.trim();
      const out = document.getElementById('b64-out');
      try { out.textContent = '解码结果：' + atob(raw); }
      catch (_) { out.textContent = '格式不对哦，检查一下字符是否完整（别忘了末尾的 =）'; }
    };

    function submit() {
      const ans = document.getElementById('s2-ans').value.trim().toUpperCase();
      if (ans === 'AM') {
        Game.unlockClue(1, 'AM');
        setTimeout(() => Game.go(3), 500);
      } else {
        Game.toast('不对哦，再检查一下 QU0= 对应的 Base64 解码结果~');
      }
    }
    document.getElementById('s2-submit').onclick = submit;
    document.getElementById('s2-ans').addEventListener('keydown', e => {
      if (e.key === 'Enter') submit();
    });
  }

  return { render };
})();
