/**
 * 세계사 타임머신 — 단원 본문학습 콘텐츠
 * 단원키: 고대중세 a01~a20 / 근대 m01~m20 / 현대 c01~c20
 * 포맷은 BRAIN한국사(korhistory)와 동일(5지선다 5문항 + 어휘10 + 빈칸10 + 창의 + 서술형4)
 */
(function () {
  if (window.CUR_UNIT && /^[amc]\d{2}$/i.test(window.CUR_UNIT)) return;
  const qs = new URLSearchParams(location.search).get('unit');
  window.CUR_UNIT = (qs && /^[amc]\d{2}$/i.test(qs.trim())) ? qs.trim().toLowerCase() : 'a01';
})();

window.CONTENTS = window.CONTENTS || {};

/* ===== 공통 placeholder — 본문 주시는 대로 교체 ===== */
const _whPlaceholder = (label) => ({
  achievement: '세계사 타임머신 — 학습 자료가 곧 공개됩니다.',
  labelNo: label || '',
  title: '🕰️ 학습 자료 준비 중',
  paragraphMain: ['학습 자료가 곧 공개됩니다.'],
  passage: ['📚 이 단원의 본문 학습 자료가 곧 공개됩니다.'],
  vocab: [],
  vocabFill: { instructions: '', items: [] },
  quiz: {
    q1_text: '학습 자료가 곧 공개됩니다.', q1_opts: ['준비 중', '준비 중', '준비 중', '준비 중'],
    q2_text: '학습 자료가 곧 공개됩니다.', q2_opts: ['준비 중', '준비 중', '준비 중', '준비 중'],
    q3_text: '학습 자료가 곧 공개됩니다.', q3_opts: ['준비 중', '준비 중', '준비 중', '준비 중'],
    q4_text: '학습 자료가 곧 공개됩니다.', q4_opts: ['준비 중', '준비 중', '준비 중', '준비 중'],
    q5_text: '학습 자료가 곧 공개됩니다.', q5_opts: ['준비 중', '준비 중', '준비 중', '준비 중']
  },
  answerKey: { q1: '1', q2: '1', q3: '1', q4: '1', q5: '1' },
  essayKeywords: [],
  explain: { q1: '', q2: '', q3: '', q4: '', q5: '' },
  detail: { q1: '', q2: '', q3: '', q4: '', q5: '' },
  creative: { title: '창의활동', topic: '학습 자료가 곧 공개됩니다.', hint: '💡 자료가 준비 중입니다.', examples: [] },
  writingQuestions: []
});

/* ===== 전체 60단원 플레이스홀더 ===== */
const _pack = {};
['a', 'm', 'c'].forEach(p => { for (let i = 1; i <= 20; i++) _pack[p + String(i).padStart(2, '0')] = _whPlaceholder(String(i).padStart(2, '0')); });

/* ===============================================================
   ✅ a01 「문명의 시작」 — 메소포타미아(수메르·지구라트) + 이집트(피라미드·미라·사자의 서)
      (원본 2문단 → 4문단으로 각색, 본질 유지)
   =============================================================== */
