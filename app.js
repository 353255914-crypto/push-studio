(() => {
const R = window.PushRules;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const S = {
  type: 'auto', tone: 'auto', serverLLM: false,
  items: [], meta: null, lastReq: null,
  settings: Object.assign({ half: 0.5, countTail: true, base: '', key: '', model: '' }, JSON.parse(localStorage.getItem('push.settings') || '{}')),
  hist: JSON.parse(localStorage.getItem('push.hist') || '[]'), batch: 0, req: null,
  // 再来一批：整批替换内容；seen 记录本次资讯已出过的主标题，避免换批重复；prev 存上一批供回退
  seen: [], seenSubs: [], prev: [], srcKey: '', ref: '', dirs: [], serverAvailable: true,
};
const vopt = () => ({ halfWidth: Number(S.settings.half), countTail: !!S.settings.countTail, req: S.req, ref: S.ref });
const browserLLM = () => !!(S.settings.base && S.settings.key && S.settings.model);
const llmReady = () => S.serverLLM || browserLLM();

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1800); }

// ---------- 初始化控件 ----------
function chips(el, list, cur, onPick) {
  el.innerHTML = list.map(([k, l]) => `<span class="chip ${k === cur ? 'on' : ''}" data-k="${k}">${esc(l)}</span>`).join('');
  el.onclick = e => { const c = e.target.closest('.chip'); if (!c) return; onPick(c.dataset.k); };
}
function renderChips() {
  chips($('#typeChips'), [['auto', '自动识别'], ...R.TYPES.map(t => [t.key, t.label])], S.type, k => { S.type = k; renderChips(); updateDetect(); });
  chips($('#toneChips'), [['auto', '跟随类型'], ...Object.entries(R.TONES).map(([k, t]) => [k, t.label])], S.tone, k => { S.tone = k; renderChips(); updateDetect(); });
}
function effective(text) {
  const typeKey = S.type === 'auto' ? R.detectType(text) : S.type;
  const t = R.typeByKey(typeKey);
  let toneKey = S.tone === 'auto' ? t.tone : S.tone;
  if (['obituary', 'health_accident'].includes(typeKey)) toneKey = 'solemn';
  if (typeKey === 'posthumous' && toneKey === 'hype') toneKey = 'remember';
  return { typeKey, toneKey };
}
function updateDetect() {
  const text = $('#src').value.trim();
  if (!text) { $('#detect').innerHTML = ''; return; }
  const { typeKey, toneKey } = effective(text);
  const t = R.typeByKey(typeKey);
  const lock = ['obituary', 'health_accident'].includes(typeKey) && S.tone !== 'auto' && S.tone !== 'solemn' ? '（该类型强制庄重）' : '';
  $('#detect').innerHTML = `${S.type === 'auto' ? '识别为' : '已选'} <b>${t.label}</b> · 语气 <b>${R.TONES[toneKey].label}</b>${lock}${llmReady() || S.type !== 'auto' ? '' : ''}`;
}
function renderGuide() {
  $('#guide').innerHTML = R.TYPES.map(t => `<div><b>${t.label}</b> <span class="tag ${t.tone}" style="font-size:11px">${R.TONES[t.tone].label}</span><br>${esc(t.guide)}</div>`).join('');
}

