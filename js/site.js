// 크롬북 키보드 교실 — 학생 화면 스크립트 (키보드 · 한글 분해 · 기록 · 연습 · 게임 · 부팅)

// ===== js/keyboard.js =====
// 크롬북 키보드 그리기 · 키 데이터 (모든 페이지 공통)
const $ = id => document.getElementById(id);
// ---------- 아이콘 ----------
const S = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
const rays = (len) => [0,45,90,135,180,225,270,315].map(a=>{
  const r=a*Math.PI/180, x1=12+Math.cos(r)*5.5, y1=12+Math.sin(r)*5.5, x2=12+Math.cos(r)*(5.5+len), y2=12+Math.sin(r)*(5.5+len);
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;}).join('');
const SPK = '<path d="M3 9h4l5-4v14l-5-4H3z"/>';
const ICON = {
  back: S('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  fwd:  S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  refresh: S('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>'),
  full: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  overview: S('<rect x="2" y="6" width="13" height="12" rx="1"/><path d="M18 6v12M21.5 6v12"/>'),
  bdown: S('<circle cx="12" cy="12" r="3"/>'+rays(1.5)),
  bup: S('<circle cx="12" cy="12" r="3"/>'+rays(3.5)),
  mute: S(SPK+'<path d="M16 9l5 6M21 9l-5 6"/>'),
  vdown: S(SPK+'<path d="M16 9.5a3.5 3.5 0 0 1 0 5"/>'),
  vup: S(SPK+'<path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
  power: S('<path d="M12 3v8"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/>'),
  search: S('<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L20 20"/>'),
  lock: S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  bksp: S('<path d="M20 12H4M10 6l-6 6 6 6"/>'),
  tab: S('<path d="M3 12h14M11 6l6 6-6 6M21 5v14"/>'),
  enter: S('<path d="M20 5v7H5M10 7l-5 5 5 5"/>'),
  shift: S('<path d="M12 3L3 12h5v8h8v-8h5z"/>'),
};

// ---------- 키 데이터 ----------
// codes: 이 키가 눌렸을 때 들어오는 KeyboardEvent.code 목록
const K = (o) => o;
const fnKey = (id, codes, name, desc) => K({id, icon:id, codes, name, desc, w:1.25});
const FN = [
  K({id:'esc', label:'esc', codes:['Escape'], w:1.25, cls:'word center', name:'이에스씨 (esc)', desc:'하던 일을 취소하거나, 열린 창을 닫을 때 눌러요.'}),
  fnKey('back', ['F1','BrowserBack'], '뒤로 가기', '바로 전에 보던 웹 페이지로 돌아가요.'),
  fnKey('fwd', ['F2','BrowserForward'], '앞으로 가기', '뒤로 갔던 페이지에서 다시 앞으로 가요.'),
  fnKey('refresh', ['F3','BrowserRefresh'], '새로고침', '지금 보고 있는 페이지를 다시 불러와요.'),
  fnKey('full', ['F4','ZoomToggle'], '전체 화면', '창을 화면 가득 크게 보여 줘요. 한 번 더 누르면 원래대로!'),
  fnKey('overview', ['F5','LaunchApplication1','ShowAllWindows'], '창 모두 보기', '열려 있는 창을 한눈에 모두 보여 줘요.'),
  fnKey('bdown', ['F6','BrightnessDown'], '화면 어둡게', '화면 밝기를 어둡게 해요.'),
  fnKey('bup', ['F7','BrightnessUp'], '화면 밝게', '화면 밝기를 밝게 해요.'),
  fnKey('mute', ['F8','AudioVolumeMute'], '소리 끄기', '소리를 꺼요. 다시 누르면 소리가 켜져요.'),
  fnKey('vdown', ['F9','AudioVolumeDown'], '소리 작게', '소리를 작게 해요.'),
  fnKey('vup', ['F10','AudioVolumeUp'], '소리 크게', '소리를 크게 해요.'),
  K({id:'lock', icon:'lock', codes:['Power','F11'], w:1.25, name:'화면 잠금', desc:'화면을 잠가요. 다시 쓰려면 비밀번호를 넣어야 해요.', tip:'수업 중에는 누르지 않도록 조심해요!'}),
];

const SYM = { '~':'물결표','`':'백틱','!':'느낌표','@':'골뱅이','#':'샵','$':'달러','%':'퍼센트','^':'꺾쇠','&':'그리고(앤드)',
  '*':'별표','(':'여는 괄호',')':'닫는 괄호','-':'빼기','_':'밑줄','=':'같다','+':'더하기','[':'여는 대괄호',']':'닫는 대괄호',
  '{':'여는 중괄호','}':'닫는 중괄호','\\':'역슬래시','|':'세로 막대',';':'세미콜론',':':'콜론',"'":'작은따옴표','"':'큰따옴표',
  '₩':'원 표시',',':'쉼표','<':'왼쪽 꺾쇠','.':'마침표','>':'오른쪽 꺾쇠','/':'빗금(슬래시)','?':'물음표' };
const two = (code, top, main) => {
  const isNum = /\d/.test(main);
  return K({id:code, codes:[code], top, label:main, cls:'two',
    name: isNum ? `숫자 ${main}` : `${SYM[main]} ( ${main} )`,
    desc: isNum ? `숫자 ${main}을(를) 써요.` : `${SYM[main]} ( ${main} ) 를 써요.`,
    tip: `shift를 누른 채로 누르면 ${SYM[top]} ( ${top} ) 가 나와요.`});
};
const KO = {q:'ㅂ',w:'ㅈ',e:'ㄷ',r:'ㄱ',t:'ㅅ',y:'ㅛ',u:'ㅕ',i:'ㅑ',o:'ㅐ',p:'ㅔ',a:'ㅁ',s:'ㄴ',d:'ㅇ',f:'ㄹ',g:'ㅎ',
  h:'ㅗ',j:'ㅓ',k:'ㅏ',l:'ㅣ',z:'ㅋ',x:'ㅌ',c:'ㅊ',v:'ㅍ',b:'ㅠ',n:'ㅜ',m:'ㅡ'};
const KO_SHIFT = {q:'ㅃ',w:'ㅉ',e:'ㄸ',r:'ㄲ',t:'ㅆ',o:'ㅒ',p:'ㅖ'};
const letter = (ch) => K({id:'Key'+ch.toUpperCase(), codes:['Key'+ch.toUpperCase()], label:ch, ko:KO[ch], ko2:KO_SHIFT[ch], bump: ch==='f'||ch==='j',
  name:`영어 ${ch.toUpperCase()} · 한글 ${KO[ch]}`,
  desc:`영어로 쓸 때는 ${ch}, 한글로 쓸 때는 ${KO[ch]} 이(가) 나와요.`,
  tip:`shift와 함께 누르면 대문자 ${ch.toUpperCase()}` + (KO_SHIFT[ch] ? ` (한글은 ${KO_SHIFT[ch]})` : '') + ' 가 나와요.'
     + (ch==='f'||ch==='j' ? ' 손가락으로 만져 보면 작은 돌기가 있어요. 검지를 여기에 올려요!' : '')});

const ROWS = [
  FN,
  [two('Backquote','~','`'), ...'1!2@3#4$5%6^7&8*9(0)'.match(/../g).map((p,i)=>two('Digit'+p[0],p[1],p[0])),
    two('Minus','_','-'), two('Equal','+','='),
    K({id:'Backspace', codes:['Backspace'], icon:'bksp', w:2, cls:'word right', name:'백스페이스', desc:'커서 앞에 있는 글자를 하나씩 지워요.'})],
  [K({id:'Tab', codes:['Tab'], icon:'tab', w:1.5, cls:'word', name:'탭', desc:'글을 쓸 때 칸을 크게 띄우거나, 다음 입력 칸으로 이동해요.'}),
    ...'qwertyuiop'.split('').map(letter), two('BracketLeft','{','['), two('BracketRight','}',']'),
    K({id:'Backslash', codes:['Backslash','IntlYen'], top:'|', label:'\\₩', cls:'two', w:1.5, name:'원 표시 ( ₩ ) · 역슬래시 ( \\ )', desc:'한글 입력일 때는 ₩, 영어 입력일 때는 \\ 가 나와요.', tip:'shift를 누른 채로 누르면 세로 막대 ( | ) 가 나와요.'})],
  [K({id:'Search', icon:'search', codes:['MetaLeft','MetaRight','CapsLock'], w:1.75, cls:'word', name:'검색 (런처)', desc:'앱을 찾거나 검색할 수 있어요.', tip:'크롬북에만 있는 키예요! 다른 컴퓨터의 Caps Lock 자리에 있어요.'}),
    ...'asdfghjkl'.split('').map(letter), two('Semicolon',':',';'), two('Quote','"',"'"),
    K({id:'Enter', codes:['Enter','NumpadEnter'], icon:'enter', w:2.25, cls:'word right', name:'엔터', desc:'줄을 바꾸거나, 입력을 끝내고 확인할 때 눌러요.'})],
  [K({id:'ShiftLeft', codes:['ShiftLeft'], icon:'shift', w:2.25, cls:'word', name:'시프트 (왼쪽)', desc:'다른 키와 함께 누르면 대문자나 키 위쪽에 있는 기호가 나와요.', tip:'shift를 누른 채로 키보드를 보세요. 위쪽 기호가 노랗게 바뀌어요!'}),
    ...'zxcvbnm'.split('').map(letter), two('Comma','<',','), two('Period','>','.'), two('Slash','?','/'),
    K({id:'ShiftRight', codes:['ShiftRight'], icon:'shift', w:2.75, cls:'word right', name:'시프트 (오른쪽)', desc:'왼쪽 시프트와 똑같은 일을 해요.', tip:'왼손으로 누를 키는 오른쪽 shift, 오른손으로 누를 키는 왼쪽 shift를 써요.'})],
  [K({id:'ControlLeft', codes:['ControlLeft'], label:'ctrl', w:2, cls:'word', name:'컨트롤 (ctrl)', desc:'다른 키와 함께 눌러서 단축키를 써요.', tip:'ctrl + c 는 복사, ctrl + v 는 붙여넣기, ctrl + 스페이스 바는 한글/영어 바꾸기예요.'}),
    K({id:'AltLeft', codes:['AltLeft'], label:'alt', w:2, cls:'word', name:'알트 (alt)', desc:'다른 키와 함께 눌러서 단축키를 써요.'}),
    K({id:'Space', codes:['Space'], label:'', w:6, name:'스페이스 바', desc:'띄어쓰기를 해요. 키보드에서 가장 긴 키예요!', tip:'ctrl 키를 누른 채로 스페이스 바를 누르면 한글/영어가 바뀌어요. 한/영 키가 안 될 때 써 보세요!'}),
    K({id:'HanYeong', codes:['Lang1','AltRight','HangulMode'], label:'한/영', w:1, cls:'ko-word', name:'한/영 키', desc:'한글과 영어를 바꿔 줘요.', combo:[{id:'ControlLeft', label:'ctrl', hint:'① 꾹 누른 채로', hold:true}, {id:'Space', label:'스페이스 바', hint:'② 톡!'}],
      tip:'⚠️ 크롬북에 처음 로그인했을 때는 이 키가 작동하지 않아요. 그럴 때는 ctrl 키를 꾹 누른 채로 스페이스 바를 톡 눌러서 한글/영어를 바꿔요!'}),
    K({id:'Hanja', codes:['Lang2','ControlRight','HanjaMode'], label:'한자', w:1, cls:'ko-word', name:'한자 키', desc:'한글 글자를 한자로 바꿀 때 써요.'}),
    'ARROWS'],
];
const ARROWS = {
  left: K({id:'ArrowLeft', codes:['ArrowLeft'], label:'‹', name:'왼쪽 화살표', desc:'커서를 왼쪽으로 한 칸 옮겨요.'}),
  up: K({id:'ArrowUp', codes:['ArrowUp'], label:'˄', name:'위쪽 화살표', desc:'커서를 위로 한 줄 옮겨요.'}),
  down: K({id:'ArrowDown', codes:['ArrowDown'], label:'˅', name:'아래쪽 화살표', desc:'커서를 아래로 한 줄 옮겨요.'}),
  right: K({id:'ArrowRight', codes:['ArrowRight'], label:'›', name:'오른쪽 화살표', desc:'커서를 오른쪽으로 한 칸 옮겨요.'}),
};

// ---------- 그리기 ----------
const byCode = {}, byId = {};
function makeKey(k){
  const b = document.createElement('button');
  b.className = 'key ' + (k.cls||'');
  b.style.setProperty('--w', k.w||1);
  b.dataset.id = k.id;
  b.setAttribute('aria-label', k.name);
  let html = '';
  if (k.icon) html = ICON[k.icon];
  else if (k.ko){ b.classList.add('letter'); html = `<span class="en">${k.label}</span><span class="ko">${k.ko}</span>` + (k.ko2 ? `<span class="ko2">${k.ko2}</span>` : ''); }
  else if (k.top) html = `<span class="top">${k.top}</span><span class="main">${k.label}</span>`;
  else html = `<span class="main">${k.label}</span>`;
  if (k.bump) html += '<span class="bump"></span>';
  b.innerHTML = html;
  b.tabIndex = -1;
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', () => { flash(k.id); handlePress(k, null); });
  k.codes.forEach(c => byCode[c] = k);
  byId[k.id] = b;
  return b;
}
const inner = document.getElementById('kbInner');
ROWS.forEach((row, ri) => {
  const r = document.createElement('div');
  r.className = 'row' + (ri===0 ? ' fn' : '');
  row.forEach(k => {
    if (k === 'ARROWS'){
      const a = document.createElement('div'); a.className='arrows';
      const ud = document.createElement('div'); ud.className='ud';
      ud.append(makeKey(ARROWS.up), makeKey(ARROWS.down));
      a.append(makeKey(ARROWS.left), ud, makeKey(ARROWS.right));
      r.append(a);
    } else r.append(makeKey(k));
  });
  inner.append(r);
});

function flash(id){
  const el = byId[id]; if (!el) return;
  el.classList.add('active'); setTimeout(() => el.classList.remove('active'), 220);
}

// 손가락 안내 · 자모 이름
const FINGER = {q:'왼손 새끼손가락',a:'왼손 새끼손가락',z:'왼손 새끼손가락',
  w:'왼손 약손가락',s:'왼손 약손가락',x:'왼손 약손가락', e:'왼손 가운뎃손가락',d:'왼손 가운뎃손가락',c:'왼손 가운뎃손가락',
  r:'왼손 집게손가락',f:'왼손 집게손가락',v:'왼손 집게손가락',t:'왼손 집게손가락',g:'왼손 집게손가락',b:'왼손 집게손가락',
  y:'오른손 집게손가락',h:'오른손 집게손가락',n:'오른손 집게손가락',u:'오른손 집게손가락',j:'오른손 집게손가락',m:'오른손 집게손가락',
  i:'오른손 가운뎃손가락',k:'오른손 가운뎃손가락',o:'오른손 약손가락',l:'오른손 약손가락',p:'오른손 새끼손가락'};
const JAMO_NAME = {'ㄱ':'기역','ㄴ':'니은','ㄷ':'디귿','ㄹ':'리을','ㅁ':'미음','ㅂ':'비읍','ㅅ':'시옷','ㅇ':'이응','ㅈ':'지읒',
  'ㅊ':'치읓','ㅋ':'키읔','ㅌ':'티읕','ㅍ':'피읖','ㅎ':'히읗','ㅏ':'아','ㅐ':'애','ㅑ':'야','ㅓ':'어','ㅔ':'에','ㅕ':'여',
  'ㅗ':'오','ㅛ':'요','ㅜ':'우','ㅠ':'유','ㅡ':'으','ㅣ':'이'};
// 시트에서 온 이름 등을 화면에 넣을 때 안전하게
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ===== js/hangul.js =====
// 한글 낱말을 두벌식 자판의 키 입력 순서로 나누고, 한 키씩 맞는지 확인합니다.
// 예) "꽃" → [shift+r(ㄲ), h(ㅗ), k(ㅏ), c(ㅊ)]
const HANGUL = (() => {
  const CHO  = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
  const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'.split('')];
  // 겹모음 · 겹받침은 두 번에 나눠 칩니다
  const VOWEL_PARTS = {'ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ'};
  const FINAL_PARTS = {'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'};
  // 자모 → 키 (KO, KO_SHIFT는 keyboard.js)
  const KEY = {};
  Object.entries(KO).forEach(([en, ko]) => KEY[ko] = {code:'Key' + en.toUpperCase(), shift:false, en});
  Object.entries(KO_SHIFT).forEach(([en, ko]) => KEY[ko] = {code:'Key' + en.toUpperCase(), shift:true, en});
  const PUNCT = {' ':{code:'Space',shift:false}, '.':{code:'Period',shift:false}, ',':{code:'Comma',shift:false},
                 '?':{code:'Slash',shift:true}, '!':{code:'Digit1',shift:true}};
  const compose = (c, v, f = '') => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f));

  // 글 → 키 입력 단계 목록. 각 단계는 다 치고 나면 화면에 보일 글자(shown)를 함께 가집니다.
  function steps(text){
    const out = [];
    [...text].forEach((ch, si) => {
      const before = text.slice(0, si);
      const n = ch.charCodeAt(0) - 0xAC00;
      if (n < 0 || n > 11171){
        const k = PUNCT[ch] || KEY[ch];
        if (k) out.push({...k, jamo: ch === ' ' ? '띄어쓰기' : ch, syl: si, shown: before + ch});
        return;
      }
      const c = CHO[Math.floor(n / 588)], v = JUNG[Math.floor((n % 588) / 28)], f = JONG[n % 28];
      const push = (j, shown) => out.push({...KEY[j], jamo: j, syl: si, shown: before + shown});
      push(c, c);
      const vp = VOWEL_PARTS[v];
      if (vp){ push(vp[0], compose(c, vp[0])); push(vp[1], compose(c, v)); }
      else push(v, compose(c, v));
      if (f){
        const fp = FINAL_PARTS[f];
        if (fp){ push(fp[0], compose(c, v, fp[0])); push(fp[1], compose(c, v, f)); }
        else push(f, compose(c, v, f));
      }
    });
    return out;
  }

  // 한 낱말(또는 문장)을 치는 상태
  class Target {
    constructor(text){ this.text = text; this.steps = steps(text); this.i = 0; this.ok = 0; this.ng = 0; }
    get done(){ return this.i >= this.steps.length; }
    get cur(){ return this.steps[this.i]; }
    get shown(){ return this.i ? this.steps[this.i - 1].shown : ''; }
    get doneSyl(){ // 다 친 글자 수 (현재 글자는 제외)
      if (this.done) return [...this.text].length;
      return this.cur.syl;
    }
    // 'ok' | 'wrong' | 'shift'(키는 맞는데 shift를 안 눌렀거나 잘못 누름) | 'done'
    press(code, shift){
      const s = this.cur; if (!s) return 'done';
      if (code !== s.code){ this.ng++; return 'wrong'; }
      if (!!shift !== s.shift){ this.ng++; return 'shift'; }
      this.ok++; this.i++;
      return this.done ? 'done' : 'ok';
    }
  }
  // shift가 필요한 키는 반대쪽 손의 shift를 누르게 안내합니다
  const LEFT_HAND = new Set('qwertasdfgzxcvb'.split(''));
  function shiftKeyFor(code){
    const ch = code.replace('Key', '').toLowerCase();
    return LEFT_HAND.has(ch) || code === 'Digit1' ? 'ShiftRight' : 'ShiftLeft';
  }
  return { steps, Target, shiftKeyFor };
})();