_pack.a01 = {
  achievement: '(세계사 타임머신) 메소포타미아와 이집트 문명이 큰 강을 중심으로 시작된 과정을 이해하고, 두 문명이 삶과 죽음을 바라본 관점의 차이를 설명할 수 있다.',
  labelNo: '01',
  title: '🔺 1단원. 문명의 시작',
  paragraphMain: [
    '메소포타미아 문명의 시작: 두 강 사이 비옥한 땅에서 수메르 사람들이 인류 최초의 문명을 이루었다',
    '수메르의 지구라트: 신을 믿은 수메르 사람들은 지구라트를 쌓고 현재의 삶이 풍족하기를 바랐다',
    '이집트 문명과 피라미드: 나일강을 중심으로 일어난 이집트 문명은 죽어서도 이어질 세계를 중요하게 여겼다',
    '미라와 사자의 서: 영혼 불멸을 믿은 이집트 사람들은 미라와 사자의 서를 준비하며 죽음을 새로운 시작으로 보았다'
  ],
  passage: [
    '티그리스강과 유프라테스강 사이에 자리한 메소포타미아 지역은 \'<b>비옥한</b> 초승달 모양의 땅\'이라고 불렸어요. 이 땅에 사람들이 모여들자, 넘치지도 모자라지도 않게 물을 대는 시설이 발달했어요. 물을 알맞게 다스리는 지혜가 더해진 거예요. 덕분에 사람들은 농사를 지어 충분한 먹거리를 갖게 되었어요. 이들이 바로 인류 최초의 문명인 메소포타미아 문명을 이룬 수메르 사람들이에요.',
    '"저 꼭대기에는 분명 신이 살고 계실 거야!" 한 수메르 사람이 거대한 탑을 가리키며 외쳤어요. 그 탑은 \'높은 곳\'이란 뜻을 가진 <b>신전</b>, <b>지구라트</b>였어요. 신을 믿었던 수메르 사람들은 하늘과 연결되고자 도시 한가운데에 지구라트를 높이 쌓아 올렸답니다. 그리고 신에게 넓은 집에서 좋은 옷을 입고 살아갈 수 있게 해 달라고 빌었어요. 이처럼 수메르 사람들은 죽은 뒤의 걱정 없는 삶보다는 현재의 삶이 풍족하기를 바랐어요.',
    '한편 이집트 땅에서도 <b>나일강</b>을 중심으로 문명이 일어났어요. 지구라트가 메소포타미아 문명의 상징이라면, 이집트 문명의 상징은 <b>피라미드</b>라고 할 수 있어요. 하늘에 가까이 다가가려는 듯이 높게 쌓아 올린 모양새는 비슷하지만, 둘 사이에는 큰 차이가 있답니다. 수메르 사람들과 달리 이집트 사람들은 죽어서도 이어질 세계를 무척 중요하게 생각했거든요.',
    '\'사람이 죽더라도 영혼은 계속 살아남을 거야. 그러니 영혼이 돌아왔을 때 몸이 사라지지 않도록 잘 지켜야지.\' 이것이 이집트 사람들이 <b>미라</b>를 만든 이유예요. 미라뿐 아니라, 이집트 사람들은 관 속에 〈사자의 서〉를 넣기도 했어요. 〈사자의 서〉는 죽음 이후의 세계에 대한 안내서랍니다. 이렇게 꼼꼼하게 준비해 놓다니, 이집트 사람들에게 죽음은 끝이 아니라 영원한 삶으로 나아가는 새로운 시작이었던 모양이에요.'
  ],
  // 문단별 사료 이미지 (폴더: /images/세계사/문화세계사/사료/). 문단 순서대로 1:1 매칭.
  paraImages: [
    '고대중세_1강_01지도.png',
    '고대중세_1강_02지구라트.png',
    '고대중세_1강_03피라미드.png',
    '고대중세_1강_04사자의서.png'
  ],
  // 웹툰학습 이미지 (폴더: /images/세계사/문화세계사/웹툰/). 드롭다운에 순서대로 표시.
  webtoonImages: [
    '고대중세_01강_01.jpg',
    '고대중세_01강_02.jpg',
    '고대중세_01강_03.jpg',
    '고대중세_01강_04.jpg'
  ],
  vocab: [
    ['문명', '사람들이 모여 이룬 발전된 생활 모습.'],
    ['메소포타미아', '티그리스강과 유프라테스강 사이에 있던 지역.'],
    ['비옥하다', '땅이 기름져서 농사가 잘되다.'],
    ['수메르', '메소포타미아 문명을 이룬 사람들.'],
    ['지구라트', '수메르 사람들이 신을 위해 높이 쌓은 신전.'],
    ['신전', '신을 모시는 건물.'],
    ['풍족하다', '넉넉하여 모자람이 없다.'],
    ['나일강', '이집트 문명이 발달한 아프리카의 큰 강.'],
    ['미라', '썩지 않게 보존한 죽은 사람의 몸.'],
    ['사자의 서', '죽음 이후의 세계를 안내하는 책.']
  ],
  vocabFill: {
    instructions: '',
    items: [
      { no: 1, text: '사람들이 모여 이룬 발전된 생활 모습을 (    )이라고 해요.', answer: '문명', initials: 'ㅁㅁ', aliases: ['문명'] },
      { no: 2, text: '티그리스강과 유프라테스강 사이에 있던 지역을 (        )라고 해요.', answer: '메소포타미아', initials: 'ㅁㅅㅍㅌㅁㅇ', aliases: ['메소포타미아'] },
      { no: 3, text: '땅이 기름져서 농사가 잘되는 것을 (     ) 하다고 해요.', answer: '비옥', initials: 'ㅂㅇ', aliases: ['비옥', '비옥하다'] },
      { no: 4, text: '메소포타미아 문명을 이룬 사람들을 (    )라고 해요.', answer: '수메르', initials: 'ㅅㅁㄹ', aliases: ['수메르'] },
      { no: 5, text: '수메르 사람들이 신을 위해 높이 쌓은 신전을 (      )라고 해요.', answer: '지구라트', initials: 'ㅈㄱㄹㅌ', aliases: ['지구라트'] },
      { no: 6, text: '신을 모시는 건물을 (    )이라고 해요.', answer: '신전', initials: 'ㅅㅈ', aliases: ['신전'] },
      { no: 7, text: '넉넉하여 모자람이 없는 것을 (     ) 하다고 해요.', answer: '풍족', initials: 'ㅍㅈ', aliases: ['풍족', '풍족하다'] },
      { no: 8, text: '이집트 문명이 발달한 아프리카의 큰 강은 (     )이에요.', answer: '나일강', initials: 'ㄴㅇㄱ', aliases: ['나일강', '나일 강'] },
      { no: 9, text: '썩지 않게 보존한 죽은 사람의 몸을 (    )라고 해요.', answer: '미라', initials: 'ㅁㄹ', aliases: ['미라'] },
      { no: 10, text: '죽음 이후의 세계를 안내하는 책을 (       )라고 해요.', answer: '사자의 서', initials: 'ㅅㅈㅇ ㅅ', aliases: ['사자의 서', '사자의서'] }
    ]
  },
  quiz: {
    q1_text: '이 글에서 인류 최초의 문명으로 설명한 것은 무엇인가요?',
    q1_opts: ['이집트 문명', '메소포타미아 문명', '인더스 문명', '황허 문명'],
    q2_text: '이 글의 각 문단이 설명하는 중심 내용으로 알맞은 것은 무엇인가요?',
    q2_opts: [
      '1문단: 이집트 문명, 2문단: 미라, 3문단: 메소포타미아, 4문단: 지구라트',
      '1문단: 지구라트, 2문단: 메소포타미아, 3문단: 미라, 4문단: 피라미드',
      '1문단: 메소포타미아 문명의 시작, 2문단: 수메르의 지구라트, 3문단: 이집트 문명과 피라미드, 4문단: 미라와 사자의 서',
      '1문단: 미라, 2문단: 이집트, 3문단: 지구라트, 4문단: 메소포타미아'
    ],
    q3_text: '이 글의 내용과 일치하지 않는 것은 무엇인가요?',
    q3_opts: [
      '수메르 사람들은 죽은 뒤의 삶을 현재의 삶보다 더 중요하게 여겼다.',
      '메소포타미아는 티그리스강과 유프라테스강 사이에 자리한 지역이다.',
      '이집트 사람들은 죽어서도 이어질 세계를 중요하게 생각했다.',
      '이집트 사람들은 관 속에 〈사자의 서〉를 넣기도 했다.'
    ],
    q4_text: '본문에 나오는 어휘의 뜻으로 알맞지 않은 것은 무엇인가요?',
    q4_opts: [
      '문명: 사람들이 모여 이룬 발전된 생활 모습',
      '지구라트: 수메르 사람들이 신을 위해 높이 쌓은 신전',
      '미라: 썩지 않게 보존한 죽은 사람의 몸',
      '사자의 서: 땅의 넓이나 경계를 재는 측량 기술'
    ],
    q5_text: '이집트 사람들이 미라와 〈사자의 서〉를 만든 것을 통해 알 수 있는, 죽음에 대한 그들의 생각은 무엇인가요?',
    q5_opts: [
      '죽음은 모든 것이 사라지는 완전한 끝이라고 여겼다.',
      '죽음은 끝이 아니라 영원한 삶으로 나아가는 새로운 시작이라고 여겼다.',
      '죽은 뒤에는 영혼이 전혀 남지 않는다고 믿었다.',
      '죽음 이후의 세계에는 전혀 관심이 없었다.'
    ]
  },
  answerKey: { q1: '2', q2: '3', q3: '1', q4: '4', q5: '2' },
  essayKeywords: ['문명', '메소포타미아', '티그리스강', '유프라테스강', '비옥', '수메르', '지구라트', '신전', '풍족', '이집트', '나일강', '피라미드', '미라', '사자의 서', '영혼', '영원한 삶'],
  explain: {
    q1: '이들이 바로 인류 최초의 문명인 메소포타미아 문명을 이룬 수메르 사람들이에요',
    q2: '1문단 메소포타미아 문명의 시작 → 2문단 수메르의 지구라트 → 3문단 이집트 문명과 피라미드 → 4문단 미라와 사자의 서',
    q3: '수메르 사람들은 죽은 뒤의 걱정 없는 삶보다는 현재의 삶이 풍족하기를 바랐어요',
    q4: '죽음 이후의 세계에 대한 안내서랍니다',
    q5: '이집트 사람들에게 죽음은 끝이 아니라 영원한 삶으로 나아가는 새로운 시작이었던 모양이에요'
  },
  detail: {
    q1: '【정답 해설】 ②번. 1문단에서 "이들이 바로 인류 최초의 문명인 메소포타미아 문명을 이룬 수메르 사람들"이라고 설명합니다.\n\n【오답 해설】\n① 이집트 문명은 2~4문단에 나오지만 "인류 최초"는 아닙니다.\n③④ 인더스·황허 문명은 본문에 나오지 않습니다.',
    q2: '【정답 해설】 ③번. 1문단 "메소포타미아 문명의 시작" → 2문단 "수메르의 지구라트" → 3문단 "이집트 문명과 피라미드" → 4문단 "미라와 사자의 서" 순서로 전개됩니다.\n\n【오답 해설】\n①②④ 모두 문단 순서가 어긋났습니다.',
    q3: '【정답 해설】 ①번. 2문단에서 "수메르 사람들은 죽은 뒤의 걱정 없는 삶보다는 현재의 삶이 풍족하기를 바랐어요"라고 하여, 수메르는 현재의 삶을 더 중요하게 여겼습니다. 죽은 뒤의 삶을 더 중요하게 여긴 것은 수메르가 아니라 이집트입니다(3문단).\n\n【오답 해설】\n②③④ 모두 본문(1·3·4문단)과 일치합니다.',
    q4: '【정답 해설】 ④번. 4문단에서 "〈사자의 서〉는 죽음 이후의 세계에 대한 안내서"라고 했습니다. "땅의 넓이나 경계를 재는 측량 기술"은 사자의 서의 뜻이 아닙니다.\n\n【오답 해설】\n①②③ 모두 본문의 어휘 설명과 일치합니다.',
    q5: '【정답 해설】 ②번. 4문단에서 이집트 사람들에게 "죽음은 끝이 아니라 영원한 삶으로 나아가는 새로운 시작이었던 모양"이라고 했습니다. 영혼 불멸을 믿어 미라와 사자의 서를 준비한 것입니다.\n\n【오답 해설】\n①③④ 모두 본문 내용과 반대입니다.'
  },
  creative: {
    title: '🏛️ 두 문명, 삶과 죽음을 비교해 소개하기',
    topic: '메소포타미아(수메르)와 이집트는 둘 다 큰 강가에서 시작했지만 삶과 죽음을 바라본 생각이 달랐어요. 두 문명이 "무엇을 더 중요하게 여겼는지"를 비교해, 내가 소개 글을 쓴다면 어떻게 설명할지 써 보세요.',
    hint: '💡 힌트) 수메르는 지구라트를 쌓으며 <b>현재의 삶</b>이 풍족하기를 바랐고, 이집트는 미라·사자의 서를 준비하며 <b>죽은 뒤의 삶</b>을 중요하게 여겼어요. "강 → 문명 → 삶/죽음에 대한 생각" 순서로 연결해 보세요.',
    examples: [
      '예시 1) 수메르는 "지금 잘 사는 것"을 바라서 신전(지구라트)을 쌓았고, 이집트는 "죽은 뒤에도 잘 사는 것"을 바라서 미라를 만들었다.',
      '예시 2) 두 문명 모두 큰 강 덕분에 농사를 지어 사람이 모였지만, 수메르는 현재를, 이집트는 영원한 삶을 더 중요하게 여겼다.',
      '예시 3) 지구라트는 하늘의 신에게 올리는 기도, 피라미드는 죽은 뒤의 삶을 위한 무덤이라는 점에서 두 문명의 생각 차이가 드러난다.'
    ]
  },
  writingQuestions: [
    { q: '본문 <b>1문단</b>을 바탕으로, 메소포타미아가 왜 \'비옥한 초승달 모양의 땅\'이라 불렸는지, 그리고 그곳에서 인류 최초의 문명을 이룬 사람들이 누구인지 써 보세요.', lines: 6,
      guide: '<b>📖 정답 단서 (1문단)</b><br>"티그리스강과 유프라테스강 사이 ... <span class="wb-w-g-chip">비옥한 초승달 모양의 땅</span>" / "인류 최초의 문명인 메소포타미아 문명을 이룬 <span class="wb-w-g-chip">수메르 사람들</span>"<br><br><b>✅ 예시 답안</b><br>메소포타미아는 티그리스강과 유프라테스강 사이에 있어 <b>물이 풍부하고 땅이 기름져</b> 농사가 잘되었기 때문에 \'비옥한 초승달 모양의 땅\'이라 불렸어요. 이곳에서 인류 최초의 문명을 이룬 사람들은 <b>수메르 사람들</b>이에요.<br><br><b>💡 지도 포인트</b><br>"두 강 + 비옥 + 수메르"가 답에 들어가도록 안내해 주세요.' },
    { q: '본문 <b>2문단</b>을 보고, 수메르 사람들이 <b>지구라트</b>를 쌓은 까닭과, 그들이 어떤 삶을 바랐는지 자기 말로 정리해 보세요.', lines: 6,
      guide: '<b>📖 정답 단서 (2문단)</b><br>"하늘과 연결되고자 ... <span class="wb-w-g-chip">지구라트</span>를 높이 쌓아" / "죽은 뒤의 걱정 없는 삶보다는 <span class="wb-w-g-chip">현재의 삶이 풍족</span>하기를 바랐어요"<br><br><b>✅ 예시 답안</b><br>수메르 사람들은 신을 믿어서 <b>하늘과 연결되려고</b> 지구라트를 높이 쌓았어요. 그리고 죽은 뒤보다 <b>지금의 삶이 풍족</b>하기를 바랐어요.<br><br><b>💡 지도 포인트</b><br>"신/하늘 + 현재의 삶" 두 가지가 드러나게 도와주세요.' },
    { q: '본문 <b>3문단</b>에서 지구라트와 피라미드는 모양은 비슷하지만 큰 차이가 있다고 했어요. 그 <b>차이</b>가 무엇인지 두 문명을 비교해 설명해 보세요.', lines: 6,
      guide: '<b>📖 정답 단서 (3문단)</b><br>"수메르 사람들과 달리 이집트 사람들은 <span class="wb-w-g-chip">죽어서도 이어질 세계</span>를 무척 중요하게 생각"<br><br><b>✅ 예시 답안</b><br>지구라트와 피라미드는 높게 쌓은 모양은 비슷해요. 하지만 수메르는 <b>현재의 삶</b>을, 이집트는 <b>죽어서도 이어질 세계</b>를 더 중요하게 여겼다는 점이 달라요.<br><br><b>💡 지도 포인트</b><br>"모양은 비슷, 생각(삶 vs 죽음)은 다름"으로 비교되게 유도해 주세요.' },
    { q: '본문 <b>4문단</b>을 보고, 이집트 사람들이 <b>미라</b>와 <b>〈사자의 서〉</b>를 만든 까닭을 설명하고, 그들이 죽음을 어떻게 생각했는지 써 보세요.', lines: 6,
      guide: '<b>📖 정답 단서 (4문단)</b><br>"영혼이 돌아왔을 때 <span class="wb-w-g-chip">몸이 사라지지 않도록</span>" → 미라 / "〈사자의 서〉는 <span class="wb-w-g-chip">죽음 이후의 세계에 대한 안내서</span>" / "죽음은 끝이 아니라 <span class="wb-w-g-chip">영원한 삶으로 나아가는 새로운 시작</span>"<br><br><b>✅ 예시 답안</b><br>이집트 사람들은 영혼이 돌아왔을 때 <b>몸이 사라지지 않도록</b> 미라를 만들고, 죽음 이후의 세계를 안내하는 <b>〈사자의 서〉</b>를 관에 넣었어요. 그들에게 죽음은 끝이 아니라 <b>영원한 삶으로 나아가는 새로운 시작</b>이었어요.<br><br><b>💡 지도 포인트</b><br>"미라 이유 + 사자의 서 + 죽음=새로운 시작" 세 가지가 들어가면 좋아요.' }
  ]
};

window.CONTENTS = Object.assign(window.CONTENTS, _pack);
console.log('[worldhist_content.js] CONTENTS 로드:', Object.keys(window.CONTENTS).length, '단원 · CUR_UNIT =', window.CUR_UNIT);


/* ===== 렌더링 엔진 (korhistory_content.js 2668~4053 이식, kh_01→a01) ===== */
/* ===============================
   ★ 어휘 빈칸 렌더러 & 탭 이벤트
=================================*/
function getCurrentUnit() {
  return (window.CUR_UNIT || 'a01');
}

