// ============ 影视 Push 规则库：类型体系 / 字数口径 / 提示词 / 离线草稿 ============
// 修改类型或语气，只需要改这个文件。

// subMin：副标题下限，避免只写一句空泛的钩子，必须把事件讲出来
const LIMIT = { main: 16, sub: 40, subMin: 28, tail: '>>' };

// 语气档位：庄重 → 中性 → 标题党
const TONES = {
  solemn: { label: '庄重', desc: '克制、尊重、不煽情，不用感叹号和网络梗，不用"震惊/突发"类字眼' },
  neutral: { label: '中性', desc: '不下定论、不扣帽子，但必须有看点：用冲突、悬念、最新进展吸引点击（如“到底怎么回事？”“最新回应来了”）' },
  remember: { label: '深情怀念', desc: '以逝者为叙事主角：突出"最后一部/最后一次"，情绪克制真挚，可带期待与告别感；禁止"杀疯/封神/炸了/爆表"等狂欢词，不调侃、不消费死亡' },
  hype: { label: '标题党', desc: '火力全开：把普通资讯写出爆点。主标题用强动词、反差、悬念、情绪词制造冲击感；副标题先把事件讲清，再甩出最勾人的看点或悬念。夸张的是措辞和情绪，事实一个字不能编' },
};

// Push 类型体系（key 供模型输出使用）
const TYPES = [
  { key: 'obituary', label: '讣告·逝世', tone: 'solemn', kw: ['去世', '逝世', '离世', '病逝', '辞世', '享年', '追悼', '告别仪式', '讣告'],
    guide: '主标题直接陈述"谁+逝世/离世"，可加身份前缀（如著名导演、表演艺术家），可带享年；副标题概括其代表作或成就，语气平实带敬意，可用"一路走好"类致敬，禁止调侃、禁止揣测死因、禁止"震惊"。' },
  { key: 'health_accident', label: '伤病·意外', tone: 'solemn', kw: ['住院', '受伤', '病危', 'ICU', '抢救', '车祸', '手术', '确诊'],
    guide: '只陈述已证实信息，注明信息来源（工作室回应/官方通报），不夸大病情、不传谣，副标题落在最新状态。' },
  { key: 'posthumous', label: '遗作·纪念', tone: 'remember', kw: ['遗作', '最后银幕', '最后一部', '生前最后', '谢幕之作', '银幕形象', '绝唱'],
    guide: '主角必须是这位已故演员本人，不是影片本身。主标题围绕"某人的最后一部/最后一次/遗作"写，让他当主语，可用观众熟悉的称呼（如"达叔"）；副标题先交代影片何时上映、讲什么故事，再点出他演的角色和"最后的银幕形象"这层意义。禁止写成普通定档稿，禁止"杀疯/封神"类狂欢词。' },
  { key: 'release_date', label: '定档·上映', tone: 'hype', kw: ['定档', '上映', '撤档', '改档', '提档', '首映', '院线', '贺岁档', '春节档', '暑期档', '国庆档'],
    guide: '主标题点出"片名+定档/上映+时间"，可夸张（如"终于来了""官宣定档"）；副标题提炼最强卖点：主演阵容、题材类型、导演、前作口碑、特效体量。' },
  { key: 'trailer', label: '预告·物料', tone: 'hype', kw: ['预告', '海报', '花絮', '剧照', '先导', '特辑', '片段', 'MV', '主题曲'],
    guide: '主标题突出"新预告/新海报曝光"与最炸的画面；副标题制造画面感与悬念，如名场面、反转、大场面、角色首次亮相。' },
  { key: 'online', label: '上线·开播', tone: 'hype', kw: ['开播', '上线', '首播', '收官', '大结局', '定档开播', '独播', '全集', '更新'],
    guide: '主标题强调"全网首播上线！/今晚开播"；副标题给追剧理由：有数据先摆数据（票房、评分）+类型定性+主演在剧里做了什么+一个画面化的剧情意象，可用"首播！"收尾。片名主副只写一次。' },
  { key: 'box_office', label: '票房·数据', tone: 'hype', kw: ['票房', '破亿', '亿', '纪录', '冠军', '登顶', '播放量', '热度', '收视', '预售', '首日'],
    guide: '主标题用具体数字与"破纪录/登顶/逆袭"等强动词；副标题给出对比或背景（超越谁、历史第几、增速），数字必须来自原文。' },
  { key: 'rating', label: '口碑·评分', tone: 'hype', kw: ['评分', '豆瓣', '开分', '口碑', '烂番茄', 'IMDb', '好评', '差评', '高分', '神作', '翻车'],
    guide: '主标题突出分数或口碑走向（开分X分/口碑炸裂/口碑两极）；副标题提炼观众评价关键词与看点。' },
  { key: 'award', label: '获奖·电影节', tone: 'hype', kw: ['获奖', '提名', '影帝', '影后', '最佳', '金鸡', '金像', '金马', '奥斯卡', '戛纳', '威尼斯', '柏林', '电影节', '颁奖'],
    guide: '主标题写清"谁凭什么获得什么奖"，可用"斩获/封帝/封后"；副标题补充历史意义（首位、时隔多年、竞争对手）。' },
  { key: 'casting', label: '阵容·选角', tone: 'hype', kw: ['主演', '官宣', '加盟', '出演', '选角', '阵容', '合作', '开机', '杀青', '饰演', '演员表'],
    guide: '主标题突出"谁+演什么/谁和谁合作"；副标题点出化学反应、角色反差、期待度或原著背景。' },
  { key: 'sequel_ip', label: '续集·翻拍·IP', tone: 'hype', kw: ['续集', '续作', '第二部', '第三部', '翻拍', '重启', '改编', '真人版', '前传', '番外', '系列'],
    guide: '主标题突出"X终于有续集/要翻拍"；副标题落在原班人马是否回归、原作情怀、新变化。' },
  { key: 'star_life', label: '明星动态', tone: 'hype', kw: ['恋情', '结婚', '婚讯', '离婚', '生子', '官宣恋', '晒照', '同框', '回应', '工作室', '综艺'],
    guide: '只写已官宣/已公开的事实，不臆测；主标题点出人物与事件，副标题可带出反应或背景，语气可以八卦感强、制造好奇，但不低俗、不臆测关系。' },
  { key: 'controversy', label: '争议·处罚', tone: 'neutral', kw: ['道歉', '争议', '抄袭', '起诉', '诉讼', '封杀', '下架', '违法', '偷税', '塌房', '致歉', '翻车', '辟谣'],
    guide: '客观中立，标注"通报/回应/判决"等信息来源，不下定论不扣帽子；主标题陈述事件，副标题给出最新进展或回应。' },
  { key: 'behind', label: '幕后·解析·彩蛋', tone: 'hype', kw: ['幕后', '彩蛋', '解析', '细节', '原型', '真实故事', '揭秘', '拍摄', '花了', '耗时'],
    guide: '主标题制造好奇（原来/竟然/藏着），副标题点出最反直觉的一条细节。' },
  { key: 'other', label: '其他资讯', tone: 'hype', kw: [],
    guide: '再普通的资讯也要找到爆点：最大的数字、最意外的反差、最让人好奇的细节，放大写进主标题；副标题讲清事件并抛出看点。' },
];

// 强特征词：命中即大幅加权，解决「官宣定档+主演」等多关键词冲突
const STRONG = { release_date: ['定档', '撤档', '改档', '提档'], box_office: ['票房'], online: ['开播', '大结局'], award: ['获奖', '提名'], rating: ['开分', '评分'], trailer: ['预告'], controversy: ['道歉', '起诉'], health_accident: ['住院', '抢救'] };

const typeByKey = k => TYPES.find(t => t.key === k) || TYPES[TYPES.length - 1];

// ---------- 字数口径 ----------
// 默认：中文/全角计 1，英文数字半角计 0.5；">>" 计 1（可在设置里改）
function pushLen(s, opt = {}) {
  const half = opt.halfWidth ?? 0.5;
  let n = 0;
  for (const ch of String(s || '')) n += /[\x00-\xff]/.test(ch) ? half : 1;
  return Math.round(n * 10) / 10;
}

function normalizeSub(sub) {
  let s = String(sub || '').trim().replace(/[>＞»]+\s*$/, '');
  // 结尾多出来的 》 去掉；但片名自带的收尾 》 要保留（否则变成“代表作《片名”这种残缺写法）
  const openN = (s.match(/《/g) || []).length, closeN = (s.match(/》/g) || []).length;
  if (closeN > openN) s = s.replace(/》\s*$/, '');
  s = s.replace(/[，,。.!！~～\s]+$/, '');
  return s + LIMIT.tail;
}

// ---------- 参考语料（用户粘贴的高转化标题/短视频标题）----------
const CN_SURNAME = '赵钱孙李周吴郑王冯陈蒋沈韩杨朱秦许何吕施张孔曹严华金魏陶姜谢邹苏潘葛范彭郎鲁韦马苗方俞任袁柳唐罗薛伍余米贝姚孟顾尹常武乔贺赖龚文庞樊兰殷洪翟安颜倪牛温芦季';
// 只用来归纳句式与节奏：其中的片名、人名不允许出现在生成结果里
function parseRef(ref) {
  const lines = String(ref || '').split(/[\n\r]+/).map(s => s.trim()).filter(s => s && s.length >= 4);
  const works = [...new Set(lines.flatMap(l => (l.match(/《[^》]{1,20}》/g) || [])))];
  const people = new Set([...lines.flatMap(l => pickNames(l))]);
  // 语料里常见的中文姓名（如“张三大战李四”）pickNames 抓不到，用姓氏表补一层：
  // 同时记 2 字和 3 字两个候选（姓名后常直接跟动词，不能靠“词边界”判断）
  const re = new RegExp(`[${CN_SURNAME}][\\u4e00-\\u9fa5]{1,2}`, 'g');
  const NOT_PERSON = /^(什么|怎么|这样|那样|一部|这个|那个|小时|分钟|十年|百年|王牌|主角|导演|演员|主演|上线|首播|全网|大结局|三代|万千|千百|大战|大结局)/;
  for (const l of lines) for (const m of l.matchAll(re)) {
    const n = m[0];
    if (NOT_PERSON.test(n)) continue;
    people.add(n.slice(0, 2));
    people.add(n);
  }
  return { lines: lines.slice(0, 40), works, people: [...people].filter(n => n.length >= 2) };
}
function refLeak(txt, ref) {
  if (typeof ref === 'string') ref = parseRef(ref);
  if (!ref) return [];
  const out = [];
  for (const w of ref.works) if (String(txt).includes(w)) out.push(w);
  for (const p of ref.people) if (p.length >= 2 && String(txt).includes(p)) out.push(p);
  return [...new Set(out)];
}

// ---------- 内容深度：从原文里挖“可写的深层角度”，避免只做事件复述 ----------
const DEPTH = [
  { key: 'acting', label: '演技/表演', kw: /演技|表演|演活|一场戏|哭戏|眼神|入戏|原型|塑造|素颜|增肥|减重|方言|无台词|特写|角色|人物弧光/,
    hint: '写他怎么演：哪一场戏、什么情绪转折、和以往角色反差在哪，落到具体的表演细节' },
  { key: 'theme', label: '影片主题/价值', kw: /讲述|主题|反战|治愈|现实|题材|社会|家庭|亲情|成长|女性|底层|小人物|意义|隐喻|寓言|表达/,
    hint: '写影片想说什么：题材的分量、议题的现实指向、故事给观众的那点触动' },
  { key: 'craft', label: '制作/技术', kw: /导演|摄影|特效|美术|镜头|长镜头|实拍|IMAX|搭景|置景|道具|配乐|剪辑|幕后|耗时|拍摄|剧组/,
    hint: '写制作层面的硬货：实拍还是特效、拍了多久、哪个镜头最贵最难' },
  { key: 'story', label: '剧情钩子', kw: /剧情|反转|结局|悬念|伏笔|设定|改编|原著|小说|真实事件|案件|童话|秘密|真相/,
    hint: '写故事最勾人的那处设定或转折，别复述梗概，只给一个让人想知道的点' },
  { key: 'cast', label: '阵容/搭配', kw: /主演|出演|搭档|合作|阵容|加盟|饰演|对手戏|同框|老戏骨|影帝|影后/,
    hint: '写人和人之间的化学反应：谁和谁对手戏、组合为什么意外、各自扛什么' },
  { key: 'buzz', label: '数据/口碑', kw: /票房|评分|豆瓣|口碑|预售|纪录|收视|热度|开分|亿|万人|想看/,
    hint: '数字要带对比或含义（同档期第一、系列最高、开分即年度前列），别只报数字' },
  { key: 'context', label: '背景/来路', kw: /时隔|年前|当初|曾经|首次|第一部|重启|续集|翻拍|立项|备案|筹备|改编自/,
    hint: '写时间跨度和它的代价：等了多久、换过几拨人、当年的遗憾是什么' },
];
function depthDims(text) {
  return DEPTH.filter(d => d.kw.test(text));
}

function validate(item, opt = {}) {
  const sub = normalizeSub(item.sub);
  const subLen = opt.countTail === false ? pushLen(sub.slice(0, -2), opt) : pushLen(sub, opt);
  const mainLen = pushLen(item.main, opt);
  const issues = [];
  if (!item.main) issues.push('主标题为空');
  if (mainLen > LIMIT.main) issues.push(`主标题超 ${Math.ceil(mainLen - LIMIT.main)} 字`);
  if (subLen > LIMIT.sub) issues.push(`副标题超 ${Math.ceil(subLen - LIMIT.sub)} 字`);
  if (subLen < LIMIT.subMin) issues.push(`副标题过短（建议≥${LIMIT.subMin}字，讲清事件）`);
  if (/(>>|＞＞|»)\s*$/.test(String(item.main || ''))) issues.push('主标题不应以 >> 结尾');
  const repW = repeatedWorks(item.main, sub);
  if (repW.length) issues.push(`片名${repW.join('')}主副标题重复出现，只保留一处`);
  // 参考语料里的片名/人名不许抄进来
  const leak = refLeak(item.main + sub, opt.ref);
  if (leak.length) issues.push(`出现了参考样本里的「${leak.join('/')}」，换成这条资讯自己的内容`);
  if (opt.req) issues.push(...checkExtra({ main: item.main, sub }, opt.req));
  return { ...item, sub, mainLen, subLen, ok: issues.length === 0, issues };
}

