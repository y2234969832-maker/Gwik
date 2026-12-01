/* ============================================================
   快乐英语乐园 v2 · 应用逻辑
   纯前端 / 无依赖 / 进度存 localStorage
   ============================================================ */

/* ---------------- 常量 ---------------- */
const STORE_KEY = 'englishKidsProgress_v2';
const OLD_KEY   = 'englishKidsProgress_v1';
const VIEWS     = ['home','lessons','learn','game','result','review','parent'];
const DAY_MS    = 86400000;

/* ---------------- 小工具 ---------------- */
const $  = id => document.getElementById(id);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function dateKey(d=new Date()){
  const p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
}
function labelOf(it){ return it.type==='sentence' ? it.en : (it.word || it.en); }
function fmtDuration(ms){
  const m = Math.round(ms/60000);
  if(m < 1) return '不到 1 分钟';
  if(m < 60) return m + ' 分钟';
  return Math.floor(m/60) + ' 小时 ' + (m%60) + ' 分';
}
function canSpell(word){ return /^[a-zA-Z]+$/.test(word) && word.length <= 9; }

/* ---------------- 进度存取 ---------------- */
function blankProgress(){
  return {
    v: 2,
    totalStars: 0,
    bonusStars: 0,      // 每日任务奖励星（不算课时星）
    completed: {},      // chapterId: [lessonIndex...]
    lessonStars: {},    // chapterId: { lessonIndex: stars }
    wrong: {},          // "chapterId:idx": { n, t }
    daily: {},          // "YYYY-MM-DD": { lessons, correct, wrong, reviewed, ms, bonus }
    streak: { last:'', days:0 },
    last: null,         // { ch, idx }
    settings: { sound:true, rate:0.9 },
  };
}
function loadProgress(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){
      const p = JSON.parse(raw);
      return Object.assign(blankProgress(), p, {
        completed: p.completed || {}, lessonStars: p.lessonStars || {},
        wrong: p.wrong || {}, daily: p.daily || {},
        streak: p.streak || { last:'', days:0 },
        settings: Object.assign({ sound:true, rate:0.9 }, p.settings || {}),
      });
    }
    const old = localStorage.getItem(OLD_KEY);
    if(old){
      const o = JSON.parse(old);
      const p = blankProgress();
      p.totalStars    = o.totalStars || 0;
      p.completed     = o.completed || {};
      p.lessonStars   = o.lessonStars || {};
      return p;
    }
  }catch(e){ /* 坏数据就当新用户 */ }
  return blankProgress();
}
let progress = loadProgress();

function saveProgress(){
  recalcStars();
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }catch(e){}
}
function recalcStars(){
  let sum = 0;
  Object.keys(progress.lessonStars).forEach(ch=>{
    Object.keys(progress.lessonStars[ch]).forEach(k=> sum += progress.lessonStars[ch][k] || 0);
  });
  progress.totalStars = sum + (progress.bonusStars || 0);
  return progress.totalStars;
}
function today(){
  const k = dateKey();
  if(!progress.daily[k]){
    progress.daily[k] = { lessons:0, correct:0, wrong:0, reviewed:0, ms:0, bonus:false };
  }
  return progress.daily[k];
}
function chapterDone(ci){
  const ch = CHAPTERS[ci];
  const done = progress.completed[ch.id] || [];
  return done.length;
}
function chapterRatio(ci){
  const ch = CHAPTERS[ci];
  return ch.lessons.length ? chapterDone(ci)/ch.lessons.length : 0;
}
function chapterStars(ci){
  const ch = CHAPTERS[ci];
  const m = progress.lessonStars[ch.id] || {};
  return Object.keys(m).reduce((s,k)=> s + (m[k]||0), 0);
}
function isUnlocked(ci){
  if(ci === 0) return true;
  if(chapterRatio(ci-1) >= 0.6) return true;
  // 已经学过的章节（例如从旧版迁移来的存档）始终保持解锁
  const own = progress.completed[CHAPTERS[ci].id] || [];
  return own.length > 0;
}
function lessonStarsOf(ci, li){
  const ch = CHAPTERS[ci];
  return (progress.lessonStars[ch.id] || {})[li] || 0;
}
function isLessonDone(ci, li){
  const ch = CHAPTERS[ci];
  return (progress.completed[ch.id] || []).includes(li);
}

/* ---------------- 通知 / 弹窗 ---------------- */
function toast(msg){
  const wrap = $('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(()=> el.remove(), 1900);
}
let modalOkFn = null;
let modalWord = '';
function openModal({icon='🤔', title='确定吗？', text='', okText='确定', cancelText='取消', danger=false, onOk=null, confirmWord=''}={}){
  $('modalIcon').textContent = icon;
  $('modalTitle').textContent = title;
  $('modalText').textContent = text;
  $('modalOk').textContent = okText;
  $('modalCancel').textContent = cancelText;
  $('modalOk').className = 'btn ' + (danger ? 'btn-danger' : 'btn-primary');
  modalOkFn = onOk;
  modalWord = confirmWord || '';
  const box = $('modalPrompt');
  const input = $('modalInput');
  const hint = $('modalPromptHint');
  if(modalWord){
    box.hidden = false;
    input.value = '';
    input.placeholder = '输入「' + modalWord + '」';
    hint.textContent = '请输入「' + modalWord + '」' + modalWord.length + ' 个字，才能确认';
    hint.classList.remove('ok');
    $('modalOk').disabled = true;
    setTimeout(()=>{ try{ input.focus(); }catch(e){} }, 80);
  }else{
    box.hidden = true;
    $('modalOk').disabled = false;
  }
  $('modal').hidden = false;
}
function closeModal(){
  $('modal').hidden = true;
  modalOkFn = null;
  modalWord = '';
  $('modalPrompt').hidden = true;
  $('modalOk').disabled = false;
}
function checkModalWord(){
  if(!modalWord) return true;
  const ok = $('modalInput').value.trim() === modalWord;
  $('modalOk').disabled = !ok;
  $('modalPromptHint').classList.toggle('ok', ok);
  $('modalPromptHint').textContent = ok ? '可以点「' + modalWord + '」了' : '请输入「' + modalWord + '」' + modalWord.length + ' 个字，才能确认';
  return ok;
}
$('modalInput').addEventListener('input', checkModalWord);
$('modalInput').addEventListener('keydown', e=>{
  if(e.key === 'Enter' && !e.isComposing && checkModalWord()){ e.preventDefault(); $('modalOk').click(); }
});
$('modalCancel').onclick = closeModal;
$('modalOk').onclick = ()=>{ if(!checkModalWord()) return; const fn = modalOkFn; closeModal(); if(fn) fn(); };
$('modal').addEventListener('click', e=>{ if(e.target === $('modal')) closeModal(); });

function confetti(){
  const box = $('confetti');
  const colors = ['#ff8a3d','#ffc531','#4a9dff','#18b57a','#ff5c7a','#8a6cff','#ff8fb1'];
  for(let i=0;i<40;i++){
    const p = document.createElement('i');
    p.style.left = (Math.random()*100) + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (1.6 + Math.random()*1.2) + 's';
    p.style.animationDelay = (Math.random()*0.35) + 's';
    p.style.transform = 'rotate(' + (Math.random()*360) + 'deg)';
    box.appendChild(p);
    setTimeout(()=> p.remove(), 3200);
  }
}
function feedback(icon){
  const el = document.createElement('div');
  el.className = 'feedback';
  el.textContent = icon;
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 900);
}