if (typeof _vocabFillRendered === "undefined") var _vocabFillRendered = false;

window.renderVocabFill = function () {
  // 이미 렌더링되었으면 다시 렌더링하지 않음 (탭 전환 시 상태 유지)
  if (_vocabFillRendered) {
    console.log('[renderVocabFill] 이미 렌더링됨, 건너뛰기');
    return;
  }
  const unit = window.CUR_UNIT || 'a01';
  const pack = window.CONTENTS?.[unit];
  const root = document.getElementById('vocab-fill') 
            || document.querySelector('.vocab-fill-text');

  if (!root || !pack?.vocabFill?.items?.length) {
    console.warn('[vocab] root or items missing:', { root: !!root, unit, items: pack?.vocabFill?.items?.length });
    return;
}

  const html = (pack.vocabFill.items || []).map(({ no, text, answer, initials }) => {
    const slot = `
      <span class="blank-wrap" data-answer="${answer}">
        <span class="blank-icon">${no}</span>
        <span class="blank-mark"></span>
        <input type="text" class="blank-input" style="width:${Math.max(96,(initials||'').length*18+40)}px" placeholder="${initials || ''}">
      </span>
    `;
    const p = text.replace(/\(\s*[-＿—\u00A0]*\s*\)/, slot);
    return `<p>${p}</p>`;
  }).join('');

  root.innerHTML = `
    <div class="vocab-instruction">${pack.vocabFill.instructions || ''}</div>
    <div class="vocab-inline">${html}</div>
  `;


  // 렌더링 완료 표시
  _vocabFillRendered = true;

  (function ensureVocabInlineStyle(){
    if (document.getElementById('vocab-inline-style')) return;
    const st = document.createElement('style');
    st.id = 'vocab-inline-style';
    st.textContent = `
      /* vocab 영역에서만 줄글 처리 */
      .vocab-box .vocab-inline > p { display:inline !important; margin:0 !important; }
      .vocab-box .vocab-inline > p + p::before { content:" "; }

      #vocab-fill .vocab-inline > p,
      .vocab-fill-text .vocab-inline > p { display:inline !important; margin:0 !important; }
      #vocab-fill .vocab-inline > p + p::before,
      .vocab-fill-text .vocab-inline > p + p::before { content:" "; }

      /* 🔶 줄 간격 조정 */
      .vocab-inline { line-height: 5.0 !important; }
    `;
    document.head.appendChild(st);
  })();

  window.reportState = window.reportState || {};
  window.reportState.vocabTotal = pack.vocabFill.items.length;

  // ✅ 어휘 렌더링 직후 상태 복원
  setTimeout(() => {
    // 1. localStorage에서 복원
    if (typeof window.loadVocabState === 'function') {
      window.loadVocabState();
  }
    // 2. 서버 데이터가 있으면 서버 데이터로 복원 (우선순위 높음)
    if (typeof window.restoreVocabFromServerData === 'function') {
      window.restoreVocabFromServerData();
  }
  }, 100);
};

// ✅ 이벤트 리스너 중복 방지를 위한 플래그
if (typeof _tabEventsInitialized === "undefined") var _tabEventsInitialized = false;

function _bindTabEvents() {
  // 이미 초기화되었으면 건너뛰기
  if (_tabEventsInitialized) return;
  _tabEventsInitialized = true;

  document.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    const tab = btn.getAttribute('data-tab');
    if (tab === 'vocab') renderVocabFill();
  });
}

