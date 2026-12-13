'use strict';

const TOTAL_STAGE1 = 22;
const TOTAL_STAGE2 = 15;
const TOTAL_STAGE3 = 15;
const TOTAL_STAGE4 = 15;

const TIMER_STAGE1 = 66;  // 22 × 3초
const TIMER_STAGE2 = 60;  // 15 × 4초
const TIMER_STAGE3 = 60;  // 15 × 4초
const TIMER_STAGE4 = 60;  // 15 × 4초

const FP = 'https://commons.wikimedia.org/wiki/Special:FilePath/';

const TAROT = [
  { id:  0, nameKo: '바보',            nameEn: 'The Fool',           keyword: '새로운 시작', img: FP + 'RWS_Tarot_00_Fool.jpg' },
  { id:  1, nameKo: '마법사',          nameEn: 'The Magician',       keyword: '의지력',      img: FP + 'RWS_Tarot_01_Magician.jpg' },
  { id:  2, nameKo: '여교황',          nameEn: 'The High Priestess', keyword: '직관',        img: FP + 'RWS_Tarot_02_High_Priestess.jpg' },
  { id:  3, nameKo: '여황제',          nameEn: 'The Empress',        keyword: '풍요',        img: FP + 'RWS_Tarot_03_Empress.jpg' },
  { id:  4, nameKo: '황제',            nameEn: 'The Emperor',        keyword: '권위',        img: FP + 'RWS_Tarot_04_Emperor.jpg' },
  { id:  5, nameKo: '교황',            nameEn: 'The Hierophant',     keyword: '전통',        img: FP + 'RWS_Tarot_05_Hierophant.jpg' },
  { id:  6, nameKo: '연인',            nameEn: 'The Lovers',         keyword: '사랑',        img: FP + 'RWS_Tarot_06_Lovers.jpg' },
  { id:  7, nameKo: '전차',            nameEn: 'The Chariot',        keyword: '승리',        img: FP + 'RWS_Tarot_07_Chariot.jpg' },
  { id:  8, nameKo: '힘',              nameEn: 'Strength',           keyword: '용기',        img: FP + 'RWS_Tarot_08_Strength.jpg' },
  { id:  9, nameKo: '은둔자',          nameEn: 'The Hermit',         keyword: '고독',        img: FP + 'RWS_Tarot_09_Hermit.jpg' },
  { id: 10, nameKo: '운명의 수레바퀴',  nameEn: 'Wheel of Fortune',   keyword: '변화',        img: FP + 'RWS_Tarot_10_Wheel_of_Fortune.jpg' },
  { id: 11, nameKo: '정의',            nameEn: 'Justice',            keyword: '공정',        img: FP + 'RWS_Tarot_11_Justice.jpg' },
  { id: 12, nameKo: '매달린 사람',      nameEn: 'The Hanged Man',     keyword: '희생',        img: FP + 'RWS_Tarot_12_Hanged_Man.jpg' },
  { id: 13, nameKo: '죽음',            nameEn: 'Death',              keyword: '변환',        img: FP + 'RWS_Tarot_13_Death.jpg' },
  { id: 14, nameKo: '절제',            nameEn: 'Temperance',         keyword: '조화',        img: FP + 'RWS_Tarot_14_Temperance.jpg' },
  { id: 15, nameKo: '악마',            nameEn: 'The Devil',          keyword: '욕망',        img: FP + 'RWS_Tarot_15_Devil.jpg' },
  { id: 16, nameKo: '탑',              nameEn: 'The Tower',          keyword: '붕괴',        img: FP + 'RWS_Tarot_16_Tower.jpg' },
  { id: 17, nameKo: '별',              nameEn: 'The Star',           keyword: '희망',        img: FP + 'RWS_Tarot_17_Star.jpg' },
  { id: 18, nameKo: '달',              nameEn: 'The Moon',           keyword: '환상',        img: FP + 'RWS_Tarot_18_Moon.jpg' },
  { id: 19, nameKo: '태양',            nameEn: 'The Sun',            keyword: '기쁨',        img: FP + 'RWS_Tarot_19_Sun.jpg' },
  { id: 20, nameKo: '심판',            nameEn: 'Judgement',          keyword: '각성',        img: FP + 'RWS_Tarot_20_Judgement.jpg' },
  { id: 21, nameKo: '세계',            nameEn: 'The World',          keyword: '완성',        img: FP + 'RWS_Tarot_21_World.jpg' },
];

// 실제 타로 키워드 목록에 없는 가짜 키워드
const FAKE_KEYWORDS = [
  '혼돈', '분노', '집착', '두려움', '탐욕', '질투', '나태', '슬픔',
  '후회', '불안', '의심', '교만', '상실', '배신', '포기', '고통',
  '방황', '무지', '복수', '이별', '망설임', '고집', '무기력', '갈망',
  '비밀', '외로움', '집념', '혼란', '허망', '절망',
];