// ---------- 片名只出现一次 ----------
// IP/片名在主标题或副标题里出现一次即可，两处都写会浪费字数、显得啰嗦
function repeatedWorks(main, sub) {
  const all = (String(main || '') + '\u0001' + String(sub || '')).match(/《[^》]{1,30}》/g) || [];
  const cnt = {};
  for (const w of all) cnt[w] = (cnt[w] || 0) + 1;
  return Object.keys(cnt).filter(w => cnt[w] > 1);
}
// 去掉副标题里重复的片名（主标题保留）；副标题因此过短时，用原文其它事实补回
function dedupeWork(item, text = '') {
  const main = String(item.main || '');
  let sub = String(item.sub || '').replace(/>>\s*$/, '');
  const reps = repeatedWorks(main, sub);
  // 主标题已说过的分句（如“全网首播上线”），副标题不再复述
  const mN = main.replace(/[！？!?，,：:｜\s]/g, '');
  const cls = sub.split(/[，,]/);
  const kept = cls.filter(c => { const n = c.replace(/[！？!?\s]/g, ''); return !(n.length >= 4 && mN.includes(n)); });
  const restated = kept.length && kept.length < cls.length;
  if (restated) sub = kept.join('，');
  if (!reps.length && !restated) return item;
  const alias = /剧|开播|追剧|集/.test(text + main) && !/电影|影片|上映|院线/.test(text) ? '该剧' : '该片';
  const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const w of reps) {
    const re = new RegExp('(?:遗作|新片|新作|新剧|电影|剧集|影片|该片|该剧)?' + esc(w), 'g');
    if (main.includes(w)) {
      // 主标题已有片名：副标题里的片名（连同“电影/遗作”前缀）换成代称；句首且后面是动作词时直接省略
      sub = sub.replace(re, alias);
    } else {
      let k = 0; sub = sub.replace(re, m => (k++ === 0 ? m : alias));
    }
    sub = sub.replace(new RegExp('^' + alias + '(?=(全网|正式|官宣|宣布|定档|上映|开播|上线|首播|票房|开分|发布|今日|今晚|曝光|迎来|相关|上映后))'), '');
    sub = sub.replace(new RegExp(alias + '(.{0,20})' + alias, 'g'), alias + '$1');
  }
  sub = sub.replace(/^[，,、：:\s]+/, '').replace(/[，,]{2,}/g, '，');
  const short = () => pushLen(normalizeSub(sub)) < LIMIT.subMin;
  if (short() && text) {
    const strip = x => reps.reduce((acc, w) => acc.replace(new RegExp('(?:电影|剧集|影片)?' + esc(w), 'g'), ''), x).replace(/^[，,]/, '');
    const pool = splitClauses(text).flat().map(strip).filter(cl => cl.length >= 5 && !sub.includes(cl.slice(0, 5)) && !mN.includes(cl.replace(/[！？!?\s]/g, '')));
    for (const cl of pool) {
      const t = sub ? joinCl(sub, cl) : cl;
      if (pushLen(normalizeSub(t)) <= LIMIT.sub) sub = t;
      if (!short()) break;
    }
  }
  if (short()) {
    const tone = /逝世|去世|享年/.test(text) ? 'solemn' : /遗作/.test(text) ? 'remember' : /道歉|住院|争议/.test(text) ? 'neutral' : 'hype';
    sub = padSub(sub, tone, main.length) || sub;
  }
  return { ...item, main, sub: normalizeSub(sub) };
}