/* ===== 텍스트 주입 (HTML 구조/ids 유지) ===== */
function applyContentPack(unitKey) {
  console.log('[applyContentPack] 호출됨, unitKey:', unitKey);
  const pack = window.CONTENTS[unitKey];
  if (!pack) {
    console.error('[applyContentPack] pack이 없음! unitKey:', unitKey, 'CONTENTS:', window.CONTENTS);
    return;
}

  const labelNoEl = document.querySelector('.passage-label strong');
  const labelSpanEl = document.querySelector('.passage-label span');
  const titleEl   = document.querySelector('.passage-title');
  if (labelNoEl) labelNoEl.textContent = pack.labelNo;
  // 심화한국사(khadv_) 단원이면 라벨을 "BRAIN특강ㅣ한국사심화"로 자동 표기
  if (labelSpanEl && typeof unitKey === 'string' && unitKey.startsWith('khadv_')) {
    labelSpanEl.textContent = 'BRAIN특강ㅣ한국사심화';
  }
  if (titleEl)   titleEl.innerHTML = pack.title;

  // 성취기준 렌더링
  const achievementEl = document.querySelector('.achievement-standard');
  if (achievementEl && pack.achievement) achievementEl.textContent = pack.achievement;

  const passageBox = document.querySelector('.passage-text');
  console.log('[applyContentPack] passageBox:', passageBox, 'pack.passage:', pack.passage);
  if (passageBox) {
    // 문장 단위로 span 감싸기 (마침표, 물음표, 느낌표 기준)
    const wrapSentences = (text) => {
      // HTML 태그를 임시로 보호
      const tagPlaceholders = [];
      let protectedText = text.replace(/<[^>]+>/g, (match) => {
        tagPlaceholders.push(match);
        return `__TAG_${tagPlaceholders.length - 1}__`;
      });

      // 문장 분리 (마침표/물음표/느낌표 + 공백 또는 끝)
      const sentences = protectedText.split(/(?<=[.?!])(?=\s|$)/);

      // 각 문장을 span으로 감싸고 태그 복원
      return sentences.map(sentence => {
        const trimmed = sentence.trim();
        if (!trimmed) return '';
        // 태그 복원
        let restored = trimmed.replace(/__TAG_(\d+)__/g, (_, idx) => tagPlaceholders[parseInt(idx)]);
        return `<span class="sentence">${restored}</span>`;
      }).join(' ');
    };

    // 문단별 이미지 경로 생성
    // kh_NN    → /images/한국사/기본한국사/NN/01~04.jpg
    // khadv_NN → /images/한국사/심화한국사/NN/01~04.jpg
    // 이미지가 없는 단원은 onerror로 자동 숨김 처리
    const khBasicMatch = (unitKey || '').match(/^kh_(\d+)$/);
    const khAdvMatch = (unitKey || '').match(/^khadv_(\d+)$/);
    const isWorldHist = /^[amc][0-9]{2}$/.test(unitKey || '');          // 🌍 세계사(a01~c20)
    const html = pack.passage.map((p, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      let imgHtml = '';
      if (isWorldHist && Array.isArray(pack.paraImages) && pack.paraImages[idx]) {
        // 세계사: 단원 데이터에 적힌 파일명 사용 (폴더 /images/세계사/문화세계사/사료/)
        const fname = pack.paraImages[idx];
        // 캡션: paraImageTitles 우선, 없으면 파일명에서 자동 추출 ('고대중세_1강_01지도.png' → '지도')
        const cap = (Array.isArray(pack.paraImageTitles) && pack.paraImageTitles[idx])
          || fname.replace(/\.[^.]+$/, '').split('_').pop().replace(/^[0-9]+/, '');
        imgHtml = `<figure class="passage-para-fig">`
          + (cap ? `<span class="passage-para-cap">${cap}</span>` : '')
          + `<img class="passage-para-img" src="/images/세계사/문화세계사/사료/${fname}?v=20261205" alt="${num}문단 사료" onerror="this.closest('.passage-para-fig').style.display='none'">`
          + `</figure>`;
      } else if (khBasicMatch) {
        const unitFolder = khBasicMatch[1].padStart(2, '0');
        imgHtml = `<img class="passage-para-img" src="/images/한국사/기본한국사/${unitFolder}/${num}.jpg?v=20261127" alt="${num}문단 이미지" onerror="this.style.display='none'">`;
      } else if (khAdvMatch) {
        const unitFolder = khAdvMatch[1].padStart(2, '0');
        imgHtml = `<img class="passage-para-img" src="/images/한국사/심화한국사/${unitFolder}/${num}.jpg?v=20261127" alt="${num}문단 이미지" onerror="this.style.display='none'">`;
      }
      return `${imgHtml}<p>${wrapSentences(p)}</p>`;
    }).join('');
    console.log('[applyContentPack] 생성된 HTML 길이:', html.length);
    passageBox.innerHTML = html;
    console.log('[applyContentPack] passageBox.innerHTML 설정 완료');

    // 문장 호버 스타일 추가
    if (!document.getElementById('sentence-hover-style')) {
      const style = document.createElement('style');
      style.id = 'sentence-hover-style';
      style.textContent = `
        .passage-text .sentence {
          cursor: pointer;
          transition: background-color 0.15s ease, font-weight 0.15s ease;
          border-radius: 3px;
          padding: 1px 0;
        }
        .passage-text .sentence:hover {
          background-color: rgba(211, 90, 26, 0.12);
          font-weight: 600;
        }
        .passage-text .sentence.selected {
          background-color: rgba(211, 90, 26, 0.2);
          font-weight: 600;
        }
        /* 문단 위 이미지 — 본문 폭에 맞춤 + 둥근 모서리 */
        .passage-text .passage-para-img {
          display: block;
          width: 100%;
          max-width: 100%;
          height: auto;
          border-radius: 16px;
          margin: 12px 0 14px 0;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
          cursor: zoom-in;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .passage-text .passage-para-img:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.16);
        }
        /* 🌍 세계사 사료 이미지 + 좌측 상단 제목 캡션 */
        .passage-text .passage-para-fig {
          position: relative;
          margin: 12px 0 14px 0;
        }
        .passage-text .passage-para-fig .passage-para-img {
          margin: 0;   /* 여백은 figure가 담당 */
        }
        .passage-text .passage-para-cap {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 2;
          background: rgba(20, 30, 50, 0.72);
          color: #fff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.02em;
          padding: 6px 14px;
          border-radius: 999px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
          pointer-events: none;   /* 캡션이 이미지 확대 클릭을 막지 않도록 */
        }

        /* 사료 이미지 확대 라이트박스 */
        .kh-img-lightbox {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.88);
          display: none;
          align-items: center;
          justify-content: center;
          z-index: 100000;
          padding: 40px;
          animation: khLightboxFade 0.2s ease;
          cursor: zoom-out;
        }
        .kh-img-lightbox.show { display: flex; }
        @keyframes khLightboxFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .kh-img-lightbox img {
          max-width: 100%;
          max-height: 100%;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
          object-fit: contain;
          cursor: default;
        }
        .kh-img-lightbox .kh-lb-close {
          position: absolute;
          top: 24px;
          right: 28px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.95);
          color: #333;
          border: none;
          font-size: 28px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          transition: transform 0.15s ease;
        }
        .kh-img-lightbox .kh-lb-close:hover { transform: scale(1.1); }
        .kh-img-lightbox .kh-lb-hint {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255, 255, 255, 0.75);
          font-size: 13px;
          letter-spacing: 0.5px;
          pointer-events: none;
        }
      `;
      document.head.appendChild(style);
    }

    // 사료 이미지 클릭 시 라이트박스로 확대 (한 번만 초기화)
    if (!window._khImgLightboxInit) {
      window._khImgLightboxInit = true;

      const lightbox = document.createElement('div');
      lightbox.className = 'kh-img-lightbox';
      lightbox.innerHTML = `
        <button class="kh-lb-close" aria-label="닫기">&times;</button>
        <img alt="사료 이미지 확대">
        <div class="kh-lb-hint">배경 클릭 또는 ESC로 닫기</div>
      `;
      document.body.appendChild(lightbox);

      const lbImg = lightbox.querySelector('img');
      const closeLightbox = () => lightbox.classList.remove('show');

      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('kh-lb-close')) {
          closeLightbox();
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('show')) closeLightbox();
      });

      // 이벤트 위임: 지문 이미지 클릭
      document.addEventListener('click', (e) => {
        const img = e.target.closest('.passage-para-img');
        if (!img) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt || '사료 이미지 확대';
        lightbox.classList.add('show');
      });
    }

    // localStorage 키 - 학생별로 구분하여 다른 학생과 데이터가 섞이지 않게 함
    const stuForStorage = getCurrentStudentForReading();
    const studentSuffix = stuForStorage ? `_${stuForStorage.grade}_${stuForStorage.name}` : '';
    const storageKey = `passage_read_${unitKey}${studentSuffix}`;

    // 저장된 선택 상태 복원
    const savedSelection = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const allSentences = passageBox.querySelectorAll('.sentence');
    savedSelection.forEach(idx => {
      if (allSentences[idx]) allSentences[idx].classList.add('selected');
    });

    // 선택 상태 저장 함수
    const saveSelection = () => {
      const selected = [];
      passageBox.querySelectorAll('.sentence').forEach((s, idx) => {
        if (s.classList.contains('selected')) selected.push(idx);
      });
      localStorage.setItem(storageKey, JSON.stringify(selected));
    };

    // 읽기 시간 기록용 - 학생별로 구분
    const timeKey = `passage_time_${unitKey}${studentSuffix}`;
    let readingStartTime = null;
    const savedTime = localStorage.getItem(timeKey);
    if (savedTime) {
      const parsed = JSON.parse(savedTime);
      readingStartTime = parsed.start ? new Date(parsed.start) : null;

      // 저장된 duration이 있으면 탁상 시계에 복원
      if (parsed.duration) {
        const clockMinutes = Math.floor(parsed.duration / 60000);
        const clockSeconds = Math.floor((parsed.duration % 60000) / 1000);
        const minInput = document.getElementById('minute-input');
        const secInput = document.getElementById('second-input');
        if (minInput) minInput.value = String(clockMinutes).padStart(2, '0');
        if (secInput) secInput.value = String(clockSeconds).padStart(2, '0');
      }
    }

    // 탁상시계 초기화 (00분 00초) - localStorage에 저장된 값이 없을 때
    if (!savedTime || !JSON.parse(savedTime).duration) {
      const minInput = document.getElementById('minute-input');
      const secInput = document.getElementById('second-input');
      if (minInput) minInput.value = '00';
      if (secInput) secInput.value = '00';
    }

    // 시간 포맷 함수
    const formatDateTime = (date) => {
      const m = date.getMonth() + 1;
      const d = date.getDate();
      const h = date.getHours();
      const min = date.getMinutes().toString().padStart(2, '0');
      return `${m}월 ${d}일 ${h}:${min}`;
    };
    const formatDuration = (ms) => {
      const totalSec = Math.floor(ms / 1000);
      const minutes = Math.floor(totalSec / 60);
      const seconds = totalSec % 60;
      return `${minutes}분 ${seconds}초`;
    };

    // 문단별 완료 상태 추적
    const paragraphs = passageBox.querySelectorAll('p');
    const paragraphCompletedKey = `paragraph_completed_${unitKey}${studentSuffix}`;
    const savedParagraphCompleted = localStorage.getItem(paragraphCompletedKey);
    const paragraphCompletedSet = new Set(savedParagraphCompleted ? JSON.parse(savedParagraphCompleted) : []);

    // 문단 중심 내용 팝업 스타일
    if (!document.getElementById('paragraph-popup-style')) {
      const pps = document.createElement('style'); pps.id = 'paragraph-popup-style';
      pps.textContent = `.paragraph-popup-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; } .paragraph-popup { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #fff; border-radius: 16px; padding: 24px; max-width: 500px; width: 90%; max-height: 85vh; overflow-y: auto; box-shadow: 0 10px 40px rgba(0,0,0,0.3); z-index: 10001; } @keyframes popupIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } } .paragraph-popup-title { font-size: 18px; font-weight: bold; color: #333; margin-bottom: 16px; text-align: center; } .paragraph-popup-options { display: flex; flex-direction: column; gap: 10px; } .paragraph-popup-option { padding: 14px 16px; border: 2px solid #e0e0e0; border-radius: 10px; cursor: pointer; font-size: 16px; line-height: 1.5; transition: all 0.2s; background: #fafafa; } .paragraph-popup-option:hover { border-color: #ff6f35; background: #fff5f0; } .paragraph-popup-option.correct { border-color: #4caf50; background: #e8f5e9; } .paragraph-popup-option.wrong { border-color: #f44336; background: #ffebee; } .paragraph-popup-feedback { margin-top: 16px; padding: 12px; border-radius: 8px; text-align: center; font-weight: bold; } .paragraph-popup-feedback.correct { background: #e8f5e9; color: #2e7d32; } .paragraph-popup-feedback.wrong { background: #ffebee; color: #c62828; }`;
      document.head.appendChild(pps);
    }

    // 문단 중심 내용 팝업 함수
    function showParagraphPopup(paragraphIndex, onComplete, onWrong) {
      if (!pack.paragraphMain || !pack.paragraphMain[paragraphIndex]) { onComplete(); return; }
      // ✅ "제목: 설명" 형식에서 학생이 너무 쉽게 답을 매칭하지 않도록 제목 부분 제거
      const _stripParaTitle = (s) => {
        if (!s) return s;
        const i = s.indexOf(':');
        return i > -1 ? s.slice(i + 1).trim() : s;
      };
      const correctAnswer = _stripParaTitle(pack.paragraphMain[paragraphIndex]);
      const allOptions = [...pack.paragraphMain].map(_stripParaTitle);
      for (let i = allOptions.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]]; }
      const overlay = document.createElement('div'); overlay.className = 'paragraph-popup-overlay';
      const popup = document.createElement('div'); popup.className = 'paragraph-popup';
      popup.innerHTML = `<div class="paragraph-popup-title">📖 방금 읽은 ${paragraphIndex + 1}번째 문단의 중심 내용을 골라주세요</div><div class="paragraph-popup-options">${allOptions.map((opt, i) => `<div class="paragraph-popup-option" data-idx="${i}">${opt}</div>`).join('')}</div>`;
      overlay.appendChild(popup); document.body.appendChild(overlay); popup.style.top = (window.innerHeight / 2) + 'px'; popup.style.left = (window.innerWidth / 2) + 'px';
      const options = popup.querySelectorAll('.paragraph-popup-option');
      options.forEach(opt => {
        opt.addEventListener('click', () => {
          const selectedText = opt.textContent; const isCorrect = selectedText === correctAnswer;
          if (isCorrect) {
            opt.classList.add('correct'); options.forEach(o => o.style.pointerEvents = 'none');
            const feedback = document.createElement('div'); feedback.className = 'paragraph-popup-feedback correct'; feedback.textContent = '정답입니다! 👏'; popup.appendChild(feedback);
            if (!document.getElementById('fall-keyframes')) { const fk = document.createElement('style'); fk.id = 'fall-keyframes'; fk.textContent = '@keyframes fall { 0% { opacity: 1; transform: translateY(0) rotate(0deg); } 100% { opacity: 0; transform: translateY(100vh) rotate(360deg); } }'; document.head.appendChild(fk); }
      // confetti 종이 꽃가루 효과
      if (typeof window.playSubmitCelebration === 'function') { window.playSubmitCelebration(); }
            for (let i = 0; i < 12; i++) { const sparkle = document.createElement('div'); sparkle.textContent = ['✨','🎉','⭐','🌟','💫','🎊'][Math.floor(Math.random()*6)]; Object.assign(sparkle.style, { position: 'fixed', left: Math.random()*100 + 'vw', top: '-30px', fontSize: (16 + Math.random()*12) + 'px', zIndex: 10001, pointerEvents: 'none', animation: `fall ${1.5 + Math.random()*1}s ease-out forwards` }); document.body.appendChild(sparkle); setTimeout(() => sparkle.remove(), 2500); }
            setTimeout(() => { overlay.remove(); onComplete(); }, 1200);
          } else {
            opt.classList.add('wrong');
            // ★ 중심문단 퀴즈 오답 기록
            if (typeof window.recordParagraphQuizError === 'function') {
              window.recordParagraphQuizError(paragraphIndex + 1);
            }
            options.forEach(o => o.style.pointerEvents = 'none');
            const existingFeedback = popup.querySelector('.paragraph-popup-feedback'); if (existingFeedback) existingFeedback.remove();
            // 큰 X 표시 추가
            const wrongMark = document.createElement('div');
            wrongMark.textContent = '❌';
            wrongMark.style.cssText = 'font-size: 80px; text-align: center; margin: 20px 0; animation: shake 0.5s ease;';
            if (!document.getElementById('shake-keyframes')) { const sk = document.createElement('style'); sk.id = 'shake-keyframes'; sk.textContent = '@keyframes shake { 0%, 100% { transform: translateX(0); } 20%, 60% { transform: translateX(-10px); } 40%, 80% { transform: translateX(10px); } }'; document.head.appendChild(sk); }
            popup.appendChild(wrongMark);
            const feedback = document.createElement('div'); feedback.className = 'paragraph-popup-feedback wrong'; feedback.textContent = '다시 읽고 문단중심내용을 찾아주세요'; popup.appendChild(feedback);
            // 3초 후 팝업 닫고 해당 문단 문장 해제
            setTimeout(() => {
              overlay.remove();
              // 해당 문단의 모든 문장 선택 해제
              const currentParagraphs = passageBox.querySelectorAll('p');
              if (currentParagraphs[paragraphIndex]) {
                const sentencesInParagraph = currentParagraphs[paragraphIndex].querySelectorAll('.sentence');
                sentencesInParagraph.forEach(s => s.classList.remove('selected'));
                // localStorage 업데이트
                const allSentences = passageBox.querySelectorAll('.sentence');
                const selectedIndices = [];
                allSentences.forEach((s, i) => { if (s.classList.contains('selected')) selectedIndices.push(i); });
                localStorage.setItem(storageKey, JSON.stringify(selectedIndices));
              }
              onWrong(paragraphIndex);
            }, 3000);
          }
        });
      });
    }

    // 완독 축하 팝업 함수
    function showCompletionToast() {
      const endTime = new Date(); const duration = endTime - readingStartTime;
      localStorage.setItem(timeKey, JSON.stringify({ start: readingStartTime.toISOString(), end: endTime.toISOString(), duration: duration }));
      const stu = getCurrentStudentForReading(); if (stu) { const studentKey = buildStudentKeyForReading(stu); const unitKeyForSave = window.CUR_UNIT || 'unknown'; fetch('/api/reading-time', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentKey, unitKey: unitKeyForSave, duration, startTime: readingStartTime.toISOString(), endTime: endTime.toISOString() }) }).catch(err => console.error('독해시간 저장 실패:', err)); }
      const clockMinutes = Math.floor(duration / 60000); const clockSeconds = Math.floor((duration % 60000) / 1000); const minInputUpdate = document.getElementById('minute-input'); const secInputUpdate = document.getElementById('second-input'); if (minInputUpdate) minInputUpdate.value = String(clockMinutes).padStart(2, '0'); if (secInputUpdate) secInputUpdate.value = String(clockSeconds).padStart(2, '0');
      if (!document.getElementById('toast-style')) { const ts = document.createElement('style'); ts.id = 'toast-style'; ts.textContent = `.toast-pop { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.7); background: linear-gradient(135deg, #ff9a56 0%, #ff6f35 100%); color: #fff; padding: 32px 60px; border-radius: 20px; font-size: 1.8rem; font-weight: bold; z-index: 9999; opacity: 0; animation: toastAnim 4s ease forwards; box-shadow: 0 10px 40px rgba(255,111,53,0.4); text-align: center; } @keyframes toastAnim { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.7); } 15% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); } 30% { transform: translate(-50%, -50%) scale(1); } 85% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); } }`; document.head.appendChild(ts); }
      const toast = document.createElement('div'); toast.className = 'toast-pop'; toast.innerHTML = `지문 완독! 대단해요!<div style="font-size:16px;margin-top:12px;color:rgba(255,255,255,0.9);line-height:1.6;"><div>시작: ${formatDateTime(readingStartTime)}</div><div>완료: ${formatDateTime(endTime)}</div><div style="margin-top:8px;font-weight:bold;">총 독해시간: ${formatDuration(duration)}</div></div>`; document.body.appendChild(toast); setTimeout(() => toast.remove(), 4100);
      for (let i = 0; i < 18; i++) { const sparkle = document.createElement('div'); sparkle.textContent = ['✨','🎉','⭐','🌟','💫','🎊'][Math.floor(Math.random()*6)]; Object.assign(sparkle.style, { position: 'fixed', left: Math.random()*100 + 'vw', top: '-30px', fontSize: (18 + Math.random()*16) + 'px', zIndex: 9998, pointerEvents: 'none', animation: `fall ${2 + Math.random()*1.5}s ease-out forwards` }); document.body.appendChild(sparkle); setTimeout(() => sparkle.remove(), 3500); }
      if (!document.getElementById('fall-keyframes')) { const fk = document.createElement('style'); fk.id = 'fall-keyframes'; fk.textContent = '@keyframes fall { 0% { opacity: 1; transform: translateY(0) rotate(0deg); } 100% { opacity: 0; transform: translateY(100vh) rotate(360deg); } }'; document.head.appendChild(fk); }
      // confetti 종이 꽃가루 효과
      if (typeof window.playSubmitCelebration === 'function') { window.playSubmitCelebration(); }
    }

    passageBox.addEventListener('click', e => {
      const span = e.target.closest('.sentence'); if (!span) return;
      if (!readingStartTime) { readingStartTime = new Date(); localStorage.setItem(timeKey, JSON.stringify({ start: readingStartTime.toISOString() })); }
      const currentSentences = passageBox.querySelectorAll('.sentence');
      const idx = Array.from(currentSentences).indexOf(span);
      span.classList.toggle('selected');
      const selectedIndices = []; currentSentences.forEach((s, i) => { if (s.classList.contains('selected')) selectedIndices.push(i); });
      localStorage.setItem(storageKey, JSON.stringify(selectedIndices));
      const total = currentSentences.length;
      const selected = passageBox.querySelectorAll('.sentence.selected').length;
      if (selected === 0) { const minInput = document.getElementById('minute-input'); const secInput = document.getElementById('second-input'); if (minInput) minInput.value = '00'; if (secInput) secInput.value = '00'; readingStartTime = null; localStorage.removeItem(timeKey); paragraphCompletedSet.clear(); localStorage.removeItem(paragraphCompletedKey); }

      const currentParagraph = span.closest('p');
      const currentParagraphs = passageBox.querySelectorAll('p');
      const paragraphIdx = Array.from(currentParagraphs).indexOf(currentParagraph);

      if (!span.classList.contains('selected') && paragraphCompletedSet.has(paragraphIdx)) {
        paragraphCompletedSet.delete(paragraphIdx);
        localStorage.setItem(paragraphCompletedKey, JSON.stringify([...paragraphCompletedSet]));
      }
      if (paragraphIdx >= 0 && !paragraphCompletedSet.has(paragraphIdx)) {
        const sentencesInParagraph = currentParagraph.querySelectorAll('.sentence');
        const selectedInParagraph = currentParagraph.querySelectorAll('.sentence.selected');
        if (sentencesInParagraph.length > 0 && sentencesInParagraph.length === selectedInParagraph.length) {
          paragraphCompletedSet.add(paragraphIdx);
          localStorage.setItem(paragraphCompletedKey, JSON.stringify([...paragraphCompletedSet]));
          const isLastParagraph = (paragraphIdx === currentParagraphs.length - 1);
          const isFullyCompleted = (total > 0 && total === selected);
          const handleWrong = (pIdx) => { paragraphCompletedSet.delete(pIdx); localStorage.setItem(paragraphCompletedKey, JSON.stringify([...paragraphCompletedSet])); };
          if (isLastParagraph && isFullyCompleted) {
            showParagraphPopup(paragraphIdx, () => { showCompletionToast(); }, handleWrong);
          } else {
            showParagraphPopup(paragraphIdx, () => { if (isFullyCompleted) { showCompletionToast(); } }, handleWrong);
          }
        }
      } else if (total > 0 && total === selected) {
        showCompletionToast();
      }
    });

}

  const vocabBox = document.querySelector('.passage-vocab ol');
  if (vocabBox)  vocabBox.innerHTML = pack.vocab.map(([w,d]) => `<li><b>${w}</b>: ${d}</li>`).join('');

  const blocks = Array.from(document.querySelectorAll('#tab-reading .quiz-block'));

  // 완독 전 문제풀이 차단
  blocks.forEach(block => {
    block.addEventListener('click', (e) => {
      if (e.target.closest('input[type="radio"], label, .quiz-options li')) {
        const totalSentences = passageBox.querySelectorAll('.sentence').length;
        const selectedSentences = passageBox.querySelectorAll('.sentence.selected').length;
        if (totalSentences > 0 && selectedSentences < totalSentences) {
          e.preventDefault();
          e.stopPropagation();
          if (!document.getElementById('reading-alert-style')) { const s = document.createElement('style'); s.id = 'reading-alert-style'; s.textContent = '.reading-alert-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 99999; } .reading-alert-box { background: white; padding: 32px 48px; border-radius: 16px; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.3); animation: alertPop 0.3s ease; } .reading-alert-box p { font-size: 16px; color: #333; margin: 0 0 20px 0; line-height: 1.6; } .reading-alert-btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 12px 36px; border-radius: 25px; font-size: 15px; cursor: pointer; font-weight: 600; } .reading-alert-btn:hover { transform: scale(1.05); } @keyframes alertPop { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }'; document.head.appendChild(s); } const overlay = document.createElement('div'); overlay.className = 'reading-alert-overlay'; overlay.innerHTML = '<div class="reading-alert-box"><p>지문의 모든 문장을 클릭하여<br>완독 후 문제풀이가 가능합니다</p><button class="reading-alert-btn">확인</button></div>'; document.body.appendChild(overlay); overlay.querySelector('.reading-alert-btn').onclick = () => overlay.remove(); overlay.onclick = (ev) => { if (ev.target === overlay) overlay.remove(); };
          return false;
        }
      }
    }, true);
  });

  // Q1
  if (blocks[0]) {
    const q1Text = blocks[0].querySelector('.quiz-q');
    const q1Lis  = blocks[0].querySelectorAll('.quiz-options li');
    if (q1Text) q1Text.textContent = pack.quiz.q1_text;
    if (q1Lis.length === 4) {
      q1Lis.forEach((li,i)=> li.innerHTML = `<label><input type="radio" name="q1" value="${i+1}"><span>${pack.quiz.q1_opts[i]}</span></label>`);
  }
}

  // Q2
  if (blocks[1]) {
    const q2Text = blocks[1].querySelector('.quiz-q');
    const q2Lis  = blocks[1].querySelectorAll('.quiz-options li');
    if (q2Text) q2Text.textContent = pack.quiz.q2_text;
    if (q2Lis.length === 4) {
      q2Lis.forEach((li,i)=> li.innerHTML = `<label><input type="radio" name="q2" value="${i+1}"><span>${pack.quiz.q2_opts[i]}</span></label>`);
  }
}

  // Q3
  if (blocks[2]) {
    const q3P = blocks[2].querySelector('.quiz-q');
    if (pack.quiz.q3_text && pack.quiz.q3_opts) {
      if (q3P) q3P.textContent = pack.quiz.q3_text;
      let q3Opts = blocks[2].querySelector('.quiz-options');
      if (!q3Opts) {
        q3Opts = document.createElement('ul');
        q3Opts.className = 'quiz-options';
        blocks[2].querySelector('.quiz-content').appendChild(q3Opts);
      }
      q3Opts.innerHTML = pack.quiz.q3_opts.map((opt, i) =>
        `<li><label><input type="radio" name="q3" value="${i+1}"><span>${opt}</span></label></li>`
      ).join('');
      blocks[2].classList.remove('small');
    } else if (q3P && pack.quiz.q3_html) {
      q3P.innerHTML = pack.quiz.q3_html;
      const q3_1 = document.getElementById('q3-1');
      const q3_2 = document.getElementById('q3-2');
      if (q3_1 && pack.quiz.q3_1_ph) q3_1.placeholder = pack.quiz.q3_1_ph;
      if (q3_2 && pack.quiz.q3_2_ph) q3_2.placeholder = pack.quiz.q3_2_ph;
    }
}

  // Q4
  if (blocks[3]) {
    const q4P = blocks[3].querySelector('.quiz-q');
    if (pack.quiz.q4_text && pack.quiz.q4_opts) {
      if (q4P) q4P.textContent = pack.quiz.q4_text;
      let q4Opts = blocks[3].querySelector('.quiz-options');
      if (!q4Opts) {
        q4Opts = document.createElement('ul');
        q4Opts.className = 'quiz-options';
        blocks[3].querySelector('.quiz-content').appendChild(q4Opts);
      }
      q4Opts.innerHTML = pack.quiz.q4_opts.map((opt, i) =>
        `<li><label><input type="radio" name="q4" value="${i+1}"><span>${opt}</span></label></li>`
      ).join('');
      blocks[3].classList.remove('small');
    } else if (q4P && pack.quiz.q4_html) {
      q4P.innerHTML = pack.quiz.q4_html;
      const q4_1 = document.getElementById('q4-1');
      const q4_2 = document.getElementById('q4-2');
      if (q4_1 && pack.quiz.q4_1_ph) q4_1.placeholder = pack.quiz.q4_1_ph;
      if (q4_2 && pack.quiz.q4_2_ph) q4_2.placeholder = pack.quiz.q4_2_ph;
    }
}

  // Q5 - 객관식 또는 서술형 지원
  if (blocks[4]) {
    const q5P = blocks[4].querySelector('.quiz-q');
    if (q5P && pack.quiz.q5_text) q5P.textContent = pack.quiz.q5_text;
    // q5_opts가 있으면 객관식: 서술형 textarea 제거하고 라디오 옵션 주입
    if (pack.quiz.q5_text && pack.quiz.q5_opts) {
      const q5Content = blocks[4].querySelector('.quiz-content');
      if (q5Content) {
        const answerBox = q5Content.querySelector('.answer-box');
        if (answerBox) answerBox.remove();
        let q5Opts = q5Content.querySelector('.quiz-options');
        if (!q5Opts) {
          q5Opts = document.createElement('ul');
          q5Opts.className = 'quiz-options';
          q5Content.appendChild(q5Opts);
        }
        q5Opts.innerHTML = pack.quiz.q5_opts.map((opt, i) =>
          `<li><label><input type="radio" name="q5" value="${i+1}"><span>${opt}</span></label></li>`
        ).join('');
      }
    }
}

  // ✅ 모든 콘텐츠 로드 완료 후 로딩 오버레이 숨기기
  requestAnimationFrame(() => {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
      // 분석리포트 탭일 경우 1.3초 후에 숨기기
      const unit = window.CUR_UNIT || 'a01';
      const savedTab = localStorage.getItem(`current-kh-tab:${unit}`);
      const delay = (savedTab === 'report') ? 1300 : 0;

      setTimeout(() => {
        loadingOverlay.classList.remove('show');
        console.log('[applyContentPack] 로딩 오버레이 숨김 완료');
      }, delay);
  }
  });
}

