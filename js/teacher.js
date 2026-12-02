// 선생님 화면: 구글 시트의 기록을 불러와 학생별로 정리합니다.
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHEET = ((window.KB_CONFIG || {}).SHEET_URL || '').trim();
const ACT = {practice:'✋ 자리 연습', words:'📝 낱말 연습', balloon:'🎈 풍선', mole:'🔨 두더지', train:'🚂 낱말 기차'};
const PRACTICE_N = 6, WORD_N = WORD_STAGES.length;
let DATA = null, range = 'week', key = '', clsSel = ''; // '' = 아직 안 고름, 'g:1' = 1학년 전체, '1-3' = 한 반
try { key = sessionStorage.getItem('kb-teacher-key') || ''; } catch(e) {}
$('eyebrow').textContent = '👩‍🏫 ' + ((window.KB_CONFIG || {}).CLASS_NAME || 'TEACHER');

async function load(){
  $('tLoginMsg').textContent = '불러오는 중…';
  try {
    const r = await fetch(SHEET + (SHEET.includes('?') ? '&' : '?') + 'action=records&key=' + encodeURIComponent(key));
    const j = await r.json();
    if (j.error === 'key'){ $('tLoginMsg').innerHTML = '❌ 암호가 맞지 않아요. 다시 넣어 주세요.'; key = ''; return; }
    // 예전에 시트가 날짜로 바꿔 저장한 학급(예: 1-5 → 2026년 1월 5일)을 다시 '1-5'로 되돌립니다
    const fixCls = c => { const s = String(c ?? '').replace(/^'+/, ''); if (/^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{1,2} \d{4}/.test(s) || /^\d{4}-\d{2}-\d{2}T/.test(s)){ const d = new Date(s); if (!isNaN(d)) return (d.getMonth() + 1) + '-' + d.getDate(); } return s; };
    (j.records || []).forEach(r => r.cls = fixCls(r.cls)); (j.roster || []).forEach(r => r.cls = fixCls(r.cls));
    DATA = j;
    try { sessionStorage.setItem('kb-teacher-key', key); } catch(e) {}
    $('tLogin').hidden = true; $('tMain').hidden = false;
    $('tUpdated').textContent = new Date().toLocaleTimeString('ko-KR', {hour:'2-digit', minute:'2-digit'}) + ' 기준';
    render();
  } catch(e) {
    $('tLoginMsg').innerHTML = '❌ 시트에 연결하지 못했어요. <b>js/config.js</b>의 SHEET_URL과 웹 앱 배포(액세스: 모든 사용자)를 확인해 주세요.';
  }
}
$('tForm').onsubmit = e => { e.preventDefault(); key = $('tKey').value; if (!SHEET){ $('tLoginMsg').innerHTML = '❌ 아직 <b>js/config.js</b>에 SHEET_URL이 없어요. 예시 데이터로 미리 볼 수 있어요.'; return; } load(); };
$('refreshBtn').onclick = () => DATA && DATA.demo ? render() : load();
$('demoBtn').onclick = () => { DATA = demo(); $('tLogin').hidden = true; $('tMain').hidden = false; $('tUpdated').textContent = '예시 데이터'; render(); };
document.querySelectorAll('[data-range]').forEach(b => b.onclick = () => {
  range = b.dataset.range;
  document.querySelectorAll('[data-range]').forEach(x => x.setAttribute('aria-pressed', x === b));
  render();
});
if (SHEET && key) load();

function inRange(t){
  if (range === 'all') return true;
  const d = new Date(t), now = new Date();
  if (range === 'today') return d.toDateString() === now.toDateString();
  return now - d < 7 * 864e5;
}
const dayStr = t => { const d = new Date(t); return (d.getMonth()+1) + '/' + d.getDate(); };
const stars = n => n ? '⭐'.repeat(n) : '<span class="off">·</span>';

// 반 이름 앞 숫자로 학년을 나눕니다 (예: 2-3 → 2학년)
const gradeOf = c => { const m = String(c).match(/^\s*(\d+)\s*[-학]/); return m ? m[1] : '기타'; };
const selLabel = () => clsSel === 'all' ? '전체' : clsSel.startsWith('g:') ? (clsSel.slice(2) === '기타' ? '기타' : clsSel.slice(2) + '학년') : clsSel;
function renderClasses(){
  const set = [...new Set([...(DATA.roster || []).map(s => s.cls), ...DATA.records.map(r => r.cls)].filter(Boolean))].sort();
  if (set.length <= 1){ clsSel = 'all'; $('tClasses').innerHTML = ''; return; }
  const grades = [...new Set(set.map(gradeOf))].sort((a,b) => (a === '기타') - (b === '기타') || a - b);
  if (clsSel === 'all' || (clsSel && !clsSel.startsWith('g:') && !set.includes(clsSel)) || (clsSel.startsWith('g:') && !grades.includes(clsSel.slice(2)))) clsSel = '';
  // 학년별로 한 줄씩: 학년 버튼 = 그 학년 전체, 반 버튼 = 그 반만
  const btn = (v, label, cls) => `<button class="stage${cls ? ' ' + cls : ''}" data-cls="${esc(v)}" aria-pressed="${v === clsSel}">${esc(label)}</button>`;
  $('tClasses').innerHTML = grades.map(g => `<div class="t-grade-row">${btn('g:' + g, g === '기타' ? '기타' : g + '학년', 't-grade-btn')}${set.filter(c => gradeOf(c) === g).map(c => btn(c, c)).join('')}</div>`).join('');
  $('tClasses').querySelectorAll('[data-cls]').forEach(b => b.onclick = () => { clsSel = b.dataset.cls; render(); });
}
const inCls = c => clsSel === 'all' || (clsSel.startsWith('g:') ? gradeOf(c) === clsSel.slice(2) : !!clsSel && String(c) === clsSel);
function summarize(){
  const recs = DATA.records.filter(r => inRange(r.time) && inCls(r.cls));
  const people = new Map();
  const keyOf = (cls, num, name) => (cls || '') + '|' + num + '|' + name;
  (DATA.roster || []).filter(s => inCls(s.cls)).forEach(s => people.set(keyOf(s.cls, s.num, s.name), {cls:s.cls, num:s.num, name:s.name, recs:[]}));
  recs.forEach(r => {
    const k = keyOf(r.cls, r.num, r.name);
    if (!people.has(k)) people.set(k, {cls:r.cls, num:r.num, name:r.name, recs:[], extra:true});
    people.get(k).recs.push(r);
  });
  const rows = [...people.values()].map(p => {
    const o = {...p, practice:Array(PRACTICE_N).fill(0), words:Array(WORD_N).fill(0), games:{balloon:0, mole:0, train:0}, accs:[], last:null};
    p.recs.forEach(r => {
      if (r.activity === 'practice') o.practice[r.stage] = Math.max(o.practice[r.stage] || 0, +r.stars || 0);
      else if (r.activity === 'words') o.words[r.stage] = Math.max(o.words[r.stage] || 0, +r.stars || 0);
      else if (o.games[r.activity] !== undefined) o.games[r.activity] = Math.max(o.games[r.activity], +r.score || 0);
      if ((r.activity === 'practice' || r.activity === 'words') && r.acc !== '') o.accs.push(+r.acc);
      if (!o.last || new Date(r.time) > new Date(o.last)) o.last = r.time;
    });
    o.acc = o.accs.length ? Math.round(o.accs.reduce((a,b) => a+b, 0) / o.accs.length) : null;
    return o;
  }).sort((a,b) => String(a.cls || '').localeCompare(String(b.cls || ''), 'ko', {numeric:true}) || (+a.num || 999) - (+b.num || 999));
  return {recs, rows};
}

function render(){
  renderClasses();
  // 처음에는 아무것도 보이지 않게: 학년이나 반을 고르면 기록이 나옵니다
  const none = !clsSel, tablePanel = $('tTable').closest('.panel');
  let empty = $('tEmpty');
  if (!empty){ empty = document.createElement('div'); empty.id = 'tEmpty'; empty.className = 'panel t-empty'; empty.innerHTML = '<span>👆</span><b>학년이나 반을 골라 주세요</b><small>학년을 누르면 그 학년 전체, 반을 누르면 그 반 기록이 나와요</small>'; $('tKpis').before(empty); }
  empty.hidden = !none; $('tKpis').hidden = none; tablePanel.hidden = none; $('tMissionPanel').hidden = none; $('csvBtn').disabled = none; $('pdfBtn').disabled = none;
  if (none){ $('tDetail').hidden = true; window._rows = null; window._recs = null; return; }
  const {recs, rows} = summarize();
  const active = rows.filter(r => r.recs.length);
  const accAll = recs.filter(r => r.activity === 'practice' || r.activity === 'words').map(r => +r.acc);
  const kpi = (icon, label, val, sub) => `<div class="kpi panel"><span>${icon}</span><b>${val}</b><small>${label}</small>${sub ? `<em>${sub}</em>` : ''}</div>`;
  $('tKpis').innerHTML =
    kpi('🧒', '연습한 학생', `${active.length}<span>/${rows.length}</span>`, rows.length - active.length ? `${rows.length - active.length}명은 아직이에요` : '모두 연습했어요!') +
    kpi('📝', '연습 횟수', recs.length) +
    kpi('🎯', '평균 정확도', accAll.length ? Math.round(accAll.reduce((a,b) => a+b, 0) / accAll.length) + '%' : '-') +
    kpi('🏆', '6단계(모든 글자) 별 3개', rows.filter(r => r.practice[5] >= 3).length + '명');

  const head = `<thead><tr><th>학급</th><th>번호</th><th>이름</th><th>마지막 연습</th><th>횟수</th><th>정확도</th>
    <th colspan="${PRACTICE_N}">✋ 자리 연습 1~${PRACTICE_N}단계</th><th colspan="${WORD_N}">📝 낱말 1~${WORD_N}단계</th>
    <th>🎈</th><th>🔨</th><th>🚂</th></tr></thead>`;
  const body = rows.map((r, i) => `<tr class="${r.recs.length ? '' : 'idle'}">
    <td>${esc(r.cls || '')}</td><td>${esc(r.num)}</td><td><button class="name-btn" data-i="${i}">${esc(r.name)}</button>${r.extra ? ' <small class="muted" title="명단에 없는 이름">*</small>' : ''}</td>
    <td>${r.last ? dayStr(r.last) : '<span class="off">-</span>'}</td><td>${r.recs.length}</td>
    <td>${r.acc === null ? '-' : `<span class="acc ${r.acc >= 90 ? 'good' : r.acc >= 75 ? 'mid' : 'low'}">${r.acc}%</span>`}</td>
    ${r.practice.map(s => `<td class="st">${stars(s)}</td>`).join('')}
    ${r.words.map(s => `<td class="st">${stars(s)}</td>`).join('')}
    <td>${r.games.balloon || '-'}</td><td>${r.games.mole || '-'}</td><td>${r.games.train || '-'}</td></tr>`).join('');
  $('tTable').innerHTML = head + '<tbody>' + body + '</tbody>';
  $('tTable').querySelectorAll('.name-btn').forEach(b => b.onclick = () => detail(rows[+b.dataset.i]));
  $('tDetail').hidden = true;
  window._rows = rows; window._recs = recs;
  renderMissions();
}

// ================= 🎯 학생 미션 현황 =================
// 학생 화면(js/site.js)의 배지 14개와 같은 조건입니다. 조건을 바꾸면 두 곳을 함께 고쳐 주세요.
const MISSIONS = [
  {id:'first',    icon:'🌱', name:'첫걸음',            desc:'처음으로 연습을 끝냈어요',              test:r => r.sessions >= 1},
  {id:'home',     icon:'🏠', name:'기본자리 박사',      desc:'자리 연습 1~3단계에서 모두 별 3개',     test:r => [0,1,2].every(i => r.practice[i] >= 3)},
  {id:'top',      icon:'⬆️', name:'윗줄 정복',          desc:'자리 연습 4단계 별 3개',               test:r => r.practice[3] >= 3},
  {id:'bottom',   icon:'⬇️', name:'아랫줄 정복',        desc:'자리 연습 5단계 별 3개',               test:r => r.practice[4] >= 3},
  {id:'allkeys',  icon:'👑', name:'자판 왕',            desc:'자리 연습 6단계 별 3개',               test:r => r.practice[5] >= 3},
  {id:'perfect',  icon:'💯', name:'하나도 안 틀렸어요', desc:'정확도 100%로 끝내기',                 test:r => r.perfect >= 1},
  {id:'word',     icon:'📖', name:'낱말 새싹',          desc:'낱말 연습을 한 번 끝내기',              test:r => Object.keys(r.words).length >= 1},
  {id:'hard',     icon:'💪', name:'어려운 낱말 도전',   desc:'낱말 3단계(쌍자음·겹받침) 별 2개 이상', test:r => r.words[2] >= 2},
  {id:'sentence', icon:'✍️', name:'문장 작가',          desc:'짧은 글 단계 별 2개 이상',              test:r => r.words[3] >= 2},
  {id:'balloon',  icon:'🎈', name:'풍선 사냥꾼',        desc:'풍선 게임에서 20개 터뜨리기',           test:r => (r.games.balloon||0) >= 20},
  {id:'mole',     icon:'🔨', name:'두더지 잡이',        desc:'두더지 게임에서 20마리 잡기',           test:r => (r.games.mole||0) >= 20},
  {id:'train',    icon:'🚂', name:'꼬마 기관사',        desc:'낱말 기차에서 10칸 보내기',             test:r => (r.games.train||0) >= 10},
  {id:'streak3',  icon:'🔥', name:'3일 연속',           desc:'3일 연달아 연습하기',                   test:r => r.maxStreak >= 3},
  {id:'days7',    icon:'📅', name:'꾸준왕',             desc:'7일 넘게 연습하기',                     test:r => r.days.length >= 7},
];
const ymd = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
// 한 학생의 모든 기록을 시간 순서로 쌓으며, 미션을 처음 이룬 날을 찾습니다
function missionsOf(recs){
  const s = {sessions:0, practice:{}, words:{}, games:{}, perfect:0, days:[], maxStreak:0}, got = {};
  let run = 0, prev = null;
  recs.slice().sort((a,b) => new Date(a.time) - new Date(b.time)).forEach(x => {
    const d = ymd(x.time), st = +x.stage, stars = +x.stars || 0;
    s.sessions++;
    if (!s.days.includes(d)){
      s.days.push(d);
      const gap = prev ? Math.round((new Date(d) - new Date(prev)) / 864e5) : 0;
      run = gap === 1 ? run + 1 : 1; prev = d; s.maxStreak = Math.max(s.maxStreak, run);
    }
    if (x.activity === 'practice') s.practice[st] = Math.max(s.practice[st] || 0, stars);
    else if (x.activity === 'words') s.words[st] = Math.max(s.words[st] || 0, stars);
    else if (x.activity) s.games[x.activity] = Math.max(s.games[x.activity] || 0, +x.score || 0);
    if (+x.acc === 100 && (x.activity === 'practice' || x.activity === 'words')) s.perfect++;
    MISSIONS.forEach(m => { if (!got[m.id] && m.test(s)) got[m.id] = d; });
  });
  return got;
}
// 기간 버튼과 상관없이 전체 기록으로 계산합니다 (학생 '내 배지'와 같게)
function missionRows(){
  const keyOf = r => (r.cls || '') + '|' + r.num + '|' + r.name;
  const all = new Map();
  DATA.records.filter(r => inCls(r.cls)).forEach(r => { const k = keyOf(r); if (!all.has(k)) all.set(k, []); all.get(k).push(r); });
  return (window._rows || []).map(r => ({...r, got: missionsOf(all.get(keyOf(r)) || [])}));
}
const md = d => d ? +d.slice(5, 7) + '/' + +d.slice(8) : '';
function renderMissions(){
  const t = $('tMission'); if (!t || !window._rows) return;
  const rows = missionRows();
  const N = MISSIONS.length, total = Math.max(1, rows.length);
  const head = `<thead><tr><th>학급</th><th>번호</th><th>이름</th><th>달성</th>${MISSIONS.map(m => `<th class="m-h" title="${esc(m.name)} — ${esc(m.desc)}"><span>${m.icon}</span><small>${esc(m.name)}</small></th>`).join('')}</tr></thead>`;
  const body = rows.map(r => {
    const n = Object.keys(r.got).length;
    return `<tr class="${n ? '' : 'idle'}"><td>${esc(r.cls || '')}</td><td>${esc(r.num)}</td><td><b>${esc(r.name)}</b></td>
      <td><div class="m-prog" title="${n}/${N}"><i style="width:${Math.round(n / N * 100)}%"></i></div><small class="m-n">${n}/${N}</small></td>
      ${MISSIONS.map(m => r.got[m.id] ? `<td class="m-c got" title="${esc(m.name)} · ${md(r.got[m.id])} 달성">${m.icon}<small>${md(r.got[m.id])}</small></td>` : `<td class="m-c" title="${esc(m.name)} — 아직">·</td>`).join('')}</tr>`;
  }).join('');
  const foot = `<tfoot><tr><td colspan="3"><b>미션을 이룬 학생</b></td><td>${rows.length}명 중</td>${MISSIONS.map(m => { const c = rows.filter(r => r.got[m.id]).length; return `<td class="m-sum"><b>${c}</b><small>${Math.round(c / total * 100)}%</small></td>`; }).join('')}</tr></tfoot>`;
  t.innerHTML = head + '<tbody>' + body + '</tbody>' + foot;
}

function detail(r){
  const d = $('tDetail'); d.hidden = false;
  const list = r.recs.slice().sort((a,b) => new Date(b.time) - new Date(a.time)).slice(0, 40);
  d.innerHTML = `<h3>${r.cls ? esc(r.cls) + ' ' : ''}${esc(r.num)}번 ${esc(r.name)} <small class="muted">최근 기록 ${list.length}개</small></h3>` +
    (list.length ? `<div class="t-table-wrap"><table class="t-table small"><thead><tr><th>날짜</th><th>활동</th><th>단계</th><th>별</th><th>정확도</th><th>점수</th><th>분당 타수</th><th>시간</th></tr></thead><tbody>` +
      list.map(x => `<tr><td>${new Date(x.time).toLocaleString('ko-KR', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'})}</td><td>${ACT[x.activity] || esc(x.activity)}</td>
        <td>${esc(x.stageName)}</td><td>${stars(+x.stars)}</td><td>${x.acc === '' ? '-' : esc(x.acc) + '%'}</td><td>${esc(x.score)}</td><td>${+x.cpm ? esc(x.cpm) : '-'}</td><td>${esc(x.sec)}초</td></tr>`).join('') +
      '</tbody></table></div>' : '<p class="muted">이 기간에는 기록이 없어요.</p>');
  d.scrollIntoView({behavior:'smooth', block:'start'});
}

$('csvBtn').onclick = () => {
  if (!window._recs) return;
  const recs = window._recs;
  const cols = ['time','cls','num','name','activity','stage','stageName','stars','acc','sec','score','cpm'];
  const head = ['시간','학급','번호','이름','활동','단계','단계 이름','별','정확도','걸린 시간(초)','점수','분당 타수'];
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const csv = '﻿' + [head.map(q).join(','), ...recs.map(r => cols.map(c => q(c === 'time' ? new Date(r.time).toLocaleString('ko-KR') : c === 'activity' ? (ACT[r.activity] || r.activity) : r[c])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'}));
  a.download = '키보드연습기록.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// 예시 데이터 (시트 연결 전에 화면을 미리 보기)
function demo(){
  const names = ['김하늘','이바다','박구름','최별','정나무','강솔','조은비','윤하람','장보라','임도윤','한서우','오지안'];
  const roster = names.map((n,i) => ({cls: i < 6 ? '2학년 1반' : '2학년 2반', num: i % 6 + 1, name:n}));
  const records = [];
  roster.forEach((s, i) => {
    if (i === 10) return;                      // 한 명은 아직 연습 안 함
    const n = 3 + Math.floor(Math.random() * 10);
    for (let k = 0; k < n; k++){
      const t = new Date(Date.now() - Math.random() * 6 * 864e5);
      const kind = ['practice','practice','practice','words','balloon','mole','train'][Math.floor(Math.random()*7)];
      const acc = 70 + Math.floor(Math.random() * 31);
      const stage = kind === 'words' ? Math.floor(Math.random()*4) : Math.floor(Math.random()*6);
      records.push({time:t.toISOString(), cls:s.cls, num:s.num, name:s.name, activity:kind, stage,
        stageName: kind === 'words' ? WORD_STAGES[stage].name + ' ' + WORD_STAGES[stage].desc : (stage+1) + '단계',
        stars: kind === 'practice' || kind === 'words' ? (acc >= 95 ? 3 : acc >= 80 ? 2 : 1) : 0,
        acc, sec: 20 + Math.floor(Math.random()*60), score: kind === 'practice' ? 20 : 5 + Math.floor(Math.random()*30),
        cpm: kind === 'words' ? 40 + Math.floor(Math.random()*80) : 0});
    }
  });
  return {roster, records, demo:true};
}

// ================= 📄 PDF 보고서 (A4 1~2장) =================
// 화면에 보이는 반·기간 그대로 A4 보고서를 만들고, 인쇄 창에서 "PDF로 저장"을 고르면 파일이 됩니다.
const RANGE_NAME = {today:'오늘', week:'최근 7일', all:'전체 기간'};
const PRACTICE_NAMES = ['왼손 기본자리','오른손 기본자리','기본자리 모두','윗줄','아랫줄','모든 글자'];
function buildReport(){
  const rows = window._rows || [], recs = window._recs || [];
  const active = rows.filter(r => r.recs.length);
  const accs = recs.filter(r => r.activity === 'practice' || r.activity === 'words').map(r => +r.acc);
  const avgAcc = accs.length ? Math.round(accs.reduce((a,b) => a+b, 0) / accs.length) : null;
  const days = new Set(recs.map(r => new Date(r.time).toDateString())).size;
  const now = new Date();
  const clsName = clsSel === 'all' ? ([...new Set(rows.map(r => r.cls).filter(Boolean))].join(' · ') || '우리 반') : selLabel();
  const starTxt = n => n ? '★'.repeat(n) + '<span class="r-off">' + '★'.repeat(3 - n) + '</span>' : '<span class="r-off">·</span>';
  const topStage = arr => { let t = 0; arr.forEach((s, i) => { if (s >= 2) t = i + 1; }); return t; };
  // 단계별 도달(별 2개 이상) 학생 수
  const reachP = PRACTICE_NAMES.map((_, i) => rows.filter(r => r.practice[i] >= 2).length);
  const reachW = WORD_STAGES.map((_, i) => rows.filter(r => r.words[i] >= 2).length);
  const total = Math.max(1, rows.length);
  const bar = (label, n) => `<div class="r-bar"><span class="r-bl">${label}</span><span class="r-bt"><i style="width:${Math.round(n / total * 100)}%"></i></span><b>${n}명</b></div>`;
  // 칭찬 · 함께 챙길 학생
  const praise = active.slice().sort((a,b) => (b.recs.length - a.recs.length) || ((b.acc||0) - (a.acc||0))).slice(0, 5);
  const care = rows.filter(r => !r.recs.length || (r.acc !== null && r.acc < 75)).slice(0, 8);
  const actCount = Object.keys(ACT).map(k => [ACT[k], recs.filter(r => r.activity === k).length]);
  const maxAct = Math.max(1, ...actCount.map(a => a[1]));
  const multi = new Set(rows.map(r => r.cls)).size > 1;      // 여러 반을 한꺼번에 볼 때는 학급 칸을 보여 줍니다
  const who = r => `${multi && r.cls ? esc(r.cls) + ' ' : ''}${esc(r.num)}번 ${esc(r.name)}`;
  // 학생 표: 첫 쪽에는 28명까지, 넘치면 다음 쪽으로 이어서
  const FIRST = 28, MORE = 40;
  const table = list => `<table class="r-table">
      <thead><tr>${multi ? '<th>학급</th>' : ''}<th>번호</th><th>이름</th><th>횟수</th><th>마지막</th><th>정확도</th><th>자리 연습<small>1~6단계 최고 별</small></th><th>낱말<small>1~4단계</small></th><th>도달</th><th>🎈</th><th>🔨</th><th>🚂</th></tr></thead>
      <tbody>${list.map(r => `<tr class="${r.recs.length ? '' : 'r-idle'}">
        ${multi ? `<td>${esc(r.cls || '')}</td>` : ''}<td>${esc(r.num)}</td><td class="r-name">${esc(r.name)}</td><td>${r.recs.length || '-'}</td><td>${r.last ? dayStr(r.last) : '-'}</td>
        <td>${r.acc === null ? '-' : `<span class="r-acc ${r.acc >= 90 ? 'g' : r.acc >= 75 ? 'm' : 'l'}">${r.acc}%</span>`}</td>
        <td class="r-stars">${r.practice.map(starTxt).join('<i class="r-sep"></i>')}</td>
        <td class="r-stars">${r.words.map(starTxt).join('<i class="r-sep"></i>')}</td>
        <td>${topStage(r.practice) ? '자리 ' + topStage(r.practice) : '-'}${topStage(r.words) ? ' · 낱말 ' + topStage(r.words) : ''}</td>
        <td>${r.games.balloon || '-'}</td><td>${r.games.mole || '-'}</td><td>${r.games.train || '-'}</td></tr>`).join('')}</tbody>
    </table>`;
  let extra = '';
  for (let i = FIRST; i < rows.length; i += MORE) extra += `<section class="r-page r-cont"><h2>🧒 학생별 결과 (이어서)</h2>${table(rows.slice(i, i + MORE))}</section>`;

  // 🎯 미션 현황 쪽 (기간과 상관없이 지금까지 기준)
  const mRows = missionRows(), MN = MISSIONS.length, mTotal = Math.max(1, mRows.length);
  const mCount = MISSIONS.map(m => mRows.filter(r => r.got[m.id]).length);
  const mAvg = mRows.length ? Math.round(mRows.reduce((a, r) => a + Object.keys(r.got).length, 0) / mRows.length * 10) / 10 : 0;
  const mTable = (list, last) => `<table class="r-table r-mis">
      <thead><tr>${multi ? '<th>학급</th>' : ''}<th>번호</th><th>이름</th><th>달성</th>${MISSIONS.map(m => `<th>${m.icon}<small>${esc(m.name)}</small></th>`).join('')}</tr></thead>
      <tbody>${list.map(r => { const n = Object.keys(r.got).length; return `<tr class="${n ? '' : 'r-idle'}">
        ${multi ? `<td>${esc(r.cls || '')}</td>` : ''}<td>${esc(r.num)}</td><td class="r-name">${esc(r.name)}</td><td><b>${n}</b><span class="r-off">/${MN}</span></td>
        ${MISSIONS.map(m => r.got[m.id] ? `<td class="r-ok">✔<small>${md(r.got[m.id])}</small></td>` : '<td><span class="r-off">·</span></td>').join('')}</tr>`; }).join('')}</tbody>
      ${last ? `<tfoot><tr><td colspan="${multi ? 3 : 2}">이룬 학생</td><td>${mRows.length}명</td>${mCount.map(c => `<td><b>${c}</b><small>${Math.round(c / mTotal * 100)}%</small></td>`).join('')}</tr></tfoot>` : ''}
    </table>`;
  // 한 쪽에 학생 32명까지, 마지막 쪽이 22명을 넘으면 미션 조건은 다음 쪽으로
  const MPER = 32, chunks = [];
  for (let i = 0; i < mRows.length; i += MPER) chunks.push(mRows.slice(i, i + MPER));
  if (!chunks.length) chunks.push([]);
  const legend = `<div class="r-box r-mlegend"><h2>📋 미션 조건 <small>✔ 아래 날짜는 처음 이룬 날</small></h2><ol>${MISSIONS.map(m => `<li><b>${m.icon} ${esc(m.name)}</b> ${esc(m.desc)}</li>`).join('')}</ol></div>`;
  const legendAlone = chunks[chunks.length - 1].length > 22;
  let mPages = chunks.map((list, i) => { const last = i === chunks.length - 1;
    return `<section class="r-page ${i ? 'r-cont' : 'r-page2'}"><h2>🎯 학생 미션 현황${i ? ' (이어서)' : ` <small>학생 화면 ‘내 배지’ ${MN}개 · 기간과 상관없이 지금까지 기준 · 1명당 평균 ${mAvg}개</small>`}</h2>
      ${mTable(list, last)}${last && !legendAlone ? legend : ''}</section>`; }).join('');
  if (legendAlone) mPages += `<section class="r-page r-cont">${legend}</section>`;

  $('report').innerHTML = `
  <section class="r-page">
    <header class="r-head">
      <div><span class="r-eyebrow">CHROMEBOOK KEYBOARD CLASS</span><h1>⌨️ 키보드 연습 <span>활동 결과</span></h1></div>
      <dl><dt>학급</dt><dd>${esc(clsName)}</dd><dt>기간</dt><dd>${RANGE_NAME[range]}</dd><dt>만든 날</dt><dd>${now.getFullYear()}. ${now.getMonth()+1}. ${now.getDate()}.</dd></dl>
    </header>
    <div class="r-kpis">
      <div><b>${active.length}<small>/${rows.length}명</small></b><span>연습한 학생</span></div>
      <div><b>${recs.length}<small>번</small></b><span>연습 횟수</span></div>
      <div><b>${avgAcc === null ? '-' : avgAcc + '<small>%</small>'}</b><span>평균 정확도</span></div>
      <div><b>${days}<small>일</small></b><span>연습한 날</span></div>
    </div>
    <h2>🧒 학생별 결과</h2>
    ${table(rows.slice(0, FIRST))}
    <p class="r-note">★ 별: 정확도 95% 이상 3개 · 80%(낱말 85%) 이상 2개 · 그 아래 1개 &nbsp;|&nbsp; 도달: 별 2개 이상 받은 가장 높은 단계 &nbsp;|&nbsp; 🎈풍선 🔨두더지 🚂기차는 최고 점수</p>
  </section>${extra}
  <section class="r-page r-page2">
    <div class="r-cols">
      <div class="r-box"><h2>✋ 자리 연습 단계별 도달 <small>(별 2개 이상)</small></h2>${PRACTICE_NAMES.map((n,i) => bar(`${i+1}단계 ${n}`, reachP[i])).join('')}</div>
      <div class="r-box"><h2>📝 낱말 연습 단계별 도달</h2>${WORD_STAGES.map((s,i) => bar(`${s.name} ${s.desc}`, reachW[i])).join('')}
        <h2 class="r-mt">🎮 활동별 연습 횟수</h2>${actCount.map(([n, c]) => `<div class="r-bar"><span class="r-bl">${n}</span><span class="r-bt alt"><i style="width:${Math.round(c / maxAct * 100)}%"></i></span><b>${c}번</b></div>`).join('')}</div>
    </div>
    <div class="r-cols">
      <div class="r-box praise"><h2>🌟 칭찬해요</h2>${praise.length ? '<ul>' + praise.map(r => `<li><b>${who(r)}</b> · ${r.recs.length}번 연습${r.acc !== null ? ` · 정확도 ${r.acc}%` : ''}</li>`).join('') + '</ul>' : '<p>아직 기록이 없어요.</p>'}</div>
      <div class="r-box care"><h2>🤝 함께 챙겨요</h2>${care.length ? '<ul>' + care.map(r => `<li><b>${who(r)}</b> · ${r.recs.length ? `정확도 ${r.acc}% — 천천히 정확하게 연습해요` : '아직 연습 기록이 없어요'}</li>`).join('') + '</ul>' : '<p>모두 잘하고 있어요! 👏</p>'}</div>
    </div>
    <div class="r-box r-tips"><h2>💡 다음 시간 지도 도움말</h2><ul>
      <li>자리 연습 <b>1~3단계(기본자리)</b>에서 별 3개를 받은 뒤 윗줄·아랫줄로 넘어가면 손 모양이 바르게 잡혀요.</li>
      <li>쌍자음(ㄲ·ㄸ·ㅃ·ㅆ·ㅉ)은 <b>반대쪽 손으로 shift</b>를 누르도록 지도해 주세요.</li>
      <li>한/영 키가 안 될 때는 <b>ctrl + 스페이스 바</b>로 바꿔요. (연습·게임은 한/영 상태와 상관없이 됩니다)</li>
    </ul></div>
    <footer class="r-foot">크롬북 키보드 교실 · 구글 시트 기록을 바탕으로 만든 보고서입니다.</footer>
  </section>${mPages}`;
}
$('pdfBtn').onclick = () => {
  if (!window._rows) return;
  buildReport();
  const prev = document.title, now = new Date();
  document.title = `키보드연습_결과_${selLabel()}_${now.getMonth()+1}월${now.getDate()}일`;
  setTimeout(() => { window.print(); document.title = prev; }, 120);
};
// 주소 끝에 ?demo=report 를 붙이면 예시 데이터로 보고서 미리 보기 (확인용)
if (/demo=report/.test(location.search)){ $('demoBtn').click(); const g = document.querySelector('.t-grade-btn'); if (g) g.click(); document.querySelector('[data-range=all]').click(); buildReport(); document.body.classList.add('show-report'); }