// 게임 상태
let stage    = 1;
let quiz     = [];
let currentQ = 0;
let score1   = 0;
let score2   = 0;
let score3   = 0;
let score4   = 0;
let answered = false;
let advanceTimer = null;

// STEP 4 에서 선택된 가짜 키워드 (문제당 1개)
let currentFakeKeyword = '';

// 타이머 상태
let timerInterval = null;
let timeLeft      = 0;
let totalTime     = 0;

// 유틸
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function cardLabel(card) {
  return `${card.id} · ${card.nameKo}`;
}

function totalForStage(s) {
  if (s === 1) return TOTAL_STAGE1;
  if (s === 2) return TOTAL_STAGE2;
  if (s === 3) return TOTAL_STAGE3;
  return TOTAL_STAGE4;
}

function timerForStage(s) {
  if (s === 1) return TIMER_STAGE1;
  if (s === 2) return TIMER_STAGE2;
  if (s === 3) return TIMER_STAGE3;
  return TIMER_STAGE4;
}

function scoreForStage(s) {
  if (s === 1) return score1;
  if (s === 2) return score2;
  if (s === 3) return score3;
  return score4;
}

// 타이머
function startTimer() {
  clearTimer();
  totalTime = timerForStage(stage);
  timeLeft  = totalTime;
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearTimer();
      showFailure();
    }
  }, 1000);
}

function clearTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerDisplay() {
  const fill = document.getElementById('timer-fill');
  const text = document.getElementById('timer-text');
  const pct  = Math.max(0, (timeLeft / totalTime) * 100);
  fill.style.width = pct + '%';
  if (pct > 60)      fill.style.background = '#50c878';
  else if (pct > 30) fill.style.background = '#f0c040';
  else               fill.style.background = '#e05050';
  text.textContent = timeLeft + 's';
}

// 선택지 생성
function generateOptions(card) {
  if (stage === 1) {
    // 카드 이름 맞추기: "번호 · 이름" 4개
    const others = shuffle(TAROT.filter(c => c.id !== card.id)).slice(0, 3);
    return shuffle([cardLabel(card), ...others.map(c => cardLabel(c))]);

  } else if (stage === 2) {
    // 키워드 맞추기: 정답 키워드 1 + 오답 3
    const others = shuffle(TAROT.filter(c => c.id !== card.id)).slice(0, 3);
    return shuffle([card.keyword, ...others.map(c => c.keyword)]);

  } else if (stage === 3) {
    // 카드 번호 맞추기: "No. X" 형식 4개
    const others = shuffle(TAROT.filter(c => c.id !== card.id)).slice(0, 3);
    return shuffle([`No. ${card.id}`, ...others.map(c => `No. ${c.id}`)]);

  } else {
    // STEP 4: 실제 키워드 3개 + 가짜 키워드 1개
    const realKeywords = shuffle(TAROT).slice(0, 3).map(c => c.keyword);
    const available    = FAKE_KEYWORDS.filter(k => !realKeywords.includes(k));
    currentFakeKeyword = shuffle(available)[0];
    return shuffle([...realKeywords, currentFakeKeyword]);
  }
}

// 카드 로드
function loadCard() {
  answered = false;
  clearTimeout(advanceTimer);

  const card  = quiz[currentQ];
  const total = totalForStage(stage);

  document.getElementById('q-number').textContent   = `${currentQ + 1} / ${total}`;
  document.getElementById('score').textContent       = scoreForStage(stage);
  document.getElementById('stage-badge').textContent = `STEP ${stage}`;
  document.getElementById('stage-badge').className   = `stage-badge stage${stage}`;
  document.getElementById('progress-badge').className   = 'progress-badge ongoing';
  document.getElementById('progress-badge').textContent = '진행 중';

  const prompts = {
    1: '이 카드의 이름을 고르세요',
    2: '이 카드의 키워드를 고르세요',
    3: '이 카드의 번호를 고르세요',
    4: '타로 카드에 없는 키워드를 고르세요',
  };
  document.getElementById('question-prompt').textContent = prompts[stage];
  document.getElementById('card-name').textContent = '';

  const img      = document.getElementById('card-img');
  const fallback = document.getElementById('card-fallback');

  if (stage === 4) {
    // 카드 이미지 없음 — 물음표 표시
    img.style.display      = 'none';
    fallback.textContent   = '❓';
    fallback.style.display = 'flex';
  } else {
    img.style.display      = 'block';
    fallback.textContent   = '🃏';
    fallback.style.display = 'none';
    img.src = card.img;
    img.alt = card.nameKo;
  }

  const fb = document.getElementById('feedback');
  fb.textContent = ' ';
  fb.className   = 'feedback';

  const options = generateOptions(card);
  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`btn-${i}`);
    btn.textContent   = options[i];
    btn.dataset.value = options[i];
    btn.className     = 'opt-btn';
    btn.disabled      = false;
  }
}