/* ==== 본문학습 상태 저장/복원 (✅ 학생별 분리 저장) ==== */

/* 🔐 현재 로그인 학생 정보 가져오기 */
function getCurrentStudentForReading() {
  const saved = localStorage.getItem('currentStudent');
  if (!saved) return null;
  try { return JSON.parse(saved); } catch (e) { return null; }
}

/* 🔐 학생키 만들기: 학년_이름_전화숫자 */
function buildStudentKeyForReading(stu) {
  const cleanPhone = (stu.phone || '').replace(/\D/g, '');
  const cleanName  = (stu.name  || '').trim();
  const cleanGrade = (stu.grade || '').trim();
  return `${cleanGrade}_${cleanName}_${cleanPhone}`;
}

// ✅ 현재 로그인한 학생 키를 공용으로 쓰는 함수 (메뉴/단원 페이지 공유)
window.getStudentKey = function () {
  const stu = getCurrentStudent();
  if (!stu) return '';
  return buildStudentKey(stu);   // "학년_이름_전화번호" 형태
};

/* 🔐 단원별 + 학생별 로컬스토리지 키 */
function getReadingStateKey(unit) {
  const stu = getCurrentStudentForReading();
  if (!stu) {
    // 로그인 안 되어 있으면 예전처럼 단원 단독 키 사용
    return `dan-reading-state:${unit}`;
}
  const studentKey = buildStudentKeyForReading(stu);
  return `dan-reading-state:${studentKey}:${unit}`;
}