/* ---------------- 音效（WebAudio 合成，无音频文件） ---------------- */
let actx = null;
function ensureAudio(){
  if(!progress.settings.sound) return null;
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    if(!actx) actx = new AC();
    if(actx.state === 'suspended') actx.resume();
    return actx;
  }catch(e){ return null; }
}
function tone(freq, delay, dur, type='sine', vol=0.07){
  const ctx = ensureAudio(); if(!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function sfxCorrect(){ tone(784,0,.12); tone(1046,.1,.18); }
function sfxWrong(){ tone(233,0,.16,'triangle',.06); tone(185,.13,.2,'triangle',.05); }
function sfxStar(){ tone(659,0,.1); tone(784,.09,.1); tone(1046,.18,.22); }
function sfxClick(){ tone(520,0,.05,'sine',.035); }

/* ---------------- 朗读 ---------------- */
const speechOK = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
let voices = [];
let enVoice = null;
let localVoice = null;
function pickVoice(){
  if(!speechOK) return;
  voices = window.speechSynthesis.getVoices() || [];
  if(!voices.length) return;
  const en = voices.filter(v => /^en/i.test(v.lang || ''));
  const score = v => {
    let s = 0;
    if(/en[-_]US/i.test(v.lang)) s += 4;
    if(/(female|samantha|zira|aria|jenny|google us english|microsoft aria)/i.test(v.name||'')) s += 3;
    if(/en[-_]GB/i.test(v.lang)) s += 1;
    if(v.localService) s += 2;
    return s;
  };
  en.sort((a,b)=> score(b) - score(a));
  enVoice = en[0] || null;
  // 本地音色才能可靠地改变语速（在线音色会忽略 rate）
  const locals = en.filter(v => v.localService);
  locals.sort((a,b)=> score(b) - score(a));
  localVoice = locals[0] || null;
}
if(speechOK){
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}
function utter(text, rate){
  if(!speechOK) return null;
  const u = new SpeechSynthesisUtterance(String(text));
  const wantSlow = typeof rate === 'number' && rate < 0.8;
  let v = enVoice;
  if(!v){ pickVoice(); v = enVoice; }
  // 慢读时如果当前是在线音色（它不认 rate），换成同语言的本地音色
  if(wantSlow && v && !v.localService && localVoice) v = localVoice;
  if(v) u.voice = v;
  u.lang = (v && v.lang) || 'en-US';
  u.rate = rate || progress.settings.rate || 0.9;
  u.pitch = 1.08;
  return u;
}
/* ---- 预生成的老师录音：能播录音就播录音，缺文件才回落到浏览器 TTS ---- */
const bank = { en: null, zh: null, ready: false, mode: 'path' };
const clipEl = (typeof Audio === 'function') ? new Audio() : null;
if(clipEl) clipEl.preload = 'auto';
let clipSettle = null;
let speechGen = 0;

function loadBank(){
  // file:// 下浏览器不允许 fetch 本地 json，所以优先用 audio/bank.js 挂到 window 上的数据
  const fromScript = window.AUDIO_BANK;
  if(fromScript && fromScript.en){
    bank.en = fromScript.en || {};
    bank.zh = fromScript.zh || {};
    bank.mode = (fromScript.v >= 3) ? 'b64' : 'path';
    bank.ready = true;
    return;
  }
  if(!window.fetch) return;
  fetch('audio/index.json', { cache: 'force-cache' })
    .then(r => (r && r.ok) ? r.json() : null)
    .then(d => {
      if(!d) return;
      bank.en = d.en || {};
      bank.zh = d.zh || {};
      bank.mode = 'path';
      bank.ready = true;
    })
    .catch(()=>{});
}
loadBank();

function bankEntry(text){
  const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if(!t) return null;
  if(bank.en && bank.en[t]) return bank.en[t];
  if(bank.zh && bank.zh[t]) return bank.zh[t];
  return null;
}

/* 录音在 bank.js 里是 base64，第一次用到时转成 Blob URL 再播；
   老格式（路径字符串）直接返回路径。 */
const clipUrls = new Map();
function b64ToBytes(b64){
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
  return out;
}
function clipUrl(text){
  const key = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if(!key) return null;
  if(clipUrls.has(key)) return clipUrls.get(key);
  const e = bankEntry(key);
  if(!e) return null;
  let url = null;
  if(typeof e === 'string'){
    url = (bank.mode === 'b64') ? URL.createObjectURL(new Blob([b64ToBytes(e)], { type: 'audio/mpeg' })) : e;
  }else if(e.n){
    url = e.n;
  }
  if(url) clipUrls.set(key, url);
  return url;
}

// 播一条 mp3；被下一条打断时会以 false 结束，避免队列卡住
function playClip(url, rate){
  if(clipSettle) clipSettle(false);
  return new Promise(resolve => {
    if(!clipEl || !url) return resolve(false);
    let settled = false;
    const settle = ok => {
      if(settled) return;
      settled = true;
      if(clipSettle === settle) clipSettle = null;
      resolve(ok);
    };
    clipSettle = settle;
    clipEl.onended = () => settle(true);
    clipEl.onerror = () => settle(false);
    try{
      clipEl.preservesPitch = true;   // 放慢时不变成“怪兽音”
      clipEl.mozPreservesPitch = true;
      clipEl.webkitPreservesPitch = true;
      clipEl.src = url;
      clipEl.playbackRate = rate || 1;
      const p = clipEl.play();
      if(p && p.catch) p.catch(() => settle(false));
    }catch(e){ settle(false); }
  });
}

function stopSpeak(){
  speechGen++;
  if(clipSettle) clipSettle(false);
  if(clipEl){ try{ clipEl.pause(); }catch(e){} }
  if(speechOK){ try{ window.speechSynthesis.cancel(); }catch(e){} }
}

function ttsSpeak(text, rate){
  if(!speechOK || !text) return;
  const u = utter(text, rate);
  if(!u) return;
  try{ window.speechSynthesis.speak(u); }catch(e){}
}

function ttsSpeakOnce(text, rate){
  return new Promise(resolve => {
    if(!speechOK || !text) return resolve();
    const u = utter(text, rate);
    if(!u) return resolve();
    u.onend = () => resolve();
    u.onerror = () => resolve();
    try{ window.speechSynthesis.speak(u); }catch(e){ resolve(); }
  });
}

function speakBanked(text, rate){
  if(!bank.ready) return Promise.resolve(false);
  const url = clipUrl(text);
  if(!url) return Promise.resolve(false);
  // 录音里已经是真人语速：「慢」用 0.62 倍速、「快」用 1.18 倍速，音调都保持不变
  const r = (typeof rate === 'number') ? rate : ((progress.settings && progress.settings.rate) || 0.9);
  const speed = r < 0.8 ? 0.62 : (r > 1.05 ? 1.18 : 1);
  return playClip(url, speed);
}

function speak(text, rate){
  if(!text) return;
  stopSpeak();
  const gen = speechGen;
  speakBanked(text, rate).then(ok => {
    if(ok || gen !== speechGen) return;
    ttsSpeak(text, rate);
  });
}

async function speakQueue(list, rate, gapMs){
  const queue = (list || []).filter(Boolean);
  if(!queue.length) return;
  stopSpeak();
  const gen = speechGen;
  const gap = gapMs || 0;
  for(let i = 0; i < queue.length; i++){
    if(gen !== speechGen) return;
    let ok = false;
    try{ ok = await speakBanked(queue[i], rate); }catch(e){ ok = false; }
    if(gen !== speechGen) return;
    if(!ok) await ttsSpeakOnce(queue[i], rate);
    if(i < queue.length - 1 && gap) await new Promise(r => setTimeout(r, gap));
  }
}

// 慢读：直接播预生成的慢速录音（录音里语速已经放慢），没有录音才退回 TTS 的 0.45
function speakSlow(){
  const item = CHAPTERS[cur.ci].lessons[cur.li];
  const btn = $('slowBtn');
  if(btn){
    if(!btn.dataset.restore) btn.dataset.restore = btn.textContent;
    btn.textContent = '🐢 慢慢读…';
    clearTimeout(btn._t);
    btn._t = setTimeout(()=>{
      if(btn.dataset.restore) btn.textContent = btn.dataset.restore;
      delete btn.dataset.restore;
    }, 1600);
  }
  if(item.type === 'letter'){
    speakQueue([item.letter, item.word], 0.45, 300);
  }else if(item.type === 'sentence'){
    speak(item.en, 0.45);
  }else{
    speak(item.word, 0.45);
  }
}

// 结果页的一句真人鼓励
function praise(stars){
  if(!bank.ready) return;
  const line = stars >= 3 ? '真棒！' : (stars === 2 ? '很好，我们再试一次。' : '慢一点，不要着急。');
  setTimeout(()=> speak(line, 0.9), 600);
}

/* ---------------- 视图切换 ---------------- */
let view = 'home';
function show(v){
  view = v;
  VIEWS.forEach(s=>{
    const el = $('screen-' + s);
    if(el) el.classList.toggle('active', s === v);
  });
  document.body.classList.toggle('hide-tab', v==='learn' || v==='game' || v==='result');
  $$('.tab').forEach(t=> t.classList.toggle('active', t.dataset.nav === v));
  window.scrollTo(0,0);
  updateStats();
}
function updateStats(){
  const prev = progress.totalStars;
  const total = recalcStars();
  $('starCount').textContent = total;
  $('streakBadge').textContent = progress.streak.days || 0;
  $('muteBtn').textContent = progress.settings.sound ? '🔊' : '🔇';
  if(prev !== total) saveProgress();   // 派生值变化时回写，保持存档一致
}

/* ---------------- 首页 ---------------- */
let cur = { ci:0, li:0 };

function renderHome(){
  updateStats();

  // 问候语
  const h = new Date().getHours();
  const hi = h < 11 ? '早上好呀' : h < 14 ? '中午好呀' : h < 18 ? '下午好呀' : '晚上好呀';
  $('heroHi').textContent = hi + '，小朋友';
  const titles = ['今天也要开心学英语呀','跟着小熊闯一关吧','学会一个词，就多一颗星星','慢慢来，你最棒'];
  $('heroTitle').textContent = titles[new Date().getDate() % titles.length];

  // 继续学习：上次的课如果已经学过，就顺延到下一课
  const cc = $('continueCard');
  let target = progress.last;
  if(!target || !findLesson(target.ch, target.idx)){
    target = { ch: CHAPTERS[0].id, idx: 0 };
  }
  let tci = CHAPTERS.findIndex(c => c.id === target.ch);
  if(isLessonDone(tci, target.idx)){
    if(target.idx + 1 < CHAPTERS[tci].lessons.length){
      target = { ch: target.ch, idx: target.idx + 1 };
    }else if(tci + 1 < CHAPTERS.length && isUnlocked(tci + 1)){
      tci += 1;
      target = { ch: CHAPTERS[tci].id, idx: 0 };
    }
  }
  const tItem = CHAPTERS[tci].lessons[target.idx];
  const tCh = CHAPTERS[tci];
  cc.innerHTML = `
    <div class="cc-icon">${focusEmoji(tItem)}</div>
    <div class="cc-body">
      <div class="cc-kicker">${progress.last ? '继续上次' : '从这里开始'}</div>
      <div class="cc-title">${tCh.name} · ${lessonTitle(tItem)}</div>
    </div>
    <div class="cc-go">去学习 ➜</div>`;
  cc.onclick = ()=>{ sfxClick(); openLearn(tci, target.idx); };

  // 每日任务
  const d = today();
  const tasks = [
    { name:'学 2 课',      now: d.lessons,  goal: 2 },
    { name:'答对 10 道题', now: d.correct,  goal: 10 },
    { name:'复习 3 个错词',now: d.reviewed, goal: 3 },
  ];
  tasks.forEach(t=> t.done = t.now >= t.goal);
  const doneCount = tasks.filter(t=>t.done).length;
  $('dailyCard').innerHTML = `
    <div class="daily-head">
      <h3>🎯 今日小目标</h3>
      <span>${doneCount}/3 完成</span>
    </div>
    ${tasks.map(t=>`
      <div class="daily-task">
        <div class="dt-dot ${t.done?'on':''}">${t.done?'✓':''}</div>
        <div class="dt-name ${t.done?'done':''}">${t.name}</div>
        <div class="dt-num">${Math.min(t.now,t.goal)}/${t.goal}</div>
      </div>`).join('')}
    <div class="daily-bar"><i style="width:${Math.round(doneCount/tasks.length*100)}%"></i></div>`;

  // 全部完成奖励 5 颗星（每天一次）
  if(doneCount === 3 && !d.bonus){
    d.bonus = true;
    progress.bonusStars = (progress.bonusStars || 0) + 5;
    saveProgress();
    toast('今日目标全部完成，奖励 5 颗星 ⭐');
    sfxStar();
    updateStats();
  }

  // 地图
  $('mapSub').textContent = CHAPTERS.length + ' 大关';
  const list = $('chapterList');
  list.innerHTML = '';
  CHAPTERS.forEach((ch, ci)=>{
    const done = chapterDone(ci);
    const total = ch.lessons.length;
    const locked = !isUnlocked(ci);
    const node = document.createElement('div');
    node.className = 'chapter' + (locked ? ' locked' : '') + (done === total ? ' done' : '');
    node.style.setProperty('--c', ch.color);
    node.style.setProperty('--c-bg', ch.bg);
    node.innerHTML = `
      <div class="ch-icon">${ch.icon}</div>
      <div class="ch-body">
        <div class="ch-top">
          <div class="ch-name">${ch.name}</div>
          <div class="ch-stars">⭐ ${chapterStars(ci)}</div>
        </div>
        <div class="ch-desc">${ch.desc}</div>
        <div class="ch-bar"><i style="width:${Math.round(done/total*100)}%"></i></div>
      </div>
      <div class="ch-side">
        <div class="ch-count">${done}/${total}</div>
        <div class="ch-arrow">${locked ? '🔒' : '➜'}</div>
      </div>`;
    node.onclick = ()=>{
      sfxClick();
      if(locked){ toast('先完成上一关 60% 的课就能解锁啦～'); return; }
      openLessons(ci);
    };
    list.appendChild(node);
  });
}

function focusEmoji(item){ return item.emoji || '⭐'; }
function lessonTitle(item){
  if(item.type === 'letter') return item.letter + ' ' + item.word;
  return item.word || item.en;
}
function findLesson(chId, idx){
  const ci = CHAPTERS.findIndex(c=> c.id === chId);
  if(ci < 0) return null;
  if(idx < 0 || idx >= CHAPTERS[ci].lessons.length) return null;
  return { ci, item: CHAPTERS[ci].lessons[idx] };
}

/* ---------------- 课目录 ---------------- */
function openLessons(ci){
  cur.ci = ci;
  renderLessons(ci);
  show('lessons');
}
function renderLessons(ci){
  const ch = CHAPTERS[ci];
  $('lessonHeadIcon').textContent = ch.icon;
  $('lessonHeadIcon').style.setProperty('--c-bg', ch.bg);
  $('lessonHeadName').textContent = ch.name;
  $('lessonHeadDesc').textContent = ch.desc;
  $('lessonHeadProgress').textContent = chapterDone(ci) + '/' + ch.lessons.length;

  const doneList = progress.completed[ch.id] || [];
  const nextIdx = ch.lessons.findIndex((_,i)=> !doneList.includes(i));
  const grid = $('lessonGrid');
  grid.innerHTML = '';
  ch.lessons.forEach((item, li)=>{
    const b = document.createElement('button');
    b.className = 'lesson-chip' + (doneList.includes(li) ? ' done':'') + (li === nextIdx ? ' next':'');
    b.type = 'button';
    const stars = lessonStarsOf(ci, li);
    b.innerHTML = `
      <span class="lc-emoji">${item.emoji}</span>
      <span class="lc-label">${item.type==='letter' ? item.letter : (item.word || '句子')}</span>
      <span class="lc-stars">${'★'.repeat(stars)}</span>`;
    b.onclick = ()=>{ sfxClick(); openLearn(ci, li); };
    grid.appendChild(b);
  });
}

/* ---------------- 学习卡 ---------------- */
function openLearn(ci, li){
  cur.ci = ci; cur.li = li;
  progress.last = { ch: CHAPTERS[ci].id, idx: li };
  saveProgress();
  markSession();
  renderLearn();
  show('learn');
}
function renderLearn(){
  const ch = CHAPTERS[cur.ci];
  const item = ch.lessons[cur.li];
  const card = document.querySelector('.learn-card');
  card.style.setProperty('--c-bg', ch.bg);

  $('learnMeta').textContent = `第 ${cur.li+1} / ${ch.lessons.length} 课 · ${ch.name}`;
  $('learn-emoji').textContent = item.emoji;

  const titleEl = $('learn-title');
  titleEl.classList.toggle('sentence', item.type === 'sentence');
  if(item.type === 'letter'){
    titleEl.textContent = item.letter + ' ' + item.letter.toLowerCase();
    $('learn-sub').textContent = `${item.word} · ${item.zh}`;
  }else if(item.type === 'sentence'){
    titleEl.textContent = item.en;
    $('learn-sub').textContent = item.zh;
  }else{
    titleEl.textContent = item.word;
    $('learn-sub').textContent = `${item.zh} · ${item.group || ''}`.replace(/ · $/,'');
  }

  const nextText = cur.li >= ch.lessons.length - 1 ? '开始闯关 →' : '开始闯关 →';
  $('nextLearn').textContent = nextText;
  $('prevLearn').disabled = cur.li === 0;
  $('prevLearn').style.opacity = cur.li === 0 ? .45 : 1;

  // 下一课：本章还有课就直接跳；章末且下一章已解锁就进下一章
  const isLastLesson = cur.li >= ch.lessons.length - 1;
  const nextChOpen = cur.ci + 1 < CHAPTERS.length && isUnlocked(cur.ci + 1);
  const skipBtn = $('nextLesson');
  if(!isLastLesson){
    skipBtn.textContent = '跳过这课，看下一课 →';
    skipBtn.disabled = false; skipBtn.style.opacity = 1;
  }else if(nextChOpen){
    skipBtn.textContent = '这一章学完了，去下一章 →';
    skipBtn.disabled = false; skipBtn.style.opacity = 1;
  }else{
    skipBtn.textContent = cur.ci + 1 < CHAPTERS.length ? '先闯关解锁下一章 →' : '这是最后一课啦';
    skipBtn.disabled = true; skipBtn.style.opacity = .45;
  }

  // 点标题也能读
  titleEl.onclick = ()=> speakCurrent();

  $('speakBtn').onclick = ()=>{ sfxClick(); speakCurrent(); };
  $('slowBtn').onclick  = ()=>{ sfxClick(); speakSlow(); };
  $('prevLearn').onclick = ()=>{ if(cur.li > 0){ sfxClick(); cur.li--; progress.last={ch:ch.id,idx:cur.li}; saveProgress(); renderLearn(); } };
  $('nextLearn').onclick = ()=>{ sfxClick(); startLessonGame(); };
  $('nextLesson').onclick = ()=>{ sfxClick(); gotoNextLearn(); };

  if(!speechOK && !bank.ready){
    $('speakBtn').disabled = true;
    $('speakBtn').textContent = '这台设备不支持朗读';
    $('slowBtn').disabled = true;
  }

  // 自动朗读：字母课先读字母名，再读例词
  if(item.type === 'letter') setTimeout(()=> speakQueue([item.letter, item.word]), 380);
  else setTimeout(()=> speak(item.type === 'sentence' ? item.en : item.word), 380);
}
function speakCurrent(rate){
  const item = CHAPTERS[cur.ci].lessons[cur.li];
  if(item.type === 'letter') speakQueue([item.letter, item.word], rate);
  else speak(item.type === 'sentence' ? item.en : item.word, rate);
}
// 不闯关，直接看下一课（不想做题时也能往下翻）
function gotoNextLearn(){
  const ch = CHAPTERS[cur.ci];
  if(cur.li < ch.lessons.length - 1){
    cur.li++;
    progress.last = { ch: ch.id, idx: cur.li };
    saveProgress();
    renderLearn();
    return;
  }
  if(cur.ci + 1 < CHAPTERS.length && isUnlocked(cur.ci + 1)){
    openLearn(cur.ci + 1, 0);
    return;
  }
  toast(cur.ci + 1 < CHAPTERS.length ? '先闯关把这一章学到 60%，下一章就解锁啦～' : '这已经是最后一课啦');
}

/* ---------------- 题目生成 ---------------- */
function uniqueByLabel(list){
  const seen = new Set();
  return list.filter(it=>{
    const k = labelOf(it);
    if(seen.has(k)) return false;
    seen.add(k); return true;
  });
}
function letterOptions(correct){
  const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l=> l !== correct);
  return [correct, ...shuffle(pool).slice(0,3)];
}
function buildQuestions(item, ci){
  const all = CHAPTERS[ci].lessons;
  const others = uniqueByLabel(shuffle(all.filter(x=> x !== item && labelOf(x) !== labelOf(item))));
  const picks = others.slice(0,3);

  const qs = [];
  qs.push({ kind:'listen',  item, options:[item, ...picks] });
  qs.push({ kind:'picture', item, options:[item, ...picks] });

  if(item.type === 'letter'){
    qs.push({ kind:'letter', item, letters: letterOptions(item.letter) });
  }else if(item.type === 'word' && canSpell(item.word)){
    qs.push({ kind:'spell', item, letters: shuffle(item.word.split('')) });
  }
  return qs;
}

/* ---------------- 游戏引擎 ---------------- */
let game = null;
let sessionStart = 0;

function markSession(){ if(!sessionStart) sessionStart = Date.now(); }
function addSessionTime(){
  if(!sessionStart) return;
  const d = today();
  d.ms += Math.min(Date.now() - sessionStart, 5 * 60000);
  sessionStart = 0;
}

function startLessonGame(){
  const item = CHAPTERS[cur.ci].lessons[cur.li];
  game = {
    mode: 'lesson',
    ci: cur.ci, li: cur.li,
    questions: buildQuestions(item, cur.ci),
    i: 0,
    firstTry: 0,
    wrong: 0,
    locked: false,
    qWrong: false,
    spellFails: 0,
  };
  $('gameName').textContent = '闯关小游戏';
  markSession();
  renderQuestion();
  show('game');
}

function renderDots(){
  const dots = $('gameDots');
  const qs = game.questions;
  dots.innerHTML = '';
  for(let i=0;i<qs.length;i++){
    const d = document.createElement('i');
    if(i < game.i) d.classList.add('ok');
    if(i === game.i) d.classList.add('on');
    dots.appendChild(d);
  }
}

function renderQuestion(){
  const g = game;
  if(!g) return;
  renderDots();
  const board = $('gameBoard');
  const q = g.questions[g.i];
  const item = q.item;
  board.innerHTML = '';
  g.locked = false;
  g.qWrong = false;

  /* ---- 听音选图 ---- */
  if(q.kind === 'listen'){
    const prompt = document.createElement('div');
    prompt.className = 'game-prompt';
    prompt.textContent = '听一听，选出正确的图片';
    board.appendChild(prompt);

    const hint = document.createElement('div');
    hint.className = 'game-hint';
    hint.textContent = '点喇叭可以再听一次';
    board.appendChild(hint);

    const orb = document.createElement('button');
    orb.className = 'listen-orb';
    orb.type = 'button';
    orb.textContent = '🔊';
    orb.setAttribute('aria-label', '再听一次');
    board.appendChild(orb);
    const playAudio = ()=>{ sfxClick(); speak(item.word || item.en); };
    orb.onclick = playAudio;
    setTimeout(()=> speak(item.type === 'letter' ? item.word : (item.word || item.en)), 200);

    const opts = document.createElement('div');
    opts.className = 'options';
    if(item.type === 'sentence') opts.style.gridTemplateColumns = '1fr';
    shuffle(q.options).forEach(opt=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.innerHTML = item.type === 'sentence'
        ? `<span class="opt-emoji">${opt.emoji}</span><span class="opt-word" style="font-size:15px">${opt.en}</span>`
        : `<span class="opt-emoji">${opt.emoji}</span>`;
      b.onclick = ()=> answerOption(b, labelOf(opt) === labelOf(item));
      opts.appendChild(b);
    });
    board.appendChild(opts);
  }

  /* ---- 看图选词 ---- */
  else if(q.kind === 'picture'){
    const prompt = document.createElement('div');
    prompt.className = 'game-prompt';
    prompt.textContent = '看图，选出对应的英语';
    board.appendChild(prompt);

    const orb = document.createElement('div');
    orb.className = 'picture-orb';
    orb.textContent = item.emoji;
    board.appendChild(orb);

    const opts = document.createElement('div');
    opts.className = 'options';
    if(item.type === 'sentence') opts.style.gridTemplateColumns = '1fr';
    shuffle(q.options).forEach(opt=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.innerHTML = `<span class="opt-word" ${item.type==='sentence' ? 'style="font-size:15px"' : ''}>${labelOf(opt)}</span>`;
      b.onclick = ()=> answerOption(b, labelOf(opt) === labelOf(item));
      opts.appendChild(b);
    });
    board.appendChild(opts);
  }

  /* ---- 选首字母 ---- */
  else if(q.kind === 'letter'){
    const prompt = document.createElement('div');
    prompt.className = 'game-prompt';
    prompt.textContent = '这个词开头的字母是？';
    board.appendChild(prompt);

    const orb = document.createElement('div');
    orb.className = 'picture-orb';
    orb.style.fontSize = '64px';
    orb.innerHTML = `${item.emoji}<div style="font-family:var(--font-en);font-size:20px;margin-top:-6px;color:#7a7186">${item.word}</div>`;
    board.appendChild(orb);

    const opts = document.createElement('div');
    opts.className = 'options';
    opts.style.gridTemplateColumns = 'repeat(4,1fr)';
    shuffle(q.letters).forEach(letter=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.style.fontSize = '28px';
      b.style.minHeight = '76px';
      b.innerHTML = `<span style="font-family:var(--font-en)">${letter}</span>`;
      b.onclick = ()=> answerOption(b, letter === item.letter);
      opts.appendChild(b);
    });
    board.appendChild(opts);
    setTimeout(()=> speak(item.word), 200);
  }

  /* ---- 拼单词 ---- */
  else if(q.kind === 'spell'){
    renderSpell(q, board);
  }
}