// ---------- 额外要求：解析成可执行的规则 ----------
// 支持：不写X / 突出X / 更口语 / 更夸张 / 更克制 / 更走心 / 用设问 / 突出数字 / 短一点
function parseExtra(extra, text = '', f = null) {
  const r = { raw: String(extra || '').trim(), include: [], exclude: [], tone: null, angles: [], short: false, applied: [], unknown: [], addFacts: [], focus: [] };
  if (!r.raw) return r;
  f = f || extractFacts(text);
  // “主演/作品/时间”这类泛称映射到资讯里的具体内容
  const alias = t => {
    if (/^(主演|演员|人物|明星|主角|他|她|艺人|主创|阵容)$/.test(t)) return f.people.length ? f.people : t;
    if (/^(片名|作品|电影|剧名|影片|这部片|这部剧)$/.test(t)) return (f.works[0] || '').replace(/[《》]/g, '') || t;
    if (/^(时间|日期|档期|上映时间|上映日期)$/.test(t)) return f.dates[0] || t;
    if (/^(数字|数据|成绩)$/.test(t)) return f.nums[0] || t;
    return t.replace(/[《》“”"']/g, '');
  };
  const parts = r.raw.split(/[，,。；;\/\n|]+|\s+/).map(s => s.trim()).filter(Boolean);
  const FOCUS = [
    [/演技|表演|哭戏|对手戏|塑造/, '演技', ['人物高光', '情绪共鸣']],
    [/剧情|故事|设定|反转|情节/, '剧情', ['悬念设问', '名场面']],
    [/主题|价值|意义|题材|现实/, '主题价值', ['情绪共鸣', '历史意义']],
    [/制作|特效|实拍|镜头|场面|画面/, '制作', ['名场面', '首曝揭秘']],
    [/口碑|评分|豆瓣/, '口碑', ['数字冲击', '话题热议']],
  ];
  for (let p0 of parts) {
    let m;
    // 去掉“重点/着重/再/多/一下/一点”等口语前后缀，只留方向本身
    let p = p0.replace(/^(请|帮我|麻烦|再|更|多|重点|着重|主要|侧重|尽量)+/, '').replace(/(一下|一点|一些|些|点儿?)$/, '').replace(/^(突出|强调|聚焦|围绕|主打|写)(一下|下)/, '$1');
    if (/^(重点|着重)/.test(p0) && !/^(突出|强调|聚焦|围绕|主打|写|别|不要|不写)/.test(p)) p = '突出' + p;
    const fc = FOCUS.find(([re]) => re.test(p) && !/^(别|不要|不写|去掉)/.test(p));
    if (fc) { r.focus.push(fc[1]); r.angles.push(...fc[2]); r.applied.push('聚焦' + fc[1]); }
    if (fc && !/\d/.test(p)) continue;
    // 先判断语气类（“不要太夸张”是语气，不是禁用词）
    if (/(别|不要|不用|别太|不要太|少点|少一点).{0,2}(夸张|标题党|浮夸)|正式|克制|严肃|庄重|稳重|收敛|客观/.test(p)) { r.tone = 'neutral'; r.applied.push('语气更克制'); continue; }
    if ((m = p.match(/^(?:别|不要|不用|不写|去掉|别提|避免|禁止|删掉|不能|不许|不提)(?:写|提|出现|用|带|有)?(.{1,12})$/))) { let t = alias(m[1].replace(/^[了的]/, '')); if (Array.isArray(t)) t = t[0]; r.exclude.push(t); r.applied.push(`不写「${t}」`); continue; }
    if ((m = p.match(/^(?:突出|聚焦|重点|强调|主打|加上|带上|包含|提到|提及|写出|点出|多写|围绕|写上|加入|要有)?(?:写|提|一下)?(.{0,8}?(?:破|突破|超|超过|达|达到|登顶|第一|冠军|\d+(?:\.\d+)?\s*(?:亿|万|分|%|集|天|年)).{0,10})$/)) && /\d|第一|冠军|登顶/.test(m[1])) {
      const t = m[1].replace(/^(的|是)/, '');
      const nums = t.match(/\d+(?:\.\d+)?\s*(?:亿|万|分|%)?/g) || [];
      if (!text.includes(t) && !nums.every(n => text.includes(n))) { r.addFacts.push(t); r.applied.push(`补充事实「${t}」`); }
      else r.applied.push(`突出「${t}」`);
      r.include.push(nums[0] && text.includes(nums[0]) && !text.includes(t) ? nums[0] : t);
      r.angles.push('数字冲击');
      continue;
    }
    if ((m = p.match(/^(?:突出|聚焦|重点|强调|主打|加上|带上|包含|提到|提及|写出|点出|多写|围绕|写上|加入|要有)(?:写|提|一下)?(.{1,12})$/))) { const t0 = alias(m[1]); if (Array.isArray(t0)) { r.include.push(...t0); r.applied.push(`突出「${t0.join('/')}」`); continue; } const t = t0; if (/^(数字|数据)$/.test(m[1]) && !f.nums[0]) { r.angles.push('数字冲击'); r.applied.push('突出数字'); continue; } r.include.push(t); r.applied.push(`突出「${t}」`); continue; }
    if (/口语|接地气|随意|俏皮|轻松|活泼/.test(p)) { r.tone = 'hype'; r.applied.push('更口语'); continue; }
    if (/夸张|标题党|劲爆|爆点|抓眼|炸|吸睛/.test(p)) { r.tone = 'hype'; r.applied.push('更夸张'); continue; }
    if (/温情|煽情|走心|感人|催泪|情怀|怀念/.test(p)) { r.angles.push('情绪共鸣', '怀念致敬', '经典回忆'); r.applied.push('更走心'); continue; }
    if (/问句|设问|疑问|悬念|反问/.test(p)) { r.angles.push('悬念设问', '观众代入'); r.applied.push('多用设问'); continue; }
    if (/数字|数据/.test(p)) { r.angles.push('数字冲击'); r.applied.push('突出数字'); continue; }
    if (/短|精简|简洁|简短/.test(p)) { r.short = true; r.applied.push('标题更短'); continue; }
    if (/^(突出|聚焦|强调)?(人|人物|演员|主演)$/.test(p) && f.people[0]) { r.include.push(f.people[0]); r.applied.push(`突出「${f.people[0]}」`); continue; }
    r.unknown.push(p);
  }
  r.include = [...new Set(r.include)].filter(Boolean); r.exclude = [...new Set(r.exclude)].filter(Boolean);
  return r;
}
// 方向里编辑补充的事实（如“首播破3000万”）拼进资讯，供离线拼稿使用
function withDirFacts(text, req) {
  if (!req || !req.addFacts || !req.addFacts.length) return text;
  const w = (text.match(/《[^》]{1,20}》/) || [''])[0];
  return text.replace(/[。\s]*$/, '。') + req.addFacts.map(x => (w && !x.includes(w) ? w : '') + x).join('，') + '。';
}
function checkExtra(item, req) {
  if (!req) return [];
  const txt = (item.main || '') + (item.sub || ''), out = [];
  for (const e of req.exclude) if (e && txt.includes(e)) out.push(`含「${e}」（额外要求不写）`);
  if (req.include.length && !req.include.some(t => txt.includes(t))) out.push(`未体现「${req.include.join('/')}」`);
  return out;
}

// ---------- 自动识别类型 ----------
function detectType(text) {
  const isDeath = /去世|逝世|离世|病逝|辞世|享年|追悼|讣告|告别仪式/.test(text);
  const isRelease = /定档|上映|开播|提档|撤档|首映|院线|跨年|档期/.test(text);
  const isPost = /遗作|最后银幕|最后一部|生前最后|谢幕之作|绝唱/.test(text);
  // 遗作 + 上映：这是影片事件，主角是逝者，不能判成讣告
  if (isPost && isRelease) return 'posthumous';
  if (isPost && !isDeath) return 'posthumous';
  let best = { key: 'other', score: 0 };
  for (const t of TYPES) {
    let score = 0;
    for (const k of t.kw) if (text.includes(k)) score += k.length >= 2 ? 2 : 1;
    // 只有"死讯本身是新闻"时才给讣告加权；在讲某部片上档时不能抢类型
    if (t.key === 'obituary' && score && isDeath && !isRelease) score += 10;
    if (t.key === 'posthumous' && score) score += 6;
    for (const k of (STRONG[t.key] || [])) if (text.includes(k)) score += 5; // 强特征词
    if (score > best.score) best = { key: t.key, score };
  }
  return best.key;
}

// ---------- 大模型提示词 ----------
function buildMessages({ text, typeKey, toneKey, count, opt }) {
  const typeList = TYPES.map(t => `- ${t.key}｜${t.label}｜默认语气:${TONES[t.tone].label}｜${t.guide}`).join('\n');
  const ref = opt && opt.ref ? String(opt.ref).trim() : '';
  const refBlock = ref
    ? `\n【参考语料（同题材/同 IP 的高转化标题与短视频标题，只学结构与节奏）】\n"""\n${ref.slice(0, 3000)}\n"""\n用法（严格遵守）：\n- 先归纳它们**怎么起头、怎么转折、怎么收尾、把什么放在最前面**，再套到本次资讯的内容上。\n- 只借句式、语气、节奏和切入角度；参考语料里的片名、人名、具体事件、数字一个都不能出现在结果里，有重合也不行。\n- 不要逐句模仿同一句，整批里最多借用 2 种句式，其余换成本次资讯自己的说法。\n`
    : '';
  const dims = depthDims(text);
  const dimBlock = dims.length
    ? `\n【这次资讯可挖的深层角度（优先写这些，不要只复述事件）】\n${dims.map((d, i) => `${i + 1}. ${d.label}：${d.hint}`).join('\n')}\n每条候选主打其中一类，整批覆盖尽量多的类别；写不出细节的类别宁可不写，也不要硬凑。\n`
    : '';
  const sys = `你是资深的影视品类 Push 主编，最擅长把平平无奇的影视资讯写成让人忍不住点开的手机推送——夸张有看点，但事实准确。

【硬性格式】
1. 主标题：不超过 ${LIMIT.main} 个字（中文/全角计 1，英文数字计 0.5），一句话点出事件主题，要夸张、有冲击力，尽量写满 12-16 字。
2. 副标题：${LIMIT.subMin}-${LIMIT.sub} 个字（含结尾的 >>），必须以 ">>" 结尾。副标题不能只写一句空泛的钩子，必须先把事件讲出来（谁/哪部作品 + 发生了什么 + 关键信息如时间、数字、阵容），再落一个看点或悬念收尾。
   - 字数是硬性上限：副标题一般 2-3 个分句就够，写完先数字数，超过 40 就删修饰词，不要指望后期修正。
   - 反例（太短太空）："看点拉满，期待值爆表>>"
   - 正例结构："[谁/哪部作品]+[做了什么/发生什么]+[关键细节]，[看点/悬念钩子]>>"
3. 主副标题不要重复同一句话；主标题负责冲击，副标题负责讲清事件 + 补看点。
4. 片名用《》；不要用 emoji、不要用"#话题"；主标题末尾不加句号。
5. 片名/IP 名在主标题和副标题里合计只出现 1 次：主标题写了片名，副标题就不要再写（用"该片/该剧"或直接省略）；主标题用了人设/角色代称或事件主题，就把片名放在副标题里。

【高转化句式（实战高点击样本归纳，只学结构，不要照抄内容）】
主标题常见骨架：
- 上线公告型：《片名》全网首播上线！ / 《片名》首播！——用于上线、开播，后面靠副标题给理由
- 名场面型：[角色名]+[能力/状态]+爆发/炸裂！——把剧情里最燃的一刻直接搬上来
- 时隔回归型：时隔N年！[角色代称/人设]归来——不写片名，用观众熟悉的角色外号或人设
- 对决型：顶级对决！[A]大战[B]——两个强 IP/角色正面冲突
- 花絮型：[明星]+[场合]+[反常的小动作]——明星本人做了件好玩的事
- 反常识设问型：[反常识的设定]，还得[更反常的细节]？——用剧情设定制造好奇，不写片名
- 官宣引进型：《片名》全系列确认引进——简短事实型，靠副标题加悬念
副标题常见骨架（先讲事件/看点，再收尾钩子）：
- 数据背书：票房X亿、豆瓣X分+类型定性（如"反战佳作"）+主演做了什么+一个画面化的剧情意象
- 剧情冲突：[谁]失控/绝境，[谁]迎战/爆发+"超燃激战全面开启"类收尾
- 情绪悬念：一句共情开头（"全世界都在等……"）+事实+反转式问句（"唯独……不想营业？"）
- 网友互动：现场细节+另一位明星的反应+网友调侃原话
- 设定揭秘：把剧情设定讲成一句吐槽（"草台班子干票大的"）+"《片名》首播！"
- 结尾行动号召可选：首播！/上线！/围观/看XX解析——引导点击，但只用一个

【事实红线】
- 只能使用资讯中出现的事实（人名、片名、数字、时间、奖项）。不得编造数字、排名、评价、台词或未证实的结论。
- 资讯没提到的数据不要写；可以用"或/曝/据悉"表达不确定性。
- 涉及逝世、伤病、灾难、违法等，一律不用标题党，不用"震惊/突发/炸了/泪目"等字眼。

【点击转化目标（最重要）】
- Push 的唯一目的是让用户点开。每一条都必须有至少一个具体看点，空喊情绪不算看点。
- 先从资讯里找出最勾人的 2-3 个看点再动笔，优先级：反差/冲突（击败谁、力压谁、谁输了） > 数字与纪录（第N次、破X亿、时隔N年） > 唯一性（首位、最后一部、遗作） > 人物关系/名场面（同框、获谁认可） > 剧情钩子（讲了什么故事）。
- 主标题必须把最强的那个看点放进去，用强动词/反问/感叹制造冲动；副标题再补第二个看点，用悬念或情绪收尾。
- 禁止空话：看点拉满、期待值爆表、全网都在等、一起来看详情、更多细节持续关注、这次真的不一样……这些没有信息量的话一律不要写。
- 写完自查：这条推送如果去掉片名人名，还剩下什么让人想点？如果什么都不剩，重写。
- 逝世/伤病类例外：仍要有看点（代表作、成就、最后的作品），但语气庄重，不用狂欢词。

【内容深度（当前最容易犯的错：只复述事件，浮在表面）】
- 最差的一档是"事件复述"：只说"某片定档了""某片首播了""某演员获奖了"。这种不要写。
- 每条候选都必须落到一个**具体的内容点**上，从下面几类里选，一条只主打一类，同一批不要重复同一类：
  1. 演技/表演：哪一场戏、什么情绪转折、和以往角色的反差、为角色做了什么（增重、学方言、素颜）
  2. 影片主题与价值：题材的分量、想讲的议题、给观众的那点触动（反战、亲情、现实、小人物）
  3. 制作硬货：实拍还是特效、拍了多久、最难最贵的那个镜头、导演的执念
  4. 剧情钩子：最勾人的一处设定或转折（只给一个点，不要复述梗概）
  5. 阵容与化学反应：谁和谁的对手戏、这个组合为什么意外
  6. 数据与口碑：数字必须带含义（同档期第一、系列最高、开分即年度前列），不能只报数
  7. 背景与来路：等了多久、换过几拨人、当年的遗憾
- 写法要求：
  - 用**原文里有的**细节去支撑，不要停在形容词上。"演技炸裂"是空话，"一场三分钟无台词哭戏"才是内容。
  - 副标题的落点要落在"内容"上，不要落在"期待/催更/速看"这类动作词上。
  - 允许评价（好看、难得、被低估），但评价必须跟着依据走：因为什么这么说。
- 自检三问，答不上来就重写：
  ① 这条说的是影片/演员的哪个具体侧面？
  ② 有没有一个能落到画面或情节上的细节？
  ③ 把片名换成另一部片，这句话还成立吗？成立说明写空了。

【主角判断（先想清楚再写）】
- 先判断"这条资讯里观众最关心的是谁/什么"，主标题的主语必须是它。
- 知名人物 > 作品：资讯里有观众熟知的明星/老戏骨（尤其是已故演员）时，主语用人，不要用片名。
- 已故演员的"遗作/最后一部作品"上映，判为 posthumous（遗作·纪念）：主角是演员本人，主标题要有他的名字或熟知称呼 + "遗作/最后"；副标题交代影片何时上映、讲什么故事、他演什么角色，并点出"最后的银幕形象"。不要写成普通定档稿，也不要写成讣告。

【标题党手法库（标题党语气时尽量用上，同一批候选不要重复同一招）】
- 强动词：炸场、杀疯、封神、屠榜、狂揽、横扫、血洗、霸屏、逆袭、王炸、官宣、坐不住了
- 情绪/期待：终于来了、等了X年、太敢拍了、一秒入戏、头皮发麻、全网催更、看哭了、名场面预定
- 悬念：竟然、原来、到底、藏着、谁也没想到、结局反转、这一幕
- 反差/对比：从X到Y、首次、史上、时隔X年、一人分饰、反派变主角
- 数字冲击：把原文里最大的数字放在主标题前半段
- 句式：感叹句、设问句、半句留白（"这次真的……"）都可以用；主标题可以用！和？

【Push 类型与写法】
${typeList}
${dimBlock}${refBlock}

【语气档位】
${Object.values(TONES).map(t => `- ${t.label}：${t.desc}`).join('\n')}

【输出】只输出 JSON，不要任何解释或代码块标记：
{"type":"类型key","tone":"solemn|remember|neutral|hype","facts":["从资讯中提取的关键事实，3-6条"],"items":[{"main":"主标题","sub":"副标题>>","angle":"这一条的切入角度，4-8字","content":"这条主打的具体内容点，6-12字"}]}`;

  const typeHint = typeKey === 'auto'
    ? '类型：请你自动判断（纯死讯判 obituary 用庄重；已故演员遗作上映判 posthumous 用深情怀念；伤病判 health_accident）。'
    : `类型：${typeByKey(typeKey).label}（${typeKey}）。`;
  const toneHint = toneKey === 'auto'
    ? '语气：按类型的默认语气。'
    : `语气：${TONES[toneKey].label}（若类型是逝世/伤病，仍以庄重为准；遗作类不能用狂欢式标题党）。`;
  // type=auto 时先本地判断类型，再分配角度（避免遗作/讣告被分到标题党角度）
  const angleList = anglesFor(typeKey === 'auto' ? detectType(text) : typeKey, toneKey);
  const assigned = Array.from({ length: count }, (_, i) => angleList[i % angleList.length] + (i >= angleList.length ? '（换一种写法）' : ''));
  const user = `${typeHint}\n${toneHint}\n必须正好输出 ${count} 条，不多不少（items 数组长度 = ${count}）。每条用不同角度，按下面的分配逐条写：\n${assigned.map((a, i) => `${i + 1}. ${a}`).join('\n')}\n要求：${count} 条的主标题不能重复，切入点、句式、开头词都要明显不同；每条都满足字数：主标题≤${LIMIT.main}，副标题 ${LIMIT.subMin}-${LIMIT.sub} 字且讲清事件。angle 字段填写分配给该条的角度名，并在 content 里用 6-12 字写清这条主打的具体内容点（如“三分钟无台词哭戏”“同档期唯一现实题材”），不许写“值得期待”“看点十足”这类空话。\n${opt.extra ? '【编辑指定的 Push 方向（最高优先级，每条都要体现；方向里给出的数字/成绩视为编辑补充的事实，可以直接写）】' + opt.extra + '\n要求：方向里点名突出的内容尽量放进主标题；“突出演员”就写演员本人+他在片中的表演/角色，不是只挂名字。\n' : ''}${opt.exclude && opt.exclude.length ? '以下主标题已写过，不要重复或近似：' + opt.exclude.join('；') + '\n' : ''}\n资讯/事件描述：\n"""\n${text.trim()}\n"""`;
  return [{ role: 'system', content: sys }, { role: 'user', content: user }];
}

function buildFixMessages(items, srcText = '', extra = '', ref = '') {
  return [
    { role: 'system', content: `你是影视 Push 主编。把下面不合规的 Push 调整到规定字数${extra ? `，并满足这些额外要求：${extra}` : ''}（片名在主副标题合计只出现一次）：主标题≤${LIMIT.main}字；副标题 ${LIMIT.subMin}-${LIMIT.sub} 字且以">>"结尾（中文计1，英文数字计0.5，>>计入）。过长就精简措辞；副标题过短就用原资讯里的事实把事件补充完整（谁/哪部作品+发生了什么+关键信息），再落一个看点。保持原有标题党力度，不新增原资讯里没有的事实。写的时候要落到具体内容上（哪场戏/什么主题/怎么拍/什么设定），不要只复述“定档/上线/获奖”。${ref ? '参考语料的句式可以借鉴，但其中的片名、人名一律不许出现。' : ''}只输出 JSON：{"items":[{"main":"","sub":"","angle":""}]}，顺序与输入一致。` },
    { role: 'user', content: `原资讯：\n"""\n${srcText}\n"""\n待调整（每条附当前字数与问题，严格按要求改到范围内；宁可删修饰词，也不要删事实）：${JSON.stringify(items.map(i => { const v = validate(i); return { main: i.main, sub: i.sub, angle: i.angle, 主标题字数: v.mainLen, 副标题字数: v.subLen, 问题: v.issues.join('；') || '无' }; }))}（若某条只是在复述事件、没有具体内容点，一并改成有具体依据的写法）` },
  ];
}

function parseJSON(s) {
  const t = String(s || '').replace(/```(json)?/g, '').trim();
  try { return JSON.parse(t); } catch (_) {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (_) {} }
  throw new Error('模型返回内容不是合法 JSON');
}

// ---------- 离线规则草稿（无模型时兜底） ----------
// 非人名词：身份词/奖项词后面常跟这些，不能当人名
const NOT_NAME = /^(片中|剧中|戏中|该片|影片|本片|生前|一位|第|首|桂冠|宝座|奖杯|殊荣|称号|头衔|提名|大奖|奖项|候选|人选|角色|作品|影片|电影|剧集|新片|新作|首位|第一|最佳|奖|对手|阵容|名单|身份|演技|实力)/;
const NAME = '[\\u4e00-\\u9fa5·]{2,4}?';
function pickNames(text) {
  const found = [];
  const add = n => { n = (n || '').replace(/^(由|而|但|和|与|及|让|被|是|获|将|已|在)/, '').replace(/^(导演|演员|编剧|歌手|主演|影星|女星|男星)/, ''); if (n.length >= 2 && n.length <= 4 && !NOT_NAME.test(n) && !found.includes(n)) found.push(n); };
  const pats = [
    new RegExp('(?:^|[，。、；\\s：:])(' + NAME + ')(?=凭借?《|主演|执导|出演|饰演|逝世|去世|离世|病逝|获得|斩获|摘得|夺得|拿下|荣获|携《)', 'g'),
    new RegExp('(?:导演|演员|歌手|编剧|艺术家|主演|老戏骨|配音演员|女星|男星|影星)(' + NAME + ')(?=[今在于因凌昨近，,。、的凭获将携与和确宣正]|主演|执导|出演|逝世|去世|离世|病逝|生前|遗作|最后|$)', 'g'),
    new RegExp('(?:击败|力压|打败|战胜|PK)(' + NAME + ')(?=[、，,和与等])', 'g'),
    new RegExp('[、和与](' + NAME + ')(?=等对手|等人|等演员|等)', 'g'),
    new RegExp('(?:获|被|得到)(' + NAME + ')(?=肯定|认可|力挺|称赞|点赞)', 'g'),
    new RegExp('(' + NAME + ')(?:的)?遗作', 'g'),
    new RegExp('[，。；、\\s]([\\u4e00-\\u9fa5]{2,4})(?:在片中|在剧中|在戏中|饰演)', 'g'),
  ];
  for (const p of pats) for (const m of text.matchAll(p)) add(m[1]);
  return found;
}
function extractFacts(text) {
  const works = [...new Set((text.match(/《[^》]{1,20}》/g) || []))];
  const nums = [...new Set((text.match(/\d+(\.\d+)?\s*(亿|万|分|岁|天|年|部|集|%)/g) || [])),
    ...(text.match(/(?:开分|评分|豆瓣|IMDb|烂番茄)\s*(\d+(\.\d+)?)/g) || []).map(x => (x.match(/\d+(\.\d+)?/) || [''])[0] + '分')];
  // 日期优先取“X月X日/年份/档期名”，没有才用“今晚/今日”这种相对时间（“今日官宣定档12月31日”不能读成“定档今日”）
  const absDates = [...new Set((text.match(/(\d{1,2}月\d{1,2}日|\d{4}年|春节档|国庆档|贺岁档|暑期档|跨年|元旦|除夕)/g) || []))];
  const relDates = [...new Set((text.match(/今晚|今日|明天|明日|本周[一二三四五六日]?/g) || []))];
  const dates = absDates.length ? absDates : relDates;
  const age = (text.match(/享年\s*(\d{1,3})\s*岁/) || [])[1];
  const people = pickNames(text);
  const person = people[0];
  const rivals = [...text.matchAll(/(?:击败|力压|打败|战胜)([\u4e00-\u9fa5·、]{2,20}?)等?(?:对手|人)?(?=[，,。]|$)/g)].flatMap(m => m[1].split('、')).map(x => x.replace(/等$/, '')).filter(x => x && !NOT_NAME.test(x));
  const award = (text.match(/(第\d+届)?(?:香港|台湾|中国|上海|北京|东京|釜山)?(?:电影)?(金像奖|金鸡奖|金马奖|百花奖|白玉兰奖|华表奖|奥斯卡|金球奖|戛纳电影节|威尼斯电影节|柏林电影节|电影节)/) || [])[0];
  const prize = (text.match(/(影后|影帝|最佳[\u4e00-\u9fa5]{2,8}|金棕榈|金狮|金熊)/) || [])[0];
  const nth = (text.match(/第([一二三四五六七八九十\d]+)次/) || [])[1];
  const first = /首届|首位|首次|第一位/.test(text) ? (text.match(/(首届[\u4e00-\u9fa5]{0,6}|首位[\u4e00-\u9fa5]{0,6}|首次[\u4e00-\u9fa5]{0,6})/) || [])[0] : '';
  const role = ((text.match(/饰演([\u4e00-\u9fa5]{2,8}?)(?=[，,。；;、]|这是|该|他|她|$)/) || [])[1] || '').replace(/^一(位|个|名)/, '') || undefined;
  const nick = (text.match(/([\u4e00-\u9fa5]{1,2}叔|[\u4e00-\u9fa5]{1,2}哥)(?=在片中|饰演|遗作|最后|的)/) || [])[1];
  const gap = (text.match(/(?:时隔|等了|睽违)([\d一二三四五六七八九十]+年)/) || [])[1];
  const lastWords = /最后.{0,6}(银幕|形象|作品)|生前最后|绝唱/.test(text);
  return { works, nums, dates, age, person, people, rivals, award, prize, nth, first, role, nick, gap, lastWords };
}

// ================= 看点：点击转化的核心 =================
// 从资讯里挑出“最能让人点开”的事实，用来写副标题和打分
const HOOK_KW = /时隔|等了|第[一二三四五六七八九十\d]+次|首届|首位|首次|首部|最后|遗作|绝唱|击败|力压|打败|同框|肯定|认可|力挺|破\d|突破|\d+(\.\d+)?亿|纪录|登顶|冠军|反转|曝光|首曝|童话|催泪|怀念|热议|话题|争议|回应|道歉|翻车|封神|爆|满分|开分|口碑|跨年|春节档|国庆档|暑期档/;
function sellingPoints(text, f) {
  f = f || extractFacts(text);
  const pts = [];
  const add = (txt, kind, w) => { if (txt && !pts.some(p => p.txt === txt)) pts.push({ txt, kind, w }); };
  if (f.gap) add('时隔' + f.gap, 'gap', 5);
  if (f.nth) add('第' + f.nth + '次', 'nth', 5);
  if (f.first) add(f.first, 'first', 4);
  if (f.lastWords) add('最后的银幕形象', 'last', 5);
  if (f.rivals && f.rivals.length) add('力压' + f.rivals.slice(0, 2).join('、'), 'rival', 4);
  for (const n of (f.nums || [])) if (/亿|万|分/.test(n)) add(n, 'num', 4);
  const plot = (text.match(/讲述([^。；;]{4,30})/) || [])[1];
  if (plot) add(plot.replace(/的故事$/, ''), 'plot', 3);
  const react = (text.match(/(引发[^，。；]{2,12}|成[^，。；]{0,4}(话题|焦点)[^，。；]{0,4}|获[^，。；]{2,8}(肯定|认可|力挺)|[^，。；]{2,8}同框)/) || [])[0];
  if (react) add(react.replace(/^(亦|也|则)/, ''), 'react', 4);
  if (f.role) add('饰演' + f.role, 'role', 2);
  return pts.sort((a, b) => b.w - a.w);
}
// 含看点的原文分句（副标题优先用这些，而不是平铺直叙的句子）
function hookClauses(text) {
  return splitClauses(text).map(sent => sent.filter(Boolean)).filter(sent => sent.some(c => HOOK_KW.test(c)));
}
// 空话：只有情绪没有信息，转化差
const FILLER = /看点直接拉满|期待值已经爆表|全网都在等|这波必须冲|你准备好了吗|一起来看详情|更多细节持续关注|最新消息在这里|事件详情一文看懂|这次真的不一样|到底有多好看|你关注了吗|细节信息量很大/g;
const WEAK = /这一幕谁也没想到|看完太有感触|名场面预定|追剧党坐不住了|这次太敢了|谁看了不心动|这波杀疯了|这波太猛了|看点够多|起到好|太让人动容了/g;
const STRONG_WORD = /全网首播|首播上线|大战|对决|爆发|归来|杀疯|封神|炸|王炸|狂飙|屠榜|登顶|横扫|逆袭|力压|击败|破纪录|太敢|绝了|稳了|爆了|卖爆|三封|封后|封帝|官宣|终于|竟|原来|谁也没想到|最后一次|泪目|告别/;
const SUSPENSE = /[？?]|竟|原来|到底|藏着|谁也没想到|凭什么|为什么|怎么回事/;
function hookScore(it, f, tone) {
  const m = String(it.main || ''), sub = String(it.sub || '').replace(/>>$/, '');
  let sc = 0; const why = [];
  if (/【/.test(m + sub)) { sc -= 8; why.push('有待补全'); }
  const strong = tone === 'solemn' ? false : STRONG_WORD.test(m);
  if (strong) { sc += 3; why.push('强动词'); }
  if (/\d/.test(m) || /第[一二三四五六七八九十]+次|三封|三度/.test(m)) { sc += 2; why.push('数字'); }
  if (SUSPENSE.test(m)) { sc += 2; why.push('悬念'); }
  if (/[！!]/.test(m)) sc += 1;
  const names = [...(f.people || []), f.nick].filter(Boolean);
  if (names.some(n => m.includes(n))) { sc += 2; why.push('人物'); }
  // 副标题里用到的看点事实越多越好
  const pts = sellingPoints('', f).concat(it._pts || []);
  const hit = (it._allPts || []).filter(p => sub.includes(p.txt) || (p.kind === 'nth' && /三度|三封|第三/.test(sub)) || (p.kind === 'rival' && f.rivals.some(r => sub.includes(r))));
  if (hit.length) { sc += Math.min(hit.length, 3) * 3; why.push('看点×' + hit.length); }
  else if ((it._allPts || []).length) { sc -= 2; why.push('副标题没用上看点'); }
  // 冲突类看点（力压/击败/同框/获X肯定）最能拉点击
  if (/力压|击败|打败|同框|肯定|认可|惜败/.test(m + sub)) { sc += 2; why.push('冲突'); }
  if (SUSPENSE.test(sub) || /！$/.test(sub)) sc += 1;
  const fill = (sub.match(FILLER) || []).length;
  if (fill) { sc -= 3 * fill; why.push('空话'); }
  const weak = (sub.match(WEAK) || []).length;
  if (weak >= 2) { sc -= (weak - 1) * 4; why.push('情绪词堆砌×' + weak); }
  if (/[？?]$/.test(m) && /[？?]$/.test(sub)) { sc -= 1; }
  const mq = (m.match(/怎么回事|怎么了|凭什么|为什么|你服吗|你怎么看/) || [])[0]; if (mq && /怎么回事|怎么了|凭什么|为什么|你服吗|你怎么看/.test(sub)) sc -= 2;
  // 内容深度：副标题落在演技/主题/制作/剧情等具体面向上加分；只是在报“定档/上线/获奖”降权
  const DEPTH_RE = /演|演技|表演|角色|塑造|讲述|题材|反战|现实|主题|意义|导演|摄影|特效|实拍|镜头|场景|配乐|剧情|反转|伏笔|设定|改编|原型|细节|台词|一场戏|小人物|父女|母女|父子/;
  if (DEPTH_RE.test(sub)) { sc += 3; why.push('内容型'); }
  const HARD = /增重|减重|素颜|方言|无台词|拍了\S{1,4}天|长镜头|实拍|搭景|置景|原型|改编自|取材|真事|哭戏|对手戏|一场戏/;
  if (HARD.test(sub)) { sc += 3; why.push('硬细节'); }
  {
    const onlyEvent = /^(?:[《\u4e00-\u9fa5]{2,12})?(?:正式)?(?:官宣)?(?:定档|上映|开播|上线|首播|宣布|官宣|获奖|拿下|揭晓|曝光)/.test(sub.replace(/^[，,。]/, ''));
    const hasDetail = /[0-9]|演|角色|讲述|故事|镜头|戏|题材|导演|评|分|亿|万|年|届|首次|最后/.test(sub.replace(/\d{1,2}月\d{1,2}日/g, ''));
    if (onlyEvent && !hasDetail) { sc -= 3; why.push('只是复述事件'); }
  }
  if (pushLen(m) < 8) sc -= 1;
  return { score: sc, why };
}

function offlineDrafts(text, typeKey, opts = {}) {
  const f = extractFacts(text);
  const W = f.works[0] || '《片名》';
  const P = f.person || '【人名】';
  const N = f.nums[0] || '【数字】';
  const D = f.dates[0] || '【时间】';
  const W2 = f.works[1] ? '、' + f.works[1] : '';
  const T = {
    obituary: [[`${P}逝世${f.age ? '，享年' + f.age + '岁' : ''}`, `${P}${D !== '【时间】' ? D : ''}逝世${f.age ? '，享年' + f.age + '岁' : ''}，代表作${W}${W2}等，一路走好`],
      [`沉痛悼念${P}`, `${P}逝世${f.age ? '，享年' + f.age + '岁' : ''}，曾塑造${W}${W2}等经典角色，一路走好`]],
    health_accident: [[`${P}${/住院/.test(text) ? '住院' : '受伤'}，工作室回应`, `${P}${/住院/.test(text) ? '住院' : '受伤'}消息传出，牵动无数粉丝的心，最新情况以官方通报为准`]],
    release_date: [[`王炸！${W}定档${D}`, `${W}正式官宣${D}上映，阵容和题材都很能打，这个档期要杀疯了`], [`等了这么久，${W}终于定档`, `${W}宣布${D}上映，等了这么久终于官宣，这次到底有多敢拍？`]],
    trailer: [[`${W}新预告炸场！`, `${W}今日曝光新预告，画面质感拉满，最后一幕直接头皮发麻`], [`${W}海报藏着大秘密`, `${W}发布新海报，角色站位和细节暗藏玄机，结局走向或已剧透`]],
    online: [[[`${W}全网首播上线！`, `${W}首播上线！`], [splitClauses(text).flat().filter(c => !c.includes(W) && !/首播|上线|开播/.test(c)).join('，') + '，现在就能看', '正式上线，现在就能看，这部凭什么值得追？'], '上线公告'],
      [`${W}${/今晚/.test(text) ? '今晚' : ''}开播，坐不住了`, `${W}${D !== '【时间】' ? D : ''}正式开播上线，开篇就有看点，追剧党这次坐不住了`], [`${W}终于来了！`, `等了好久的${W}正式上线，题材够新、看点够多，这部凭什么值得追？`]],
    box_office: [[`${W}杀疯了！票房破${N}`, `${W}上映后票房一路狂飙突破${N}，这势头太猛了，后劲还能再冲多高？`], [`${N}！${W}票房狂飙`, `${W}票房正式突破${N}，这波热度谁也没想到，成绩背后到底有什么原因`]],
    rating: [[`${W}开分${N}，口碑炸了`, `${W}正式开分${N}，观众评价出炉，这个分数到底意味着什么？值不值得看？`], [`${W}口碑封神？`, `${W}开分${N}，网友热议不断，这个分数到底配不配？你看了吗`]],
    award: (() => {
      const A = f.award || '【奖项】', A2 = A.replace(/^第\d+届/, '').replace(/^(中国)?(香港|台湾)/, ''), Z = f.prize || '大奖', Z1 = Z.slice(-1);
      const K = f.nth || '', R1 = f.rivals[0], R2 = f.rivals.slice(0, 2).join('、');
      const out = [
        [[`${P}${K ? K + '封' : '封'}${Z}！${A2}封神`, `${P}${K ? K + '封' : '摘得'}${Z}！`, `${A2}封神！${P}获奖`], [`${A}揭晓，${P}凭${W}${R2 ? '力压' + R2 + '，' : ''}${K ? '第' + K + '次' : ''}登顶${Z}宝座`, `${A}揭晓，${P}凭${W}${R2 ? '力压' + R2 : ''}${K ? K + '度' : ''}登顶${Z}`, `${A}揭晓，${P}凭${W}一举登顶${Z}宝座，实至名归的高光时刻`]],
        [[`封神！${P}凭${W}获奖`, `封神！${P}拿下${Z}`], [`${P}凭借${W}拿下${A}${Z}，实至名归，这个角色到底有多难演？`, `${P}凭${W}拿下${A}${Z}，这个角色到底有多难演？`]],
      ];
      if (R1) out.push([[`力压${R2.replace('、', '')}，${Z}竟是她`, `力压${R1}，${Z}竟是她`], [`${A}${Z}揭晓，${P}凭${W}${K ? K + '度' : ''}封${Z1}，${R1}遗憾惜败`]]);
      if (f.first) out.push([[`${f.first.replace(A2, '').slice(0, 4)}再登顶！${P}${K ? K + '度' : ''}封${Z1}`, `再登顶！${P}${K ? K + '度' : ''}封${Z1}`], [`${P}凭${W}斩获${A}${Z}，${f.first}再度登顶，这座奖杯分量太重`, `${P}凭${W}斩获${A}${Z}，${f.first}再登顶，分量太重`, `${P}凭${W}斩获${A}${Z}，${f.first}再度登顶`]]);
      if (R1) out.push([[`击败${R1}！${P}${K ? '第' + K + '次' : ''}封${Z1}`], [`${P}凭${W}拿下${A}${Z}，${R1}虽惜败，现场依旧话题不断`, `${P}凭${W}拿下${A}${Z}，${R1}遗憾惜败`]]);
      return out;
    })(),
    posthumous: (() => {
      const NK = f.nick || P, RO = f.role ? '饰演' + f.role : '出演', G = f.gap || '';
      const hasDate = D !== '【时间】', REL = hasDate ? '定档' + D + '上映' : (/预告/.test(text) ? '曝光预告' : '即将上映');
      // 剧情一句话：取原文里“讲述……”那一句
      const plot = ((text.match(/讲述([^。；;]{4,30})/) || [])[1] || '').replace(/的故事$/, '').replace(/[，,]$/, '');
      const out = [
        [hasDate ? [`${P}遗作定档${D}`, `${P}遗作定档跨年`, `${P}遗作定档`] : [`${P}遗作${REL}`, `${P}最后一部作品来了`],
         [`${W}${REL}，${NK}在片中${RO}，这是他留下的最后银幕形象`, `${W}${REL}，${NK}在片中${RO}，这是他最后的银幕形象`], '遗作直述'],
        [[`${NK}，最后一次见你`, `再见${P}，最后一次`],
         [`${P}遗作${W}${REL}，片中${RO}，这是他生前最后一次登上大银幕`, `${W}跨年上映，${NK}演的${f.role || '角色'}成了绝唱`, `${NK}走后${G ? G.replace('年', '年') : '多年'}，这部遗作终于定档`], '怀念致敬'],
      ];
      if (G) out.push([[`等了${G}！${P}遗作定档`, `时隔${G}，${P}遗作来了`],
         [`${W}备案${G}后才定档${D}，观众等这部片等了太久`, `从备案到上映隔了${G}，${NK}却没等到首映`, `${W}时隔${G}定档${D}，${NK}${RO}，这是他最后的银幕形象`], '时隔多年']);
      if (plot) out.push([[`${P}遗作，讲了一个童话`.replace('童话', /童话/.test(plot) ? '童话' : '故事'), `${P}遗作讲了什么？`],
         [`${W}讲述${plot}，${NK}在片中${RO}，剧情比想象更催泪`, `${W}里${NK}演${f.role || '一位父亲'}，用童话守护女儿`.replace('用童话守护女儿', /童话/.test(plot) ? '用童话守护女儿' : '撑起一个家'), `${W}讲的是${plot}，最后一次看${NK}演戏`], '剧情看点']);
      if (f.role) out.push([[`${P}最后的角色：${f.role}`, `${P}最后一次演${f.role}`],
         [`${NK}这次演${f.role}，一个再普通不过的小人物`, `${W}里${NK}的${f.role}，戏份不多但最戳人`, `${NK}把${f.role}演活了，这是他最后一次上银幕`], '角色回望']);
      return out;
    })(),
    casting: [[`王炸阵容！${P}主演${W}`, `${P}官宣主演${W}，角色反差拉满，这组合谁也没想到，期待值直接拉满`]],
    sequel_ip: [[`等了这么久！${W}续集官宣`, `${W}正式官宣续集，原班人马是否回归成最大悬念，这次故事走向全新方向`]],
    star_life: [[`${P}最新动态曝光`, `${P}最新动态曝光，细节信息量很大，网友直呼没想到，到底发生了什么？`]],
    controversy: (f.works[0] ? [[`${W}陷争议，官方回应了`, `${W}相关争议持续发酵，官方已经回应，到底怎么回事？`]] : []),
    behind: [[`${W}原来藏着这些彩蛋`, `${W}幕后细节曝光，多处彩蛋第一遍根本没人发现，导演这次埋得太深了`]],
    other: [[`${W}重磅消息来了`, `${W}迎来最新进展，关键细节首次曝光，这件事和你追的剧关系很大，点开看看`]],
  };
  // 每个位置可给多个备选：主标题取第一个不超 16 字的；副标题优先取 28–40 字的
  const pick = (list, ok) => { list = [].concat(list); return list.find(ok) || list.find(x => pushLen(normalizeSub(x)) <= LIMIT.sub) || list[list.length - 1]; };
  const TA = {
    posthumous: ['遗作直述', '怀念致敬', '时隔多年', '剧情看点', '角色回望'],
    obituary: ['讣告直述', '送别怀念'], health_accident: ['事件直述'], release_date: ['夸张直述', '情绪共鸣'], trailer: ['名场面', '悬念设问'],
    online: ['情绪共鸣', '观众代入'], box_office: ['夸张直述', '数字冲击'], rating: ['数字冲击', '悬念设问'],
    award: ['夸张直述', '人物高光', '反差对比', '历史意义', '对手视角'], casting: ['夸张直述'], sequel_ip: ['情绪共鸣'],
    star_life: ['话题热议'], controversy: ['事件直述'], behind: ['悬念设问'], other: ['夸张直述'],
  };
  const specific = (T[typeKey] || T.other).map(([main, sub, ang], i) => {
    const m0 = [].concat(main).find(m => pushLen(m) <= LIMIT.main) || [].concat(main).pop();
    let s0 = pick(sub, x => { const n = pushLen(normalizeSub(x)); return n <= LIMIT.sub && n >= LIMIT.subMin; });
    // 选出的副标题若仍过短（模板备选都短），用原文事实补足，别交给兜底去复读
    if (pushLen(normalizeSub(s0)) < LIMIT.subMin) {
      const name = f.nick || f.person || '';
      const pool = splitClauses(text).flat().filter(cl => cl.length >= 6 && !cl.includes(s0));
      const prefer = name ? pool.filter(cl => cl.includes(name)) : [];
      for (const clp of [...prefer, ...pool]) {
        const t1 = joinCl(clp, s0.replace(/>>$/, ''));
        if (pushLen(normalizeSub(t1)) >= LIMIT.subMin && pushLen(normalizeSub(t1)) <= LIMIT.sub) { s0 = t1; break; }
      }
    }
    return { main: m0, sub: s0, angle: ang || (TA[typeKey] || [])[i] || '夸张直述' };
  });
  const req = opts.req || null;
  const batch = opts.batch || 0;
  // 额外要求指定了语气时（遗作/讣告除外），通用生成跟随
  const genTone = req && req.tone && !['obituary', 'posthumous'].includes(typeKey) ? req.tone : opts.tone;
  const generic = genericDrafts(text, typeKey, f, genTone, { batch, req });
  let cands = [...specific, ...generic];
  if (req) cands = [...dirDrafts(text, typeKey, f, req), ...cands];
  if (req) cands = cands.map(c => applyReq(c, req, f, text, typeKey)).filter(Boolean);
  // 片名只出现一次：副标题里重复的片名去掉/换代称
  cands = cands.map(c => dedupeWork(c, text));
  // 换批：模板草稿只在第一批用，之后优先通用多角度（保证换新内容）
  if (batch > 0) cands = [...cands.filter(c => !specific.some(s => s.main === c.main)), ...cands.filter(c => specific.some(s => s.main === c.main))];
  // 额外要求偏好的角度排前面
  if (req && req.angles.length) cands.sort((a, b) => (req.angles.includes(b.angle) ? 1 : 0) - (req.angles.includes(a.angle) ? 1 : 0));
  _ctx = { f, text, pts: sellingPoints(text, f), tone: toneOf(typeKey) === 'hype' ? (opts.tone || 'hype') : toneOf(typeKey) };
  const out = selectDrafts(cands, opts.count || 5, opts.exclude || [], req, opts.excludeSubs || []);
  _ctx = {};
  return out;
}

// 方向专属候选：“突出演员”→ 以演员为主语、副标题落到其表演/角色细节
function dirDrafts(text, typeKey, f, req) {
  const out = [];
  const W = f.works[0] || '';
  const ppl = (req.include || []).filter(p => (f.people || []).includes(p));
  const cls = splitClauses(text).flat().filter(c => c.length >= 5);
  const ACT = /增重|减重|素颜|方言|哭戏|对手戏|饰演|演|角色|塑造|眼神|一场戏|拍了/;
  const EVW = (text.match(/全网首播|首播|开播|定档|上映|上线|官宣|获奖|封后|封帝/) || ['新作'])[0];
  for (const P of ppl.slice(0, 2)) {
    const own = cls.filter(c => c.includes(P) && ACT.test(c));
    const other = cls.filter(c => !c.includes(P) && !own.includes(c));
    const mains = [`${P}挑大梁！${W}${EVW}`, `${P}新作${EVW}，演技炸了`, `看${P}演戏！${W}来了`, `${P}这次拼了！`, `${P}主演${W}${EVW}`, `${P}为角色豁出去了`];
    const subs = [];
    for (const o of own) for (const x of [...other, '这次的表演值得一看']) subs.push(joinCl(o, x));
    for (const x of other) subs.push(joinCl(x, `${P}这次的表演值得一看`));
    mains.forEach((m, i) => { const sb = subs[i % Math.max(subs.length, 1)]; if (sb) out.push({ main: m, sub: sb, angle: '人物高光' }); });
  }
  if ((req.focus || []).includes('演技')) {
    const own = cls.filter(c => ACT.test(c));
    const P = (f.people || [])[0] || '';
    own.forEach((o, i) => out.push({ main: P ? [`${P}演技炸了！`, `${P}这次贡献神级表演`, `为演好这个角色，${P}拼了`][i % 3] : '这场戏演得太好了', sub: joinCl(o, cls.find(c => c !== o && !c.includes(o)) || '这次的表演值得一看'), angle: '人物高光' }));
  }
  // 补足副标题长度：先补原文事实，再补克制的钩子；标记为“方向稿”以便排前
  return out.filter(c => c.sub).map(c => {
    let sb = c.sub;
    for (const x of cls) { if (pushLen(normalizeSub(sb)) >= LIMIT.subMin) break; if (sb.includes(x.slice(0, 6))) continue; const t = joinCl(sb, x); if (pushLen(normalizeSub(t)) <= LIMIT.sub) sb = t; }
    if (pushLen(normalizeSub(sb)) < LIMIT.subMin) sb = padSub(sb, toneOf(typeKey), c.main.length) || sb;
    return { ...c, sub: sb, _dir: true };
  });
}
const toneOf = tk => tk === 'obituary' ? 'solemn' : tk === 'posthumous' ? 'remember' : tk === 'health_accident' ? 'neutral' : 'hype';
// 把一条草稿改造成满足额外要求的版本；改不了就返回 null（由其它候选顶上）
function applyReq(c, req, f, text, typeKey) {
  let { main, sub } = c;
  // 不写X：把含 X 的分句整段去掉，再补回长度
  for (const e of req.exclude) {
    if (!e) continue;
    if (main.includes(e) && (f.works || []).some(w => w.includes(e))) {
      const alias = /剧|开播|集/.test(text) ? '这部剧' : '这部片';
      main = main.split('《' + e + '》').join(alias).split(e).join(alias);
    }
    if (main.includes(e)) {
      const rest = main.split(/[，,！!？?：:]/).filter(s => s && !s.includes(e)).join('，');
      main = rest && pushLen(rest) >= 5 ? rest : null;
      if (!main) return null;
    }
    if (sub.replace(/>>$/, '').includes(e)) {
      const parts = sub.replace(/>>$/, '').split(/[，,]/).filter(s => s && !s.includes(e));
      sub = parts.join('，');
      if (pushLen(normalizeSub(sub)) < LIMIT.subMin) {
        // 补长度：优先用原文里与主角相关的事实句，其次才用钩子池
        const name = f.nick || f.person || '';
        const pool = splitClauses(text).flat().filter(cl => !cl.includes(e) && cl.length >= 6);
        const prefer = name ? pool.filter(cl => cl.includes(name)) : [];
        const cand = [...prefer, ...pool];
        const core = x => x.replace(/[在片中的了]/g, '').slice(0, 6);
        for (const cl of cand) {
          if (sub.includes(cl) || sub.includes(core(cl)) || cl.includes(core(sub))) continue;
          const t = joinCl(cl, sub);
          if (pushLen(normalizeSub(t)) <= LIMIT.sub && pushLen(normalizeSub(t)) >= LIMIT.subMin) { sub = t; break; }
        }
        if (pushLen(normalizeSub(sub)) < LIMIT.subMin) sub = padSub(sub || main, toneOf(typeKey), main.length) || sub;
      }
    }
  }
  // 突出X：主副都没有就在副标题前加上（或在主标题前加“X｜”式不合适，改放副标题开头）
  if (req.include.length) {
    const t = req.include[0], has = s => req.include.some(k => s.includes(k));
    if (!has(main + sub)) {
      const ctx = (splitClauses(text).flat().find(cl => cl.includes(t)) || t);
      sub = joinCl(ctx, sub.replace(/>>$/, ''));
      // 太长就去掉原副标题最后一个分句
      while (pushLen(normalizeSub(sub)) > LIMIT.sub && sub.split('，').length > 1) sub = sub.split('，').slice(0, -1).join('，');
    }
    if (!has(main) && pushLen(t + '！' + main) <= LIMIT.main && !main.startsWith(t)) main = /[！!？?]/.test(main) ? main : (main.includes(t) ? main : main);
  }
  // 标题更短：主标题截掉“，xxx”后半句
  if (req.short) {
    if (pushLen(main) > 10) { const head = main.split(/[，,：:｜]/).filter(Boolean).sort((a, b) => pushLen(b) - pushLen(a))[0] || main; const who = f.nick || f.person || ''; if (pushLen(head) >= 5 && pushLen(head) < pushLen(main) && (!who || head.includes(who) || head.includes(f.person || '§'))) main = head; }
    const parts = sub.replace(/>>$/, '').split('，');
    while (parts.length > 2 && pushLen(normalizeSub(parts.slice(0, -1).join('，'))) >= LIMIT.subMin) parts.pop();
    sub = parts.join('，');
  }
  return { ...c, main, sub };
}

// ---------- 多角度生成：保证「选几条出几条」 ----------
const ANGLES = {
  hype: ['夸张直述', '数字冲击', '悬念设问', '人物高光', '反差对比', '历史意义', '话题热议', '观众代入', '名场面', '情绪共鸣', '受众期待', '首曝揭秘'],
  neutral: ['事件直述', '最新进展', '来龙去脉', '影响解读', '网友热议', '观众关注'],
  solemn: ['讣告直述', '代表作致敬', '生涯回顾', '送别怀念', '经典永存', '致敬告别', '作品回顾', '影迷缅怀', '同行悼念', '遗作追忆'],
  remember: ['遗作直述', '怀念致敬', '银幕告别', '时隔多年', '剧情看点', '角色回望', '观众情怀', '经典回忆'],
};
const HOOKS = {
  夸张直述: ['这波杀疯了', '这波太猛了'], 数字冲击: ['这个成绩太惊人', '数字背后有故事'], 悬念设问: ['到底有多好看？', '看点到底在哪？'],
  人物高光: ['实至名归的高光时刻', '这一刻太闪耀'], 反差对比: ['这一幕谁也没想到', '反差感拉满'], 历史意义: ['这份分量到底有多重？', '值得被记住的一刻'],
  话题热议: ['全网都在讨论', '网友吵翻了'], 观众代入: ['你怎么看？', '你站哪一边？'], 名场面: ['名场面预定了', '这一幕直接封神'], 情绪共鸣: ['看完太有感触', '太让人动容了'],
  受众期待: ['等的人太多了', '这次别错过'], 首曝揭秘: ['细节藏不住了', '亮点全在这'],
  事件直述: ['到底怎么回事？'], 最新进展: ['最新回应来了'], 来龙去脉: ['来龙去脉一次说清'], 影响解读: ['影响到底有多大？'], 网友热议: ['网友吵翻了'], 观众关注: ['后续还有反转？'],
  讣告直述: ['一路走好'],
  遗作直述: ['影迷集体怀念', '这一次真的要告别了'], 怀念致敬: ['想再在大银幕看他一次', '谢谢他留下的角色'], 银幕告别: ['最后一次，别错过', '这真的是最后一面了'],
  时隔多年: ['等了这么久终于等到', '这份等待有了回响'], 剧情看点: ['催泪预定', '故事太戳心'], 经典回忆: ['那些年他陪我们笑过', '这是最后一次了'], 角色回望: ['这个小人物太真实了', '熟悉的配角又回来了'], 观众情怀: ['跨年一起去看', '带上家人一起看'], 代表作致敬: ['经典角色永留心中'], 生涯回顾: ['感谢留下的好作品'], 送别怀念: ['一路走好'], 经典永存: ['经典永存'], 致敬告别: ['向老艺术家致敬'], 作品回顾: ['经典角色永留心中'], 影迷缅怀: ['影迷集体缅怀'], 同行悼念: ['同行发文悼念'], 遗作追忆: ['银幕上的最后身影'], 作品回顾: ['经典角色永留心中'], 影迷缅怀: ['影迷集体缅怀'],
};

// 把原文拆成句子→分句，用原文事实拼副标题，保证“讲清事件”
const allClOf = text => splitClauses(text).flat();
function splitClauses(text) {
  return String(text).split(/[。！？!?；;\n]+/).map(s => s.trim()).filter(Boolean)
    .map(s => s.split(/[，,]/).map(c => c.trim().replace(/^(而|但|同时|此外|另外|其中|据悉|据了解|值得一提的是)/, '')).filter(Boolean))
    .filter(c => c.length);
}
function fitSub(cl, start, hook) {
  const n = cl.length; if (!n) return null;
  const ok = s => { const L = pushLen(normalizeSub(s)); return L <= LIMIT.sub && L >= LIMIT.subMin; };
  for (const withHook of [true, false]) {
    for (let k = 0; k < n; k++) {
      const i = (start + k) % n, j2 = (i + 1) % n;
      const ext = cl[i].concat(j2 !== i ? cl[j2] : []);
      for (let j = ext.length; j >= 1; j--) {
        if (/^(虽|虽然|尽管|即使)|[^\u4e00-\u9fa5]?虽/.test(ext[j - 1]) && j < ext.length) continue;
        if (/虽|尽管/.test(ext[j - 1]) && j === ext.length) continue;
        const core = ext.slice(0, j).join('，');
        const s = withHook && hook ? joinCl(core, hook) : core;
        if (ok(s)) return s;
      }
    }
  }
  return null;
}
const FILL = {
  hype: ['题材和阵容都够硬', '阵容和题材都能打', '这个档期没对手', '故事看着就有戏'],
  neutral: ['官方已给出说法', '当事人已经回应', '事情还在发酵'],
  solemn: ['一路走好', '经典永存', '感谢留下的好作品', '向其致敬'],
  remember: ['影迷集体怀念', '这是他最后的银幕形象', '这一次真的要告别了', '想再看他一次'],
};
const ACT = /道歉|致歉|回应|发声|表态|说法|通报|辟谣|否认|起诉/;
const SUB_CORE = s => {
  const t = String(s).replace(/[，,。！？!?“”"'的了吗呢]/g, '');
  const a = t.match(ACT);
  return a ? a[0] : t.slice(0, 5);
};
// 加长补句池：短资讯靠这些拉开差异（都是有信息感的说法，不是纯情绪）
const EXTRA_PAD = {
  hype: ['这波确实够猛', '这次算是稳了', '后面还有好戏', '这下有得看了', '就看这一下', '这次真敢拍'],
  neutral: ['官方还没说清', '各方说法不一', '关注度还在上升', '后续值得盯', '细节陆续曝光', '当事人暂未回应'],
  solemn: ['愿他安息', '作品会一直留着', '观众不会忘记', '同行纷纷缅怀', '家人尚未回应'],
  remember: ['想再看他一次', '这是他最后的身影', '影迷自发悼念', '银幕上不会再有他', '这次真的要告别了'],
};
const joinCl = (a, b) => {
  if (!a) return b;
  // 已有同义分句就不再叠加（避免"道歉…官方已给出说法…当事人已经回应"式复读）
  if (a.includes(b) || SUB_CORE(a).includes(SUB_CORE(b)) || SUB_CORE(b).includes(SUB_CORE(a))) return a;
  // 专名重复（如两处“吴村长”）：取公共的 2-4 字连续片段判断
  const grams = s2 => { const t = s2.replace(/[，,。！？!?“”"\s]/g, ''), out = new Set(); for (let i = 0; i + 2 <= t.length; i++) out.add(t.slice(i, i + 2)); return out; };
  const ga = grams(a), common = [...grams(b)].filter(g => ga.has(g));
  if (common.some(g => /[\u4e00-\u9fa5]{2}/.test(g) && (a.split(g).length > 1 || /演|饰/.test(b)))) return a;
  return /[？?！!]$/.test(a) ? a + b : a + '，' + b;
};
function padSub(core, tone, seed, extraPool) {
  const pool = [...new Set([...(extraPool || []), ...(FILL[tone] || FILL.hype), ...(EXTRA_PAD[tone] || [])])], n = pool.length;
  for (let k = 0; k < n; k++) {
    let s = core;
    for (let t = 0; t < n; t++) {
      const h = pool[(seed + k + t) % n];
      if (s.includes(h.slice(0, 4))) continue;
      // 同一件事（同为道歉/回应/说法）不重复
      if (ACT.test(s) && h.match(ACT) && h.match(ACT)[0] === s.match(ACT)[0]) continue;
      if (ACT.test(s) && h.match(ACT) && /道歉|致歉/.test(s) && /回应|说法|表态/.test(h)) continue;
      const next = joinCl(s, h);
      if (pushLen(normalizeSub(next)) > LIMIT.sub) break;
      s = next;
      if (pushLen(normalizeSub(s)) >= LIMIT.subMin) return s;
    }
  }
  return null;
}

function genericDrafts(text, typeKey, f, toneKey, gopt = {}) {
  const batch = gopt.batch || 0;
  const t = typeByKey(typeKey);
  let tone = toneKey && TONES[toneKey] ? toneKey : t.tone;
  if (typeKey === 'obituary') tone = 'solemn';
  else if (typeKey === 'posthumous') tone = 'remember';
  else if (typeKey === 'health_accident') tone = 'neutral';
  else if (tone === 'solemn') tone = 'neutral';
  const W = f.works[0] || '《片名》', P = f.person || '', realN = f.nums[0] || '', D = f.dates[0] || '';
  const K = f.nth || '', R1 = f.rivals[0], Z = f.prize || '大奖', Z1 = Z.slice(-1);
  const preferP = ['award', 'casting', 'star_life', 'obituary', 'health_accident', 'posthumous'].includes(typeKey);
  const subj0 = (text.match(/^([\u4e00-\u9fa5《》·]{2,10}?)(?=道歉|致歉|回应|发文|发声|宣布|官宣|曝光|被|遭|陷|否认|辟谣|起诉)/) || [])[1];
  const S = (preferP && P) ? P : (f.works[0] || P || subj0 || '【主体】');
  // 基于事实的钩子：比“看点拉满”这种空话转化高
  const pts = sellingPoints(text, f);
  const factHooks = [];
  // 类型事实钩子：有据可依，转化比纯情绪好
  if (typeKey === 'release_date') factHooks.push(D !== '【时间】' ? D + '就上映了' : '档期已定');
  if (typeKey === 'online') factHooks.push('今晚就能看了');
  if (typeKey === 'trailer') factHooks.push('这批物料信息量大', '细节全在画面里');
  if (typeKey === 'rating') factHooks.push('分数一出就吵翻', '好评差评都很极端');
  if (typeKey === 'casting') factHooks.push('人选一出就炸锅', '角色和他反差太大');
  if (typeKey === 'sequel_ip') factHooks.push('原班人马能不能回归', '情怀这次真来了');
  if (typeKey === 'behind') factHooks.push('这些细节第一次公开', '原来还能这么拍');
  if (typeKey === 'other') factHooks.push('关键信息在这里', '这件事影响不小');
  if (typeKey === 'controversy') factHooks.push('各方说法不一致');
  // 切掉与原文分句重复的钩子（同一件事只说一次）
  const dupHook = h => (allClOf(text) || []).some(cl => cl.includes(h.slice(0, 4)) || h.includes(cl.slice(0, 6)));
  for (let i = factHooks.length - 1; i >= 0; i--) if (dupHook(factHooks[i])) factHooks.splice(i, 1);
  for (const p of pts) {
    if (p.kind === 'gap') factHooks.push(p.txt + '终于等到', '等了' + p.txt.replace('时隔', '') + '值了');
    if (p.kind === 'nth') factHooks.push(p.txt + '登顶太难了', p.txt + '，含金量拉满');
    if (p.kind === 'first') factHooks.push(p.txt + '再创高光');
    if (p.kind === 'last') factHooks.push('这真的是最后一次了', '看一眼少一眼');
    if (p.kind === 'rival') factHooks.push(p.txt + '，竞争太激烈');
    if (p.kind === 'num') factHooks.push(p.txt + '只是开始？', p.txt + '，这成绩不简单');
    if (p.kind === 'react') factHooks.push(p.txt);
    if (p.kind === 'plot') factHooks.push('故事太戳心');
  }
  if (tone === 'solemn') factHooks.length = 0;
  const EV = {
    posthumous: '遗作定档' + D, obituary: '逝世', health_accident: /住院/.test(text) ? '住院' : '受伤', release_date: '定档' + D, trailer: '新预告曝光',
    online: (/今晚/.test(text) ? '今晚' : '') + '开播', box_office: realN ? '票房破' + realN : '票房狂飙', rating: realN ? '开分' + realN : '口碑出炉',
    award: (K ? K + '封' : '摘得') + Z, casting: (P && S === P) ? '主演' + W : '官宣阵容', sequel_ip: '续集官宣', star_life: '最新动态曝光',
    controversy: /道歉|致歉/.test(text) ? '道歉了' : /回应/.test(text) ? '回应了' : /起诉|诉讼/.test(text) ? '被起诉' : '陷争议', behind: '幕后曝光', other: '有新消息',
  };
  const ev = EV[typeKey] || EV.other;
  // 通用短骨架：不看长句也能成立，扩充足量变体
  const SHORT = (() => {
    const who = (preferP && P) ? P : W;
    const list = [];
    if (tone === 'hype') {
      if (realN) list.push(`${realN}！${who}太猛了`, `${who}，${realN}`, `${realN}，${who}封神`);
      if (K) list.push(`第${K}次！${who}又赢了`, `${who}，第${K}次`);
      if (f.gap) list.push(`${f.gap}！${who}回来了`, `等了${f.gap}，值了`);
      list.push(`${who}，这次稳了`, `${who}这波赢麻了`, `${who}太敢了`, `${who}，真没想到`, `${who}杀回来了`, `${who}，藏不住了`, `${who}这回拼了`);
      if (R1) list.push(`${R1}输了，${who}赢了`, `${who}赢过${R1}`);
    }
    return list.filter(Boolean);
  })();
  const ageTxt = f.age ? `，享年${f.age}岁` : '';
  const M = {
    夸张直述: [`${S}${ev}，杀疯了！`, `${S}${ev}！`],
    数字冲击: typeKey === 'award' && K ? [`第${K}次！${P || S}再登${Z}宝座`, `第${K}次！${S}${ev}`] : realN ? [`${realN}！${S}${ev}`, `${S}${ev}，${realN}！`] : [],
    悬念设问: ['award', 'box_office', 'rating'].includes(typeKey) ? [`${S}${ev}，凭什么？`, `${S}${ev}，为什么？`] : [`${S}${ev}，有多好看？`, `${S}${ev}，看点在哪？`],
    人物高光: (P && ['award', 'casting', 'star_life'].includes(typeKey)) ? [`高光时刻！${P}${ev}`, `${P}高光时刻！`] : [],
    反差对比: R1 ? [`力压${R1}，${S}${ev}`, `谁也没想到，${S}${ev}`] : [`谁也没想到，${S}${ev}`],
    历史意义: (f.first || K) ? [`载入史册？${S}${ev}`, `${S}${ev}，创历史？`] : [],
    话题热议: [`全网热议！${S}${ev}`, `${S}${ev}，网友炸了`],
    观众代入: ['award', 'box_office', 'rating', 'controversy'].includes(typeKey) ? [`${S}${ev}，你服吗？`, `${S}${ev}，你怎么看？`] : [`${S}${ev}，你追吗？`, `${S}${ev}，你会看吗？`],
    名场面: [`名场面！${S}${ev}`, `${S}${ev}，名场面来了`, `${S}${ev}，这一幕绝了`],
    受众期待: [`${S}${ev}，等的人太多了`, `${S}${ev}，这次别错过`, `${S}${ev}，先码住`],
    首曝揭秘: [`${S}${ev}，细节藏不住了`, `${S}${ev}，亮点全在这`],
    情绪共鸣: [`太燃了！${S}${ev}`, `终于等到！${S}${ev}`],
    事件直述: [`${S}${ev}，到底怎么了？`, `突发！${S}${ev}`, `${S}发生了什么？`], 最新进展: [`${S}${ev}，最新回应来了`, `最新！${S}${ev}`], 来龙去脉: [`${S}${ev}，怎么回事？`, `${S}为何${ev}？`],
    影响解读: [`${S}${ev}，影响多大？`, `${S}${ev}，后续如何？`, `${S}后续怎么走？`], 网友热议: [`${S}${ev}，网友热议`, `热议！${S}${ev}`], 观众关注: [`关注！${S}${ev}`, `${S}${ev}，官方回应？`],
    讣告直述: [`${S}逝世${ageTxt}`, `${S}逝世`], 代表作致敬: [`送别${S}，重温${W}`, `送别${S}`], 生涯回顾: [`${S}辞世，留下经典角色`],
    送别怀念: [`沉痛悼念${S}`], 经典永存: [`${S}离世，经典永存`], 致敬告别: [`${S}逝世，一路走好`],
    作品回顾: W !== '《片名》' ? [`${S}的代表作${W}`, `重温${S}的${W}`] : [`${S}留下众多经典角色`], 影迷缅怀: [`影迷自发悼念${S}`, `${S}，观众不会忘记`],
    同行悼念: [`同行纷纷悼念${S}`, `圈内人发文悼念${S}`], 遗作追忆: W !== '《片名》' ? [`${S}最后出现在${W}`, `${W}里的${S}`] : [`${S}的银幕瞬间`],
    遗作直述: [`${S}遗作定档${D}`, `${S}最后一部遗作定档`, `${S}遗作定档跨年`],
    怀念致敬: [`${f.nick || S}，最后一次见你`, `再见${S}，最后一次`],
    银幕告别: [`${S}最后的银幕形象`, `这是${S}最后的银幕`],
    时隔多年: f.gap ? [`等了${f.gap}！${S}遗作定档`, `时隔${f.gap}，${S}遗作来了`] : [`${S}遗作终于定档`],
    角色回望: f.role ? [`${S}这次演${f.role}`, `${S}在片中演${f.role}`] : [`${S}这次的角色太戳人`],
    观众情怀: [`跨年去看${S}`, `${S}遗作跨年上映`],
    剧情看点: [`${S}遗作讲了什么？`, `${S}遗作，催泪预定`],
    经典回忆: [`再看一次${S}`, `${S}，经典配角最后一次`],
  };
  const A2 = (f.award || '').replace(/^第\d+届/, '').replace(/^(中国)?(香港|台湾)/, '');
  // 不同主干的备用句式（换批时启用），避免所有候选都是“X+事件”同一骨架
  const ALT = {
    award: [`${Z}是${P || S}！`, `${P || S}，${Z}实至名归`, `今晚的${Z}属于${P || S}`, `${A2 || ''}${Z}揭晓！`.replace(/^！/, ''), `${P || S}捧杯${Z}`, R1 ? `${R1}惜败，${Z}是${P || S}` : '', K ? `第${K}座${Z}奖杯！` : '', W !== '《片名》' ? `凭${W}，${P || S}封${Z1}` : ''],
    box_office: realN ? [`${realN}票房！${W}狂飙`, `${W}卖爆了：${realN}`, `破${realN}！${W}稳了`, `${W}拿下${realN}票房`, `三天${realN}，${W}太猛`.replace(/^三天/, /三天/.test(text) ? '三天' : ''), `${W}登顶，票房${realN}`] : [],
    posthumous: [`达叔回来了，最后一次`.replace('达叔', f.nick || S), `${S}的最后一部电影`, `${S}的最后一个角色`, `跨年夜，和${f.nick || S}告别`, `${S}，银幕上的最后告别`],
    release_date: [`${W}来了！${D}见`, `${D}，${W}上映`, `${W}定了！${D}`, `锁定${D}！${W}`],
  };
  if (tone !== 'solemn' && tone !== 'remember' && SHORT.length) {
    const keys = Object.keys(M).filter(k => (ANGLES[tone] || []).includes(k));
    keys.forEach((k, j) => { if (SHORT[(j + batch) % SHORT.length]) M[k] = [...M[k], SHORT[(j + batch) % SHORT.length]]; });
  }
  if (batch > 0 && ALT[typeKey]) {
    const alts = ALT[typeKey].filter(Boolean);
    const keys = Object.keys(M).filter(k => (ANGLES[tone] || []).includes(k));
    keys.forEach((k, j) => { const a = alts[(j + batch * 2) % alts.length]; if (a) M[k] = [a, ...M[k]]; });
  }
  // 换批用的追加句式：同一角度换开头词/句型
  const PREFIX = { hype: ['重磅！', '官宣！', '刚刚！', '来了！', '速看！', '注意！'], neutral: ['最新：', '关注：', '消息：'], solemn: ['沉痛｜', '送别｜', '永别了，', '怀念｜'], remember: ['再见，', '怀念｜', '致敬｜', '最后一次，', '泪目！'] };
  const SUFFIX = { hype: ['，太敢了', '，冲了', '，稳了', '，绝了'], neutral: ['，详情来了', '，进展如何'], solemn: ['，一路走好', '，愿安息', '，永远记得'], remember: ['，别错过', '，泪目预警', '，影迷哭了', '，再看一眼'] };
  if (batch > 0) {
    const pre = PREFIX[tone] || [''], suf = SUFFIX[tone] || [''];
    for (const k of Object.keys(M)) {
      const base = M[k][0]; if (!base) continue;
      const core = base.replace(/^[^，！？：｜]{1,4}[！：｜]/, '').replace(/[，,][^，,]{1,6}[！？?]?$/, '');
      if (pushLen(core) < 6) continue;
      const idx = Object.keys(M).indexOf(k) + batch;
      const endsQ = /[？?！!]$/.test(core);
      const variant = (idx % 2 === 0 || endsQ) ? pre[idx % pre.length] + core : core + suf[idx % suf.length];
      M[k] = [...M[k], variant];
    }
  }
  // 含看点的分句排前面：副标题先讲最能勾人的事实
  const allCl = splitClauses(text);
  // 内容型分句（演技/主题/制作/剧情）比纯事件分句更耐读，优先拿来当副标题主干
  const HARD_CONTENT = /增重|减重|素颜|方言|无台词|一场戏|镜头|实拍|拍了\S{1,4}天|搭景|置景|长镜头|特效|原型|改编自|取材|真事|细节|伏笔|反转|哭戏|眼神|对手戏/;
  const SOFT_CONTENT = /演|演技|表演|角色|塑造|讲述|题材|反战|现实|主题|意义|导演|摄影|剧情|设定|小人物/;
  const rank = sent => {
    const s2 = sent.join('，');
    if (HARD_CONTENT.test(s2)) return 0;          // 具体细节最优先
    if (SOFT_CONTENT.test(s2)) return 1;          // 内容型其次
    if (sent.some(c => HOOK_KW.test(c))) return 2; // 有看点的纯事件
    return 3;
  };
  const cl = [...allCl].sort((a, b) => rank(a) - rank(b));
  if (['award', 'box_office', 'rating', 'controversy'].includes(typeKey)) HOOKS.悬念设问 = ['背后原因到底是什么？', '凭什么是TA？']; else HOOKS.悬念设问 = ['到底有多好看？', '看点到底在哪？'];
  const angles = ANGLES[tone];
  const out = [];
  // 第 v 轮：换主标题备选 + 换副标题起始句 + 换钩子，保证条数足够
  const rounds = 6 + batch * 3;
  for (let v0 = 0; v0 < rounds; v0++) {
    const v = v0 + batch * 2;
    const rot = batch % angles.length;
    const angList = [...angles.slice(rot), ...angles.slice(0, rot)];
    angList.forEach((angle, i0) => {
      const i = i0;
      const shortEv = ev.replace(/\d{1,2}月\d{1,2}日|今晚|今日/g, '').replace(/(破|开分|突破|达)\d+(\.\d+)?(亿|万|分)?/g, '$1'.length ? '' : '').replace(/[破达]$/, '').replace(/(票房)$/, '$1大卖') || ev;
      const mainsAll = (M[angle] || []).flatMap(m => [m, m.split(ev).join(shortEv)]);
      const uniq = [...new Set(mainsAll)];
      let mains = uniq.filter(m => pushLen(m) <= LIMIT.main);
      if (!mains.length) mains = uniq.sort((a, b) => pushLen(a) - pushLen(b));
      if (!mains.length) return;
      let mRot = batch > 0 ? [...mains.slice(batch % mains.length), ...mains.slice(0, batch % mains.length)] : mains;
      const preferLong = mRot.filter(m => pushLen(m) >= 10);
      if (preferLong.length >= 2) mRot = [...preferLong, ...mRot.filter(m => pushLen(m) < 10)];
      const main = mRot[v % mRot.length];
      const hooks = HOOKS[angle] || [''];
      const hk = hooks[v % hooks.length];
      const clRot = batch > 0 ? [...cl.slice(batch % Math.max(cl.length, 1)), ...cl.slice(0, batch % Math.max(cl.length, 1))] : cl;
      const sub = fitSub(clRot, (i + v) % Math.max(clRot.length, 1), hk)
        || padSub(hk ? joinCl((clRot[(i + v) % Math.max(clRot.length, 1)] || [`${S}${ev}`]).join('，'), hk) : (clRot[(i + v) % Math.max(clRot.length, 1)] || [`${S}${ev}`]).join('，'), tone, i + v + batch, factHooks)
        || padSub(hk ? joinCl(`${S}${ev}`, hk) : `${S}${ev}`, tone, i + v, factHooks)
        || (hk ? joinCl(`${S}${ev}`, hk) : `${S}${ev}`);
      if (sub) out.push({ main, sub, angle });
    });
  }
  return out;
}

// 打分上下文（offlineDrafts 调用 selectDrafts 前设置）
let _ctx = {};
// 选出 count 条：先保证角度不重复，再补足条数；主标题去重
function badMain(m) {
  if (!m) return true;
  if (/[破达至超近约创开]$/.test(m) || /[破达至超近约创开][，,！!？?：:]/.test(m)) return true; // “票房破，”这种残句
  const nums = m.match(/\d+(\.\d+)?[亿万分]?/g) || []; if (nums.length !== new Set(nums).size) return true; // 数字重复
  const words = m.replace(/[！？!?，,：:｜《》]/g, ' ').split(' ').filter(w => w.length >= 3);
  if (words.length !== new Set(words).size) return true;                       // 片段重复
  if (/^[^\u4e00-\u9fa5《]/.test(m)) return true;
  return false;
}
const normMain = m => m.replace(/[！？!?，,：:｜\s]/g, '');
const FILLACHE = { 夸张直述: '这波真没想到', 数字冲击: '这个数字不简单', 悬念设问: '答案有点意外', 人物高光: '这一刻他等了很久', 反差对比: '反差太大了', 历史意义: '这次写进历史', 话题热议: '评论区已经吵翻', 观众代入: '你会怎么看', 名场面: '这一幕值得再看', 情绪共鸣: '看完心里发紧', 受众期待: '等的人真的很多', 首曝揭秘: '细节全在这儿', 遗作直述: '这是他留给观众的最后一份礼物', 怀念致敬: '想再看他一次', 银幕告别: '画面里全是回忆', 时隔多年: '这份等待有回响', 剧情看点: '故事比想象更戳人', 角色回望: '这个小人物太真实', 观众情怀: '跨年一起去看', 经典回忆: '那些年他陪我们笑过', 讣告直述: '一路走好', 代表作致敬: '经典角色永留心中', 生涯回顾: '留下太多好作品', 送别怀念: '愿安息', 经典永存: '作品会被记住', 致敬告别: '向老艺术家致敬', 作品回顾: '角色比人长寿', 影迷缅怀: '影迷不会忘记', 同行悼念: '同行纷纷缅怀', 遗作追忆: '银幕上是最后一面', 事件直述: '细节值得注意', 最新进展: '后面可能还有变化', 来龙去脉: '一次说清', 影响解读: '影响不小', 网友热议: '评论已经吵翻', 观众关注: '后续值得盯' };
// 同义动词/名词改写：换说法不换事实，用来在角度用尽时继续产出自然的变体
const SYN = [
  ['道歉了', ['致歉了', '公开道歉', '发文道歉']], ['道歉', ['致歉', '发声致歉']],
  ['回应了', ['发声回应', '首度回应', '正式回应']], ['回应', ['发声', '表态']],
  ['陷争议', ['惹争议', '被质疑', '陷风波']], ['争议', ['风波', '质疑']],
  ['住院', ['紧急住院', '传住院', '病倒']], ['受伤', ['意外受伤', '传出伤情']],
  ['杀疯了', ['炸了', '赢麻了', '太猛了']], ['封神', ['封后', '登顶', '封顶']],
  ['官宣', ['正式宣布', '终于官宣']], ['定档', ['锁定档期', '敲定档期']],
  ['开播', ['上线', '正式开播']], ['曝光', ['首曝', '曝出', '被曝']],
  ['破', ['突破', '冲破']], ['登顶', ['夺冠', '登榜首']],
  ['去世', ['离世', '辞世']], ['逝世', ['离世', '辞世']],
];
function mainVariants(main, limit = 4) {
  const out = [];
  for (const [from, tos] of SYN) {
    if (!main.includes(from)) continue;
    for (const to of tos) {
      const v = main.replace(from, to);
      if (v !== main && !out.includes(v)) out.push(v);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
function selectDrafts(cands, count, exclude = [], req = null, excludeSubs = []) {
  cands = [...cands.filter(c => !badMain(c.main)), ...cands.filter(c => badMain(c.main))];
  const seenMain = new Set(exclude), seenAngle = new Set(), res = [];
  const all = cands.map(c => validate(c, { req }));
  // 按看点分从高到低排（同分保持原顺序）
  if (_ctx.f) {
    all.forEach((c, i) => { const h = hookScore({ ...c, _allPts: _ctx.pts }, _ctx.f, _ctx.tone); c.hook = h.score; c.hookWhy = h.why; c._i = i; });
    all.forEach(c => { if (c._dir) c.hook += 6; });
    if (req && req.include && req.include.length) all.forEach(c => { if (req.include.some(t => c.main.includes(t))) c.hook += 8; else if (req.include.some(t => c.sub.includes(t))) c.hook += 4; });
    if (req && req.angles && req.angles.length) all.forEach(c => { if (req.angles.includes(c.angle)) c.hook += 3; });
    const FRE = { 演技: /演技|表演|增重|减重|饰演|角色|哭戏|对手戏|塑造|拼了/, 剧情: /讲述|故事|设定|反转|剧情/, 主题价值: /题材|意义|守护|现实|反战|主题/, 制作: /实拍|镜头|特效|拍了|场面/, 口碑: /评分|豆瓣|口碑|\d分/ };
    if (req && req.focus && req.focus.length) all.forEach(c => { for (const k of req.focus) if (FRE[k] && FRE[k].test(c.main + c.sub)) c.hook += FRE[k].test(c.main) ? 8 : 5; });
    all.sort((a, b) => (b.hook - a.hook) || (a._i - b._i));
  }
  const seenNorm = new Set([...exclude].map(normMain));
  const seenSub = new Set((excludeSubs || []).map(normMain));
  const dup = m => { const n = normMain(m); if (seenNorm.has(n)) return true; for (const x of seenNorm) if ((x.includes(n) || n.includes(x)) && Math.abs(x.length - n.length) <= 3) return true; return false; };
  let take = c => { res.push({ main: c.main, sub: c.sub, angle: c.angle, hook: c.hook, hookWhy: c.hookWhy }); seenMain.add(c.main); seenNorm.add(normMain(c.main)); seenAngle.add(c.angle); seenSub.add(normMain(c.sub)); seenSkel.add(skel(c.sub)); };
  // 骨架取“前两个分句”：只换结尾钩子不算换内容
  const skel = s2 => normMain(String(s2).replace(/>>$/, '').split(/[，,]/).slice(0, 2).join(''));
  const seenSkel = new Set((excludeSubs || []).map(x => normMain(String(x).replace(/>>$/, '').split(/[，,]/).slice(0, 2).join(''))));
  // 上一批用过的事实开头句，本批降权（否则每次都会挑同一句最高分的事实）
  const usedOpen = new Set((excludeSubs || []).map(x => String(x).replace(/>>$/, '').split(/[，,]/)[0]));
  if (usedOpen.size) all.forEach(c => { if (usedOpen.has(String(c.sub).replace(/>>$/, '').split(/[，,]/)[0])) { c.hook = (c.hook ?? 0) - 4; c._pen = true; } });
  if (usedOpen.size) all.sort((a, b) => (b.hook - a.hook) || (a._i - b._i));
  const dupSub = s2 => { const k = skel(s2); if (seenSub.has(normMain(s2)) || seenSkel.has(k)) return true; return false; };
  const openOf = s2 => String(s2).replace(/>>$/, '').split(/[，,]/)[0];
  const openCount = new Map();
  // 同一批里，同一个事实开头句最多用 2 条（否则 5 条会像同一句话换结尾）
  const cap = Math.max(1, Math.floor(count / 2));
  const overOpen = s2 => (openCount.get(openOf(s2)) || 0) >= cap;
  const takeBase = take;
  take = c => { takeBase(c); const k = openOf(c.sub); openCount.set(k, (openCount.get(k) || 0) + 1); };
  for (const c of all) if (res.length < count && c.ok && !dup(c.main) && !dupSub(c.sub) && !seenAngle.has(c.angle) && !overOpen(c.sub)) take(c);
  for (const c of all) if (res.length < count && c.ok && !dup(c.main) && !dupSub(c.sub) && !overOpen(c.sub)) take(c);
  for (const c of all) if (res.length < count && !seenMain.has(c.main) && !dup(c.main) && !dupSub(c.sub) && !overOpen(c.sub)) take(c);
  for (const c of all) if (res.length < count && !seenMain.has(c.main) && !overOpen(c.sub)) take(c);
  for (const c of all) if (res.length < count && !seenMain.has(c.main)) take(c);
  // 倒数第二档：副标题倒装（钩子在前），让开头不同
  if (res.length < count) {
    const HOOKPOOL = ['事情还在发酵', '说法不太一致', '后续可能还有变化', '细节值得注意', '这次动静不小', '当事人还没解释清楚', '圈内人怎么看', '影响还没结束'];
    for (const c of all) {
      if (res.length >= count) break;
      if (seenMain.has(c.main)) continue;
      const core = String(c.sub).replace(/>>$/, '');
      const h = HOOKPOOL[res.length % HOOKPOOL.length];
      if (core.includes(h)) continue;
      const candSub = normalizeSub(h + '，' + core);
      const vv = validate({ ...c, sub: candSub }, { req });
      if (vv.ok && !dupSub(vv.sub) && !overOpen(vv.sub)) take(vv);
    }
  }
  // 仍不足：把重复开头的事实句换成另一条事实 + 钩子（换事实，不是换结尾）
  if (res.length < count) {
    const tone = _ctx.tone || 'hype';
    const used = new Set([...openCount.keys()]);
    const pool = splitClauses(_ctx.text || '').flat().filter(cl => cl.length >= 6);
    for (const c of all) {
      if (res.length >= count) break;
      if (seenMain.has(c.main) || !overOpen(c.sub)) continue;
      for (const cl of pool) {
        if (used.has(cl)) continue;
        let sub2 = joinCl(cl, (String(c.sub).replace(/>>$/, '').split(/[，,]/).slice(-1)[0] || ''));
        if (pushLen(normalizeSub(sub2)) < LIMIT.subMin) sub2 = padSub(cl, tone, c.main.length) || sub2;
        const vv = validate({ ...c, sub: sub2 }, { req });
        if (vv.ok && !dupSub(vv.sub) && !overOpen(vv.sub)) { take(vv); break; }
      }
    }
  }
  // 仍不足：换开头引导语（换说法，不改事实）
  if (res.length < count) {
    const LEAD = ['看点：', '重点：', '一句话：', '划重点：', '事实是：', '这次是：'];
    for (const c of all) {
      if (res.length >= count) break;
      if (seenMain.has(c.main) || !overOpen(c.sub)) continue;
      for (const ld of LEAD) {
        const body = String(c.sub).replace(/>>$/, '');
        if (body.startsWith(ld.replace('：', ''))) continue;
        const vv = validate({ ...c, sub: normalizeSub(ld + body) }, { req });
        if (vv.ok && !dupSub(vv.sub) && !overOpen(vv.sub)) { take(vv); break; }
      }
    }
  }
  // 最后一档：只保证主标题不同，但字数/额外要求仍必须合规
  for (const c of all) if (res.length < count && !seenMain.has(c.main) && c.ok && !overOpen(c.sub)) take(c);
  for (const c of all) if (res.length < count && !seenMain.has(c.main) && c.ok) take(c);
  // 兜底凑条数（允许主标题近似，但字数必须合规）
  if (res.length < count) {
    const T = ['值得再看一遍', '这次真的不一样', '就看这一下', '分量不轻', '后面还有看点', '这次下本了'];
    let t = 0;
    for (const c of all) {
      if (res.length >= count) break;
      if (!c.ok) continue;
      for (let k = 0; k < T.length; k++) {
        const parts = String(c.sub).replace(/>>$/, '').split(/[，,]/);
        const body = parts.length > 2 ? parts.slice(0, -1).join('，') : parts.join('，');
        const cand = normalizeSub(joinCl(body, T[(t + k) % T.length]));
        const vv = validate({ ...c, sub: cand }, { req });
        if (vv.ok && !dupSub(vv.sub)) { take(vv); t += k + 1; break; }
      }
    }
  }
  // 仍不足：用同义改写把已有候选换成新说法（不新增事实）
  if (res.length < count) {
    for (const c of all) {
      if (res.length >= count) break;
      for (const v of mainVariants(c.main)) {
        if (res.length >= count) break;
        if (dup(v) || badMain(v)) continue;
        let sub2 = c.sub;
        if (dupSub(sub2)) sub2 = normalizeSub(c.sub.replace(/>>$/, '') + '，' + (FILLACHE[c.angle] || '这一点最戳人'));
        const vv = validate({ ...c, main: v, sub: sub2 }, { req });
        if (vv.ok && !dup(vv.main) && !dupSub(vv.sub)) { take(vv); continue; }
        const vv2 = validate({ ...c, main: v }, { req });
        if (vv2.ok && !dup(vv2.main) && !seenSub.has(normMain(vv2.sub))) take(vv2);
      }
    }
  }
  // 收尾清洗：批内重复，或与“历史批次”撞车的副标题，换结尾/换事实重写
  {
    const seenIn = new Set();
    const keep = new Set((excludeSubs || []).map(normMain));
    const pool = splitClauses(_ctx.text || '').flat().filter(cl => cl.length >= 6);
    const tone = _ctx.tone || 'hype';
    const TAILY = ['值得再看一遍', '这次真的不一样', '就看这一下', '分量不轻', '后面还有看点', '这次下本了', '细节都在这', '别眨眼'];
    const rewrap = (it, cand) => {
      const v = validate({ ...it, sub: cand }, { req });
      return v.ok ? v.sub : null;
    };
    for (const it of res) {
      const dup = keep.has(normMain(it.sub)) || seenIn.has(normMain(it.sub));
      if (dup) {
        let fixed = null;
        const body = String(it.sub).replace(/>>$/, '').split(/[，,]/);
        const head = body.slice(0, Math.max(1, body.length - 1)).join('，');
        for (const ty of TAILY) { fixed = rewrap(it, normalizeSub(joinCl(head, ty))); if (fixed && !keep.has(normMain(fixed)) && !seenIn.has(normMain(fixed))) break; fixed = null; }
        if (!fixed) for (const cl of pool) {
          for (const cand of [normalizeSub(cl), normalizeSub(joinCl(cl, FILLACHE[it.angle] || '')), padSub(cl, tone, it.main.length)]) {
            if (!cand) continue;
            const v = rewrap(it, cand);
            if (v && !keep.has(normMain(v)) && !seenIn.has(normMain(v))) { fixed = v; break; }
          }
          if (fixed) break;
        }
        if (fixed) it.sub = fixed;
      }
      keep.add(normMain(it.sub)); seenIn.add(normMain(it.sub));
    }
  }
  // 同批开头去重：同一个事实开头超过上限时，换一条其他事实分句当开头
  {
    const cap = Math.max(1, Math.floor(count / 2));
    const pool = splitClauses(_ctx.text || '').flat().filter(cl => cl.length >= 6);
    const cnt = new Map(), usedOpen = new Set(), subs = new Set(res.map(it => normMain(it.sub)));
    res.forEach(it => usedOpen.add(String(it.sub).replace(/>>$/, '').split(/[，,]/)[0]));
    for (const it of res) {
      const head0 = String(it.sub).replace(/>>$/, '').split(/[，,]/)[0];
      const n = (cnt.get(head0) || 0) + 1; cnt.set(head0, n);
      if (n <= cap) continue;
      const parts = String(it.sub).replace(/>>$/, '').split(/[，,]/);
      const tail = parts.slice(1).join('，');
      let fixed = null;
      for (const cl of pool) {
        if (usedOpen.has(cl) || cl === head0) continue;
        const cands = [tail ? normalizeSub(joinCl(cl, tail)) : normalizeSub(cl), padSub(cl, _ctx.tone || 'hype', it.main.length)].filter(Boolean);
        for (const cand of cands) {
          const v = validate({ ...it, sub: cand }, { req });
          if (v.ok && !subs.has(normMain(v.sub))) { fixed = v.sub; break; }
        }
        if (fixed) break;
      }
      if (fixed) {
        subs.delete(normMain(it.sub)); it.sub = fixed; subs.add(normMain(fixed));
        usedOpen.add(String(fixed).replace(/>>$/, '').split(/[，,]/)[0]); cnt.set(head0, n - 1);
      }
    }
  }
  // 最后一道：仍与历史批次撞车时，加一条有事实依据的后缀（换说法，不新增事实）
  {
    const keep = new Set((excludeSubs || []).map(normMain));
    const SUF = { hype: ['值得点开看', '这次别错过', '就等这一下'], neutral: ['后续仍在跟进', '更多细节待披露'], solemn: ['一路走好', '愿安息'], remember: ['想再看他一次', '这次真的告别了'] };
    const pool = SUF[_ctx.tone || 'hype'] || SUF.hype;
    for (const it of res) {
      if (!keep.has(normMain(it.sub))) { keep.add(normMain(it.sub)); continue; }
      const body = String(it.sub).replace(/>>$/, '').split(/[，,]/).slice(0, -1).join('，') || String(it.sub).replace(/>>$/, '');
      for (const s of pool) {
        const v = validate({ ...it, sub: normalizeSub(joinCl(body, s)) }, { req });
        if (v.ok && !keep.has(normMain(v.sub))) { it.sub = v.sub; break; }
      }
      keep.add(normMain(it.sub));
    }
  }
  return res;
}

function anglesFor(typeKey, toneKey) {
  if (typeKey === 'posthumous') return ANGLES.remember;
  if (typeKey === 'obituary') return ANGLES.solemn;
  const t = typeKey && typeKey !== 'auto' ? typeByKey(typeKey) : null;
  const tone = toneKey && toneKey !== 'auto' ? toneKey : (t ? t.tone : 'hype');
  return ANGLES[tone === 'solemn' ? (typeKey === 'auto' ? 'hype' : 'neutral') : tone];
}

window.PushRules = { withDirFacts, repeatedWorks, dedupeWork, parseRef, refLeak, depthDims, LIMIT, TONES, TYPES, ANGLES, typeByKey, pushLen, normalizeSub, validate, detectType, buildMessages, buildFixMessages, parseJSON, extractFacts, offlineDrafts, anglesFor, parseExtra, checkExtra, sellingPoints, hookScore };