function saveReadingState() {
  try {
    const unit = window.CUR_UNIT || 'a01';
    const key  = getReadingStateKey(unit);   // ✅ 학생별 + 단원별 키

    const q1   = document.querySelector('input[name="q1"]:checked');
    const q2   = document.querySelector('input[name="q2"]:checked');
    const q3R  = document.querySelector('input[name="q3"]:checked');  // ✅ kh: q3 라디오
    const q4R  = document.querySelector('input[name="q4"]:checked');  // ✅ kh: q4 라디오
    const q5R  = document.querySelector('input[name="q5"]:checked');  // ✅ kh: q5 라디오
    const q3_1 = document.getElementById('q3-1');
    const q3_2 = document.getElementById('q3-2');
    const q4_1 = document.getElementById('q4-1');
    const q4_2 = document.getElementById('q4-2');
    const q5T  = document.getElementById('q5');  // textarea 호환

    const state = {
      graded: true,
      q1:   q1   ? q1.value   : '',
      q2:   q2   ? q2.value   : '',
      q3:   q3R  ? q3R.value  : '',
      q4:   q4R  ? q4R.value  : '',
      q3_1: q3_1 ? q3_1.value : '',
      q3_2: q3_2 ? q3_2.value : '',
      q4_1: q4_1 ? q4_1.value : '',
      q4_2: q4_2 ? q4_2.value : '',
      q5:   q5R  ? q5R.value  : (q5T ? q5T.value : '')
    };

    localStorage.setItem(key, JSON.stringify(state));
  } catch (e) {
    console.warn('saveReadingState error', e);
}
}

function loadReadingState() {
  try {
    const unit = window.CUR_UNIT || 'a01';
    const key  = getReadingStateKey(unit);   // ✅ 학생별 + 단원별 키
    const raw  = localStorage.getItem(key);
    if (!raw) return;

    const state = JSON.parse(raw);
    if (!state) return;

    if (state.q1) {
      const r1 = document.querySelector(`input[name="q1"][value="${state.q1}"]`);
      if (r1) r1.checked = true;
  }
    if (state.q2) {
      const r2 = document.querySelector(`input[name="q2"][value="${state.q2}"]`);
      if (r2) r2.checked = true;
  }
    // ✅ kh: q3/q4/q5도 라디오 — 라디오 존재 시 복원
    if (state.q3) {
      const r3 = document.querySelector(`input[name="q3"][value="${state.q3}"]`);
      if (r3) r3.checked = true;
    }
    if (state.q4) {
      const r4 = document.querySelector(`input[name="q4"][value="${state.q4}"]`);
      if (r4) r4.checked = true;
    }
    if (state.q5 && document.querySelector('input[name="q5"]')) {
      const r5 = document.querySelector(`input[name="q5"][value="${state.q5}"]`);
      if (r5) r5.checked = true;
    }

    const q3_1 = document.getElementById('q3-1');
    const q3_2 = document.getElementById('q3-2');
    const q4_1 = document.getElementById('q4-1');
    const q4_2 = document.getElementById('q4-2');
    const q5T  = document.getElementById('q5'); // textarea

    if (q3_1 && state.q3_1 !== undefined) q3_1.value = state.q3_1;
    if (q3_2 && state.q3_2 !== undefined) q3_2.value = state.q3_2;
    if (q4_1 && state.q4_1 !== undefined) q4_1.value = state.q4_1;
    if (q4_2 && state.q4_2 !== undefined) q4_2.value = state.q4_2;
    if (q5T  && state.q5   !== undefined && !document.querySelector('input[name="q5"]')) q5T.value = state.q5;

    if (state.graded && typeof window.gradeQuiz === 'function') {
      setTimeout(() => {
        try { window.gradeQuiz(); } catch (e) {
          console.warn('auto re-grade reading error', e);
      }
      }, 0);
  }
  } catch (e) {
    console.warn('loadReadingState error', e);
}
}