// 답 선택 처리
function handleAnswer(value) {
  if (answered) return;
  answered = true;

  const card    = quiz[currentQ];
  const nextIdx = currentQ + 1;
  const isLastQ = nextIdx >= totalForStage(stage);

  let isCorrect;
  if (stage === 1) {
    isCorrect = value === cardLabel(card);
  } else if (stage === 2) {
    isCorrect = value === card.keyword;
  } else if (stage === 3) {
    isCorrect = value === `No. ${card.id}`;
  } else {
    isCorrect = value === currentFakeKeyword;
  }

  if (isCorrect) {
    if (stage === 1)      score1++;
    else if (stage === 2) score2++;
    else if (stage === 3) score3++;
    else                  score4++;
  }

  document.getElementById('score').textContent = scoreForStage(stage);

  const fb = document.getElementById('feedback');
  fb.textContent = isCorrect ? '✅ 정답!' : '❌ 오답!';
  fb.className   = `feedback ${isCorrect ? 'correct' : 'wrong'}`;

  if (stage === 4) {
    document.getElementById('card-name').textContent =
      `가짜 키워드: "${currentFakeKeyword}"`;
  } else if (stage === 3) {
    document.getElementById('card-name').textContent =
      `No. ${card.id} · ${card.nameKo} (${card.nameEn})`;
  } else if (stage === 2) {
    document.getElementById('card-name').textContent =
      `${card.id} · ${card.nameKo}  —  키워드: ${card.keyword}`;
  } else {
    document.getElementById('card-name').textContent =
      `${card.id} · ${card.nameKo} (${card.nameEn})`;
  }

  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`btn-${i}`);
    btn.disabled = true;

    if (stage === 4) {
      // 가짜 키워드 = 정답. 클릭 = 초록, 가짜를 안 눌렀으면 금색으로 표시
      const isFake        = btn.dataset.value === currentFakeKeyword;
      const isPlayerClick = btn.dataset.value === value;
      if (isFake && isPlayerClick)   btn.classList.add('correct');
      else if (isFake)               btn.classList.add('trap');
      else if (isPlayerClick)        btn.classList.add('wrong');

    } else if (stage === 3) {
      const correctValue = `No. ${card.id}`;
      if (btn.dataset.value === correctValue) btn.classList.add('correct');
      else if (btn.dataset.value === value)   btn.classList.add('wrong');

    } else {
      const correctValue = stage === 1 ? cardLabel(card) : card.keyword;
      if (btn.dataset.value === correctValue) btn.classList.add('correct');
      else if (btn.dataset.value === value)   btn.classList.add('wrong');
    }
  }

  if (isLastQ) clearTimer();

  advanceTimer = setTimeout(() => {
    currentQ++;
    if (stage === 1 && currentQ >= TOTAL_STAGE1) showTransition();
    else if (stage === 2 && currentQ >= TOTAL_STAGE2) showTransition();
    else if (stage === 3 && currentQ >= TOTAL_STAGE3) showTransition();
    else if (stage === 4 && currentQ >= TOTAL_STAGE4) showResult();
    else loadCard();
  }, 1000);
}

// 실패 화면
function showFailure() {
  clearTimer();
  clearTimeout(advanceTimer);
  answered = true;

  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('failure-screen').classList.remove('hidden');

  document.getElementById('fail-title').textContent = `STEP ${stage} 실패!`;

  const descs = {
    1: '66초 안에 22문제를 완료하지 못했어요.',
    2: '60초 안에 15문제를 완료하지 못했어요.',
    3: '60초 안에 15문제를 완료하지 못했어요.',
    4: '60초 안에 15문제를 완료하지 못했어요.',
  };
  document.getElementById('fail-desc').textContent = descs[stage];

  const labels = {
    1: '🔄 처음부터 다시하기',
    2: '🔄 STEP 2 다시하기',
    3: '🔄 STEP 3 다시하기',
    4: '🔄 STEP 4 다시하기',
  };
  document.getElementById('fail-restart-btn').textContent = labels[stage];
}