// ===== js/records.js =====
// 학생 고르기 · 기록 저장 · 배지 · 구글 시트로 보내기
const REC = (() => {
  const CFG = window.KB_CONFIG || {};
  const SHEET = (CFG.SHEET_URL || '').trim();
  const KEY_STORE = 'kb-records-v1', KEY_ME = 'kb-me-v1', KEY_QUEUE = 'kb-queue-v1';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };

  let me = load(KEY_ME, null);          // {cls, num, name} 또는 {guest:true}
  const store = load(KEY_STORE, {});    // { "3|김하늘": {practice:{}, words:{}, games:{}, days:[], badges:{}, sessions:0} }
  const idOf = s => (s.cls || '') + '|' + s.num + '|' + s.name;
  function blank(){ return {practice:{}, words:{}, games:{}, days:[], badges:{}, sessions:0, perfect:0}; }
  function mine(){ if (!me || me.guest) return null; return store[idOf(me)] ||= blank(); }

  // ---------- 배지 ----------
  const BADGES = [
    {id:'first',    icon:'🌱', name:'첫걸음',       desc:'처음으로 연습을 끝냈어요',            test:r => r.sessions >= 1},
    {id:'home',     icon:'🏠', name:'기본자리 박사', desc:'자리 연습 1~3단계에서 모두 별 3개',   test:r => [0,1,2].every(i => r.practice[i] >= 3)},
    {id:'top',      icon:'⬆️', name:'윗줄 정복',     desc:'자리 연습 4단계 별 3개',             test:r => r.practice[3] >= 3},
    {id:'bottom',   icon:'⬇️', name:'아랫줄 정복',   desc:'자리 연습 5단계 별 3개',             test:r => r.practice[4] >= 3},
    {id:'allkeys',  icon:'👑', name:'자판 왕',       desc:'자리 연습 6단계 별 3개',             test:r => r.practice[5] >= 3},
    {id:'perfect',  icon:'💯', name:'하나도 안 틀렸어요', desc:'정확도 100%로 끝내기',          test:r => r.perfect >= 1},
    {id:'word',     icon:'📖', name:'낱말 새싹',     desc:'낱말 연습을 한 번 끝내기',            test:r => Object.keys(r.words).length >= 1},
    {id:'hard',     icon:'💪', name:'어려운 낱말 도전', desc:'낱말 3단계(쌍자음·겹받침) 별 2개 이상', test:r => r.words[2] >= 2},
    {id:'sentence', icon:'✍️', name:'문장 작가',     desc:'짧은 글 단계 별 2개 이상',            test:r => r.words[3] >= 2},
    {id:'balloon',  icon:'🎈', name:'풍선 사냥꾼',   desc:'풍선 게임에서 20개 터뜨리기',         test:r => (r.games.balloon||0) >= 20},
    {id:'mole',     icon:'🔨', name:'두더지 잡이',   desc:'두더지 게임에서 20마리 잡기',         test:r => (r.games.mole||0) >= 20},
    {id:'train',    icon:'🚂', name:'꼬마 기관사',   desc:'낱말 기차에서 10칸 보내기',           test:r => (r.games.train||0) >= 10},
    {id:'streak3',  icon:'🔥', name:'3일 연속',      desc:'3일 연달아 연습하기',                 test:r => streak(r.days) >= 3},
    {id:'days7',    icon:'📅', name:'꾸준왕',        desc:'7일 넘게 연습하기',                   test:r => r.days.length >= 7},
  ];
  function streak(days){
    if (!days.length) return 0;
    const set = new Set(days); let n = 0; const d = new Date();
    if (!set.has(today())) d.setDate(d.getDate() - 1);           // 오늘 아직 안 했으면 어제부터 셈
    for (;;){
      const s = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
      if (!set.has(s)) break; n++; d.setDate(d.getDate() - 1);
    }
    return n;
  }

  // ---------- 결과 저장 ----------
  // activity: 'practice' | 'words' | 'balloon' | 'mole' | 'train'
  // 돌려주는 값: 새로 받은 배지 목록
  function record(res){
    const r = mine();
    const newBadges = [];
    if (r){
      r.sessions++;
      const d = today(); if (!r.days.includes(d)) r.days.push(d);
      if (res.activity === 'practice') r.practice[res.stage] = Math.max(r.practice[res.stage] || 0, res.stars);
      else if (res.activity === 'words') r.words[res.stage] = Math.max(r.words[res.stage] || 0, res.stars);
      else r.games[res.activity] = Math.max(r.games[res.activity] || 0, res.score);
      if (res.acc === 100 && (res.activity === 'practice' || res.activity === 'words')) r.perfect++;
      BADGES.forEach(b => { if (!r.badges[b.id] && b.test(r)){ r.badges[b.id] = d; newBadges.push(b); } });
      save(KEY_STORE, store);
    }
    send(res);
    return newBadges;
  }

  // ---------- 구글 시트로 보내기 (실패하면 모아 두었다가 다음에 다시) ----------
  const queue = load(KEY_QUEUE, []);
  function send(res){
    if (!SHEET || !me || me.guest) return;
    queue.push({...res, cls: me.cls || '', num: me.num, name: me.name, time: new Date().toISOString()});
    save(KEY_QUEUE, queue);
    flush();
  }
  let flushing = false;
  async function flush(){
    if (!SHEET || flushing || !queue.length || !navigator.onLine) return;
    flushing = true;
    try {
      while (queue.length){
        // text/plain + no-cors: Apps Script가 받을 수 있는 가장 단순한 방법(미리 묻는 요청이 없음)
        // 학급(예: 1-5)이 시트에서 날짜로 바뀌지 않도록 앞에 ' 를 붙여 글자로 저장합니다
        const row = {...queue[0]}; if (row.cls) row.cls = "'" + String(row.cls).replace(/^'+/, '');
        await fetch(SHEET, {method:'POST', mode:'no-cors', body: JSON.stringify(row)});
        queue.shift(); save(KEY_QUEUE, queue);
      }
    } catch(e) { /* 인터넷이 끊기면 다음에 다시 */ }
    flushing = false;
  }
  window.addEventListener('online', flush);
  setTimeout(flush, 1500);

  // ---------- 명단 ----------
  // 명단은 한 번만 불러와 둡니다 (부팅 화면 동안 미리). 실패하면 다음에 다시 시도
  let rosterP = null;
  function roster(){
    if (!SHEET) return Promise.resolve(null);
    return rosterP ||= (async () => {
      try {
        const r = await fetch(SHEET + (SHEET.includes('?') ? '&' : '?') + 'action=roster');
        const j = await r.json();
        if (Array.isArray(j.roster)) return j.roster;
      } catch(e) {}
      rosterP = null; return null;
    })();
  }

  // ---------- 다른 기기에서 한 기록도 불러와 합치기 ----------
  // 구글 시트에 쌓인 내 기록을 받아 이 크롬북의 기록과 합칩니다 (별·점수는 더 높은 값, 배지는 먼저 받은 날)
  const dayOf = t => { const d = new Date(t); if (isNaN(d)) return null;
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
  let syncedFor = null;
  function syncMine(){
    if (!SHEET || !me || me.guest) return Promise.resolve(false);
    const id = idOf(me);
    if (syncedFor === id) return Promise.resolve(false);   // 한 번만 불러옵니다 (다시 그리기가 되풀이되지 않도록)
    syncedFor = id;
    return (async () => {
      try {
        const q = new URLSearchParams({action:'mine', cls: me.cls || '', num: me.num, name: me.name});
        const j = await (await fetch(SHEET + (SHEET.includes('?') ? '&' : '?') + q)).json();
        if (!Array.isArray(j.records) || !j.records.length || idOf(me) !== id) return false;
        // 시트 기록을 시간 순서로 다시 쌓아 봅니다
        const s = blank();
        j.records.slice().sort((a,b) => String(a.time).localeCompare(String(b.time))).forEach(x => {
          const d = dayOf(x.time) || today(), stage = +x.stage, stars = +x.stars || 0, score = +x.score || 0;
          s.sessions++; if (!s.days.includes(d)) s.days.push(d);
          if (x.activity === 'practice') s.practice[stage] = Math.max(s.practice[stage] || 0, stars);
          else if (x.activity === 'words') s.words[stage] = Math.max(s.words[stage] || 0, stars);
          else if (x.activity) s.games[x.activity] = Math.max(s.games[x.activity] || 0, score);
          if (+x.acc === 100 && (x.activity === 'practice' || x.activity === 'words')) s.perfect++;
          BADGES.forEach(b => { if (!s.badges[b.id] && b.test(s)) s.badges[b.id] = d; });
        });
        const r = mine(), before = JSON.stringify(r);
        const maxMap = (a, b) => { for (const k in b) a[k] = Math.max(a[k] || 0, b[k] || 0); };
        maxMap(r.practice, s.practice); maxMap(r.words, s.words); maxMap(r.games, s.games);
        r.days = [...new Set([...r.days, ...s.days])].sort();
        r.sessions = Math.max(r.sessions, s.sessions); r.perfect = Math.max(r.perfect, s.perfect);
        for (const k in s.badges) if (!r.badges[k] || s.badges[k] < r.badges[k]) r.badges[k] = s.badges[k];
        BADGES.forEach(b => { if (!r.badges[b.id] && b.test(r)) r.badges[b.id] = today(); });
        if (JSON.stringify(r) === before) return false;
        save(KEY_STORE, store); return true;
      } catch(e) { syncedFor = null; return false; }
    })();
  }

  return {
    SHEET, BADGES, streak, today, syncMine,
    get me(){ return me; },
    setMe(v){ me = v; save(KEY_ME, v); syncedFor = null; },
    mine, record, roster, flush,
    pending: () => queue.length,
  };
})();

// ===== js/app.js =====
// 화면 전환 · 키 알아보기 · 자리 연습 · 낱말 연습 · 내 기록 · 학생 고르기 · 알림
let mode = 'learn';
let voice = true, hint = true;
const kb = $('kb');

// ================= 키 입력 =================
// 화면의 키를 마우스로 누를 때는 shift를 "한 번만 켜기"로 씁니다.
let sticky = false;
function setSticky(v){
  sticky = v;
  ['ShiftLeft','ShiftRight'].forEach(id => byId[id].classList.toggle('sticky', v));
  kb.classList.toggle('shift-on', v);
}
function handlePress(k, ev){
  let shift;
  if (ev) shift = ev.shiftKey;
  else {
    if (/^Shift/.test(k.id) && mode !== 'learn'){ setSticky(!sticky); return; }
    shift = sticky;
    if (sticky && !/^Shift/.test(k.id)) setSticky(false);
  }
  if (mode === 'learn') show(k);
  else if (mode === 'practice') practicePress(k);
  else if (mode === 'words') wordsPress(k, shift);
  else if (mode === 'game') GAMES.press(k, shift);
}
const typing = () => !$('login').hidden || (document.activeElement && document.activeElement.matches('input,textarea,select'));
document.addEventListener('keydown', e => {
  if (typing()) return;
  const k = byCode[e.code]; if (!k) return;
  if (!(e.ctrlKey || e.altKey || e.metaKey) || k.codes.some(c => /Control|Alt|Meta/.test(c))) e.preventDefault();
  byId[k.id].classList.add('down');
  if (e.shiftKey) kb.classList.add('shift-on');
  if (!e.repeat) handlePress(k, e);
});
document.addEventListener('keyup', e => {
  const k = byCode[e.code]; if (k) byId[k.id].classList.remove('down');
  if (!e.shiftKey && !sticky) kb.classList.remove('shift-on');
});
window.addEventListener('blur', () => { document.querySelectorAll('.key.down').forEach(x => x.classList.remove('down')); if (!sticky) kb.classList.remove('shift-on'); });
// 버튼을 누른 뒤 포커스가 남아 스페이스 바/엔터가 버튼을 다시 누르지 않도록
document.addEventListener('click', e => { if (e.target.closest('button') && $('login').hidden) setTimeout(() => document.activeElement && document.activeElement.blur(), 0); });

// ================= 공통 도구 =================
function speak(text){
  if (!voice || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = 0.95;
  speechSynthesis.speak(u);
}
function setTargets(ids){
  document.querySelectorAll('.key.target').forEach(x => x.classList.remove('target'));
  if (hint) ids.forEach(id => byId[id] && byId[id].classList.add('target'));
}
function wrongFlash(id){
  const el = byId[id]; if (!el) return;
  el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 250);
}
function shake(el){ if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
// 화면이 낮을 때(크롬북 등) 연습 칸과 키보드가 한 화면에 함께 보이도록 스크롤
function fitPlayArea(panel){
  const kbBottom = kb.getBoundingClientRect().bottom;
  if (kbBottom <= window.innerHeight) return;
  const top = panel.getBoundingClientRect().top + window.scrollY - 8;
  const need = kbBottom + window.scrollY - window.innerHeight + 12;
  window.scrollTo({ top: Math.min(top, need), behavior: 'smooth' });
}
const keyLabel = code => code.startsWith('Key') ? code.slice(3) :
  ({Space:'스페이스 바', Period:'.', Comma:',', Slash:'/', Digit1:'1'})[code] || code;
const starsHtml = n => '⭐'.repeat(n) + '<span class="off">' + '☆'.repeat(3 - n) + '</span>';
const starsFor = (acc, hi = 95, mid = 80) => acc >= hi ? 3 : acc >= mid ? 2 : 1;

// 결과 저장 → 새 배지 알림
function saveResult(res, panel){
  const badges = REC.record(res);
  badges.forEach((b, i) => setTimeout(() => toast('badge', `${b.icon} 새 배지: ${b.name}`, b.desc), 600 + i * 900));
  if (badges.length && panel) confetti(panel);
}

// ================= 키 알아보기 =================
function show(k){
  $('infoBig').innerHTML = k.icon ? ICON[k.icon] : k.ko ? `${k.label}&nbsp;<span style="color:#ffd166">${k.ko}</span>` : (k.top ? `${k.label}&nbsp;<small style="opacity:.6">${k.top}</small>` : (k.label || '␣'));
  $('infoName').textContent = k.name;
  $('infoDesc').textContent = k.desc;
  $('infoTip').textContent = k.tip || '';
  clearCombo();
  const guide = $('infoCombo');
  $('infoTip').classList.toggle('orange', !!k.combo);
  if (k.combo){
    k.combo.forEach(c => {
      const el = byId[c.id]; if (!el) return;
      el.classList.add(c.hold ? 'combo-hold' : 'combo-tap');
      el.insertAdjacentHTML('beforeend', `<span class="hint">${c.hint}</span>`);
    });
    guide.innerHTML = k.combo.map(c => `<span class="mini ${c.hold?'hold':'tap'}">${c.label}</span><span>${c.hold?'꾹 누른 채로':'톡!'}</span>`).join('<span class="plus">+</span>');
    guide.hidden = false;
  } else { guide.hidden = true; guide.innerHTML = ''; }
  speak(k.name.replace(/\(.*?\)/g, '') + '. ' + k.desc);
}
function clearCombo(){
  document.querySelectorAll('.combo-hold,.combo-tap').forEach(x => x.classList.remove('combo-hold','combo-tap'));
  document.querySelectorAll('.key .hint').forEach(x => x.remove());
}

// ================= 단계 고르기 =================
const STAGES = [
  {name:'1단계', desc:'왼손 기본자리', keys:'asdf'},
  {name:'2단계', desc:'오른손 기본자리', keys:'jkl'},
  {name:'3단계', desc:'기본자리 모두', keys:'asdfghjkl'},
  {name:'4단계', desc:'윗줄', keys:'qwertyuiop'},
  {name:'5단계', desc:'아랫줄', keys:'zxcvbnm'},
  {name:'6단계', desc:'모든 글자', keys:'qwertyuiopasdfghjklzxcvbnm'},
];
let stageIdx = 0, wordIdx = 0;
// 지금 화면이 쓰는 단계 목록: 자모 단계(STAGES) 또는 낱말 단계(WORD_STAGES)
function stageKind(){
  if (mode === 'words') return 'word';
  if (mode === 'game' && GAMES.current === 'train') return 'word3';
  return 'jamo';
}
function renderStages(){
  const kind = stageKind();
  if (kind === 'jamo'){
    $('stages').innerHTML = STAGES.map((s,i) => `<button class="stage" data-i="${i}" aria-pressed="${i===stageIdx}">${s.name} · ${s.desc}<small>${
      s.keys.length > 12 ? 'ㅂ부터 ㅡ까지 전부' : s.keys.split('').map(c => KO[c]).join(' ')}</small></button>`).join('');
  } else {
    const list = kind === 'word3' ? WORD_STAGES.slice(0, 3) : WORD_STAGES;
    if (wordIdx >= list.length) wordIdx = 0;
    $('stages').innerHTML = list.map((s,i) => `<button class="stage" data-i="${i}" aria-pressed="${i===wordIdx}">${s.name} · ${s.desc}<small>${s.list.slice(0,3).join(', ')} …</small></button>`).join('');
  }
}
$('stages').addEventListener('click', e => {
  const b = e.target.closest('.stage'); if (!b) return;
  if (stageKind() === 'jamo') stageIdx = +b.dataset.i; else wordIdx = +b.dataset.i;
  renderStages();
  if (mode === 'practice') startPractice();
  else if (mode === 'words') startWords();
  else if (mode === 'game') GAMES.ready();
});

// ================= 자리 연습 =================
const LEN = 20;
const P = {seq:[], i:0, ok:0, ng:0, t0:0, timer:0, done:false};
function makeSeq(keys, n){
  const out = [];
  while (out.length < n){
    const c = keys[Math.floor(Math.random()*keys.length)];
    if (out.length >= 2 && out[out.length-1] === c && out[out.length-2] === c) continue; // 같은 글자 3번 연속 금지
    out.push(c);
  }
  return out;
}
function startPractice(){
  clearInterval(P.timer);
  Object.assign(P, {seq:makeSeq(STAGES[stageIdx].keys, LEN), i:0, ok:0, ng:0, t0:0, timer:0, done:false});
  $('result').hidden = true; $('practiceBody').hidden = false;
  $('time').textContent = '0';
  renderPractice();
  speak(JAMO_NAME[KO[P.seq[0]]]);
}
function renderPractice(){
  if (P.done) return;
  const c = P.seq[P.i];
  $('queue').innerHTML = P.seq.slice(P.i, P.i+6).map((ch,j) => `<span class="${j===0 ? 'now' : ''}">${KO[ch]}</span>`).join('');
  $('finger').textContent = `👉 ${FINGER[c]}으로 눌러요`;
  $('bar').style.width = (P.i / LEN * 100) + '%';
  $('okCnt').textContent = P.ok; $('ngCnt').textContent = P.ng;
  setTargets(['Key' + c.toUpperCase()]);
}
function nextStage(){ stageIdx = Math.min(stageIdx+1, STAGES.length-1); renderStages(); startPractice(); }
function practicePress(k){
  if (P.done){
    if (k.id === 'Space') startPractice();
    else if (k.id === 'Enter') (stageIdx < STAGES.length-1 ? nextStage() : startPractice());
    return;
  }
  if (!k.ko) return;                       // 글자 키만 셈
  if (!P.t0){ fitPlayArea($('practicePanel')); P.t0 = Date.now(); P.timer = setInterval(() => $('time').textContent = Math.floor((Date.now()-P.t0)/1000), 250); }
  if (k.id === 'Key' + P.seq[P.i].toUpperCase()){
    P.ok++; P.i++;
    if (P.i >= LEN) return finishPractice();
    renderPractice();
    speak(JAMO_NAME[KO[P.seq[P.i]]]);
  } else {
    P.ng++; $('ngCnt').textContent = P.ng;
    wrongFlash(k.id); shake(document.querySelector('.queue .now'));
  }
}
function resultHtml(stars, msg, line, hasNext){
  return `<div class="stars">${starsHtml(stars)}</div><h2>${msg}</h2><p>${line}</p>
    <button class="big-btn alt" data-act="retry">다시 하기 (스페이스 바)</button>` +
    (hasNext ? '<button class="big-btn" data-act="next">다음 단계 (엔터)</button>' : '');
}
const MSG = ['', '조금만 더 연습해 봐요!', '잘했어요!', '최고예요!'];
function finishPractice(){
  P.done = true; clearInterval(P.timer); setTargets([]);
  const sec = Math.max(1, Math.round((Date.now()-P.t0)/1000));
  const acc = Math.round(P.ok / (P.ok + P.ng) * 100);
  const stars = starsFor(acc);
  const r = $('result');
  $('practiceBody').hidden = true; r.hidden = false;
  r.innerHTML = resultHtml(stars, MSG[stars], `정확도 <b>${acc}%</b> · 걸린 시간 <b>${sec}초</b> · 오타 <b>${P.ng}개</b>`, stageIdx < STAGES.length-1);
  r.querySelector('[data-act=retry]').onclick = startPractice;
  if (r.querySelector('[data-act=next]')) r.querySelector('[data-act=next]').onclick = nextStage;
  speak(MSG[stars]);
  if (stars >= 2) confetti($('practicePanel'));
  saveResult({activity:'practice', stage:stageIdx, stageName:STAGES[stageIdx].name + ' ' + STAGES[stageIdx].desc,
    stars, acc, sec, score:P.ok, cpm:Math.round(P.ok / sec * 60)}, $('practicePanel'));
}

// ================= 낱말 · 짧은 글 연습 =================
const W = {list:[], idx:0, t:null, ok:0, ng:0, t0:0, timer:0, done:false};
function pick(list, n){
  const a = list.slice(); for (let i = a.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
function startWords(){
  clearInterval(W.timer);
  const st = WORD_STAGES[wordIdx];
  Object.assign(W, {list:pick(st.list, st.count), idx:0, ok:0, ng:0, t0:0, timer:0, done:false});
  W.t = new HANGUL.Target(W.list[0]);
  $('wordResult').hidden = true; $('wordBody').hidden = false; $('wTime').textContent = '0';
  renderWords();
  speak(W.list[0]);
}
function renderWords(){
  if (W.done) return;
  const t = W.t, chars = [...t.text], d = t.doneSyl;
  $('wordCount').innerHTML = `<b>${W.idx + 1}</b> / ${W.list.length}` + (W.list[W.idx+1] ? `<span class="next-word">다음: ${W.list[W.idx+1]}</span>` : '');
  $('wordLine').innerHTML = chars.map((c,i) => `<span class="${i < d ? 'done' : i === d ? 'now' : ''}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  $('typed').textContent = t.shown;
  const s = t.cur;
  const en = s.code.startsWith('Key') ? s.code.slice(3).toLowerCase() : null;
  const finger = en && FINGER[en] ? `👉 ${FINGER[en]}` : s.code === 'Space' ? '👉 엄지손가락' : '';
  $('nextKey').innerHTML = `<span class="nk-jamo">${s.jamo}</span>` +
    `<span class="nk-how">${s.shift ? '<b class="nk-shift">shift</b> 누른 채로 + ' : ''}<b class="nk-key">${keyLabel(s.code)}</b> 키<small>${finger}</small></span>`;
  $('wbar').style.width = (W.idx / W.list.length * 100) + '%';
  $('wOk').textContent = W.ok; $('wNg').textContent = W.ng;
  setTargets(s.shift ? [s.code, HANGUL.shiftKeyFor(s.code)] : [s.code]);
}
const TYPE_KEYS = new Set(['Space','Period','Comma','Slash','Digit1']);
function wordsPress(k, shift){
  if (W.done){
    if (k.id === 'Space') startWords();
    else if (k.id === 'Enter') nextWordStage();
    return;
  }
  if (!k.ko && !TYPE_KEYS.has(k.id)) return;     // shift·ctrl 같은 키는 무시
  if (!W.t0){ fitPlayArea($('wordsPanel')); W.t0 = Date.now(); W.timer = setInterval(() => $('wTime').textContent = Math.floor((Date.now()-W.t0)/1000), 250); }
  const r = W.t.press(k.id, shift);
  if (r === 'wrong' || r === 'shift'){
    W.ng++; $('wNg').textContent = W.ng;
    wrongFlash(k.id); shake($('nextKey'));
    if (r === 'shift'){ const sk = HANGUL.shiftKeyFor(k.id); wrongFlash(sk); $('nextKey').classList.add('need-shift'); setTimeout(() => $('nextKey').classList.remove('need-shift'), 900); }
    return;
  }
  W.ok++;
  if (r === 'done'){
    W.idx++;
    if (W.idx >= W.list.length) return finishWords();
    W.t = new HANGUL.Target(W.list[W.idx]);
    speak(W.list[W.idx]);
  }
  renderWords();
}
function nextWordStage(){ wordIdx = Math.min(wordIdx+1, WORD_STAGES.length-1); renderStages(); startWords(); }
function finishWords(){
  W.done = true; clearInterval(W.timer); setTargets([]);
  const sec = Math.max(1, Math.round((Date.now()-W.t0)/1000));
  const acc = Math.round(W.ok / (W.ok + W.ng) * 100);
  const cpm = Math.round(W.ok / sec * 60);
  const stars = starsFor(acc, 95, 85);
  const r = $('wordResult');
  $('wordBody').hidden = true; r.hidden = false;
  r.innerHTML = resultHtml(stars, MSG[stars], `정확도 <b>${acc}%</b> · 1분에 <b>${cpm}타</b> · 걸린 시간 <b>${sec}초</b>`, wordIdx < WORD_STAGES.length-1);
  r.querySelector('[data-act=retry]').onclick = startWords;
  if (r.querySelector('[data-act=next]')) r.querySelector('[data-act=next]').onclick = nextWordStage;
  speak(MSG[stars]);
  if (stars >= 2) confetti($('wordsPanel'));
  saveResult({activity:'words', stage:wordIdx, stageName:WORD_STAGES[wordIdx].name + ' ' + WORD_STAGES[wordIdx].desc,
    stars, acc, sec, score:W.list.length, cpm}, $('wordsPanel'));
}

// ================= 내 기록 =================
function renderRecords(){
  const p = $('recordsPanel'), me = REC.me, r = REC.mine();
  if (!r){
    p.innerHTML = `<div class="panel rec-empty"><h2>🏅 내 기록</h2><p>번호와 이름을 고르면 별과 배지가 모여요!</p>
      <button class="big-btn" data-act="login">내 이름 고르기</button></div>`;
    p.querySelector('[data-act=login]').onclick = openLogin;
    return;
  }
  const got = REC.BADGES.filter(b => r.badges[b.id]).length;
  const tile = (name, desc, val) => `<div class="tile"><b>${name}</b><small>${desc}</small><div class="tile-val">${val}</div></div>`;
  p.innerHTML = `
    <div class="panel rec-head">
      <div class="rec-who"><span class="avatar">${esc(me.name.slice(-2))}</span><div><b>${esc(me.num)}번 ${esc(me.name)}</b><small>${esc(me.cls || KB_CONFIG.CLASS_NAME || '')}</small></div></div>
      <div class="rec-nums">
        <div><b>${r.days.length}</b><small>연습한 날</small></div>
        <div><b>🔥 ${REC.streak(r.days)}</b><small>연속</small></div>
        <div><b>${got}<span>/${REC.BADGES.length}</span></b><small>배지</small></div>
        <div><b>${r.sessions}</b><small>연습 횟수</small></div>
      </div>
    </div>
    <div class="rec-cols">
      <div class="panel"><h3>✋ 자리 연습</h3><div class="tiles">${STAGES.map((s,i) => tile(s.name, s.desc, r.practice[i] ? starsHtml(r.practice[i]) : '<span class="off">아직</span>')).join('')}</div></div>
      <div class="panel"><h3>📝 낱말 연습</h3><div class="tiles">${WORD_STAGES.map((s,i) => tile(s.name, s.desc, r.words[i] ? starsHtml(r.words[i]) : '<span class="off">아직</span>')).join('')}</div>
        <h3>🎮 게임 최고 기록</h3><div class="tiles">${GAMES.list.map(g => tile(g.icon + ' ' + g.title, g.unit, r.games[g.id] ? `<b class="num">${r.games[g.id]}</b>` : '<span class="off">아직</span>')).join('')}</div></div>
    </div>
    <div class="panel"><h3>🏅 내 배지</h3><div class="badges">${REC.BADGES.map(b => `<div class="badge ${r.badges[b.id] ? 'got' : ''}" title="${b.desc}">
      <span class="b-ic">${b.icon}</span><b>${b.name}</b><small>${r.badges[b.id] ? r.badges[b.id].slice(5).replace('-', '월 ') + '일' : b.desc}</small></div>`).join('')}</div></div>`;
  // 다른 크롬북에서 한 기록도 시트에서 불러와 합친 뒤, 바뀐 게 있으면 다시 그립니다
  REC.syncMine().then(changed => { if (changed && mode === 'records' && REC.mine() === r) renderRecords(); });
}

// ================= 학생 고르기 =================
function updateMeChip(){
  const me = REC.me, c = $('meChip');
  // 저학년도 한눈에 보이도록: 이름을 고르기 전에는 크게 반짝이는 버튼, 고른 뒤에는 큰 이름표
  c.hidden = false;
  c.classList.toggle('need', !me || !!me.guest);
  if (!me || me.guest) c.innerHTML = `<span class="me-ico">🙋</span><span class="me-txt">${me ? '<small>지금은 손님이에요</small>' : ''}<b>내 이름 고르기</b></span>`;
  else c.innerHTML = `<span class="me-av">${esc(String(me.name).slice(-2))}</span><span class="me-txt"><small>${me.cls ? esc(me.cls) + ' ' : ''}${esc(me.num)}번</small><b>${esc(me.name)}</b></span><u>바꾸기</u>`;
  c.setAttribute('aria-label', !me || me.guest ? '내 이름 고르기' : `${me.name}, 이름 바꾸기`);
}
$('meChip').addEventListener('click', openLogin);
async function openLogin(){
  const m = $('login'), body = $('loginBody');
  m.hidden = false;
  $('loginSub').textContent = REC.SHEET ? '명단을 불러오는 중…' : '내 번호와 이름을 적어 주세요.';
  body.innerHTML = '';
  let roster = await REC.roster();
  const guest = '<button class="link-btn" data-act="guest">손님으로 해 볼래요</button>';
  if (roster && roster.length){
    // 한 화면에서: 위 ① 학급 → 아래 ② 번호 → 시트에서 불러온 이름이 바로 아래에 나타나 ③ 본인 확인
    // 시트 머리글(학급·번호·이름)처럼 번호가 숫자가 아닌 줄은 빼고, 학급 이름 앞 숫자로 학년을 나눕니다 (예: 2-3 → 2학년)
    roster = roster.filter(s => s && String(s.cls ?? '').trim() && /^\d+$/.test(String(s.num ?? '').trim()));
    const classes = [...new Set(roster.map(s => String(s.cls)))];
    const gradeOf = c => { const m = String(c).match(/^\s*(\d+)\s*[-학]/); return m ? m[1] : '기타'; };
    const grades = [...new Set(classes.map(gradeOf))].sort((a,b) => (a === '기타') - (b === '기타') || a - b);
    let cls = (REC.me && classes.includes(REC.me.cls)) ? REC.me.cls : null, picked = null;
    let grade = cls ? gradeOf(cls) : (grades.length === 1 ? grades[0] : null);
    if (!cls && grade) cls = classes.find(c => gradeOf(c) === grade);
    $('loginSub').innerHTML = '학년 → 반 → 번호를 고르면 이름이 나와요. <span class="kbd-tip">숫자 치고 <kbd>엔터</kbd> → 맞으면 <kbd>엔터</kbd></span>';
    const multi = grades.length > 1;
    body.innerHTML = `${multi ? '<div class="login-step">① 학년</div><div class="grade-grid" id="gradeRow"></div>' : ''}
      <div class="login-step">${multi ? '② 반' : '① 학급'}</div><div class="cls-grid" id="clsRow"></div>
      <div class="login-step">${multi ? '③' : '②'} 번호</div><div class="num-grid pick-grid" id="numRow"></div>
      <div class="login-step">${multi ? '④' : '③'} 내 이름 확인</div><div class="who-card" id="whoCard" aria-live="polite"></div>${guest}`;
    const drawGrade = () => {
      if (!multi) return;
      $('gradeRow').innerHTML = grades.map((g,i) => `<button class="grade-btn" data-i="${i}" aria-pressed="${g === grade}">${g === '기타' ? '📚 기타' : `🎒 ${esc(g)}학년`}</button>`).join('');
      $('gradeRow').querySelectorAll('.grade-btn').forEach(b => b.onclick = () => {
        grade = grades[+b.dataset.i]; cls = classes.find(c => gradeOf(c) === grade); picked = null;
        drawGrade(); drawCls(); drawNum(); drawWho();
        const sel = $('clsRow').querySelector('[aria-pressed="true"]'); if (sel) sel.focus();
      });
    };
    const drawCls = () => {
      const shown = classes.map((c,i) => [c,i]).filter(([c]) => !multi || (grade && gradeOf(c) === grade));
      $('clsRow').innerHTML = !shown.length ? '<p class="cls-hint">👆 먼저 학년을 골라요</p>'
        : shown.map(([c,i]) => `<button class="cls-btn" data-i="${i}" aria-pressed="${c === cls}">🏫 ${esc(c)}</button>`).join('');
      $('clsRow').querySelectorAll('.cls-btn').forEach(b => b.onclick = () => { cls = classes[+b.dataset.i]; picked = null; drawCls(); drawNum(); drawWho(); focusFirst(); });
    };
    const drawNum = () => {
      const list = roster.filter(s => String(s.cls) === cls).sort((a,b) => a.num - b.num);
      $('numRow').innerHTML = list.map((s,i) => `<button class="num-btn" data-i="${i}" data-num="${esc(s.num)}" aria-pressed="false"><b>${esc(s.num)}</b><small>번</small></button>`).join('');
      $('numRow').querySelectorAll('.num-btn').forEach(b => b.onclick = () => {
        picked = list[+b.dataset.i];
        $('numRow').querySelectorAll('.num-btn').forEach(x => x.setAttribute('aria-pressed', x === b));
        drawWho();
      });
    };
    const drawWho = () => {
      const w = $('whoCard');
      if (!picked){ w.className = 'who-card empty'; w.innerHTML = '👆 번호를 고르면 여기에 이름이 나와요'; return; }
      w.className = 'who-card';
      w.innerHTML = `<span class="avatar">${esc(String(picked.name).slice(-2))}</span>
        <div class="who-txt"><small>${esc(picked.cls)} ${esc(picked.num)}번</small><b>${esc(picked.name)}</b> 맞나요?</div>
        <div class="who-btns"><button class="big-btn" data-act="yes">네, 맞아요! (엔터)</button><button class="link-btn" data-act="no">아니에요 (esc)</button></div>`;
      w.querySelector('[data-act=yes]').onclick = () => done({cls: String(picked.cls), num: +picked.num, name: String(picked.name)});
      w.querySelector('[data-act=no]').onclick = () => { const n = picked.num; picked = null; drawNum(); drawWho(); const b = $('numRow').querySelector(`[data-num="${n}"]`); if (b) b.focus(); };
      setTimeout(() => w.querySelector('[data-act=yes]').focus(), 30);
    };
    drawGrade(); drawCls(); drawNum(); drawWho();
    body.querySelector('[data-act=guest]').onclick = () => done({guest:true});
    focusFirst();
    return;
  } else if (REC.SHEET){
    // 시트를 쓰는 반은 명단에서만 고릅니다 (이름을 잘못 적어 기록이 나뉘지 않도록)
    $('loginSub').innerHTML = roster ? '명단이 비어 있어요. 선생님께 알려 주세요.' : '명단을 불러오지 못했어요.<br>인터넷 연결을 확인하고 다시 눌러 보세요.';
    body.innerHTML = `<button class="big-btn" data-act="retry">🔄 다시 불러오기</button><br>${guest}`;
    body.querySelector('[data-act=retry]').onclick = openLogin;
  } else {
    body.innerHTML = `<form class="login-form" id="loginForm">
      <label>번호 <input id="inNum" type="number" min="1" max="99" inputmode="numeric" required></label>
      <label>이름 <input id="inName" type="text" maxlength="10" required autocomplete="off"></label>
      <button class="big-btn" type="submit">시작하기</button></form>${guest}`;
    $('loginForm').onsubmit = e => { e.preventDefault(); confirmMe({num: +$('inNum').value, name: $('inName').value.trim()}); };
    setTimeout(() => $('inNum').focus(), 50);
  }
  body.querySelector('[data-act=guest]').onclick = () => done({guest:true});
  function confirmMe(s){
    if (!s.num || !s.name) return;
    $('loginSub').innerHTML = '③ 내 이름이 맞나요? <span class="kbd-tip">맞으면 <kbd>엔터</kbd> · 아니면 <kbd>esc</kbd></span>';
    body.innerHTML = `<div class="confirm"><span class="avatar big">${esc(String(s.name).slice(-2))}</span>
      <p>${s.cls ? esc(s.cls) + ' ' : ''}<b>${esc(s.num)}번 ${esc(s.name)}</b> 맞나요?</p>
      <button class="big-btn" data-act="yes">네, 맞아요! (엔터)</button><button class="big-btn alt" data-act="no">아니에요 (esc)</button></div>`;
    body.querySelector('[data-act=yes]').onclick = () => done({cls: s.cls ? String(s.cls) : '', num: +s.num, name: String(s.name)});
    body.querySelector('[data-act=no]').onclick = openLogin;
    setTimeout(() => body.querySelector('[data-act=yes]').focus(), 30);
  }
  function focusFirst(){ setTimeout(() => { const b = body.querySelector('.pick-grid button') || body.querySelector('.grade-btn'); if (b) b.focus(); }, 30); }
  function done(v){
    REC.setMe(v); m.hidden = true; updateMeChip();
    if (!v.guest) toast('ok', `${v.name}, 반가워요! 👋`, REC.SHEET ? '연습 기록이 선생님께 전해져요' : '기록은 이 크롬북에 저장돼요');
    if (mode === 'records') renderRecords();
  }
}

// 이름 고르기 창: 키보드만으로 — 숫자로 번호 찾기, 화살표로 옮기기, 엔터로 고르기, esc로 뒤로
let loginDigits = '', loginDigitT = 0;
$('login').addEventListener('keydown', e => {
  const grid = $('loginBody').querySelector('.pick-grid');
  if (e.key === 'Escape'){ const no = $('loginBody').querySelector('[data-act=no], [data-act=back]'); if (no){ e.preventDefault(); no.click(); } return; }
  if (e.key === 'Enter' && !(document.activeElement && document.activeElement.closest('#login button, #login input'))){
    const first = $('loginBody').querySelector('.pick-grid button, [data-act=yes]'); if (first){ e.preventDefault(); first.click(); } return;
  }
  if (!grid) return;
  const btns = [...grid.querySelectorAll('button')];
  if (/^\d$/.test(e.key)){
    clearTimeout(loginDigitT); loginDigits += e.key; loginDigitT = setTimeout(() => loginDigits = '', 1200);
    const hit = btns.find(b => b.dataset.num === loginDigits) || btns.find(b => b.dataset.num === e.key);
    if (hit){ hit.focus(); if (hit.dataset.num !== loginDigits) loginDigits = e.key; }
    e.preventDefault(); return;
  }
  const i = btns.indexOf(document.activeElement);
  const cols = Math.max(1, Math.round(grid.clientWidth / ((btns[0] && btns[0].offsetWidth + 8) || 100)));
  const d = {ArrowRight:1, ArrowLeft:-1, ArrowDown:cols, ArrowUp:-cols}[e.key];
  if (d){ e.preventDefault(); const n = btns[Math.max(0, Math.min(btns.length - 1, (i < 0 ? 0 : i + d)))]; if (n) n.focus(); }
});

// ================= 알림 (Lucian UX/UI Prompt #070 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#070) =================
// 겹쳐 쌓이는 토스트: 새 알림은 아래에서 올라와 앞에 서고, 이전 알림은 뒤로 겹쳐 작아집니다. (원본 스크립트 이식, 데모 버튼 제거)
const toast = (() => {
  const root = $('toasts');
  const zone = root.querySelector('.u070-zone'), live = root.querySelector('.u070-live');
  const ICONS = { ok:'<svg viewBox="0 0 18 18"><path d="M4 9.4l3.2 3.2L14 5.6"/></svg>', badge:'<span class="u070-emoji">🏅</span>', err:'<svg viewBox="0 0 18 18"><path d="M9 5v5M9 13h.01"/></svg>' };
  const COLOR = { ok:'var(--ux-mint)', badge:'var(--ux-warn)', err:'var(--ux-danger)' };
  let list = [], open = false; const DUR = 5000;
  function layout(){
    let acc = 0;
    list.forEach((t, i) => {
      const el = t.el;
      el.classList.toggle('back', !open && i > 0);
      if (open){ el.style.setProperty('--y', -acc + 'px'); el.style.setProperty('--s', 1); el.style.setProperty('--o', 1); acc += el.offsetHeight + 8; }
      else { el.style.setProperty('--y', -(i * 14) + 'px'); el.style.setProperty('--s', (1 - i * 0.06).toFixed(2)); el.style.setProperty('--o', i > 2 ? 0 : 1); }
      el.style.zIndex = 50 - i;
      el.inert = !open && i > 0;
    });
  }
  function remove(t, dir){
    const i = list.indexOf(t); if (i < 0) return;
    list.splice(i, 1);
    t.el.classList.add('leave');
    if (dir){ t.el.style.setProperty('--dir', dir); t.el.classList.add('side'); }
    setTimeout(() => t.el.remove(), 450);
    layout();
  }
  function push(k, title, sub){
    const el = document.createElement('div');
    el.className = 'u070-t enter';
    el.style.setProperty('--c', COLOR[k] || COLOR.ok);
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="u070-ic" aria-hidden="true">' + (ICONS[k] || ICONS.ok) + '</span><span class="u070-tx"><b></b><small></small></span><button class="u070-x" type="button" aria-label="알림 닫기"><svg viewBox="0 0 14 14"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7"/></svg></button><span class="u070-bar" aria-hidden="true"></span>';
    el.querySelector('b').textContent = title; el.querySelector('small').textContent = sub || '';
    const t = {el, left: DUR};
    zone.appendChild(el); list.unshift(t);
    void el.offsetWidth; el.classList.remove('enter'); layout();
    live.textContent = title;
    el.querySelector('.u070-x').addEventListener('click', () => remove(t));
    // 옆으로 밀어 닫기
    let sx = 0, dx = 0, down = false;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; down = true; sx = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); el.classList.add('drag'); });
    el.addEventListener('pointermove', e => { if (!down) return; dx = e.clientX - sx; el.style.setProperty('--dx', dx + 'px'); el.style.setProperty('--o', Math.max(0.2, 1 - Math.abs(dx) / 260)); });
    const end = () => { if (!down) return; down = false; el.classList.remove('drag'); if (Math.abs(dx) > 90) remove(t, dx > 0 ? 1 : -1); else { el.style.setProperty('--dx', '0px'); layout(); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  // 펼쳐 둔 동안은 남은 시간이 줄지 않습니다
  let last = performance.now();
  (function loop(now){
    const dt = now - last; last = now;
    if (!open) list.slice().forEach((t, i) => {
      if (i > 0) return;
      t.left -= dt;
      t.el.style.setProperty('--left', Math.max(0, t.left / DUR).toFixed(3));
      if (t.left <= 0) remove(t);
    });
    requestAnimationFrame(loop);
  })(last);
  const setOpen = v => { if (open === v) return; open = v; layout(); };
  zone.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setOpen(true); });
  zone.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setOpen(false); });
  zone.addEventListener('click', e => { if (!e.target.closest('button') && list.length > 1) setOpen(!open); });
  return push;
})();

// ================= 축하 색종이 (Lucian UX/UI Prompt #093 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#093) =================
let cfRaf = 0;
function confetti(host){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'confetti'; cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv);
  const COLORS = ['#3b63f6', '#38bdf8', '#ffcf70', '#ff9fb5', '#7fd8c9', '#f59e0b'];
  const dpr = Math.min(2, window.devicePixelRatio || 1), Wd = host.offsetWidth, H = host.offsetHeight;
  cv.width = Wd * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'), ps = [];
  for (let i = 0; i < 90; i++){
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = 380 + Math.random() * 420;
    ps.push({ x: Wd / 2 + (Math.random() - 0.5) * 40, y: 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, w: 5 + Math.random() * 5, h: 8 + Math.random() * 6, col: COLORS[i % COLORS.length], t: 0, life: 1.6 + Math.random() * 0.9 });
  }
  let last = performance.now();
  cancelAnimationFrame(cfRaf);
  (function f(now){
    if (!cv.isConnected) return;
    const dt = Math.min(0.033, (now - last) / 1000); let alive = 0; last = now;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, Wd, H);
    ps.forEach(p => {
      p.t += dt;
      if (p.t > p.life || p.y > H + 20) return;
      alive++;
      p.vy += 900 * dt; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r);
      c.globalAlpha = Math.min(1, (p.life - p.t) / 0.4);
      c.scale(1, Math.cos(p.t * 9 + p.w));
      c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      c.restore();
    });
    if (alive) cfRaf = requestAnimationFrame(f); else cv.remove();
  })(last);
}

// ================= 탭 (Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039) =================
const u039 = document.querySelector('.u039'), u039Pill = u039.querySelector('.u039-pill');
function movePill(animate){
  const t = u039.querySelector('.u039-tab[aria-selected="true"]'); if (!t) return;
  if (!animate) u039Pill.style.transition = 'none';
  u039Pill.style.setProperty('--x', t.offsetLeft + 'px');
  u039Pill.style.setProperty('--w', t.offsetWidth + 'px');
  if (!animate){ void u039Pill.offsetWidth; u039Pill.style.transition = ''; }
}
window.addEventListener('resize', () => movePill(false));
if (document.fonts) document.fonts.ready.then(() => movePill(false));

// ================= 화면 전환 =================
const SUB = {
  learn:'키를 누르거나 화면의 키를 눌러 보세요. <strong>키의 이름과 하는 일</strong>을 알려 줘요!',
  practice:'<strong>파란색 키</strong>를 찾아 눌러 보세요. 한/영 상태와 상관없이 연습할 수 있어요.',
  words:'낱말을 <strong>한 글자씩</strong> 쳐 보세요. 쌍자음은 <strong>shift</strong>를 누른 채로 쳐요.',
  game:'게임을 고르고 <strong>스페이스 바</strong>를 눌러 시작해요!',
  records:'내가 모은 <strong>별과 배지</strong>를 볼 수 있어요.' };
function setMode(m){
  if (mode === 'game') GAMES.stop(false);
  clearInterval(P.timer); clearInterval(W.timer);
  mode = m;
  document.body.className = 'mode-' + m;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.mode === m));
  movePill(true);
  $('subText').innerHTML = SUB[m];
  $('learnPanel').hidden = m !== 'learn';
  $('practicePanel').hidden = m !== 'practice';
  $('wordsPanel').hidden = m !== 'words';
  $('gamePanel').hidden = m !== 'game';
  $('recordsPanel').hidden = m !== 'records';
  kb.hidden = m === 'records';
  $('stages').hidden = !['practice','words','game'].includes(m);
  $('gamePicks').hidden = m !== 'game';
  $('hintBtn').hidden = !['practice','words','game'].includes(m);
  $('voiceBtn').hidden = m === 'game' || m === 'records';
  clearCombo(); setTargets([]); setSticky(false);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  renderStages();
  if (m === 'practice') startPractice();
  if (m === 'words') startWords();
  if (m === 'game') GAMES.ready();
  if (m === 'records') renderRecords();
}
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setMode(t.dataset.mode)));
$('voiceBtn').addEventListener('click', e => {
  voice = !voice; e.currentTarget.setAttribute('aria-pressed', voice);
  if (!voice && 'speechSynthesis' in window) speechSynthesis.cancel();
});
$('hintBtn').addEventListener('click', e => {
  hint = !hint; e.currentTarget.setAttribute('aria-pressed', hint);
  if (mode === 'practice') renderPractice();
  if (mode === 'words') renderWords();
  if (mode === 'game') GAMES.refreshHint();
});

// ================= 전체 화면 =================
const FS_ON = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>전체 화면</span>';
const FS_OFF = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg><span>전체 화면 끝내기</span>';
function updateFsBtn(){
  const on = !!document.fullscreenElement;
  $('fsBtn').innerHTML = on ? FS_OFF : FS_ON;
  $('fsBtn').setAttribute('aria-label', on ? '전체 화면 끝내기' : '전체 화면으로 보기');
  setTimeout(() => movePill(false), 50);
}
$('fsBtn').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
});
document.addEventListener('fullscreenchange', updateFsBtn);
if (!document.fullscreenEnabled) $('fsBtn').hidden = true;
updateFsBtn();

// ===== js/games.js =====
// 게임 3가지: 🎈 풍선 터뜨리기 · 🔨 두더지 잡기 · 🚂 낱말 기차
const GAMES = (() => {
  const field = $('field');
  const COLORS = ['#e63946','#fb8500','#2a9d8f','#8338ec','#3a86ff','#ff006e','#06a77d'];
  const rand = a => a[Math.floor(Math.random() * a.length)];

  // ---------- 공통 ----------
  const S = {running:false, raf:0, last:0, score:0, pts:0, combo:0, maxCombo:0, ok:0, ng:0, t0:0};
  // 풍선·두더지는 점수제: 맞히면 +10, 잘못 누르면 -5 (0점 아래로는 내려가지 않아요). S.score는 맞힌 개수(난이도·기록용)
  const HIT = 10, MISS = 5;
  // 모든 게임은 정해진 시간 동안 점수를 모아요
  const GAME_TIME = 60;
  const timeLeft = () => GAME_TIME - (Date.now() - S.t0) / 1000;
  const timerHud = () => `⏱ ${Math.max(0, Math.ceil(timeLeft()))}초`;
  let lastSec = -1;
  // 남은 시간을 HUD에 보여 주고, 시간이 다 되면 게임을 끝냅니다 (끝났으면 true)
  function timeUp(){ const sec = Math.ceil(timeLeft()); if (sec !== lastSec){ lastSec = sec; setHud(timerHud()); } if (timeLeft() <= 0){ stop(true); return true; } return false; }
  const usesPts = () => !!(G[current] && G[current].points);
  const shown = () => usesPts() ? S.pts : S.score;
  // 콤보: 연달아 맞히면 점수가 커져요 (1~4콤보 10점, 5~9콤보 15점, 10~14콤보 20점, 15콤보부터 30점)
  // 잘못 누르거나 놓치면 콤보가 끊겨요
  const comboPts = c => c >= 15 ? 30 : c >= 10 ? 20 : c >= 5 ? 15 : HIT;
  function gain(){ S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); const p = comboPts(S.combo); S.pts += p; if ([5,10,15].includes(S.combo)) comboFx(); return p; }
  function breakCombo(){ S.combo = 0; showCombo(); }
  function comboFx(){ floatText(field.clientWidth / 2, 60, `🔥 ${S.combo}콤보!<small>이제 한 번에 +${comboPts(S.combo)}점</small>`, 'combo-txt'); }
  function showCombo(){
    let c = $('comboNow');
    if (!c){ c = document.createElement('em'); c.id = 'comboNow'; c.className = 'combo-now'; $('score').after(c); }
    const on = usesPts() && S.running && S.combo >= 2;
    c.hidden = !on; if (on){ c.textContent = `🔥 ${S.combo}콤보`; c.classList.remove('combo-pop'); void c.offsetWidth; c.classList.add('combo-pop'); }
  }
  function lose(x, y){ if (!usesPts()) return; S.combo = 0; const was = S.pts; S.pts = Math.max(0, S.pts - MISS); setHud(G[current].hud()); if (was > 0) floatText(x ?? field.clientWidth / 2, y ?? 30, `<small class="minus">-${MISS}</small>`, 'minus-txt'); }
  let current = 'balloon';
  const bestKey = id => (G[id] && G[id].points ? 'kb-bestpts-' : 'kb-best-') + id;
  const localBest = id => { try { return +localStorage.getItem(bestKey(id)) || 0; } catch(e) { return 0; } };
  function bestOf(id){ if (G[id] && G[id].points) return localBest(id); const r = REC.mine(); return Math.max(localBest(id), r ? (r.games[id] || 0) : 0); }
  function setHud(left){ $('hudLeft').innerHTML = left; $('score').textContent = shown(); showCombo(); }
  function stageInfo(){
    const g = G[current];
    return g.words ? WORD_STAGES[wordIdx] : STAGES[stageIdx];
  }
  let actx = null;
  function popSound(f1 = 900, f2 = 180){
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + 0.12);
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.15);
    } catch(e) {}
  }
  function floatText(x, y, html, cls = ''){
    const el = document.createElement('div');
    el.className = 'float-txt ' + cls; el.innerHTML = html;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    field.append(el); setTimeout(() => el.remove(), 900);
  }

  function renderPicks(){
    $('gamePicks').innerHTML = LIST.map(g => `<button class="stage pick" data-g="${g.id}" aria-pressed="${g.id === current}">${g.icon} ${g.title}<small>${g.words ? '낱말' : '자모'}</small></button>`).join('');
  }
  $('gamePicks').addEventListener('click', e => {
    const b = e.target.closest('.pick'); if (!b) return;
    stop(false); current = b.dataset.g; renderPicks(); renderStages(); ready();
  });

  function ready(){
    stop(false);
    const g = G[current], s = stageInfo();
    field.className = 'field g-' + current;
    g.setup && g.setup();
    $('best').textContent = bestOf(current);
    S.score = 0; S.pts = 0; S.combo = 0; setHud(g.hud0());
    overlay(`<h2>${g.icon} ${g.title}</h2><p><b>${s.name} · ${s.desc}</b><br>${g.rules}</p><button class="big-btn" data-act="start">시작! (스페이스 바)</button>`);
  }
  function overlay(html){
    const o = $('overlay'); o.hidden = false; o.innerHTML = html;
    const b = o.querySelector('[data-act=start]'); if (b) b.onclick = start;
  }
  function start(){
    stop(false);
    const g = G[current];
    Object.assign(S, {running:true, last:0, score:0, pts:0, combo:0, maxCombo:0, ok:0, ng:0, t0:Date.now()});
    $('overlay').hidden = true;
    g.start();
    setHud(g.hud());
    fitPlayArea($('gamePanel'));
    S.raf = requestAnimationFrame(loop);
  }
  function loop(ts){
    if (!S.running) return;
    const dt = S.last ? Math.min(ts - S.last, 100) / 1000 : 0; S.last = ts;
    G[current].tick(dt, ts);
    if (S.running) S.raf = requestAnimationFrame(loop);
  }
  function stop(over){
    cancelAnimationFrame(S.raf);
    const was = S.running; S.running = false; showCombo();
    G[current] && G[current].clear && G[current].clear();
    setTargets([]); hintKey = '';
    if (over && was){
      const g = G[current], id = current, prev = bestOf(id), val = shown(), nb = val > prev;
      if (nb){ try { localStorage.setItem(bestKey(id), val); } catch(e) {} $('best').textContent = val; }
      overlay(`<h2>${nb ? '🏆 최고 기록!' : '게임 끝!'}</h2><p>${g.points ? `점수 <b>${S.pts}점</b> · ` : ''}${g.icon} ${g.unitText(S.score)}${g.points && S.maxCombo >= 2 ? `<br>🔥 최고 콤보 <b>${S.maxCombo}콤보</b>` : ''}${g.points && S.ng ? `<br><small>잘못 누른 키 ${S.ng}번 (-${S.ng * MISS}점)</small>` : ''}</p><button class="big-btn" data-act="start">다시 하기 (스페이스 바)</button>`);
      if (nb && val > 0) confetti($('gamePanel'));
      const sec = Math.max(1, Math.round((Date.now() - S.t0) / 1000));
      const s = stageInfo();
      saveResult({activity:id, stage: g.words ? wordIdx : stageIdx, stageName: s.name + ' ' + s.desc, stars:0,
        acc: S.ok + S.ng ? Math.round(S.ok / (S.ok + S.ng) * 100) : 0, sec, score:S.score, cpm:0}, $('gamePanel'));
    }
  }
  function press(k, shift){
    if (!S.running){ if (k.id === 'Space' || k.id === 'Enter') start(); return; }
    G[current].press(k, shift);
  }
  let hintKey = '';
  function hintTo(ids){ const key = ids.slice().sort().join(); if (key !== hintKey){ hintKey = key; setTargets(ids); } }
  function refreshHint(){ hintKey = ''; G[current].hint && G[current].hint(); }

  // ================= 🎈 풍선 터뜨리기 =================
  const balloon = {
    id:'balloon', icon:'🎈', title:'풍선 터뜨리기', unit:'터뜨린 풍선', points:true,
    rules:`풍선에 적힌 글자 키를 눌러 풍선을 터뜨려요. 맞히면 <b>+10점</b>, 잘못 누르면 <b>-5점</b>!<br>🔥 연달아 맞히면 콤보 점수가 더 커져요. ${GAME_TIME}초 동안 몇 점을 낼 수 있을까요?`,
    unitText: n => `터뜨린 풍선 <b>${n}개</b>`,
    hud0(){ return `⏱ ${GAME_TIME}초`; },
    hud(){ return timerHud(); },
    setup(){ field.innerHTML = ''; },
    start(){ this.setup(); this.items = []; this.next = 0; lastSec = -1; },
    clear(){ (this.items || []).forEach(b => b.el.remove()); this.items = []; field.querySelectorAll('.burst').forEach(x => x.remove()); },
    spawn(W, H){
      const keys = STAGES[stageIdx].keys, on = new Set(this.items.map(b => b.ch));
      let ch; for (let t = 0; t < 6; t++){ ch = rand(keys); if (!on.has(ch)) break; }
      const el = document.createElement('div');
      el.className = 'balloon'; el.textContent = KO[ch];
      el.style.setProperty('--c', rand(COLORS));
      const b = {ch, id:'Key' + ch.toUpperCase(), x: 10 + Math.random() * (W - 84), y: H + 10, el, popped:false};
      el.style.transform = `translate(${b.x}px,${b.y}px)`;
      field.append(el); this.items.push(b);
    },
    tick(dt, ts){
      if (timeUp()) return;
      const H = field.clientHeight, W = field.clientWidth;
      if (ts >= this.next){ this.spawn(W, H); this.next = ts + Math.max(750, 2200 - S.score * 35); }
      const speed = Math.min(150, 40 + S.score * 2.5);
      for (const b of [...this.items]){
        if (b.popped) continue;
        b.y -= speed * dt; b.el.style.transform = `translate(${b.x}px,${b.y}px)`;
        if (b.y < -110){
          this.remove(b); breakCombo();
          field.classList.add('miss'); setTimeout(() => field.classList.remove('miss'), 250);
        }
      }
      this.hint();
    },
    hint(){ hintTo([...new Set((this.items || []).filter(b => !b.popped).map(b => b.id))]); },
    remove(b){ b.el.remove(); this.items = this.items.filter(x => x !== b); },
    press(k){
      if (!k.ko) return;
      const hits = this.items.filter(b => !b.popped && b.id === k.id);
      if (!hits.length){ S.ng++; wrongFlash(k.id); lose(); return; }
      const b = hits.reduce((a, c) => c.y < a.y ? c : a);   // 가장 위에 있는 풍선부터
      b.popped = true; b.el.classList.add('pop'); S.ok++;
      const p = gain(); this.burst(b, p); popSound();
      setTimeout(() => this.remove(b), 330);
      S.score++; setHud(this.hud());
    },
    // 풍선이 터지는 효과: 조각이 사방으로 튀고, 고리가 퍼지고, "펑!"과 "+1"이 떠오르고, 줄은 떨어집니다
    burst(b, p = HIT){
      const col = b.el.style.getPropertyValue('--c');
      const fx = document.createElement('div');
      fx.className = 'burst'; fx.style.setProperty('--c', col);
      fx.style.transform = `translate(${b.x + 32}px,${b.y + 39}px)`;
      let html = '<span class="ring"></span>';
      for (let i = 0; i < 12; i++){
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, d = 45 + Math.random() * 35;
        html += `<span class="shard" style="--dx:${(Math.cos(a)*d).toFixed(1)}px;--dy:${(Math.sin(a)*d).toFixed(1)}px;--rot:${Math.round(Math.random()*540-270)}deg"></span>`;
      }
      html += `<span class="string-fall"></span><span class="pow">${rand(['펑!','팡!','뻥!'])}</span><span class="plus1">+${p}</span>`;
      fx.innerHTML = html; field.append(fx);
      setTimeout(() => fx.remove(), 900);
    },
  };

  // ================= 🔨 두더지 잡기 =================
  const MOLE_TIME = GAME_TIME;
  const mole = {
    id:'mole', icon:'🔨', title:'두더지 잡기', unit:'잡은 두더지', points:true,
    rules:`두더지가 들고 있는 글자 키를 눌러 잡아요. 맞히면 <b>+10점</b>, 잘못 누르면 <b>-5점</b>!<br>🔥 연달아 맞히면 콤보 점수가 더 커져요. ${MOLE_TIME}초 동안 몇 점을 낼 수 있을까요?`,
    unitText: n => `잡은 두더지 <b>${n}마리</b>`,
    hud0(){ return `⏱ ${MOLE_TIME}초`; },
    hud(){ return `⏱ ${Math.max(0, Math.ceil(MOLE_TIME - (Date.now() - S.t0) / 1000))}초`; },
    setup(){
      field.innerHTML = '<div class="holes">' + Array.from({length:6}, (_, i) =>
        `<div class="hole" data-i="${i}"><div class="mole"><div class="sign"></div><div class="mole-body"><i class="eye l"></i><i class="eye r"></i><i class="nose"></i></div></div><div class="dirt"></div></div>`).join('') + '</div>';
      this.holes = [...field.querySelectorAll('.hole')].map(el => ({el, mole: el.querySelector('.mole'), sign: el.querySelector('.sign'), up:false}));
    },
    start(){ this.setup(); this.next = 0; this.sec = -1; },
    clear(){ (this.holes || []).forEach(h => { h.up = false; h.mole.className = 'mole'; }); },
    tick(dt, ts){
      const left = MOLE_TIME - (Date.now() - S.t0) / 1000;
      const sec = Math.ceil(left); if (sec !== this.sec){ this.sec = sec; setHud(this.hud()); }
      if (left <= 0) return stop(true);
      const upCount = this.holes.filter(h => h.up).length;
      const maxUp = S.score < 8 ? 1 : S.score < 20 ? 2 : 3;
      if (ts >= this.next && upCount < maxUp){
        const free = this.holes.filter(h => !h.up && !h.busy);
        if (free.length){
          const h = rand(free), on = new Set(this.holes.filter(x => x.up).map(x => x.ch));
          const keys = STAGES[stageIdx].keys;
          let ch; for (let t = 0; t < 6; t++){ ch = rand(keys); if (!on.has(ch)) break; }
          Object.assign(h, {up:true, ch, id:'Key' + ch.toUpperCase(), until: ts + Math.max(1100, 2300 - S.score * 30)});
          h.sign.textContent = KO[ch];
          h.mole.className = 'mole up';
        }
        this.next = ts + Math.max(450, 1100 - S.score * 18);
      }
      this.holes.forEach(h => { if (h.up && ts > h.until) this.hide(h, false); });
      this.hint();
    },
    hide(h, hit){
      h.up = false; h.busy = true;
      h.mole.className = 'mole' + (hit ? ' bonk' : '');
      setTimeout(() => { h.busy = false; if (!h.up) h.mole.className = 'mole'; }, hit ? 450 : 300);
    },
    hint(){ hintTo([...new Set((this.holes || []).filter(h => h.up).map(h => h.id))]); },
    press(k){
      if (!k.ko) return;
      const h = this.holes.find(x => x.up && x.id === k.id);
      if (!h){ S.ng++; wrongFlash(k.id); lose(); return; }
      S.ok++; S.score++; const p = gain(); setHud(this.hud());
      this.hide(h, true); popSound(600, 120);
      const r = h.el.getBoundingClientRect(), f = field.getBoundingClientRect();
      floatText(r.left - f.left + r.width / 2, r.top - f.top + 10, rand(['뿅!','콩!','딱!']) + `<small>+${p}</small>`, 'bonk-txt');
    },
  };

  // ================= 🚂 낱말 기차 =================
  const STATION = 74;
  const train = {
    id:'train', icon:'🚂', title:'낱말 기차', unit:'보낸 기차 칸', words:true, points:true,
    rules:`기차 칸에 적힌 낱말을 쳐서 짐을 실어 보내요. 한 칸을 보내면 <b>+10점</b>, 잘못 누르면 <b>-5점</b>!<br>🔥 틀리지 않고 연달아 보내면 콤보 점수가 더 커져요. 칸이 역(왼쪽)에 닿기 전에 쳐야 해요. ${GAME_TIME}초 동안 몇 점을 낼 수 있을까요?`,
    unitText: n => `보낸 기차 칸 <b>${n}칸</b>`,
    hud0(){ return `⏱ ${GAME_TIME}초`; },
    hud(){ return timerHud(); },
    setup(){
      field.innerHTML = '<div class="station">🚉<small>역</small></div><div class="rail"></div><div class="train-now" id="trainNow"></div>';
      this.now = field.querySelector('#trainNow');
      this.now.innerHTML = '';
    },
    start(){
      this.setup();
      this.cars = []; this.target = null; this.pool = []; lastSec = -1;
      const W = field.clientWidth;
      this.add({loco:true, x: W - 150});
      this.fill(W);
      this.pickTarget();
    },
    clear(){ (this.cars || []).forEach(c => c.el.remove()); this.cars = []; },
    nextWord(){
      if (!this.pool.length) this.pool = pick(WORD_STAGES[wordIdx].list, 999);
      return this.pool.pop();
    },
    add(o){
      const el = document.createElement('div');
      if (o.loco){ el.className = 'car loco'; el.innerHTML = '<span>🚂</span>'; o.w = 92; }
      else {
        o.word = this.nextWord(); o.state = 'wait';
        el.className = 'car'; el.style.setProperty('--c', rand(COLORS));
        el.innerHTML = `<span class="cargo">⭐</span><span class="w">${[...o.word].map(c => `<i>${c}</i>`).join('')}</span><span class="wheels"><b></b><b></b></span>`;
        o.w = Math.max(96, 40 + [...o.word].length * 32);
      }
      el.style.width = o.w + 'px';
      o.el = el; field.append(el); this.cars.push(o);
      el.style.transform = `translateX(${o.x}px)`;
    },
    fill(W){
      for (;;){
        const last = this.cars[this.cars.length - 1];
        const right = last.x + last.w;
        if (right > W + 60) break;
        this.add({x: right + 12});
      }
    },
    pickTarget(){
      this.target = this.cars.find(c => !c.loco && c.state === 'wait') || null;
      this.cars.forEach(c => c.el.classList.toggle('now', c === this.target));
      this.t = this.target ? new HANGUL.Target(this.target.word) : null;
      this.render();
    },
    render(){
      if (!this.t){ this.now.innerHTML = ''; setTargets([]); return; }
      const t = this.t, s = t.cur, d = t.doneSyl;
      this.target.el.querySelectorAll('.w i').forEach((x, i) => x.className = i < d ? 'done' : i === d ? 'cur' : '');
      this.now.innerHTML = `<span class="tn-word">${t.text}</span><span class="tn-typed">${t.shown || '&nbsp;'}</span>` +
        `<span class="tn-key">다음 <b>${s.jamo}</b> = ${s.shift ? '<em>shift</em> + ' : ''}<b>${keyLabel(s.code)}</b></span>`;
      this.hint();
    },
    hint(){
      if (!this.t || !this.t.cur) return hintTo([]);
      const s = this.t.cur; hintTo(s.shift ? [s.code, HANGUL.shiftKeyFor(s.code)] : [s.code]);
    },
    tick(dt){
      if (timeUp()) return;
      const W = field.clientWidth, speed = Math.min(80, 24 + S.score * 1.6);
      this.cars.forEach(c => { c.x -= speed * dt; c.el.style.transform = `translateX(${c.x}px)`; });
      while (this.cars.length && this.cars[0].x + this.cars[0].w < -20){ this.cars[0].el.remove(); this.cars.shift(); }
      this.fill(W);
      // 빨리 쳐서 보이는 칸을 모두 보냈으면, 새로 들어온 칸을 다음 낱말로 이어 받기 (안 그러면 입력이 멈춰요)
      if (!this.target) this.pickTarget();
      const tg = this.target;
      if (tg && tg.x < STATION){
        tg.state = 'missed'; tg.el.classList.add('missed'); breakCombo();
        field.classList.add('miss'); setTimeout(() => field.classList.remove('miss'), 250);
        this.pickTarget();
      }
    },
    press(k, shift){
      if (!this.t) return;
      if (!k.ko && !['Space','Period','Comma','Slash','Digit1'].includes(k.id)) return;
      const r = this.t.press(k.id, shift);
      if (r === 'wrong' || r === 'shift'){ S.ng++; wrongFlash(k.id); if (r === 'shift') wrongFlash(HANGUL.shiftKeyFor(k.id)); shake(this.now); lose(); return; }
      S.ok++;
      if (r === 'done'){
        const c = this.target;
        c.state = 'done'; c.el.classList.add('done');
        S.score++; const p = gain(); setHud(this.hud()); popSound(500, 900);
        floatText(c.x + c.w / 2, 40, `칙칙폭폭!<small>+${p}</small>`, 'train-txt');
        this.pickTarget();
      } else this.render();
    },
  };

  const G = {balloon, mole, train};
  const LIST = [balloon, mole, train];
  renderPicks();
  return {
    get current(){ return current; },
    list: LIST.map(g => ({id:g.id, icon:g.icon, title:g.title, unit:g.unit})),
    ready, stop, press, refreshHint,
  };
})();

// ===== js/start.js =====
// 시작: 부팅 화면 → 첫 화면 → (처음 온 학생이면) 이름 고르기
$('eyebrow').textContent = '✨ ' + (KB_CONFIG.CLASS_NAME || '저학년') + ' 키보드 교실';
setMode('learn');
updateMeChip();
const rosterReady = REC.roster();            // 부팅 화면 동안 명단을 미리 불러옵니다

// ===== 부팅 화면 (Lucian UX/UI Prompt #334 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#334) =====
// 열면 켜지는 노트북: 뚜껑이 경첩을 축으로 열리고, 70도를 넘으면 로고와 진행 막대 → 바탕화면이 차례로 켜집니다.
// (원본의 끌기 대신 저절로 열리고, 누르거나 엔터를 치면 바로 건너뜁니다)
(function boot(){
  const wrap = $('boot'), root = $('bootLaptop');
  const lid = root.querySelector('.u334-lid'), kbd = root.querySelector('.u334-kb'), sh = root.querySelector('.u334-shadow');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let i = 0; i < 60; i++) kbd.appendChild(document.createElement('i'));
  const d = new Date(); $('bootClock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  let a = 0, target = 0, vel = 0, state = 0, bootT = 0, raf = 0, last = 0, finished = false;
  const MAX = 112;
  function apply(){
    lid.style.setProperty('--a', a.toFixed(2));
    kbd.style.setProperty('--bl', Math.max(0, Math.min(1, (a - 60) / 40)).toFixed(2));
    sh.style.opacity = (0.6 + a / MAX * 0.4).toFixed(2);
    if (a > 70 && state === 0){
      state = 1; root.classList.add('is-boot');
      bootT = setTimeout(() => { state = 2; root.classList.add('is-on'); ready(); }, rm ? 0 : 1300);
    }
  }
  function frame(now){
    raf = 0;
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000)); last = now;
    // 경첩 스프링: 약간 튕기며 목표 각도에 멈춥니다
    vel += ((target - a) * 90 - vel * 13) * dt; a += vel * dt;
    if (a < 0){ a = 0; vel = Math.abs(vel) * 0.25; }
    apply();
    if (Math.abs(target - a) > 0.05 || Math.abs(vel) > 0.05) raf = requestAnimationFrame(frame); else { a = target; apply(); }
  }
  function go(t){ target = t; if (rm){ a = t; apply(); return; } if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }

  // 바탕화면이 켜지고 명단도 준비되면(최대 4초) 사라집니다
  async function ready(){
    $('bootMsg').innerHTML = '준비 완료! 🎉<small>엔터를 누르면 바로 시작해요</small>';
    await Promise.race([rosterReady, new Promise(r => setTimeout(r, 4000))]);
    setTimeout(finish, rm ? 0 : 900);
  }
  function finish(){
    if (finished) return; finished = true;
    clearTimeout(bootT); cancelAnimationFrame(raf);
    wrap.classList.add('gone');
    document.removeEventListener('keydown', skipKey, true);
    setTimeout(() => wrap.remove(), 700);
    movePill(false);
    if (!REC.me) openLogin();
  }
  function skipKey(e){ if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finish(); } }
  document.addEventListener('keydown', skipKey, true);
  wrap.addEventListener('click', finish);
  setTimeout(() => go(MAX), rm ? 0 : 350);
})();