/* ===== 통합 채점기 ===== */
window.gradeQuiz = function () {
  const pack = window.CONTENTS[window.CUR_UNIT] || window.CONTENTS.a01;
  const A = pack.answerKey;
  const EX = pack.explain;

  const quizBlocks = document.querySelectorAll('#tab-reading .quiz-block');
  const numLabels = ["01","02","03","04","05"];
  quizBlocks.forEach((block, idx) => {
    const numEl = block.querySelector('.quiz-num');
    if (!numEl) return;
    let markEl = numEl.querySelector('.mark');
    if (!markEl) {
      markEl = document.createElement('div');
      markEl.className = 'mark';
      numEl.appendChild(markEl);
  }
    numEl.textContent = numLabels[idx];
    numEl.appendChild(markEl);
    numEl.classList.remove('correct','wrong');
    markEl.textContent = '';
  });

  let score = 0;
  // ✅ q5가 라디오(객관식)면 5문제 자동채점, textarea(서술형)면 4문제 자동채점
  const _q5IsMC = !!document.querySelector('input[name="q5"]');
  const totalAuto = _q5IsMC ? 5 : 4;
  const shortMsgs = [];
  const fullMsgs = [];

  function norm(s){ return (s||'').toString().replace(/\s+/g,'').toLowerCase(); }
  function mark(idx, ok, label, ex, isEssay=false){
    const num = quizBlocks[idx]?.querySelector('.quiz-num');
    const markEl = num?.querySelector('.mark');
    if (ok) {
      score++;
      num?.classList.add('correct');
      if(markEl) markEl.textContent='⭕';
      shortMsgs.push(`${label} 정답 ✅`);
      fullMsgs.push(`${label} 정답 ✅ ${ex||''}`);
    } else {
      num?.classList.add('wrong');
      if(markEl) markEl.textContent='✖';
      // ★ 5문제 오답 기록
      if (typeof window.recordProblemError === 'function') {
        window.recordProblemError(idx + 1);
      }
      shortMsgs.push(`${label} ${isEssay?'서술형: ':''}오답 ❌`);
      fullMsgs.push(`${label} ${isEssay?'서술형: ':''}오답 ❌ ${ex||''}`);
  }
}

  // 1
  const q1 = document.querySelector('input[name="q1"]:checked');
  const q1ok = (q1 && q1.value === A.q1);
  mark(0, q1ok, '①', EX.q1);

  // 2
  const q2 = document.querySelector('input[name="q2"]:checked');
  const q2ok = (q2 && q2.value === A.q2);
  mark(1, q2ok, '②', EX.q2);

  // 3
  let q3ok;
  if (A.q3 && typeof A.q3 === 'string') {
    const q3Radio = document.querySelector('input[name="q3"]:checked');
    q3ok = !!(q3Radio && q3Radio.value === A.q3);
  } else {
    const q3New = document.getElementById('q3');
    const q3Old1 = document.getElementById('q3-1');
    const q3Old2 = document.getElementById('q3-2');
    const q3Text1 = q3New ? q3New.value.trim() : (q3Old1?.value || '').trim();
    const q3Text2 = q3New ? '' : (q3Old2?.value || '').trim();
    const ok3_1 = A.q3_1.some(a => norm(a) === norm(q3Text1));
    const ok3_2 = A.q3_2 ? A.q3_2.some(a => norm(a) === norm(q3Text2)) : true;
    q3ok = ok3_1 && ok3_2;
  }
  mark(2, q3ok, '③', EX.q3);

  // 4
  let q4ok;
  if (A.q4 && typeof A.q4 === 'string') {
    const q4Radio = document.querySelector('input[name="q4"]:checked');
    q4ok = !!(q4Radio && q4Radio.value === A.q4);
  } else {
    const q4New = document.getElementById('q4');
    const q4Old1 = document.getElementById('q4-1');
    const q4Old2 = document.getElementById('q4-2');
    const q4Text1 = q4New ? q4New.value.trim() : (q4Old1?.value || '').trim();
    const q4Text2 = q4New ? '' : (q4Old2?.value || '').trim();
    const ok4_1 = A.q4_1.some(a => norm(a) === norm(q4Text1));
    const ok4_2 = A.q4_2 ? A.q4_2.some(a => norm(a) === norm(q4Text2)) : true;
    q4ok = ok4_1 && ok4_2;
  }
  mark(3, q4ok, '④', EX.q4);

  // 5 (객관식 우선 / 서술형 fallback) — kh는 라디오
  let q5ok = false;
  let _q5IsEssay = false;
  if (_q5IsMC && A.q5 && typeof A.q5 === 'string') {
    const q5Radio = document.querySelector('input[name="q5"]:checked');
    q5ok = !!(q5Radio && q5Radio.value === A.q5);
  } else {
    _q5IsEssay = true;
    const essay = (document.getElementById('q5')?.value || '').trim().toLowerCase();
    const keys = (pack.essayKeywords && Array.isArray(pack.essayKeywords) && pack.essayKeywords.length)
      ? pack.essayKeywords
      : ["등고선","간격","좁","넓","급경사","완만","경사"];
    let hit = 0;
    keys.forEach(k => { if (essay.includes(k)) hit++; });
    q5ok = !!(essay.length && hit >= 2);
  }
  mark(4, q5ok, '⑤', EX.q5, _q5IsEssay);

  const box = document.getElementById('grade-result');
  if (box) {
    box.style.display = 'block';
    box.innerHTML = `<p><strong>점수: ${score} / ${totalAuto}</strong></p>` + shortMsgs.map(m => `<p>${m}</p>`).join('');
}
  window.fullResultHTML = `<p><strong>점수: ${score} / ${totalAuto}</strong></p>` + fullMsgs.map(m => `<p>${m}</p>`).join('');

  const g=document.getElementById('grade-btn');
  const r=document.getElementById('reset-btn');
  const s=document.getElementById('submit-btn');
  if (g) g.style.display='inline-block';
  if (r) r.style.display='inline-block';
  if (s) s.style.display='inline-block';

  window.reportState = window.reportState || {};
  window.reportState.q1ok=q1ok;
  window.reportState.q2ok=q2ok;
  window.reportState.q3ok=q3ok;
  window.reportState.q4ok=q4ok;
  window.reportState.q5ok=q5ok;

  if (typeof updateReportPanel==='function') {
    const lexicalRatio = (typeof window.reportState.vocabScoreRatio==='number') ? window.reportState.vocabScoreRatio : 0;
    const lexicalOk = lexicalRatio >= 0.7;
    updateReportPanel({
      q1ok,q2ok,q3ok,q4ok,q5ok,
      messages:[
        "핵심 이해력: " + (q1ok?"좋아요! ✅":"보완 필요 ❗"),
        "구조 파악력: " + (q2ok?"좋아요! ✅":"보완 필요 ❗"),
        "어휘 맥락력: " + (lexicalOk?"좋아요! ✅":"어휘 복습 필요 ❗"),
        "추론·통합력: " + (q4ok?"좋아요! ✅":"보완 필요 ❗"),
        "비판·적용력: " + (q5ok?"좋아요! ✅":"보완 필요 ❗")
      ]
    });
}

  // ✅ 레이더 점수 객체로 빼두기
  const radarScores = {
    literal:     q1ok ? 10 : 6,
    structural:  q2ok ? 10 : 6,
    lexical:     q3ok ? 10 : 6,
    inferential: q4ok ? 10 : 6,
    critical:    q5ok ? 10 : 6
  };

  // ✅ 서버로 보낼 마지막 레이더 점수 기억해 두기 (전역)
  window._lastRadar = radarScores;

  // ✅ 화면 레이더 차트 그리기
  if (typeof updateRadarChart === 'function') {
    updateRadarChart(radarScores);
}
  if (typeof drawRadarChart === 'function') {
    drawRadarChart(radarScores);
}

  // ✅ 서버 로그용으로도 보관 (옵션)
  window.reportState = window.reportState || {};
  window.reportState.radarScores = radarScores;

  if (typeof saveReadingState === 'function') {
    saveReadingState();
}
};

/* === 정답·해설 패널 렌더러 === */
function renderSolutions(pack) {
  const A = pack.answerKey, EX = pack.explain, DT = pack.detail || {};
  const q1Text = (pack.quiz.q1_opts || [])[Number(A.q1) - 1] || '';
  const q2Text = (pack.quiz.q2_opts || [])[Number(A.q2) - 1] || '';

  // q3/q4/q5: 객관식(string answer + _opts) 또는 빈칸/서술형
  const isQ3MC = typeof A.q3 === 'string' && Array.isArray(pack.quiz.q3_opts);
  const isQ4MC = typeof A.q4 === 'string' && Array.isArray(pack.quiz.q4_opts);
  const isQ5MC = typeof A.q5 === 'string' && Array.isArray(pack.quiz.q5_opts);
  const q3Text = isQ3MC ? (pack.quiz.q3_opts[Number(A.q3) - 1] || '') : '';
  const q4Text = isQ4MC ? (pack.quiz.q4_opts[Number(A.q4) - 1] || '') : '';
  const q5Text = isQ5MC ? (pack.quiz.q5_opts[Number(A.q5) - 1] || '') : '';

  const anchor = document.getElementById('grade-result') || document.body;
  let box = document.getElementById('solutions-box');
  if (!box) {
    box = document.createElement('div');
    box.id = 'solutions-box';
    box.style.marginTop = '16px';
    box.style.background = '#fffaf3';
    box.style.border = '1px solid #e5d4c1';
    box.style.borderRadius = '12px';
    box.style.padding = '16px';
    box.style.lineHeight = '1.6';
    // 점수 박스 내부에 추가
    anchor.appendChild(box);
}

  const q3Line = isQ3MC
    ? `<b>정답:</b> ${A.q3} — ${q3Text}`
    : `<b>정답(두 칸):</b> ${Array.isArray(A.q3_1)?A.q3_1[0]:A.q3_1} / ${Array.isArray(A.q3_2)?A.q3_2[0]:A.q3_2}`;
  const q4Line = isQ4MC
    ? `<b>정답:</b> ${A.q4} — ${q4Text}`
    : `<b>정답(두 칸):</b> ${Array.isArray(A.q4_1)?A.q4_1[0]:A.q4_1} / ${Array.isArray(A.q4_2)?A.q4_2[0]:A.q4_2}`;
  const q5Line = isQ5MC
    ? `<b>정답:</b> ${A.q5} — ${q5Text}<br><span style="color:#6b5a48;">${EX.q5 || ''}</span>${DT.q5 ? `<br><span style="color:#2e7d32;">${DT.q5}</span>` : ''}`
    : `<b>서술형 예시:</b> <span style="color:#6b5a48;">${EX.q5 || '핵심어 2개 이상 포함 시 정답 처리'}</span>`;

  box.innerHTML = `
    <h3 style="margin:0 0 10px; font-size:16px; color:#8b2f2f;">정답 · 해설</h3>
    <ol style="margin:0; padding-left:18px;">
      <li style="margin-bottom:8px;">
        <b>정답:</b> ${A.q1} — ${q1Text}<br>
        <span style="color:#6b5a48;">${EX.q1 || ''}</span>
        ${DT.q1 ? `<br><span style="color:#2e7d32;">${DT.q1}</span>` : ''}
      </li>
      <li style="margin-bottom:8px;">
        <b>정답:</b> ${A.q2} — ${q2Text}<br>
        <span style="color:#6b5a48;">${EX.q2 || ''}</span>
        ${DT.q2 ? `<br><span style="color:#2e7d32;">${DT.q2}</span>` : ''}
      </li>
      <li style="margin-bottom:8px;">
        ${q3Line}<br>
        <span style="color:#6b5a48;">${EX.q3 || ''}</span>
        ${DT.q3 ? `<br><span style="color:#2e7d32;">${DT.q3}</span>` : ''}
      </li>
      <li style="margin-bottom:8px;">
        ${q4Line}<br>
        <span style="color:#6b5a48;">${EX.q4 || ''}</span>
        ${DT.q4 ? `<br><span style="color:#2e7d32;">${DT.q4}</span>` : ''}
      </li>
      <li>
        ${q5Line}
      </li>
    </ol>
  `;
  box.style.display = 'block';
}

/* ========== 공통 진행도 매니저 (단일화 호환) ========== */
window.DanDan = window.DanDan || {};