// 단계 전환 화면
function showTransition() {
  document.getElementById('progress-badge').className   = 'progress-badge ended';
  document.getElementById('progress-badge').textContent = '종료';

  const total   = totalForStage(stage);
  const myScore = scoreForStage(stage);

  const configs = {
    1: {
      label: 'STEP 1 완료!',
      title: '카드 이름 맞추기',
      desc:  '이제 각 카드의 <strong>키워드</strong>를 맞춰볼까요?',
      btn:   'STEP 2 시작 →',
    },
    2: {
      label: 'STEP 2 완료!',
      title: '키워드 맞추기',
      desc:  '이제 카드의 <strong>번호</strong>를 맞춰볼까요?',
      btn:   'STEP 3 시작 →',
    },
    3: {
      label: 'STEP 3 완료!',
      title: '카드 번호 맞추기',
      desc:  '이제 <strong>가짜 키워드</strong>를 찾아볼까요?',
      btn:   'STEP 4 시작 →',
    },
  };
  const cfg = configs[stage];
  document.getElementById('trans-stage-label').textContent = cfg.label;
  document.getElementById('trans-title').textContent       = cfg.title;
  document.getElementById('trans-desc').innerHTML          = cfg.desc;
  document.getElementById('next-stage-btn').textContent    = cfg.btn;
  document.getElementById('trans-total').textContent       = total;
  document.getElementById('trans-score-num').textContent   = myScore;

  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('transition-screen').classList.remove('hidden');
}

// STEP 2 시작
function startStage2() {
  stage    = 2;
  currentQ = 0;
  score2   = 0;
  answered = false;
  quiz     = shuffle(TAROT).slice(0, TOTAL_STAGE2);

  document.getElementById('transition-screen').classList.add('hidden');
  document.getElementById('failure-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  loadCard();
  startTimer();
}

// STEP 3 시작
function startStage3() {
  stage    = 3;
  currentQ = 0;
  score3   = 0;
  answered = false;
  quiz     = shuffle(TAROT).slice(0, TOTAL_STAGE3);

  document.getElementById('transition-screen').classList.add('hidden');
  document.getElementById('failure-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  loadCard();
  startTimer();
}

// STEP 4 시작
function startStage4() {
  stage    = 4;
  currentQ = 0;
  score4   = 0;
  answered = false;
  quiz     = shuffle(TAROT).slice(0, TOTAL_STAGE4);  // 카드 순서만 사용 (표시 없음)

  document.getElementById('transition-screen').classList.add('hidden');
  document.getElementById('failure-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  loadCard();
  startTimer();
}

// 최종 결과 화면
function showResult() {
  document.getElementById('progress-badge').className   = 'progress-badge ended';
  document.getElementById('progress-badge').textContent = '종료';
  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('result-screen').classList.remove('hidden');

  document.getElementById('final-score1').textContent = score1;
  document.getElementById('final-score2').textContent = score2;
  document.getElementById('final-score3').textContent = score3;
  document.getElementById('final-score4').textContent = score4;

  const messages = [
    { emoji: '💫', msg: '처음이라 어려웠죠? 다시 도전해봐요!' },
    { emoji: '🌙', msg: '도전 정신을 응원해요! 한 번 더 해봐요!' },
    { emoji: '⭐', msg: '조금씩 감이 오고 있어요! 계속 도전해요!' },
    { emoji: '🎉', msg: '잘 하셨어요! 타로에 소질이 있군요!' },
    { emoji: '🌟', msg: '대단해요! 타로 키워드를 꿰고 있군요!' },
    { emoji: '✨', msg: '완벽해요! 🔮 타로의 마법사!' },
  ];
  const msgIdx = Math.min(Math.floor(score4 / 3), 5);
  const { emoji, msg } = messages[msgIdx];
  document.getElementById('result-emoji').textContent   = emoji;
  document.getElementById('result-message').textContent = msg;
}

// 처음부터 시작
function startGame() {
  clearTimer();
  clearTimeout(advanceTimer);
  stage    = 1;
  currentQ = 0;
  score1   = 0;
  score2   = 0;
  score3   = 0;
  score4   = 0;
  answered = false;
  quiz     = shuffle(TAROT);

  document.getElementById('game-screen').classList.remove('hidden');
  document.getElementById('transition-screen').classList.add('hidden');
  document.getElementById('result-screen').classList.add('hidden');
  document.getElementById('failure-screen').classList.add('hidden');

  loadCard();
  startTimer();
}

// 이벤트 등록
document.addEventListener('DOMContentLoaded', () => {
  for (let i = 0; i < 4; i++) {
    document.getElementById(`btn-${i}`).addEventListener('click', function () {
      handleAnswer(this.dataset.value);
    });
  }

  document.getElementById('next-stage-btn').addEventListener('click', () => {
    if (stage === 1)      startStage2();
    else if (stage === 2) startStage3();
    else                  startStage4();
  });

  document.getElementById('restart-btn').addEventListener('click', startGame);

  document.getElementById('fail-restart-btn').addEventListener('click', () => {
    document.getElementById('failure-screen').classList.add('hidden');
    if (stage === 1)      startGame();
    else if (stage === 2) startStage2();
    else if (stage === 3) startStage3();
    else                  startStage4();
  });

  startGame();
});