function answerOption(btn, isCorrect){
  if(!game || game.locked) return;
  const q = game.questions[game.i];

  if(isCorrect){
    game.locked = true;
    btn.classList.add('correct');
    $$('#gameBoard .option').forEach(b=>{
      b.disabled = true;
      if(b !== btn) b.classList.add('dim');
    });
    if(!game.qWrong) game.firstTry++;
    sfxCorrect();
    feedback('✅');
    speak(q.item.word || q.item.en);
    setTimeout(nextQuestion, 900);
  }else{
    if(!game.qWrong){
      game.qWrong = true;
      game.wrong++;
      recordWrong(q.item);
    }
    btn.classList.add('wrong');
    sfxWrong();
    feedback('❌');
    setTimeout(()=>{
      btn.classList.remove('wrong');
      btn.classList.add('dim');
      btn.disabled = true;
    }, 620);
  }
}

function nextQuestion(){
  if(!game) return;
  game.i++;
  if(game.i >= game.questions.length) finishGame();
  else renderQuestion();
}

/* ---- 拼单词 ---- */
function renderSpell(q, board){
  const item = q.item;
  const word = item.word;
  const prompt = document.createElement('div');
  prompt.className = 'game-prompt';
  prompt.textContent = '拼一拼这个单词';
  board.appendChild(prompt);

  const emoji = document.createElement('div');
  emoji.className = 'spell-emoji';
  emoji.textContent = item.emoji;
  board.appendChild(emoji);

  const zh = document.createElement('div');
  zh.className = 'spell-zh';
  zh.textContent = item.zh;
  board.appendChild(zh);

  const slotsEl = document.createElement('div');
  slotsEl.className = 'spell-slots';
  word.split('').forEach(()=>{
    const s = document.createElement('div');
    s.className = 'spell-slot';
    slotsEl.appendChild(s);
  });
  board.appendChild(slotsEl);

  const pool = document.createElement('div');
  pool.className = 'letter-pool';
  board.appendChild(pool);

  const tools = document.createElement('div');
  tools.className = 'spell-tools';
  const tip = document.createElement('div');
  tip.className = 'spell-tip';
  tip.textContent = '点字母填进去 · 点格子里的字母可以取回';
  tools.appendChild(tip);
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn btn-ghost btn-sm';
  clearBtn.textContent = '↩︎ 全部清空';
  tools.appendChild(clearBtn);
  board.appendChild(tools);

  const hintEl = document.createElement('div');
  hintEl.className = 'game-hint';
  hintEl.style.marginTop = '10px';
  board.appendChild(hintEl);

  const slots = Array.from(slotsEl.children);
  const chips = [];

  q.letters.forEach((letter, idx)=>{
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'letter-chip';
    c.textContent = letter;
    c.dataset.idx = String(idx);
    c.onclick = ()=>{
      if(c.classList.contains('used')) return;
      const empty = slots.findIndex(s=> !s.textContent);
      if(empty === -1) return;
      slots[empty].textContent = letter;
      slots[empty].classList.add('filled');
      slots[empty].dataset.chip = c.dataset.idx;
      c.classList.add('used');
      sfxClick();
      check();
    };
    pool.appendChild(c);
    chips.push(c);
  });

  function clearAll(){
    slots.forEach(s=>{
      s.textContent = '';
      s.classList.remove('filled');
      delete s.dataset.chip;
    });
    chips.forEach(c=> c.classList.remove('used'));
  }
  clearBtn.onclick = ()=>{ clearAll(); hintEl.textContent = ''; };

  // 点已填的格子可以撤回（修复旧版放错字母无法修改的问题）
  slots.forEach((slot, i)=>{
    slot.onclick = ()=>{
      if(!slot.textContent) return;
      const chipIdx = slot.dataset.chip;
      const chip = chips[Number(chipIdx)];
      if(chip) chip.classList.remove('used');
      slot.textContent = '';
      slot.classList.remove('filled');
      delete slot.dataset.chip;
      sfxClick();
    };
  });

  function check(){
    if(!slots.every(s=> s.textContent)) return;
    const answer = slots.map(s=> s.textContent).join('');
    if(answer.toLowerCase() === word.toLowerCase()){
      game.locked = true;
      if(!game.qWrong) game.firstTry++;
      sfxCorrect();
      feedback('🎉');
      slots.forEach(s=> s.classList.add('filled'));
      speak(word);
      setTimeout(nextQuestion, 950);
    }else{
      game.wrong++;
      game.qWrong = true;
      game.spellFails++;
      recordWrong(item);
      sfxWrong();
      feedback('❌');
      slotsEl.animate(
        [{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],
        {duration:380, easing:'ease-in-out'}
      );
      setTimeout(()=>{
        clearAll();
        if(game.spellFails >= 2){
          hintEl.textContent = `小提示：第一个字母是 ${word[0].toUpperCase()}`;
        }
      }, 620);
    }
  }

  setTimeout(()=> speak(word), 200);
}

/* ---- 错题记录 ---- */
function recordWrong(item){
  if(!game) return;
  let ci, li;
  if(game.mode === 'review'){
    const q = game.questions[game.i];
    if(!q || !q.entry) return;
    ci = q.entry.ci; li = q.entry.li;
  }else{
    ci = game.ci; li = game.li;
  }
  const ch = CHAPTERS[ci];
  if(!ch || !ch.lessons[li]) return;
  const key = ch.id + ':' + li;
  const w = progress.wrong[key] || { n:0, t:0 };
  w.n++; w.t = Date.now();
  progress.wrong[key] = w;
  saveProgress();
}

/* ---------------- 结算 ---------------- */
function finishGame(){
  const n = game.questions.length;
  const stars = game.firstTry >= n ? 3 : game.firstTry >= Math.ceil(n * 0.6) ? 2 : 1;

  const ci = game.ci, li = game.li;
  const ch = CHAPTERS[ci];
  const item = ch.lessons[li];

  const done = progress.completed[ch.id] = progress.completed[ch.id] || [];
  if(!done.includes(li)) done.push(li);
  progress.lessonStars[ch.id] = progress.lessonStars[ch.id] || {};
  progress.lessonStars[ch.id][li] = Math.max(progress.lessonStars[ch.id][li] || 0, stars);

  // 今日统计
  const d = today();
  d.lessons += 1;
  d.correct += game.firstTry;
  d.wrong   += game.wrong;
  addSessionTime();

  // 连续天数
  const t = dateKey();
  const y = dateKey(new Date(Date.now() - DAY_MS));
  if(progress.streak.last !== t){
    progress.streak.days = progress.streak.last === y ? (progress.streak.days || 0) + 1 : 1;
    progress.streak.last = t;
  }

  progress.last = { ch: ch.id, idx: li };
  recalcStars();
  saveProgress();
  updateStats();

  const chUnlockedNow = isUnlocked(Math.min(ci + 1, CHAPTERS.length - 1)) && ci + 1 < CHAPTERS.length;

  $('resultEmoji').textContent = stars === 3 ? '🎉' : stars === 2 ? '👏' : '💪';
  $('resultTitle').textContent = stars === 3 ? '满分闯关！' : stars === 2 ? '做得很棒！' : '继续加油！';
  $('resultMsg').textContent =
    `学会了「${lessonTitle(item)}」· ${item.zh || ''}\n答对 ${game.firstTry}/${n} 题` +
    (chUnlockedNow && isUnlocked(ci+1) && ci+1 > 0 ? `\n新关卡「${CHAPTERS[ci+1].name}」解锁啦！` : '');

  renderStars(stars);
  $('btnAgain').onclick = ()=>{ startLessonGame(); };
  $('btnNext').onclick  = ()=>{ gotoNextLesson(ci, li); };
  $('resultHome').onclick = ()=>{ renderHome(); show('home'); };

  show('result');
  sfxStar();
  if(stars === 3) confetti();
  praise(stars);
}
function renderStars(stars){
  const box = $('resultStars');
  box.innerHTML = '';
  for(let i=0;i<3;i++){
    const s = document.createElement('span');
    s.textContent = '⭐';
    if(i < stars){
      box.appendChild(s);
      setTimeout(()=> s.classList.add('show'), 150 + i * 220);
    }else{
      s.classList.add('ghost');
      box.appendChild(s);
    }
  }
}
function gotoNextLesson(ci, li){
  const ch = CHAPTERS[ci];
  if(li + 1 < ch.lessons.length){
    openLearn(ci, li + 1);
  }else if(ci + 1 < CHAPTERS.length){
    if(isUnlocked(ci + 1)) openLearn(ci + 1, 0);
    else { openLessons(ci); toast('这一关学完啦，继续完成本关剩下的课就能解锁下一关～'); }
  }else{
    renderHome(); show('home');
    toast('所有课程都学完啦，你真棒！🎉');
  }
}

/* ---------------- 错题本 ---------------- */
function wrongEntries(){
  const out = [];
  Object.keys(progress.wrong).forEach(key=>{
    const [chId, idxStr] = key.split(':');
    const ci = CHAPTERS.findIndex(c=> c.id === chId);
    if(ci < 0) return;
    const li = Number(idxStr);
    const item = CHAPTERS[ci].lessons[li];
    if(!item) return;
    out.push({ key, ci, li, item, n: progress.wrong[key].n || 1 });
  });
  return out.sort((a,b)=> b.n - a.n);
}
function renderReview(){
  const list = wrongEntries();
  $('reviewCount').textContent = list.length + ' 个词';
  const box = $('reviewList');
  box.innerHTML = '';

  if(!list.length){
    box.innerHTML = `
      <div class="empty">
        <span class="em-emoji">🌈</span>
        还没有错题，太棒啦！<br/>答错的词会自动收进这里。
      </div>`;
  }else{
    list.forEach(w=>{
      const row = document.createElement('div');
      row.className = 'review-row';
      row.innerHTML = `
        <div class="rv-emoji">${w.item.emoji}</div>
        <div class="rv-body">
          <div class="rv-word">${labelOf(w.item)}</div>
          <div class="rv-zh">${w.item.zh || ''}</div>
        </div>
        <div class="rv-count">错 ${w.n} 次</div>`;
      box.appendChild(row);
    });
  }
  $('reviewStart').disabled = !list.length;
  $('reviewClear').disabled = !list.length;
  $('reviewStart').textContent = list.length ? `开始复习 (${Math.min(list.length,8)}) 🚀` : '开始复习 🚀';
}
$('reviewStart').onclick = ()=>{ if(wrongEntries().length) startReview(); };
$('reviewClear').onclick = ()=>{
  openModal({
    icon:'🗑️', title:'清空错题本？', text:'清空后这些词就不再出现在复习里了。',
    okText:'清空', danger:true,
    onOk(){ progress.wrong = {}; saveProgress(); renderReview(); toast('错题本已清空'); }
  });
};

function startReview(){
  const entries = wrongEntries().slice(0, 8);
  if(!entries.length){ renderReview(); show('review'); return; }

  const questions = entries.map(e=>{
    const pool = uniqueByLabel(shuffle(CHAPTERS[e.ci].lessons.filter(x=> x !== e.item && labelOf(x) !== labelOf(e.item))));
    return { kind:'picture', item:e.item, entry:e, options:[e.item, ...pool.slice(0,3)] };
  });

  game = {
    mode:'review',
    ci: entries[0].ci, li: entries[0].li,
    questions,
    i: 0, firstTry: 0, wrong: 0, locked:false, qWrong:false, spellFails:0,
    queue: entries,
  };
  $('gameName').textContent = '错题复习';
  markSession();
  renderQuestion();
  show('game');
}

function finishReview(){
  const correctKeys = [];
  game.questions.forEach(q=>{
    if(!q.__wrong && q.entry) correctKeys.push(q.entry.key);
  });
  correctKeys.forEach(k=>{ delete progress.wrong[k]; });

  const d = today();
  d.reviewed += correctKeys.length;
  d.correct += game.firstTry;
  d.wrong += game.wrong;
  addSessionTime();

  const t = dateKey();
  const y = dateKey(new Date(Date.now() - DAY_MS));
  if(progress.streak.last !== t){
    progress.streak.days = progress.streak.last === y ? (progress.streak.days || 0) + 1 : 1;
    progress.streak.last = t;
  }
  recalcStars();
  saveProgress();
  updateStats();

  const left = wrongEntries().length;
  $('resultEmoji').textContent = correctKeys.length ? '🌟' : '💪';
  $('resultTitle').textContent = '复习完成！';
  $('resultMsg').textContent = correctKeys.length
    ? `答对了 ${correctKeys.length} 个词，已经毕业啦` + (left ? `，还有 ${left} 个词下次再练。` : '，错题本清空啦！')
    : `这次还没有一次答对，${left} 个词留在错题本里，再练一次吧。`;
  const stars = correctKeys.length >= game.questions.length ? 3 : correctKeys.length >= Math.ceil(game.questions.length*0.6) ? 2 : 1;
  renderStars(stars);
  $('btnAgain').onclick = ()=>{ if(wrongEntries().length) startReview(); else { renderReview(); show('review'); } };
  $('btnNext').onclick  = ()=>{ renderReview(); show('review'); };
  $('resultHome').onclick = ()=>{ renderHome(); show('home'); };

  show('result');
  if(correctKeys.length) { sfxStar(); confetti(); }
}

/* 覆盖 finishGame 的调用：在 nextQuestion 里判断模式 */
const _finishGame = finishGame;
function endGame(){
  if(game && game.mode === 'review') finishReview();
  else _finishGame();
}
nextQuestion = function(){
  if(!game) return;
  if(game.mode === 'review') game.questions[game.i].__wrong = game.qWrong || game.questions[game.i].__wrong;
  game.i++;
  if(game.i >= game.questions.length) endGame();
  else renderQuestion();
};

/* ---------------- 家长页 ---------------- */
function renderParent(){
  const d = today();
  const totalDone = CHAPTERS.reduce((n,_,ci)=> n + chapterDone(ci), 0);
  const cards = [
    { num: progress.totalStars, label:'累计星星 ⭐' },
    { num: `${totalDone}/${TOTAL_LESSONS}`, label:'已学会的课' },
    { num: progress.streak.days || 0, label:'连续学习天数 🔥' },
    { num: fmtDuration(d.ms), label:'今日学习时长' },
  ];
  $('statsGrid').innerHTML = cards.map(c=>`
    <div class="stat-card">
      <div class="sc-num">${c.num}</div>
      <div class="sc-label">${c.label}</div>
    </div>`).join('');

  $('chapterStats').innerHTML = CHAPTERS.map((ch, ci)=>{
    const done = chapterDone(ci), total = ch.lessons.length;
    const pct = Math.round(done/total*100);
    return `<div class="cs-row">
      <div class="cs-name">${ch.icon} ${ch.name}</div>
      <div class="cs-bar"><i style="width:${pct}%;--c:${ch.color};background:${ch.color}"></i></div>
      <div class="cs-num">${done}/${total}</div>
    </div>`;
  }).join('');

  const top = wrongEntries().slice(0,5);
  $('wrongTop').innerHTML = top.length
    ? top.map(w=>`<div class="wt-row"><span class="wt-emoji">${w.item.emoji}</span><span>${labelOf(w.item)}</span><span class="wt-count">错 ${w.n} 次</span></div>`).join('')
    : `<div class="setting-desc">太棒了，目前没有需要加强的词。</div>`;

  $('soundSwitch').setAttribute('aria-checked', progress.settings.sound ? 'true':'false');
  $$('#rateSeg button').forEach(b=> b.classList.toggle('on', Number(b.dataset.rate) === Number(progress.settings.rate)));
}
$('soundSwitch').onclick = ()=>{
  progress.settings.sound = !progress.settings.sound;
  saveProgress();
  $('soundSwitch').setAttribute('aria-checked', progress.settings.sound ? 'true':'false');
  updateStats();
  if(progress.settings.sound) sfxClick();
};
$$('#rateSeg button').forEach(b=>{
  b.onclick = ()=>{
    progress.settings.rate = Number(b.dataset.rate);
    saveProgress();
    $$('#rateSeg button').forEach(x=> x.classList.toggle('on', x === b));
    speak('Hello!');
  };
});
$('resetBtn').onclick = ()=>{
  openModal({
    icon:'⚠️', title:'重置全部进度？',
    text:'星星、学会的课、错题本和学习记录都会被清除，且无法恢复。请手动输入下面的四个字确认。',
    okText:'确认重置', danger:true, confirmWord:'确认重置',
    onOk(){
      try{ localStorage.removeItem(STORE_KEY); localStorage.removeItem(OLD_KEY); }catch(e){}
      progress = blankProgress();
      saveProgress();
      cur = { ci:0, li:0 };
      renderHome();
      show('home');
      toast('进度已重置');
    }
  });
};

/* ---------------- 导航绑定 ---------------- */
$$('.tab').forEach(t=>{
  t.onclick = ()=>{
    sfxClick();
    const nav = t.dataset.nav;
    if(nav === 'home'){ renderHome(); show('home'); }
    else if(nav === 'review'){ renderReview(); show('review'); }
    else if(nav === 'parent'){ renderParent(); show('parent'); }
  };
});
$$('[data-go]').forEach(btn=>{
  btn.onclick = ()=>{
    sfxClick();
    const go = btn.dataset.go;
    if(go === 'home'){ renderHome(); show('home'); }
    else if(go === 'lessons'){ openLessons(cur.ci); }
  };
});
$('muteBtn').onclick = ()=>{
  progress.settings.sound = !progress.settings.sound;
  saveProgress();
  updateStats();
  if(progress.settings.sound) sfxClick();
  toast(progress.settings.sound ? '声音已打开' : '声音已关闭');
};

/* ---------------- PWA：装到手机桌面 / 离线 ---------------- */
const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
let installPrompt = null;

function refreshInstallCard(){
  const panel = $('installPanel');
  if(!panel) return;
  if(standalone){
    panel.classList.add('installed');
    $('installHint').textContent = '现在就是从桌面图标打开的，断网也能继续玩。';
    $('installBtn').textContent = '已作为 App 运行';
    $('installBtn').disabled = true;
    return;
  }
  panel.classList.remove('installed');
  $('installBtn').disabled = false;
  $('installBtn').textContent = installPrompt ? '一键安装' : '查看安装方法';
}
function installTip(){
  const ua = navigator.userAgent;
  if(/iPhone|iPad|iPod/i.test(ua)) return '在 Safari 里点底部的「分享」按钮 →「添加到主屏幕」→「添加」，桌面就会出现图标。';
  if(/Android/i.test(ua)) return '在 Chrome 里点右上角「⋮」→「安装应用」或「添加到主屏幕」，桌面就会出现图标。';
  return '电脑上可以点地址栏右侧的「安装」图标，把它变成独立窗口。';
}

window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault();
  installPrompt = e;
  refreshInstallCard();
});
window.addEventListener('appinstalled', ()=>{
  installPrompt = null;
  refreshInstallCard();
  toast('已装到桌面 🎉');
});

$('installBtn').onclick = async ()=>{
  sfxClick();
  if(standalone){ toast('已经装好啦'); return; }
  if(location.protocol === 'file:'){
    openModal({
      icon:'💡', title:'需要先放到网上',
      text:'双击本地文件打开的页面不能安装。把整个文件夹上传到任意静态网站（GitHub Pages、Vercel、Netlify 都免费），用手机浏览器打开那个网址，再点「安装到桌面」就可以了。',
      okText:'知道啦', cancelText:'关闭'
    });
    return;
  }
  if(installPrompt){
    installPrompt.prompt();
    try{ await installPrompt.userChoice; }catch(e){}
    installPrompt = null;
    refreshInstallCard();
    return;
  }
  openModal({ icon:'📲', title:'添加到主屏幕', text: installTip(), okText:'知道啦', cancelText:'关闭' });
};

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
refreshInstallCard();

/* ---------------- 启动 ---------------- */
renderHome();
show('home');

// 便于预览各页面：#parent / #review / #game
if(location.hash === '#parent'){ renderParent(); show('parent'); }
else if(location.hash === '#review'){ renderReview(); show('review'); }
else if(location.hash === '#game'){ openLearn(0,0); startLessonGame(); }