(function () {
  // 이미 정의돼 있으면 다시 만들지 않기
  if (window.DanDan.ProgressManager) return;

  /* ✅ 단원 감지: geo_01, geo_02 ... */
  function detectUnit() {
    let unitParam = new URLSearchParams(location.search).get('unit');
    if (!unitParam) {
      const m = location.pathname.match(/kh_(\d+)\.html/i);
      if (m) unitParam = `kh_${m[1].padStart(2, '0')}`;
  }
    return (unitParam || (window.CUR_UNIT || 'a01')).toLowerCase();
}

  /* ✅ 학생키: 학년_이름_전화숫자 */
  function buildStudentKey(stu) {
    const cleanPhone = (stu.phone || '').replace(/\D/g, '');
    const cleanName  = (stu.name  || '').trim();
    const cleanGrade = (stu.grade || '').trim();
    return `${cleanGrade}_${cleanName}_${cleanPhone}`;
}

  /* ✅ 현재 로그인 학생 */
  function getCurrentStudent() {
    const saved = localStorage.getItem('currentStudent');
    if (!saved) return null;
    try { return JSON.parse(saved); } catch { return null; }
}

  /* ✅ 특정 학생 + 단원 기준 진행도 key 만들기
     → dan-progress:학년_이름_전화:geo_04 */
  function buildProgressKey(stu, unit) {
    const studentKey = buildStudentKey(stu);
    return `dan-progress:${studentKey}:${unit}`;
}

  /* ✅ 현재 학생의 완료된 단원 목록 읽기 */
  function readDoneList() {
    const stu = getCurrentStudent();
    if (!stu) return { keyPrefix: null, list: [] };

    const unitList = [];
    const studentKey = buildStudentKey(stu);
    const prefix = `dan-progress:${studentKey}:`; // 단원별 prefix

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(prefix)) continue;
      const unit = k.slice(prefix.length);  // geo_01, geo_02 ...
      const val  = localStorage.getItem(k);
      if (val) unitList.push(unit);
  }
    return { keyPrefix: prefix, list: unitList };
}

  const ProgressManager = {
    /* 현재 단원 unit (geo_01 등) */
    getUnit: detectUnit,

    /* ✅ 이 단원을 "학습완료"로 표시 */
    markComplete() {
      const stu  = getCurrentStudent();
      if (!stu) return null;

      const unit = detectUnit();                  // geo_04
      const key  = buildProgressKey(stu, unit);   // dan-progress:학생키:geo_04

      localStorage.setItem(key, '1');             // 값은 그냥 '1'로 저장
      return key;
    },

    /* ✅ 이 단원이 완료됐는지 확인 */
    isCompleted(unitOptional) {
      const stu = getCurrentStudent();
      if (!stu) return false;
      const unit = (unitOptional || detectUnit());
      const key  = buildProgressKey(stu, unit);
      return !!localStorage.getItem(key);
    },

    /* ✅ 현재 학생의 완료 단원 리스트 얻기 (geo_01, geo_03 ...) */
    getStudentProgress() {
      return readDoneList();   // { keyPrefix, list }
  }
  };

  window.DanDan.ProgressManager = ProgressManager;

  /* ✅ 제출하기 훅: 완료처리 + 로그 전송 */
  (function hookSubmitReport() {
    const original = window.submitReport;

    window.submitReport = async function (...args) {
      const stu = getCurrentStudent();
      if (!stu) {
        alert('로그인한 학생 정보가 없습니다. 먼저 로그인 해주세요.');
        return;
    }

      // 1) 기존 제출 로직(PDF 등) 실행
      if (typeof original === 'function') {
        await original.apply(this, args);
      } else if (typeof window.captureElementToPDF === 'function') {
        await captureElementToPDF(
          'capture-report',
          '단단국어_분석리포트.pdf',
          { withStudentInfo: true }
        );
    }

      // 2) ✅ 진행도: 학생 + 단원 기준으로 학습완료 저장
      const key = ProgressManager.markComplete();

      if (typeof window.showSubmitSuccess === 'function') {
        showSubmitSuccess('분석리포트');
      // ⏱️ 완료 문구 후 학습창 자동 닫기 (X 수동 클릭 불필요)
      setTimeout(function(){try{if(window.parent&&window.parent!==window&&typeof window.parent.closeUnitModal==='function'){window.parent.closeUnitModal();}else{window.location.href='/menu.html';}}catch(e){}},2800);
      } else {
        console.log(`학습완료 처리됨: ${key}`);
    }

      // 3) 서버 학습 이력 로그
      if (typeof window.sendLearningLog === 'function') {
        try {
          await window.sendLearningLog();
        } catch (e) {
          console.warn('[submitReport] sendLearningLog 실패', e);
      }
    }
    };
  })();
})();

/* ===========================
 * ✅ 창의활동 제출 → PDF 내보내기
 *   textarea 전체 내용을 div로 복사해서 캡처
 * =========================== */
window.submitCreative = async function () {
  const textarea   = document.getElementById('creative-input');
  const renderBox  = document.getElementById('creative-render');
  const captureBox = document.getElementById('capture-creative');

  if (!textarea || !renderBox || !captureBox) {
    console.warn('[submitCreative] 요소를 찾을 수 없음', {
      textarea: !!textarea,
      renderBox: !!renderBox,
      captureBox: !!captureBox,
    });
    alert('창의활동 영역을 찾을 수 없습니다.');
    return;
}

  try {
    // 1) textarea 내용 → 렌더 박스로 복사
    renderBox.textContent = textarea.value || '';

    // 2) 캡처할 동안 textarea 숨기고 렌더 박스만 보이게
    textarea.style.display  = 'none';
    renderBox.style.display = 'block';

    // 3) 공통 함수가 있으면 그걸 사용 (captureElementToPDF)
    if (typeof window.captureElementToPDF === 'function') {
      await window.captureElementToPDF(
        'capture-creative',
        '단단국어_창의활동.pdf',
        { withStudentInfo: true }
      );
  }
    // 4) 없으면 html2canvas + jsPDF 직접 사용 (백업)
    else if (window.html2canvas && window.jsPDF) {
      const canvas = await html2canvas(captureBox);
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = (canvas.height * pageW) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pageW, pageH);
      pdf.save('단단국어_창의활동.pdf');
    } else {
      alert('PDF 모듈을 찾을 수 없습니다. (html2canvas / jsPDF 확인)');
  }

    // (원하면 여기에서 창의활동도 showSubmitSuccess 호출 가능)
    if (typeof window.showSubmitSuccess === 'function') {
      window.showSubmitSuccess('창의활동');
  }
  } catch (e) {
    console.warn('submitCreative error', e);
    alert('창의활동 PDF 생성 중 오류가 발생했습니다.');
  } finally {
    // 5) 화면 복구: textarea 다시 보이게, 렌더 박스 숨김
    if (textarea)   textarea.style.display  = 'block';
    if (renderBox)  renderBox.style.display = 'none';
}
};

/* ===========================
 * ✅ 학습 이력 서버로 보내기 (테스트 버전)
 * =========================== */
/* ===== 🔄 서버에서 완료 상태 가져오기 ===== */
window.loadCompletionStatus = async function () {
  // ✅ 중복 호출 방지 - 이미 로딩 중이거나 완료된 경우 스킵
  if (window._completionStatusLoading) { console.log("[loadCompletionStatus] 이미 로딩 중 - 스킵"); return window._completionStatusPromise; }
  if (window._completionStatusLoaded) { console.log("[loadCompletionStatus] 이미 로드됨 - 스킵"); return; }
  window._completionStatusLoading = true;
  window._completionStatusPromise = (async () => {
  try {
    let stu = null;
    try {
      const raw = localStorage.getItem('currentStudent');
      if (raw) stu = JSON.parse(raw);
    } catch (e) {
      console.warn('[loadCompletionStatus] currentStudent 파싱 실패', e);
  }

    if (!stu) {
      console.warn('[loadCompletionStatus] 학생 정보 없음 → 스킵');
      return;
  }

    const params = new URLSearchParams({
      grade: stu.grade || '',
      name: stu.name || '',
      series: 'BRAIN업'
    });

    const res = await fetch(`/api/completion-status?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!res.ok) {
      console.warn('[loadCompletionStatus] 서버 응답 오류:', res.status);
      return;
  }

    const data = await res.json();
    console.log('[loadCompletionStatus] 서버 응답:', data);

    if (data.ok && Array.isArray(data.completedUnits)) {
      // 학생 키 생성 (buildProgressKey 함수와 동일한 로직)
      const cleanPhone = (stu.phone || '').replace(/\D/g, '');
      const cleanName  = (stu.name  || '').trim();
      const cleanGrade = (stu.grade || '').trim();
      const studentKey = `${cleanGrade}_${cleanName}_${cleanPhone}`;
      const keyPrefix = `dan-progress:${studentKey}:`;

      console.log('[loadCompletionStatus] studentKey:', studentKey);
      console.log('[loadCompletionStatus] keyPrefix:', keyPrefix);

      data.completedUnits.forEach(unit => {
        const key = keyPrefix + unit;  // "dan-progress:학생키:geo_01"
        localStorage.setItem(key, '1');
        console.log('[loadCompletionStatus] 저장:', key);
      });

      console.log('[loadCompletionStatus] 완료 상태 동기화 완료:', data.completedUnits);
    }
  } catch (e) {
    console.warn('[loadCompletionStatus] 오류', e);
  } finally {
    window._completionStatusLoading = false;
    window._completionStatusLoaded = true;
  }
  })();
  return window._completionStatusPromise;
};

window.sendLearningLog = async function () {
  try {
    const unit = window.CUR_UNIT || 'a01';

    // 1) localStorage 에서 현재 로그인 학생 가져오기
    let stu = null;
    try {
      const raw = localStorage.getItem('currentStudent');
      if (raw) stu = JSON.parse(raw);
    } catch (e) {
      console.warn('[sendLearningLog] currentStudent 파싱 실패', e);
  }

    if (!stu) {
      console.warn('[sendLearningLog] 학생 정보 없음 → 로그 전송 스킵');
      return;
  }

    // ✅ gradeQuiz 에서 저장해 둔 레이더 점수 꺼내기
    const radar =
      (window.reportState && window.reportState.radarScores)
      ? window.reportState.radarScores
      : null;

    const payload = {
      grade:  stu.grade  || '',
      name:   stu.name   || '',
      school: stu.school || '',
      series: 'BRAIN업',      // 필요하면 '정조편' 등으로 바꿔도 됨
      unit:   unit,
      radar:  radar,       // ✅ 여기 추가!
      completed: true      // ✅ 학습 완료 표시
    };

    console.log('[sendLearningLog] payload =', payload);

    const res = await fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
  }
    console.log('[sendLearningLog] result =', data);
  } catch (e) {
    console.warn('sendLearningLog outer error', e);
}
};




/* ===== 로드 시 실행 + 버튼 타입 안전패치 ===== */
document.addEventListener('DOMContentLoaded', async () => {
  // ⚡ 1) 본문 내용 먼저 채우기 (서버 호출 대기 없이 즉시 표시)
  applyContentPack(window.CUR_UNIT);

  // 0) 🔄 서버에서 학습 완료 상태 동기화 (백그라운드 — 본문 렌더와 독립)
  if (typeof window.loadCompletionStatus === 'function') {
    loadCompletionStatus();
}

  // 2) 탭 이벤트 + 어휘 자동 렌더
  _bindTabEvents();
  if (location.hash.includes('어휘학습') || document.querySelector('#vocab-fill')) {
    renderVocabFill();
}

  // 3) 버튼 type=button 통일
  ['grade-btn','reset-btn','submit-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.type = 'button';
  });

  // 4) 제출하기 = 채점 + 해설 표시 (한 번만 등록)
  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      try {
        if (typeof window.gradeQuiz === 'function') {
          gradeQuiz();
      }
        const pack = window.CONTENTS[window.CUR_UNIT] || window.CONTENTS.a01;
        renderSolutions(pack);
        // ★ 학습 행동 데이터 전송
        if (typeof window.sendLearningBehavior === 'function') {
          window.sendLearningBehavior();
        }
      } catch (e) {
        console.warn('submit-btn handler error', e);
    }
    });
}

    // 🔶 창의활동 제출 버튼 → submitCreative 연결
  const creativeBtn = document.getElementById('creative-submit-btn');
  if (creativeBtn && typeof window.submitCreative === 'function') {
    creativeBtn.type = 'button';
    creativeBtn.addEventListener('click', () => {
      submitCreative();
    });
}


  // 5) 지난번 채점/입력 상태 복원 (✅ 학생별로 분리된 키 기준)
  if (typeof loadReadingState === 'function') {
    loadReadingState();
}

});