// ---------- 结果渲染 ----------
function renderResults() {
  const box = $('#results');
  if (!S.items.length) return;
  const m = S.meta || {};
  const t = R.typeByKey(m.type);
  $('#resTags').innerHTML = `<span class="tag type">${t.label}</span> <span class="tag ${m.tone}">${R.TONES[m.tone]?.label || ''}</span> ${S.batch > 0 ? `<span class="meta">第 ${S.batch + 1} 批</span>` : ''} ${m.source ? `<span class="meta">${esc(m.source)}</span>` : ''}`;
  $('#facts').innerHTML = m.facts?.length ? `<div class="facts">已识别事实（生成仅基于这些，请核对）<ul>${m.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : '';
  box.innerHTML = S.items.map((it, i) => itemHTML(R.validate(it, vopt()), i)).join('');
  const anyBad = S.items.some(it => !R.validate(it, vopt()).ok);
  $('#btnFix').style.display = anyBad && llmReady() ? '' : 'none';
  $('#btnMore').style.display = '';
  $('#btnPrev').style.display = S.prev.length ? '' : 'none';
}
function itemHTML(v, i) {
  const mc = v.mainLen > R.LIMIT.main ? 'over' : 'ok', sc = v.subLen > R.LIMIT.sub ? 'over' : 'ok';
  return `<div class="item ${v.ok ? '' : 'bad'}" data-i="${i}">
    <div>
      <div class="fld main"><div class="lab"><span>主标题</span><span class="cnt ${mc}">${v.mainLen}/${R.LIMIT.main}</span></div>
        <input data-f="main" value="${esc(v.main)}"></div>
      <div class="fld"><div class="lab"><span>副标题</span><span class="cnt ${sc}">${v.subLen}/${R.LIMIT.sub}</span></div>
        <input data-f="sub" value="${esc(v.sub)}"></div>
      <div class="meta">${v.angle ? `<span>#${esc(v.angle)}</span>` : ''}${v.content ? `<span>内容点：${esc(v.content)}</span>` : ''}
        ${v.issues.map(x => `<span class="iss">⚠ ${esc(x)}</span>`).join('')}
        <span class="sp" style="flex:1"></span>
        <button data-act="copy">复制</button><button data-act="copyMain">仅主</button><button data-act="copySub">仅副</button><button data-act="del">删除</button>
      </div>
    </div>
    <div class="phone"><div class="noti">
      <div class="app"><span class="ic">影</span>影视 · 刚刚</div>
      <div class="t">${esc(v.main)}</div><div class="s">${esc(v.sub)}</div>
    </div></div>
  </div>`;
}
$('#results').addEventListener('input', e => {
  const inp = e.target.closest('input[data-f]'); if (!inp) return;
  const card = inp.closest('.item'); const i = +card.dataset.i;
  S.items[i][inp.dataset.f] = inp.value;
  const v = R.validate(S.items[i], vopt());
  card.querySelector('.noti .t').textContent = v.main;
  card.querySelector('.noti .s').textContent = v.sub;
  const cnts = card.querySelectorAll('.cnt');
  cnts[0].textContent = `${v.mainLen}/${R.LIMIT.main}`; cnts[0].className = 'cnt ' + (v.mainLen > R.LIMIT.main ? 'over' : 'ok');
  cnts[1].textContent = `${v.subLen}/${R.LIMIT.sub}`; cnts[1].className = 'cnt ' + (v.subLen > R.LIMIT.sub ? 'over' : 'ok');
  card.classList.toggle('bad', !v.ok);
  card.querySelectorAll('.iss').forEach(x => x.remove());
  const meta = card.querySelector('.meta'); const sp = meta.querySelector('.sp');
  v.issues.forEach(x => { const s = document.createElement('span'); s.className = 'iss'; s.textContent = '⚠ ' + x; meta.insertBefore(s, sp); });
});
$('#results').addEventListener('change', e => {
  // 失焦时规范副标题结尾
  const inp = e.target.closest('input[data-f="sub"]'); if (!inp) return;
  const i = +inp.closest('.item').dataset.i; S.items[i].sub = R.normalizeSub(inp.value); inp.value = S.items[i].sub; saveHist();
});
$('#results').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const i = +b.closest('.item').dataset.i; const v = R.validate(S.items[i], vopt());
  const act = b.dataset.act;
  if (act === 'del') { S.items.splice(i, 1); renderResults(); saveHist(); return; }
  const text = act === 'copyMain' ? v.main : act === 'copySub' ? v.sub : `${v.main}\n${v.sub}`;
  copy(text);
});
function copy(text) { navigator.clipboard.writeText(text).then(() => toast('已复制'), () => { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('已复制'); }); }

// ---------- 调用模型 ----------
async function chat(messages) {
  if (S.serverLLM) {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages, temperature: 0.8 }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || '服务端调用失败'); return j.content;
  }
  const r = await fetch(S.settings.base.replace(/\/+$/, '') + '/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.settings.key },
    body: JSON.stringify({ model: S.settings.model, messages, temperature: 0.85 }),
  });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || '模型接口返回 ' + r.status);
  return j.choices?.[0]?.message?.content || '';
}

// 提交一批结果：append=true 时整批替换（上一批存起来可回退），并把标题记入 seen 供下次避开
function commit(items, prevItems, append) {
  if (append && prevItems && prevItems.length) { S.prev = prevItems; S.prevBatch = S.batch; }
  S.items = items;
  const cur = items.map(i => i.main), curSub = items.map(i => i.sub);
  S.seen = append ? [...new Set([...S.seen, ...prevItems.map(i => i.main), ...cur])] : cur;
  S.seenSubs = append ? [...new Set([...S.seenSubs, ...prevItems.map(i => i.sub), ...curSub])] : curSub;
}

async function generate(append = false) {
  const text = $('#src').value.trim();
  if (!text) { toast('先粘贴资讯或描述事件'); $('#src').focus(); return; }
  const { typeKey, toneKey } = effective(text);
  const count = +$('#count').value;
  const extra = S.dirs.join('，');
  const ref = '';
  const btn = $('#btnGen'); btn.disabled = true;
  // 资讯变了就重置换批记录
  if (S.srcKey !== text) { S.srcKey = text; S.seen = []; S.seenSubs = []; S.prev = []; S.batch = 0; }
  // 同一条资讯再次点“生成”/改方向：不回到第 1 批，而是换一批新内容
  else if (!append && S.items.length) append = true;
  // 换批：整批替换，不追加；仍记录已出现过的标题，避免撞车
  const exclude = append ? [...new Set([...S.seen, ...S.items.map(i => i.main)])] : [];
  const prevItems = append ? S.items.slice() : [];
  if (!append) { $('#results').innerHTML = `<div class="loading"><div class="spin"></div>正在理解资讯并撰写…</div>`; }

  try {
    // Push 方向：面板里当前生效的全部方向（再来一批同样沿用）
    const rawExtra = extra;
    const req = R.parseExtra(rawExtra, text);
    const gtext = R.withDirFacts(text, req);
    const batch = append ? S.batch + 1 : 0;
    if (!llmReady()) {
      $('#results').innerHTML = `<div class="empty"><b>还没接入大模型</b>本工具只用大模型生成 Push。<br><br><button class="primary" id="goSet">去设置里接入</button></div>`;
      $('#goSet').onclick = () => $('#btnSettings').click();
      return;
    }
    {
      const msgs = R.buildMessages({ text, typeKey: S.type === 'auto' ? 'auto' : typeKey, toneKey: S.tone === 'auto' ? 'auto' : toneKey, count, opt: { extra: append ? (rawExtra + ' 请换一批与之前不同的角度和句式，不要重复上一批的主标题。').trim() : rawExtra, exclude, ref } });
      const out = R.parseJSON(await chat(msgs));
      let type = out.type && R.TYPES.some(t => t.key === out.type) ? out.type : typeKey;
      let tone = R.TONES[out.tone] ? out.tone : toneKey;
      if (['obituary', 'health_accident'].includes(type)) tone = 'solemn';
      if (type === 'posthumous' && tone === 'hype') tone = 'remember';
      const seen = new Set(exclude);
      let items = (out.items || []).filter(x => x && x.main).map(x => R.dedupeWork({ main: String(x.main).trim(), sub: R.normalizeSub(x.sub), angle: x.angle || '', content: x.content || '' }, text))
        .filter(x => !seen.has(x.main) && seen.add(x.main));
      // 条数校准：多了截断；少了让模型补写（最多 3 轮）
      for (let round = 0; items.length < count && round < 3; round++) {
        const need = count - items.length;
        const more = R.parseJSON(await chat(R.buildMessages({ text, typeKey: type, toneKey: tone, count: need, opt: { extra: rawExtra, exclude: [...seen], ref } })));
        for (const x of (more.items || [])) if (x && x.main && !seen.has(String(x.main).trim()) && items.length < count) { seen.add(String(x.main).trim()); items.push({ main: String(x.main).trim(), sub: R.normalizeSub(x.sub), angle: x.angle || '', content: x.content || '' }); }
      }
      items = items.slice(0, count);
      S.meta = { type, tone, facts: out.facts || [], source: '', req };
      commit(items, prevItems, append);
      S.batch = batch; S.req = req;
      // 不合规（超长/过短/没体现 Push 方向）→ 让模型按方向重写一轮
      const bad = S.items.map((it, i) => [it, i]).filter(([it]) => !R.validate(it, vopt()).ok);
      if (bad.length) { S.lastSrc = text; await fixItems(bad, true); }
    }
    renderResults(); saveHist(text);
  } catch (e) {
    const msg = String(e.message || e);
    const why = /auth|invalid|401|api key/i.test(msg) ? 'API Key 无效或已失效' : /balance|402|quota|insufficient/i.test(msg) ? '模型账户余额不足' : /fetch|network|连不上|ECONN|ENOTFOUND|timeout/i.test(msg) ? '连不上模型服务' : '模型调用失败';
    if (append && prevItems.length) { S.items = prevItems; renderResults(); toast(why + '，这次没换成功，可重试'); }
    else $('#results').innerHTML = `<div class="empty"><b>${why}</b>${esc(msg)}<br><br><button class="primary" id="goSet">去设置检查</button> <button id="retry">重试</button></div>`;
    if ($('#goSet')) $('#goSet').onclick = () => $('#btnSettings').click();
    if ($('#retry')) $('#retry').onclick = () => generate(false);
  } finally { btn.disabled = false; }
}

async function fixItems(pairs, silent) {
  // 最多改 3 轮：每轮只把仍不合规的条目连同“当前字数/问题”再发给模型
  const src = S.lastSrc || $('#src').value.trim();
  let todo = pairs.map(p => p[1]);
  try {
    for (let round = 0; round < 3 && todo.length; round++) {
      const out = R.parseJSON(await chat(R.buildFixMessages(todo.map(i => S.items[i]), src, S.req && S.req.raw, S.ref)));
      (out.items || []).forEach((x, k) => {
        const i = todo[k]; if (i == null || !x?.main) return;
        const cand = R.dedupeWork({ main: String(x.main).trim(), sub: R.normalizeSub(x.sub), angle: S.items[i].angle, content: S.items[i].content }, src);
        // 只在变好时替换（问题条数更少）
        if (R.validate(cand, vopt()).issues.length <= R.validate(S.items[i], vopt()).issues.length) S.items[i] = cand;
      });
      todo = todo.filter(i => !R.validate(S.items[i], vopt()).ok);
    }
    if (!silent) { renderResults(); saveHist(); toast(todo.length ? `还有 ${todo.length} 条没改好，可手动调整` : '已修正字数'); }
  } catch (e) { if (!silent) toast('修正失败：' + e.message); }
}

// ---------- 历史 ----------
function saveHist(text) {
  if (!S.items.length) return;
  const src = text || S.lastSrc || $('#src').value.trim();
  // 换批替换时，同一段资讯更新同一条历史，不要把每一批都堆成独立记录
  const same = S.hist.findIndex(h => h.src === src);
  if (text && same >= 0 && same === 0) { S.hist[0] = { t: Date.now(), src, meta: S.meta, items: S.items }; }
  else if (text) { S.lastSrc = text; S.hist.unshift({ t: Date.now(), src, meta: S.meta, items: S.items }); }
  else if (S.hist[0]) { S.hist[0].items = S.items; }
  S.hist = S.hist.slice(0, 50);
  localStorage.setItem('push.hist', JSON.stringify(S.hist)); renderHist();
}
function renderHist() {
  $('#hist').innerHTML = S.hist.length ? S.hist.map((h, i) => {
    const d = new Date(h.t); const ts = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return `<div class="h" data-i="${i}"><b>${esc(h.items[0]?.main || '')}</b><span>${ts} · ${R.typeByKey(h.meta?.type).label} · ${h.items.length} 条</span></div>`;
  }).join('') : '<div style="color:var(--mute);font-size:12px">暂无</div>';
}
$('#hist').onclick = e => {
  const h = e.target.closest('.h'); if (!h) return; const rec = S.hist[+h.dataset.i];
  $('#src').value = rec.src; S.items = JSON.parse(JSON.stringify(rec.items)); S.meta = rec.meta; S.lastSrc = rec.src;
  S.srcKey = rec.src; S.seen = S.items.map(i => i.main); S.seenSubs = S.items.map(i => i.sub); S.prev = []; S.batch = 0;
  updateDetect(); renderResults();
};
$('#btnClearHist').onclick = () => { if (confirm('清空全部历史？')) { S.hist = []; localStorage.removeItem('push.hist'); renderHist(); } };

// ---------- 其他交互 ----------
$('#btnGen').onclick = () => generate(false);
$('#btnMore').onclick = () => generate(true);
// 上一批：换回上一轮内容（当前这批留作可再切换）
$('#btnPrev').onclick = () => {
  if (!S.prev.length) return;
  const cur = S.items.slice(), cb = S.batch;
  S.items = S.prev; S.prev = cur; S.batch = S.prevBatch ?? Math.max(0, S.batch - 1); S.prevBatch = cb;
  renderResults();
  toast('已切回上一批');
};
$('#btnFix').onclick = () => { const bad = S.items.map((it, i) => [it, i]).filter(([it]) => !R.validate(it, vopt()).ok); if (bad.length) fixItems(bad, false); };
$('#btnClear').onclick = () => { $('#src').value = ''; S.dirs = []; renderDirs(); updateDetect(); $('#src').focus(); };
$('#src').addEventListener('input', updateDetect);
// ---------- Push 方向：随时提、随时改，改完立刻按新方向重写 ----------
const QUICK = ['重点突出演员', '多写演技', '突出剧情', '突出主题价值', '突出数据', '更走心', '更口语', '更夸张', '别太夸张', '别写片名', '短一点'];
// 同一类方向互斥：新提的覆盖旧的（如“更夸张”覆盖“别太夸张”）
const DIR_GROUP = [/夸张|克制|严肃|口语|走心|煽情|温情|正式/, /短|精简|简洁/];
function addDir(raw) {
  const parts = String(raw || '').split(/[，,；;\n]+/).map(x => x.trim()).filter(Boolean);
  if (!parts.length) return false;
  for (const p of parts) {
    const g = DIR_GROUP.find(re => re.test(p));
    if (g) S.dirs = S.dirs.filter(d => !g.test(d));
    const neg = p.match(/^(?:别|不要|不写|去掉|别提)(.+)$/), pos = p.replace(/^(重点|着重|多|更)?(突出|强调|写|聚焦)?(一下)?/, '');
    // 先说“突出X”再说“别写X”（或反过来）时，后说的为准
    if (neg) S.dirs = S.dirs.filter(d => !d.includes(neg[1]) || /^(别|不要|不写|去掉|别提)/.test(d));
    else if (pos) S.dirs = S.dirs.filter(d => !(/^(别|不要|不写|去掉|别提)/.test(d) && d.includes(pos)));
    if (!S.dirs.includes(p)) S.dirs.push(p);
  }
  return true;
}
function renderDirs() {
  const text = $('#src').value.trim();
  const box = $('#dirOn');
  if (!S.dirs.length) { box.innerHTML = '<span class="ok">当前方向：默认（自动找看点）</span>'; return; }
  const req = R.parseExtra(S.dirs.join('，'), text);
  box.innerHTML = '当前方向：' + S.dirs.map((d, i) => `<span class="t">${esc(d)}<b data-i="${i}" title="去掉这个方向">×</b></span>`).join('')
    + `<button class="ghost" id="dirClear" style="font-size:12px;padding:0 6px">清空</button>`
    + (req.applied.length ? `<span class="ok">→ 已理解为：${esc(req.applied.join('；'))}</span>` : '')
    + (req.unknown.length ? `<span class="ok">（${esc(req.unknown.join('、'))} 将交给模型理解）</span>` : '');
  box.querySelectorAll('b[data-i]').forEach(b => b.onclick = () => { S.dirs.splice(+b.dataset.i, 1); applyDirs(); });
  $('#dirClear').onclick = () => { S.dirs = []; applyDirs(); };
}
function applyDirs() { renderDirs(); if ($('#src').value.trim()) generate(false); else toast('方向已记下，粘贴资讯后点生成'); }
function sendDir() { const v = $('#dirInput').value; if (addDir(v)) { $('#dirInput').value = ''; applyDirs(); } }
$('#dirSend').onclick = sendDir;
$('#dirInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendDir(); } });
$('#dirQuick').innerHTML = '快捷：' + QUICK.map(q => `<span>${q}</span>`).join('');
$('#dirQuick').querySelectorAll('span').forEach(sp => sp.onclick = () => { addDir(sp.textContent); applyDirs(); });
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generate(false); });
$('#btnExport').onclick = () => {
  if (!S.items.length) return toast('暂无内容');
  copy(S.items.map(it => { const v = R.validate(it, vopt()); return `${v.main}\t${v.sub}`; }).join('\n'));
  toast('已复制（主标题⇥副标题，可直接粘贴到表格）');
};

// 设置
const PROVIDERS = {
  local: { base: 'http://localhost:11434/v1', model: 'qwen2.5:7b', hint: '免 Key：在本机运行 Ollama 并下载模型（终端执行 ollama pull qwen2.5:7b），API Key 留空即可' },
  deepseek: { base: 'https://api.deepseek.com/v1', model: 'deepseek-chat', hint: 'Key 申请：platform.deepseek.com → API keys，充值少量余额即可使用' },
  hunyuan: { base: 'https://api.hunyuan.cloud.tencent.com/v1', model: 'hunyuan-turbos-latest', hint: 'Key 申请：腾讯云控制台 → 腾讯混元大模型 → API KEY 管理' },
  qwen: { base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus', hint: 'Key 申请：阿里云百炼控制台 → API-KEY' },
  kimi: { base: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k', hint: 'Key 申请：platform.moonshot.cn → API Key 管理' },
  doubao: { base: 'https://ark.cn-beijing.volces.com/api/v3', model: '', hint: '火山方舟控制台创建 API Key；模型名填你创建的推理接入点 ID（ep-xxxx）' },
  openai: { base: 'https://api.openai.com/v1', model: 'gpt-4o-mini', hint: 'Key 申请：platform.openai.com（国内网络可能无法直连）' },
  custom: { base: '', model: '', hint: '任何兼容 OpenAI /chat/completions 的服务都可以，填完整接口地址（到 /v1 为止）' },
};
const dlg = $('#dlg');
function guessProvider(base) { return Object.keys(PROVIDERS).find(k => k !== 'custom' && base && PROVIDERS[k].base === base) || (base ? 'custom' : 'deepseek'); }
function applyProvider(k, keepFields) {
  const p = PROVIDERS[k]; $('#sHint').textContent = p.hint;
  if (!keepFields) { $('#sBase').value = p.base; $('#sModel').value = p.model; }
}
$('#sProvider').onchange = () => applyProvider($('#sProvider').value, false);
async function refreshStatus() {
  try {
    const r = await fetch('/api/status');
    if (!r.ok) throw new Error('no server');
    const j = await r.json();
    S.serverAvailable = true; S.serverLLM = !!j.llmReady; S.serverModel = j.model; S.serverBase = j.baseUrl; S.keyTail = j.keyTail;
  } catch (_) { S.serverAvailable = false; S.serverLLM = false; }
  updateMode();
}
// 直连模型（公开链接没有服务端，Key 存在浏览器里）
async function testDirect(base, key, model) {
  const t0 = Date.now();
  const r = await fetch(base.replace(/\/+$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}) },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: '回复两个字：成功' }], max_tokens: 8 }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || ('模型接口返回 ' + r.status));
  return Date.now() - t0;
}
$('#btnSettings').onclick = async () => {
  $('#sHalf').value = String(S.settings.half); $('#sTail').value = S.settings.countTail ? '1' : '0';
  await refreshStatus();
  if (!S.serverAvailable) {
    const prov = guessProvider(S.settings.base);
    $('#sProvider').value = prov; applyProvider(prov, !!S.settings.base);
    if (S.settings.base) { $('#sBase').value = S.settings.base; $('#sModel').value = S.settings.model || ''; }
    $('#sKey').value = S.settings.key || '';
    $('#sKey').placeholder = 'sk-...';
    $('#sNote').textContent = '这是公开链接：Key 只保存在你当前浏览器里，不会上传，换电脑或换浏览器需要重填。';
    $('#sState').textContent = browserLLM() ? `· 已接入 ${S.settings.model}` : '· 未接入';
    $('#sResult').textContent = ''; dlg.showModal(); return;
  }
  $('#sNote').textContent = 'Key 只保存在运行本工具的电脑上，不上传。';
  const prov = guessProvider(S.serverBase);
  $('#sProvider').value = prov; applyProvider(prov, !!S.serverBase);
  if (S.serverBase) { $('#sBase').value = S.serverBase; $('#sModel').value = S.serverModel || ''; }
  $('#sKey').value = ''; $('#sKey').placeholder = S.keyTail ? `已保存（尾号 ${S.keyTail}），留空则不修改` : 'sk-...';
  $('#sState').textContent = S.serverLLM ? `· 已接入 ${S.serverModel}` : '· 未接入';
  $('#sResult').textContent = '';
  dlg.showModal();
};
$('#sCancel').onclick = () => dlg.close();
$('#sSave').onclick = async () => {
  // 字数口径存浏览器
  S.settings = { ...S.settings, half: +$('#sHalf').value, countTail: $('#sTail').value === '1', base: '', key: '', model: '' };
  localStorage.setItem('push.settings', JSON.stringify(S.settings)); renderResults();
  const base = $('#sBase').value.trim(), key = $('#sKey').value.trim(), model = $('#sModel').value.trim();
  const out = $('#sResult');
  if (!base || !model || (!key && !S.keyTail && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(base))) { out.style.color = 'var(--err)'; out.textContent = '请填写 API Key、模型名和接口地址'; return; }
  const btn = $('#sSave'); btn.disabled = true; out.style.color = 'var(--sub)'; out.textContent = '保存中，正在测试连接…';
  try {
    if (!S.serverAvailable) {
      const ms = await testDirect(base, key, model);
      S.settings = { ...S.settings, base, key, model };
      localStorage.setItem('push.settings', JSON.stringify(S.settings));
      out.style.color = 'var(--ok)'; out.textContent = `✓ 连接成功（${ms} ms），已保存在本浏览器`;
      $('#sState').textContent = `· 已接入 ${model}`; updateMode(); toast('大模型已接入'); btn.disabled = false; return;
    }
    let r = await fetch('/api/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ baseUrl: base, apiKey: key, model }) });
    if (!r.ok) throw new Error((await r.json()).error || '保存失败');
    r = await fetch('/api/test', { method: 'POST' }); const j = await r.json();
    await refreshStatus();
    if (!r.ok) throw new Error(j.error);
    out.style.color = 'var(--ok)'; out.textContent = `✓ 连接成功（${j.ms} ms），之后生成都会走大模型`;
    $('#sState').textContent = `· 已接入 ${S.serverModel}`; toast('大模型已接入');
  } catch (e) {
    out.style.color = 'var(--err)';
    const msg = String(e.message || e);
    const tip = /401|auth|invalid.*key|Incorrect API key/i.test(msg) ? '（Key 不对或已失效）' : /404|model/i.test(msg) ? '（模型名或接口地址不对）' : /402|balance|quota|insufficient/i.test(msg) ? '（账户余额不足）' : /连不上/.test(msg) ? '（地址错误或网络不通）' : '';
    out.textContent = '✗ 测试失败' + tip + '：' + msg;
  } finally { btn.disabled = false; }
};
$('#sClearLLM').onclick = async () => {
  if (!confirm('断开大模型？断开后将无法生成 Push（会删除保存的 Key）')) return;
  if (!S.serverAvailable) {
    S.settings = { ...S.settings, base: '', key: '', model: '' };
    localStorage.setItem('push.settings', JSON.stringify(S.settings));
    $('#sState').textContent = '· 未接入'; $('#sResult').textContent = '已断开'; updateMode(); toast('已断开模型'); return;
  }
  await fetch('/api/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clear: true }) });
  await refreshStatus(); $('#sState').textContent = '· 未接入'; $('#sResult').textContent = '已断开'; toast('已断开模型');
};

function updateMode() {
  const m = $('#mode');
  if (S.serverLLM) { m.className = 'mode llm'; m.textContent = '大模型：' + (S.serverModel || ''); m.title = ''; }
  else if (browserLLM()) { m.className = 'mode llm'; m.textContent = '大模型：' + S.settings.model; }
  else if (!S.serverAvailable) { m.className = 'mode'; m.textContent = '未接入 · 点此填自己的 Key'; m.style.cursor = 'pointer'; m.onclick = () => $('#btnSettings').click(); }
  else { m.className = 'mode'; m.textContent = '未接入大模型 · 点此接入'; m.style.cursor = 'pointer'; m.onclick = () => $('#btnSettings').click(); }
}

// 启动
renderChips(); renderGuide(); renderHist(); updateDetect();
renderDirs();
refreshStatus();
})();
