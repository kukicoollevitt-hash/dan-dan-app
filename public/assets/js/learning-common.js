  /* =========================================================
     텍스트 선택(드래그) 차단 — 지문·어휘 콘텐츠 복사 방지
     - 전 단원 페이지 자동 적용
     - 예외: input / textarea / [contenteditable] (빈칸 쓰기, 창의활동 등)
     - 예외 학생: 화이트리스트 계정(초3 김윤슬 — 본사 테스트/QA용)
     - 정답체크·onclick·타이핑 등 학습 상호작용 무손상
     - 롤백 시 이 IIFE 통째로 삭제하면 즉시 원복
  ========================================================= */
  (function disableTextSelection() {
    // 🧪 화이트리스트: 본사 테스트/QA 계정은 드래그 허용 (콘텐츠 검수·복사 필요)
    try {
      const user = JSON.parse(sessionStorage.getItem('user') || '{}');
      const TEXT_SELECT_ALLOWED = [
        { grade: '초3', name: '김윤슬' }
      ];
      if (TEXT_SELECT_ALLOWED.some(t => t.grade === user.grade && t.name === user.name)) {
        return; // 드래그·선택 정상 허용
      }
    } catch (e) { /* sessionStorage 실패 시 무시하고 일반 차단 로직 진행 */ }

    const styleId = 'bmn-no-select-style';
    if (document.getElementById(styleId)) return; // 중복 주입 방지
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent =
      'body {' +
        '-webkit-user-select: none;' +
        '-moz-user-select: none;' +
        '-ms-user-select: none;' +
        'user-select: none;' +
      '}' +
      'input, textarea, [contenteditable], [contenteditable="true"] {' +
        '-webkit-user-select: text !important;' +
        '-moz-user-select: text !important;' +
        '-ms-user-select: text !important;' +
        'user-select: text !important;' +
      '}';
    (document.head || document.documentElement).appendChild(style);
  })();

  /* ✍️ 서술형(5번) 입력칸은 항상 왼쪽 위부터 — 일부 단원(생물 온·핏·딥) HTML에
     빈칸용 가운데 정렬이 .answer-box textarea에 섞여 있어 공용으로 교정 */
  (function () {
    const style = document.createElement('style');
    style.id = 'bmn-essay-align-style';
    style.textContent = '.answer-box textarea, textarea#q5 { text-align: left !important; }';
    (document.head || document.documentElement).appendChild(style);
  })();

  /* =========================================================
     📖 본문학습 지문/문제 독립 스크롤 (모의고사와 동일 UX)
     - 대상: .learning-layout(#tab-reading) — 전 문해단원 공통 구조 (지문 58% / 문제 42%)
     - 901px 초과 화면에서만 발동 (900px 이하는 기존 세로 스택 유지 → 모바일 무영향)
     - 롤백: READING_SPLIT_ON = false 로 바꾸면 배포 즉시 전체 원복 (이 파일은 no-cache 서빙)
     - PDF 캡처 대비: window.__lcReadingSplitPause()/Resume() 제공 —
       html2canvas 등으로 #capture-reading 캡처 시 반드시 Pause 후 캡처, 끝나면 Resume
       (현재 PDF 저장은 전역 비활성 상태지만 재활성화 시 필수)
  ========================================================= */
  (function readingSplitScroll() {
    var READING_SPLIT_ON = true;   // ⛔ 문제 시 false → 즉시 전체 원복
    if (!READING_SPLIT_ON) return;

    var STYLE_ID = 'lc-reading-split-style';
    var CLS = 'lc-split-reading';
    var MIN_W = 901;      // 이 폭 초과에서만 분할 스크롤 (단원 CSS의 세로 스택 기준과 동일)
    var MIN_H = 480;      // 화면이 너무 낮으면 발동 안 함 (칸이 지나치게 좁아지는 것 방지)

    function injectStyle() {
      if (document.getElementById(STYLE_ID)) return;
      var st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent =
        /* 페이지 자체 스크롤 대신 각 칸이 스크롤 */
        'html.' + CLS + ' #tab-reading .learning-layout{' +
          'height:calc(100vh - var(--lc-split-top,120px));' +
          'overflow:hidden;align-items:stretch;}' +
        'html.' + CLS + ' #tab-reading .left-passage,' +
        'html.' + CLS + ' #tab-reading .right-quiz{' +
          'overflow-y:auto;height:100%;min-height:0;' +
          'overscroll-behavior:contain;-webkit-overflow-scrolling:touch;' +
          'scrollbar-width:thin;}' +
        /* 스크롤바 시인성 (웹킷) */
        'html.' + CLS + ' #tab-reading .left-passage::-webkit-scrollbar,' +
        'html.' + CLS + ' #tab-reading .right-quiz::-webkit-scrollbar{width:8px;}' +
        'html.' + CLS + ' #tab-reading .left-passage::-webkit-scrollbar-thumb,' +
        'html.' + CLS + ' #tab-reading .right-quiz::-webkit-scrollbar-thumb{' +
          'background:rgba(120,120,120,.45);border-radius:8px;}' +
        'html.' + CLS + ' #tab-reading .right-quiz{padding-bottom:60px;}' +
        /* 채점·제출 버튼: 공용 CSS가 absolute bottom:18px(전체 컬럼 기준)인데, 분할 모드에선
           .right-quiz가 화면높이 칸이 되어 버튼이 콘텐츠 위에 떠서 스크롤과 함께 움직임 →
           일반 흐름으로 되돌려 문제 맨 아래(Q5 다음)에 위치시킴 */
        'html.' + CLS + ' #tab-reading .right-quiz .grade-area{' +
          'position:static;width:auto;margin-top:24px;justify-content:flex-end;}';
      (document.head || document.documentElement).appendChild(st);
    }

    function layoutEl() {
      var tab = document.getElementById('tab-reading');
      return tab ? tab.querySelector('.learning-layout') : null;
    }

    var paused = false;
    function apply() {
      var el = layoutEl();
      var root = document.documentElement;
      if (!el || paused || window.innerWidth < MIN_W || window.innerHeight < MIN_H) {
        root.classList.remove(CLS);
        return;
      }
      injectStyle();
      /* 🔒 재레이아웃(분할 클래스 off/on) 중 각 칸의 스크롤 위치 보존.
         안 하면 .right-quiz가 흐름→스크롤칸으로 토글되며 scrollTop이 0으로 리셋되어
         "서술형 작성 중 문제1번으로 화면이동"(태블릿 키보드 resize 유발)이 발생. */
      var lp = el.querySelector('.left-passage'), rq = el.querySelector('.right-quiz');
      var lpTop = lp ? lp.scrollTop : 0, rqTop = rq ? rq.scrollTop : 0;
      /* 레이아웃 상단의 문서 기준 위치 → 뷰포트에 딱 맞는 높이 계산 */
      root.classList.remove(CLS);            // 원래 흐름 기준으로 측정
      var top = el.getBoundingClientRect().top + window.scrollY;
      root.style.setProperty('--lc-split-top', Math.max(0, Math.round(top)) + 'px');
      root.classList.add(CLS);
      if (lp) lp.scrollTop = lpTop;          // 스크롤 복원 (문제칸이 문제1로 튀지 않게)
      if (rq) rq.scrollTop = rqTop;
      window.scrollTo(0, 0);                 // 페이지 스크롤은 0 고정 (칸 스크롤만 사용)
    }

    /* PDF/이미지 캡처용 일시정지 API — 캡처 전 Pause, 끝나면 Resume */
    window.__lcReadingSplitPause = function () { paused = true; document.documentElement.classList.remove(CLS); };
    window.__lcReadingSplitResume = function () { paused = false; apply(); };

    var t = null;
    function onResize() {
      /* ✍️ 입력 중(서술형 textarea·빈칸 input 등)에는 재레이아웃 건너뜀 — 태블릿 가상키보드가
         resize를 유발해 문제칸이 문제1로 튀거나 분할이 해제되는 현상 방지.
         입력을 끝내고 포커스가 빠지면 다음 resize/탭복귀에서 자연히 재적용됨. */
      var ae = document.activeElement;
      if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' || ae.isContentEditable)) return;
      clearTimeout(t); t = setTimeout(apply, 150);
    }

    function init() {
      if (!layoutEl()) return;               // 본문학습 구조 없는 페이지는 무시
      apply();
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);
      // 다른 탭에 있다가 본문학습 탭으로 돌아올 때 재적용 (페이지 스크롤 0 복귀 포함)
      document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('.tab-btn[data-tab="reading"]') : null;
        if (btn) setTimeout(apply, 50);
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* =========================================================
     아이패드 핀치 줌 방지 (화면 깨짐 방지)
  ========================================================= */
  (function disablePinchZoom() {
    // viewport meta 태그로 줌 방지
    let viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.name = 'viewport';
      document.head.appendChild(viewport);
    }
    viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';

    // 터치 제스처로 줌 방지
    document.addEventListener('gesturestart', function(e) {
      e.preventDefault();
    }, { passive: false });

    document.addEventListener('gesturechange', function(e) {
      e.preventDefault();
    }, { passive: false });

    document.addEventListener('gestureend', function(e) {
      e.preventDefault();
    }, { passive: false });
  })();

  /* =========================================================
     localStorage 용량 관리 - 자동 정리 (QuotaExceededError 방지)
  ========================================================= */
  (function cleanupLocalStorage() {
    try {
      // 전체 사용량 계산
      let total = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length * 2;
        }
      }
      const totalMB = total / 1024 / 1024;

      // 3MB 이상이면 dan-progress 중 큰 항목 정리
      if (totalMB > 3) {
        console.log('[localStorage] 용량 초과 감지:', totalMB.toFixed(2), 'MB - 자동 정리 시작');
        const keys = Object.keys(localStorage);
        let cleaned = 0;

        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          if (key.startsWith('dan-progress:')) {
            const size = localStorage[key].length * 2;
            // 5KB 이상인 dan-progress 항목 삭제 (서버에서 다시 불러옴)
            if (size > 5000) {
              localStorage.removeItem(key);
              cleaned++;
            }
          }
        }

        if (cleaned > 0) {
          console.log('[localStorage] 자동 정리 완료:', cleaned, '개 삭제');
        }
      }
    } catch (e) {
      console.warn('[localStorage] 정리 중 오류:', e.message);
    }
  })();

  /* =========================================================
     단원 자동 인식 (강화) - 다양한 과목 지원
     지원 과목: 사회분야(geo, soc, law, pol), 과학분야(bio, physics, chem, earth),
               한국문학(modern, classic), 세계문학(world1, world2), 인물(people1, people2)
     우선순위: ?unit=XXX_NN → 파일명 XXX_NN.html → 제목 숫자
  ========================================================= */
  (function () {
    const qs = new URLSearchParams(location.search).get('unit');
    let unit = null;

    // 지원하는 과목 코드들 (fit_ 시리즈, on_ 시리즈, deep_ 시리즈, 기본 시리즈 모두 포함)
    // fit_, on_, deep_ 접두사가 있으면 먼저 매칭
    const subjectPattern = /((?:fit_|on_|deep_)?(?:geo|soc|law|pol|bio|physics|chem|earth|eco|hist|ethics|modern|classic|world1|world2|people1|people2))[_-]?(\d{1,2})/;

    if (qs) {
      const m = qs.toLowerCase().match(subjectPattern);
      if (m) unit = `${m[1]}_${m[2].padStart(2,'0')}`;
    }

    if (!unit) {
      const m2 = location.pathname.toLowerCase().match(new RegExp(subjectPattern.source + '\\.html'));
      if (m2) unit = `${m2[1]}_${m2[2].padStart(2,'0')}`;
    }

    if (!unit && document.title) {
      const m3 = document.title.match(/(\d{1,2})/);
      if (m3) unit = `geo_${m3[1].padStart(2,'0')}`;
    }

    window.CUR_UNIT = unit || 'geo_01';
    console.log('[study page] CUR_UNIT =', window.CUR_UNIT);
  })();

  /* =========================================================
     PAGE_KEY 자동 생성 (단원 번호 기반) - 다양한 과목/분야 지원
     fit_, on_, deep_ 접두사 지원
  ========================================================= */
  (function () {
    const cur = (window.CUR_UNIT || 'geo_01');
    // fit_chem_01, on_bio_02, deep_physics_03 등 접두사 포함 패턴 지원
    const m = cur.match(/((?:fit_|on_|deep_)?)(bio|physics|chem|earth|geo|soc|law|pol|eco|hist|ethics|modern|classic|world1|world2|people1|people2)_(\d{1,2})/);
    const prefix = m ? m[1] : '';
    const baseSubject = m ? m[2] : 'geo';
    const no = m ? m[3].padStart(2,'0') : '01';
    const subject = prefix + baseSubject; // fit_chem, on_bio 등

    // 기본 과목에 따라 분야(area) 결정
    let area = 'social'; // 기본값
    if (['bio', 'physics', 'chem', 'earth'].includes(baseSubject)) {
      area = 'science';
    } else if (['modern', 'classic'].includes(baseSubject)) {
      area = 'korlit';
    } else if (['world1', 'world2'].includes(baseSubject)) {
      area = 'worldlit';
    } else if (['people1', 'people2'].includes(baseSubject)) {
      area = 'person';
    }

    window.PAGE_KEY = `BRAINUP_${area}_${subject}_${no}`;
    console.log('[study page] PAGE_KEY =', window.PAGE_KEY);
  })();

    // 🔁 공통 키 만드는 함수
    function buildStudentKey(stu) {
      const cleanName = (stu.name || '').trim();
      const cleanGrade = (stu.grade || '').trim().replace('학년', ''); // "학년" 제거
      // 학습실과 동일한 형식 사용: {grade}학년_{name}
      return `${cleanGrade}학년_${cleanName}`;
    }

    // 🔁 현재 학생 가져오기 (로그인에서 저장해둔 거)
    // iframe 내부에서도 부모 창의 localStorage에 접근 시도
    function getCurrentStudent() {
      let saved = null;

      // 1) 먼저 현재 창의 localStorage 확인
      saved = localStorage.getItem('currentStudent');

      // 2) 없으면 부모 창의 localStorage 시도 (iframe인 경우)
      if (!saved && window.parent && window.parent !== window) {
        try {
          saved = window.parent.localStorage.getItem('currentStudent');
          console.log('[getCurrentStudent] 부모 창에서 학생 정보 가져옴');
        } catch (e) {
          console.log('[getCurrentStudent] 부모 창 localStorage 접근 실패:', e.message);
        }
      }

      if (!saved) return null;
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }

    /* =========================================================
       🔒 선생님 모드(view-as) 학습 저장 차단 — 2026-11-04
       - 관리자가 학생 목록에서 클릭해 들어온 view-as에서 학습하면 학생 기록이 오염/카운팅 부풀려지는 문제 방지.
       - 발동 조건(둘 다): sessionStorage.brainAdminViewAs==='1' AND 서버 /api/admin/info 가 관리자 세션 확인.
         → 진짜 학생(관리자 세션 없음)은 절대 안 걸림. 불확실하면 저장 허용(fail-open).
       - 예외: 테스트 계정(초3 김윤슬) view-as는 허용 — admin→브레인문해원_테스트→김윤슬 시연 보존.
       - ⚠️ 롤백: 아래 VIEW_AS_SAVE_BLOCK 를 false 로 바꾸면 즉시 전체 비활성(저장 원래대로).
    ========================================================= */
    const VIEW_AS_SAVE_BLOCK = true;
    const VIEW_AS_SAVE_WHITELIST = [{ grade: '초3', name: '김윤슬' }];
    let _viewAsAdminCache = null; // null=미확인 캐시
    async function isViewAsSaveBlocked() {
      if (!VIEW_AS_SAVE_BLOCK) return false;
      try {
        const stu = getCurrentStudent();
        if (stu && VIEW_AS_SAVE_WHITELIST.some(w => w.grade === stu.grade && w.name === stu.name)) return false; // 테스트 계정 시연 허용
        if (sessionStorage.getItem('brainAdminViewAs') !== '1') return false; // view-as 아님 → 저장 허용
        if (_viewAsAdminCache === null) {
          const r = await fetch('/api/admin/info');
          _viewAsAdminCache = (r.ok && ((await r.json()) || {}).success === true);
        }
        return _viewAsAdminCache === true;
      } catch (e) { return false; } // 불확실하면 저장 허용(데이터 유실 방지)
    }
    window.isViewAsSaveBlocked = isViewAsSaveBlocked;

    // ★ 서버에 단원별 학습 진행 저장
    async function saveUnitProgressToServer(data) {
      if (await isViewAsSaveBlocked()) { console.log('🔒 선생님 모드(view-as) — 단원 진행 저장 건너뜀'); return; }
      const stu = getCurrentStudent();
      if (!stu) {
        console.log('[saveUnitProgressToServer] 학생 정보 없음, 저장 건너뜀');
        return;
      }
      const unit = window.CUR_UNIT || 'geo_01';
      try {
        const res = await fetch('/api/unit-progress/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            grade: stu.grade,
            name: stu.name,
            unit: unit,
            data: data
          })
        });
        const result = await res.json();
        if (result.success) {
          console.log(`[saveUnitProgressToServer] ${unit} 서버 저장 완료`);
        } else {
          console.error('[saveUnitProgressToServer] 저장 실패:', result.message);
        }

        // 🇰🇷 BRAIN한국사(kh_*, khadv_*) · 🌍 BRAIN세계사(a/m/c NN) — 어휘/창의를 전용 KhSubmission에도 저장
        if (typeof unit === 'string' && (unit.startsWith('kh_') || unit.startsWith('khadv_') || /^[amc]\d{2}$/.test(unit))) {
          // 어휘
          if (data && data.vocabState) {
            const vs = data.vocabState;
            const answers = Array.isArray(vs.vocabData)
              ? vs.vocabData.map(d => (d && typeof d.value === 'string') ? d.value : '')
              : [];
            fetch('/api/kh/save-vocab', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                grade: stu.grade,
                name: stu.name,
                phone: stu.phone || '',
                unit,
                answers,
                score: typeof vs.correctCount === 'number' ? vs.correctCount : null,
                total: typeof vs.totalCount === 'number' ? vs.totalCount : null
              })
            }).then(r => r.json()).then(d => console.log(`[한국사] ${unit} 어휘학습 저장:`, d.ok ? 'OK' : d.message))
              .catch(e => console.warn('[한국사] save-vocab(kh-direct) 실패:', e));
          }
          // 창의
          if (data && data.creativeState) {
            const cs = data.creativeState;
            if (cs.text && cs.isSubmitted) {
              fetch('/api/kh/save-creative', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  grade: stu.grade,
                  name: stu.name,
                  phone: stu.phone || '',
                  unit,
                  question: cs.topic || '',
                  answer: cs.text
                })
              }).then(r => r.json()).then(d => console.log(`[한국사] ${unit} 창의활동 저장:`, d.ok ? 'OK' : d.message))
                .catch(e => console.warn('[한국사] save-creative(kh-direct) 실패:', e));
            }
          }
        }
      } catch (err) {
        console.error('[saveUnitProgressToServer] 네트워크 오류:', err);
      }
    }

    // ★ 전역으로 노출 (HTML 페이지에서 접근 가능하도록)
    window.saveUnitProgressToServer = saveUnitProgressToServer;

    // ★ 서버에 학습 로그 전송 (별표 표시용 - /api/log)
    async function sendLearningLog() {
      if (await isViewAsSaveBlocked()) { console.log('🔒 선생님 모드(view-as) — 학습 로그 전송 건너뜀'); return; }
      const stu = getCurrentStudent();
      if (!stu) {
        console.log('[sendLearningLog] 학생 정보 없음, 전송 건너뜀');
        return;
      }
      const unit = window.CUR_UNIT || 'geo_01';
      const rs = window.reportState || (typeof reportState !== 'undefined' ? reportState : null);

      if (!rs) {
        console.log('[sendLearningLog] reportState 없음, 전송 건너뜀');
        return;
      }

      // 🔥 디버깅: reportState 전체 값 출력
      console.log('[sendLearningLog] 🔍 reportState 전체:', JSON.stringify(rs));
      console.log('[sendLearningLog] 🔍 q1ok:', rs.q1ok, 'q2ok:', rs.q2ok, 'q3ok:', rs.q3ok, 'q4ok:', rs.q4ok, 'q5ok:', rs.q5ok);

      // 레이더 점수 계산
      const lexicalRatio = (typeof rs.vocabScoreRatio === 'number') ? rs.vocabScoreRatio : 0;
      const lexicalScore = Math.round(lexicalRatio * 10);

      const radar = {
        literal: rs.q1ok ? 10 : 6,
        structural: rs.q2ok ? 10 : 6,
        lexical: rs.q3ok ? 10 : lexicalScore,
        inferential: rs.q4ok ? 10 : 6,
        critical: rs.q5ok ? 10 : 6
      };

      // 🔥 디버깅: 전송할 radar 값 출력
      console.log('[sendLearningLog] 🔍 전송할 radar:', JSON.stringify(radar));

      // 🕐 독해시간 계산 (탁상시계에서 가져오기)
      const minuteInput = document.getElementById('minute-input');
      const secondInput = document.getElementById('second-input');
      let readingTimeSeconds = 0;
      if (minuteInput && secondInput) {
        const minutes = parseInt(minuteInput.value) || 0;
        const seconds = parseInt(secondInput.value) || 0;
        readingTimeSeconds = minutes * 60 + seconds;
      }
      console.log('[sendLearningLog] 🕐 독해시간:', readingTimeSeconds, '초');

      try {
        const res = await fetch('/api/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            grade: stu.grade,
            name: stu.name,
            phone: stu.phone || '',
            unit: unit,
            radar: radar,
            completed: true,
            readingTime: readingTimeSeconds
          })
        });
        const result = await res.json();

        // 🇰🇷 BRAIN한국사(kh_*) · 🌍 BRAIN세계사(a/m/c NN) 본문학습 — 전용 KhSubmission에도 저장
        if (typeof unit === 'string' && (unit.startsWith('kh_') || unit.startsWith('khadv_') || /^[amc]\d{2}$/.test(unit))) {
          try {
            await fetch('/api/kh/save-passage', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                grade: stu.grade,
                name: stu.name,
                phone: stu.phone || '',
                unit: unit,
                radar: radar,
                readingTime: readingTimeSeconds
              })
            });
            console.log(`[한국사] ${unit} 본문학습 저장 완료`);
          } catch (e) {
            console.warn('[한국사] save-passage 실패:', e);
          }
        }

        if (result.ok || result.success || result._id) {
          console.log(`[sendLearningLog] ${unit} 학습 로그 전송 완료`, radar);

          // 🔔 자동 로그아웃 타이머 활성화 (학습완료 플래그 설정)
          if (typeof window.setLearningCompleted === 'function') {
            window.setLearningCompleted();
            console.log('[sendLearningLog] 자동 로그아웃 타이머 활성화됨');
          }

          // 🐋 최초 학습 완료 시 고래 배지 축하 팝업 표시 및 localStorage 업데이트
          if (result.firstCompletion && result.badgesAwarded > 0) {
            console.log(`🐋 [sendLearningLog] 최초 학습 완료! 고래 배지 ${result.badgesAwarded}개 지급!`);

            // localStorage 업데이트 (기존 값에 추가)
            const totalCoinsKey = `whaleTotalCoins_${stu.grade}_${stu.name}`;
            const currentTotalCoins = parseInt(localStorage.getItem(totalCoinsKey) || '0');
            const newTotalCoins = currentTotalCoins + result.badgesAwarded;
            localStorage.setItem(totalCoinsKey, newTotalCoins.toString());
            console.log(`🐋 [sendLearningLog] localStorage 업데이트: ${currentTotalCoins} → ${newTotalCoins}`);

            // 부모 창(menu.html)에 배지 업데이트 메시지 전송
            if (window.parent && window.parent !== window) {
              window.parent.postMessage({
                type: 'WHALE_BADGE_AWARDED',
                badgesAwarded: result.badgesAwarded,
                newTotal: newTotalCoins
              }, window.location.origin);
            }

            // 축하 팝업 표시
            showWhaleBadgePopup(result.badgesAwarded, newTotalCoins);
          }

          // 🔥 부모 창(menu.html)에 캐시 무효화 메시지 전송
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'INVALIDATE_CACHE' }, window.location.origin);
            console.log('[sendLearningLog] 부모 창에 캐시 무효화 메시지 전송');
          }
        } else {
          console.error('[sendLearningLog] 전송 실패:', result);
        }
      } catch (err) {
        console.error('[sendLearningLog] 네트워크 오류:', err);
      }
    }

    // ★ 전역으로 노출
    window.sendLearningLog = sendLearningLog;

    // ===== 학습 행동 데이터 추적 (오답 카운트) =====
    // 전역 변수: 중심문단 퀴즈 오답 카운트
    window.paragraphQuizErrorCounts = {};  // { 문단번호: 오답횟수 }
    // 전역 변수: 오른쪽 5문제 오답 카운트 (다시풀기 포함 누적)
    window.problemErrorCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    // 전역 변수: 문단별 읽기 시간 (첫 문장 클릭 ~ 중심내용 정답까지, 오답 재독 시 누적)
    window.paragraphReadTimes = {};     // { 문단번호: 누적 ms }
    window.paragraphReadStartTs = {};   // { 문단번호: 시작 timestamp(ms) | null }
    // 문단 첫 문장 클릭 시 호출 — 이미 진행 중이면(일시정지 아님) 무시
    function recordParagraphReadStart(paragraphNo) {
      if (!window.paragraphReadStartTs[paragraphNo]) {
        window.paragraphReadStartTs[paragraphNo] = Date.now();
      }
    }
    // 중심내용 정답/오답 시 호출 — 진행 중이던 시간을 누적하고 일시정지(오답이면 재독 때 다시 시작해 누적)
    function recordParagraphReadEnd(paragraphNo /*, correct */) {
      const st = window.paragraphReadStartTs[paragraphNo];
      if (st) {
        window.paragraphReadTimes[paragraphNo] = (window.paragraphReadTimes[paragraphNo] || 0) + (Date.now() - st);
        window.paragraphReadStartTs[paragraphNo] = null;
      }
    }
    function resetParagraphReadTimes() {
      window.paragraphReadTimes = {};
      window.paragraphReadStartTs = {};
    }
    window.recordParagraphReadStart = recordParagraphReadStart;
    window.recordParagraphReadEnd = recordParagraphReadEnd;
    window.resetParagraphReadTimes = resetParagraphReadTimes;

    // ===== AI 추천과제 여부 확인 및 본문학습 초기화 =====
    (function checkAndResetForAITask() {
      const urlParams = new URLSearchParams(window.location.search);
      const isAITask = urlParams.get('isAI') === 'true';

      if (isAITask) {
        console.log('[AI추천과제] 본문학습 상태 초기화 시작...');

        // 1. 오답 카운터 초기화
        window.paragraphQuizErrorCounts = {};
        window.problemErrorCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        window.paragraphReadTimes = {};
        window.paragraphReadStartTs = {};
        console.log('[AI추천과제] 오답 카운터 초기화 완료');

        // 2. 전역 플래그 설정 (다른 곳에서 참조용)
        window.isAITaskMode = true;

        // 3. ★★★ localStorage 즉시 삭제 (다른 코드보다 먼저 실행) ★★★
        // URL에서 단원 ID 추출 (예: on_geo_03.html -> on_geo_03)
        const pathMatch = window.location.pathname.match(/\/([^\/]+)\.html/);
        if (pathMatch) {
          const unitFromPath = pathMatch[1];

          // 해당 단원과 관련된 모든 localStorage 키 삭제 (이름 포함된 키도 삭제)
          // 키 종류: passage_read_, passage_time_, paragraph_completed_,
          //         dan-reading-state:, dan-progress:, creative-state:
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.includes(unitFromPath)) {
              keysToRemove.push(key);
            }
          }
          keysToRemove.forEach(key => {
            localStorage.removeItem(key);
            console.log('[AI추천과제] localStorage 삭제:', key);
          });
          console.log('[AI추천과제] 총', keysToRemove.length, '개 localStorage 키 삭제');
        }

        // 4. DOM 로드 후 추가 초기화 (탁상시계, DOM 하이라이트 제거)
        document.addEventListener('DOMContentLoaded', function() {
          // 독해 시간(탁상시계) 초기화
          const minuteInput = document.getElementById('minute-input');
          const secondInput = document.getElementById('second-input');
          if (minuteInput) minuteInput.value = '00';
          if (secondInput) secondInput.value = '00';
          console.log('[AI추천과제] 독해 시간 UI 초기화 완료');

          // DOM에서 하이라이트 클래스 제거
          setTimeout(() => {
            document.querySelectorAll('.passage-text .sentence.read').forEach(el => {
              el.classList.remove('read');
            });
            document.querySelectorAll('.passage-text .sentence.selected').forEach(el => {
              el.classList.remove('selected');
            });
            // 완독 팝업 숨기기
            const completionToast = document.querySelector('.complete-toast');
            if (completionToast) {
              completionToast.style.display = 'none';
            }
            console.log('[AI추천과제] 지문 하이라이트 DOM 초기화 완료');
          }, 100);
        });

        console.log('[AI추천과제] 본문학습 초기화 설정 완료');
      }
    })();

    // 중심문단 퀴즈 오답 기록 함수
    function recordParagraphQuizError(paragraphNo) {
      if (!window.paragraphQuizErrorCounts[paragraphNo]) {
        window.paragraphQuizErrorCounts[paragraphNo] = 0;
      }
      window.paragraphQuizErrorCounts[paragraphNo]++;
      console.log(`[학습행동] 문단 ${paragraphNo} 오답 기록 - 현재: ${window.paragraphQuizErrorCounts[paragraphNo]}회`);
    }

    // 오른쪽 5문제 오답 기록 함수 (문제번호: 1~5)
    function recordProblemError(problemNo) {
      if (problemNo >= 1 && problemNo <= 5) {
        window.problemErrorCounts[problemNo]++;
        console.log(`[학습행동] 문제 ${problemNo}번 오답 기록 - 현재: ${window.problemErrorCounts[problemNo]}회`);
      }
    }

    // 학습 행동 데이터 서버 저장 함수
    async function sendLearningBehavior() {
      if (await isViewAsSaveBlocked()) { console.log('🔒 선생님 모드(view-as) — 학습 행동 저장 건너뜀'); return; }
      const stu = getCurrentStudent();
      if (!stu) {
        console.log('[sendLearningBehavior] 학생 정보 없음, 전송 건너뜀');
        return;
      }

      const unit = window.CUR_UNIT || 'geo_01';

      // 단원 제목 가져오기 (CONTENTS에서)
      let unitTitle = unit;
      if (window.CONTENTS && window.CONTENTS[unit] && window.CONTENTS[unit].title) {
        unitTitle = window.CONTENTS[unit].title;
      }

      // 독해시간 계산
      const minuteInput = document.getElementById('minute-input');
      const secondInput = document.getElementById('second-input');
      let readingTimeSeconds = 0;
      if (minuteInput && secondInput) {
        const minutes = parseInt(minuteInput.value) || 0;
        const seconds = parseInt(secondInput.value) || 0;
        readingTimeSeconds = minutes * 60 + seconds;
      }

      // 중심문단 오답 데이터 정리
      const paragraphDetails = [];
      let paragraphTotal = 0;
      for (const [pNo, count] of Object.entries(window.paragraphQuizErrorCounts)) {
        if (count > 0) {
          paragraphDetails.push({ paragraphNo: parseInt(pNo), errorCount: count });
          paragraphTotal += count;
        }
      }

      // 문제 오답 데이터 정리
      const problemDetails = [];
      let problemTotal = 0;
      for (let i = 1; i <= 5; i++) {
        const count = window.problemErrorCounts[i] || 0;
        if (count > 0) {
          problemDetails.push({ problemNo: i, errorCount: count });
          problemTotal += count;
        }
      }

      // 문단별 읽기 시간 정리 (ms → 초 반올림)
      const readTimeDetails = [];
      let readTimeTotal = 0;
      for (const [pNo, ms] of Object.entries(window.paragraphReadTimes || {})) {
        if (ms > 0) {
          const sec = Math.round(ms / 1000);
          readTimeDetails.push({ paragraphNo: parseInt(pNo), seconds: sec });
          readTimeTotal += sec;
        }
      }
      readTimeDetails.sort((a, b) => a.paragraphNo - b.paragraphNo);

      // 데이터가 없으면 저장하지 않음
      if (paragraphTotal === 0 && problemTotal === 0 && readingTimeSeconds === 0 && readTimeDetails.length === 0) {
        console.log('[sendLearningBehavior] 저장할 데이터 없음, 전송 건너뜀');
        return;
      }

      const behaviorData = {
        grade: stu.grade,
        name: stu.name,
        unit: unit,
        unitTitle: unitTitle,
        readingTime: readingTimeSeconds,
        paragraphQuizErrors: {
          total: paragraphTotal,
          details: paragraphDetails
        },
        problemErrors: {
          total: problemTotal,
          details: problemDetails
        },
        paragraphReadTimes: {
          total: readTimeTotal,
          details: readTimeDetails
        }
      };

      console.log('[sendLearningBehavior] 전송할 데이터:', behaviorData);

      try {
        const res = await fetch('/api/learning-behavior/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(behaviorData)
        });
        const result = await res.json();
        if (result.ok) {
          console.log('[sendLearningBehavior] 학습 행동 데이터 저장 완료:', result._id);
        } else {
          console.error('[sendLearningBehavior] 저장 실패:', result.message);
        }
      } catch (err) {
        console.error('[sendLearningBehavior] 네트워크 오류:', err);
      }
    }

    // ★ 전역으로 노출
    window.recordParagraphQuizError = recordParagraphQuizError;
    window.recordProblemError = recordProblemError;
    window.sendLearningBehavior = sendLearningBehavior;

    // 🐋 고래 배지 획득 축하 팝업 함수
    function showWhaleBadgePopup(badgesAwarded, newTotal) {
      // 기존 팝업이 있으면 제거
      const existingPopup = document.getElementById('whaleBadgePopup');
      if (existingPopup) existingPopup.remove();

      const popup = document.createElement('div');
      popup.id = 'whaleBadgePopup';
      popup.innerHTML = `
        <div class="whale-popup-overlay">
          <div class="whale-popup-box">
            <div class="whale-popup-emoji">🐋</div>
            <div class="whale-popup-title">축하합니다!</div>
            <div class="whale-popup-msg">
              <strong>최초 학습 완료 보상</strong>으로<br>
              고래 배지 <span class="badge-count">+${badgesAwarded}개</span>를 받았어요!
            </div>
            <div class="whale-popup-total">
              현재 보유: <strong>${newTotal}개</strong>
            </div>
            <button type="button" class="whale-popup-btn" onclick="this.closest('.whale-popup-overlay').remove()">확인</button>
          </div>
        </div>
        <style>
          .whale-popup-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            animation: fadeIn 0.3s ease;
          }
          .whale-popup-box {
            background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
            border-radius: 20px;
            padding: 30px 40px;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            animation: popIn 0.4s ease;
            max-width: 320px;
          }
          .whale-popup-emoji {
            font-size: 60px;
            margin-bottom: 10px;
            animation: bounce 0.6s ease infinite alternate;
          }
          .whale-popup-title {
            font-size: 24px;
            font-weight: 700;
            color: #1565c0;
            margin-bottom: 10px;
          }
          .whale-popup-msg {
            font-size: 15px;
            color: #333;
            line-height: 1.6;
            margin-bottom: 10px;
          }
          .whale-popup-msg .badge-count {
            color: #1565c0;
            font-size: 20px;
            font-weight: 700;
          }
          .whale-popup-total {
            font-size: 14px;
            color: #666;
            margin-bottom: 20px;
          }
          .whale-popup-btn {
            background: linear-gradient(135deg, #1976d2, #1565c0);
            color: #fff;
            border: none;
            padding: 12px 40px;
            border-radius: 25px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
          }
          .whale-popup-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(21, 101, 192, 0.4);
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes popIn {
            from { transform: scale(0.8); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
          @keyframes bounce {
            from { transform: translateY(0); }
            to { transform: translateY(-10px); }
          }
        </style>
      `;
      document.body.appendChild(popup);

      // 5초 후 자동 닫기
      setTimeout(() => {
        const el = document.getElementById('whaleBadgePopup');
        if (el) el.remove();
      }, 5000);
    }

    // ★ 서버에서 단원별 학습 진행 불러오기
    async function loadUnitProgressFromServer() {
      const stu = getCurrentStudent();
      if (!stu) {
        console.log('[loadUnitProgressFromServer] 학생 정보 없음');
        return null;
      }
      const unit = window.CUR_UNIT || 'geo_01';
      console.log('[loadUnitProgressFromServer] 요청 unit:', unit);  // ✅ 디버그 로그 추가
      try {
        const res = await fetch(`/api/unit-progress/load?grade=${encodeURIComponent(stu.grade)}&name=${encodeURIComponent(stu.name)}&unit=${encodeURIComponent(unit)}`);
        const result = await res.json();
        if (result.success && result.data) {
          console.log(`[loadUnitProgressFromServer] ${unit} 서버 데이터 로드 완료`);
          return result.data;
        }
        return null;
      } catch (err) {
        console.error('[loadUnitProgressFromServer] 네트워크 오류:', err);
        return null;
      }
    }

    // 🔁 본문학습 라디오 선택 비파괴 재적용 (느린 기기의 렌더↔복원 레이스 대비)
    //  - 현재 아무것도 체크 안 된 문항만 채움 → 사용자 선택/이미 복원된 선택은 절대 덮지 않음
    //  - 라디오 .checked만 설정(멱등). 채점 HTML·레이더 등은 건드리지 않음
    //  - 서술형(q3_1/q4_1/q5 textarea) 문항은 라디오 재적용 제외
    function reapplyReadingRadios(inputs) {
      if (!inputs) return;
      ['q1', 'q2', 'q3', 'q4', 'q5'].forEach(q => {
        const val = inputs[q];
        if (val === undefined || val === null || val === '') return;
        if (q === 'q3' && inputs.q3_1) return;                 // q3 서술형이면 제외
        if (q === 'q4' && inputs.q4_1) return;                 // q4 서술형이면 제외
        if (q === 'q5' && document.getElementById('q5')) return; // q5 textarea면 제외
        if (document.querySelector(`input[name="${q}"]:checked`)) return; // 이미 선택 있으면 보존
        const radio = document.querySelector(`input[name="${q}"][value="${val}"]`);
        if (radio) radio.checked = true;
      });
    }

    // ★ 서버 데이터로 본문학습 상태 복원
    function restoreReadingStateFromServer(data) {
      // reportState 구조인 경우 내부 데이터 추출
      if (data && data.reportState) {
        data = data.reportState;
        console.log('[restoreReadingStateFromServer] reportState 구조 감지, 내부 데이터 사용:', data);
      }

      // inputs 객체가 있으면 사용, 없으면 data 자체를 inputs로 사용 (readingState의 flat 구조 지원)
      let inputs = data.inputs;
      if (!inputs && data && (data.q1 !== undefined || data.q3_1 !== undefined)) {
        // readingState가 flat 구조인 경우 (q1, q2, q3_1 등이 직접 있음)
        inputs = data;
        console.log('[restoreReadingStateFromServer] flat 구조 감지, data를 inputs로 사용');
      }

      if (!inputs) {
        console.log('[restoreReadingStateFromServer] 복원할 입력 데이터 없음, data:', data);
        return;
      }
      console.log('[restoreReadingStateFromServer] 입력값 복원 시작:', inputs);

      // 🔁 비파괴 재적용 예약 — 느린 기기(센터 태블릿 등)에서 퀴즈가 복원보다 늦게 렌더되어
      //    선택이 유실되는 레이스 대비. 비어있는 문항만 채워 기존/사용자 선택은 보존.
      try {
        window._readingRestoreInputs = inputs;
        if (!window._readingReapplyBound) {
          window._readingReapplyBound = true;
          const _reapply = () => reapplyReadingRadios(window._readingRestoreInputs);
          window.addEventListener('load', _reapply);
          setTimeout(_reapply, 300);
          setTimeout(_reapply, 800);
          setTimeout(_reapply, 1500);
        }
      } catch (e) { console.warn('[restoreReadingStateFromServer] 재적용 예약 실패:', e); }

      // 1번, 2번 - 라디오 버튼 복원
      if (inputs.q1) {
        const q1Radio = document.querySelector(`input[name="q1"][value="${inputs.q1}"]`);
        if (q1Radio) q1Radio.checked = true;
      }
      if (inputs.q2) {
        const q2Radio = document.querySelector(`input[name="q2"][value="${inputs.q2}"]`);
        if (q2Radio) q2Radio.checked = true;
      }

      // 3번, 4번 - 라디오 버튼 복원 (fit_ 시리즈 객관식)
      if (inputs.q3 && !inputs.q3_1) {
        const q3Radio = document.querySelector(`input[name="q3"][value="${inputs.q3}"]`);
        if (q3Radio) q3Radio.checked = true;
      }
      if (inputs.q4 && !inputs.q4_1) {
        const q4Radio = document.querySelector(`input[name="q4"][value="${inputs.q4}"]`);
        if (q4Radio) q4Radio.checked = true;
      }
      // 5번 - 라디오 버튼 복원 (한국사 kh_ 시리즈: q5 객관식)
      // inputs.q5가 숫자 문자열이면서 textarea(#q5)가 없으면 라디오로 판단
      if (inputs.q5) {
        const q5Textarea = document.getElementById('q5');
        const q5IsRadioOnly = !q5Textarea && /^[1-9]$/.test(String(inputs.q5));
        if (q5IsRadioOnly) {
          const q5Radio = document.querySelector(`input[name="q5"][value="${inputs.q5}"]`);
          if (q5Radio) q5Radio.checked = true;
        }
      }

      // 3번, 4번 - 텍스트 입력 복원 (q3_1 또는 q3-1 형식 모두 지원)
      const q3_1 = document.getElementById("q3-1");
      const q3_2 = document.getElementById("q3-2");
      const q4_1 = document.getElementById("q4-1");
      const q4_2 = document.getElementById("q4-2");
      const q5 = document.getElementById("q5");

      if (q3_1 && (inputs.q3_1 || inputs['q3-1'])) q3_1.value = inputs.q3_1 || inputs['q3-1'];
      if (q3_2 && (inputs.q3_2 || inputs['q3-2'])) q3_2.value = inputs.q3_2 || inputs['q3-2'];
      if (q4_1 && (inputs.q4_1 || inputs['q4-1'])) q4_1.value = inputs.q4_1 || inputs['q4-1'];
      if (q4_2 && (inputs.q4_2 || inputs['q4-2'])) q4_2.value = inputs.q4_2 || inputs['q4-2'];
      if (q5 && inputs.q5) q5.value = inputs.q5;

      // 채점 결과 HTML 복원 (있는 경우)
      if (data.resultHTML) {
        const resultBox = document.getElementById("grade-result");
        if (resultBox) {
          resultBox.style.display = "block";
          resultBox.innerHTML = data.resultHTML;
        }
        // 채점 완료 상태로 버튼 표시 (3-버튼, 2-버튼 구조 모두 지원)
        const gradeBtn = document.getElementById("grade-btn");
        const resetBtn = document.getElementById("reset-btn");
        const submitBtn = document.getElementById("submit-btn");
        const saveProgressBtn = document.getElementById("save-progress-btn");

        // 3-버튼 구조
        if (gradeBtn) gradeBtn.style.display = "inline-block";
        if (submitBtn) submitBtn.style.display = "inline-block";

        // 2-버튼 구조: 채점 완료 시 save-progress-btn 숨기고 reset-btn 표시
        if (saveProgressBtn) saveProgressBtn.style.display = "none";
        if (resetBtn) resetBtn.style.display = "inline-block";
      }

      // ★ 채점 표시 (⭕✖) 복원
      // q1ok 등이 있으면 직접 표시, results 배열이 있으면 그것으로 표시, 없고 graded가 true면 자동 재채점
      const hasGradingData = data.q1ok !== undefined || data.q2ok !== undefined;
      const hasResultsArray = data.results && Array.isArray(data.results) && data.results.length > 0;

      if (hasGradingData) {
        // 채점 결과가 있는 경우 직접 표시 (q1ok, q2ok 형식)
        const quizBlocks = document.querySelectorAll('#tab-reading .quiz-block');
        const qokList = [data.q1ok, data.q2ok, data.q3ok, data.q4ok, data.q5ok];

        quizBlocks.forEach((block, idx) => {
          const numEl = block.querySelector('.quiz-num');
          if (!numEl) return;

          let markEl = numEl.querySelector('.mark');
          if (!markEl) {
            markEl = document.createElement('span');
            markEl.className = 'mark';
            numEl.appendChild(markEl);
          }

          numEl.classList.remove('correct', 'wrong');

          if (qokList[idx] === true) {
            numEl.classList.add('correct');
            markEl.textContent = "⭕";
          } else if (qokList[idx] === false) {
            numEl.classList.add('wrong');
            markEl.textContent = "✖";
          } else {
            markEl.textContent = "";
          }
        });
        console.log('[restoreReadingStateFromServer] 채점 결과 직접 복원 완료 (q1ok 형식)');

        // ✅ 본문학습 채점 완료 플래그 설정
        window.isReadingGraded = true;

        // ✅ 레이더 차트 업데이트 (q1ok 형식 기반)
        // lexical은 서버에 저장된 값이 있으면 우선 사용 (어휘 빈칸 채우기 점수)
        const lexicalValue = (typeof data.lexical === 'number' && data.lexical >= 6) ? data.lexical : (data.q3ok ? 10 : 6);
        if (typeof window.drawRadarChart === 'function') {
          window.drawRadarChart({
            literal: data.q1ok ? 10 : 6,
            structural: data.q2ok ? 10 : 6,
            lexical: lexicalValue,
            inferential: data.q4ok ? 10 : 6,
            critical: data.q5ok ? 10 : 6
          });
          console.log('[restoreReadingStateFromServer] 레이더 차트 업데이트 완료 (q1ok 형식), lexical:', lexicalValue);
        }

        // reportState 업데이트
        window.reportState = window.reportState || {};
        window.reportState.q1ok = data.q1ok;
        window.reportState.q2ok = data.q2ok;
        window.reportState.q3ok = data.q3ok;
        window.reportState.q4ok = data.q4ok;
        window.reportState.q5ok = data.q5ok;
        window.reportState.radarScores = {
          literal: data.q1ok ? 10 : 6,
          structural: data.q2ok ? 10 : 6,
          lexical: lexicalValue,
          inferential: data.q4ok ? 10 : 6,
          critical: data.q5ok ? 10 : 6
        };

        // ✅ 분석리포트 해설 업데이트 (q1ok 형식)
        if (typeof updateReportPanel === 'function') {
          updateReportPanel({
            q1ok: data.q1ok,
            q2ok: data.q2ok,
            q3ok: data.q3ok,
            q4ok: data.q4ok,
            q5ok: data.q5ok
          });
          console.log('[restoreReadingStateFromServer] 분석리포트 해설 업데이트 완료 (q1ok 형식)');
        }

        // ✅ 정답 근거 하이라이팅 (q1ok 형식)
        setTimeout(() => {
          if (typeof window.highlightEvidence === 'function') {
            window.highlightEvidence();
            console.log('[restoreReadingStateFromServer] 정답 근거 하이라이팅 완료 (q1ok 형식)');
          }
        }, 100);
      } else if (hasResultsArray) {
        // results 배열 형식으로 저장된 경우 (pol_01.html 등 새 형식)
        const quizBlocks = document.querySelectorAll('#tab-reading .quiz-block');
        console.log('[restoreReadingStateFromServer] results 배열로 복원 시도:', data.results);

        quizBlocks.forEach((block, idx) => {
          const numEl = block.querySelector('.quiz-num');
          if (!numEl) return;

          let markEl = numEl.querySelector('.mark');
          if (!markEl) {
            markEl = document.createElement('span');
            markEl.className = 'mark';
            numEl.appendChild(markEl);
          }

          numEl.classList.remove('correct', 'wrong');

          const result = data.results[idx];
          if (result) {
            if (result.isCorrect === true) {
              numEl.classList.add('correct');
              markEl.textContent = "⭕";
            } else if (result.isWrong === true) {
              numEl.classList.add('wrong');
              markEl.textContent = "✖";
            } else {
              markEl.textContent = "";
            }
          }
        });
        console.log('[restoreReadingStateFromServer] 채점 결과 직접 복원 완료 (results 배열)');

        // ✅ 본문학습 채점 완료 플래그 설정
        window.isReadingGraded = true;

        // ✅ 레이더 차트 업데이트 (results 배열 기반)
        const q1ok = data.results[0]?.isCorrect === true;
        const q2ok = data.results[1]?.isCorrect === true;
        const q3ok = data.results[2]?.isCorrect === true;
        const q4ok = data.results[3]?.isCorrect === true;
        const q5ok = data.results[4]?.isCorrect === true;

        if (typeof window.drawRadarChart === 'function') {
          window.drawRadarChart({
            literal: q1ok ? 10 : 6,
            structural: q2ok ? 10 : 6,
            lexical: q3ok ? 10 : 6,
            inferential: q4ok ? 10 : 6,
            critical: q5ok ? 10 : 6
          });
          console.log('[restoreReadingStateFromServer] 레이더 차트 업데이트 완료');
        }

        // reportState 업데이트
        window.reportState = window.reportState || {};
        window.reportState.q1ok = q1ok;
        window.reportState.q2ok = q2ok;
        window.reportState.q3ok = q3ok;
        window.reportState.q4ok = q4ok;
        window.reportState.q5ok = q5ok;
        window.reportState.radarScores = {
          literal: q1ok ? 10 : 6,
          structural: q2ok ? 10 : 6,
          lexical: q3ok ? 10 : 6,
          inferential: q4ok ? 10 : 6,
          critical: q5ok ? 10 : 6
        };

        // ✅ 분석리포트 해설 업데이트 (results 배열 형식)
        if (typeof updateReportPanel === 'function') {
          updateReportPanel({
            q1ok: q1ok,
            q2ok: q2ok,
            q3ok: q3ok,
            q4ok: q4ok,
            q5ok: q5ok
          });
          console.log('[restoreReadingStateFromServer] 분석리포트 해설 업데이트 완료 (results 배열)');
        }

        // ✅ 정답 근거 하이라이팅 (results 배열 형식)
        setTimeout(() => {
          if (typeof window.highlightEvidence === 'function') {
            window.highlightEvidence();
            console.log('[restoreReadingStateFromServer] 정답 근거 하이라이팅 완료 (results 배열)');
          }
        }, 100);
      } else if (data.graded || data.isGraded || inputs.graded || inputs.isGraded) {
        // 채점 결과가 없지만 graded=true 또는 isGraded=true인 경우 자동 재채점
        console.log('[restoreReadingStateFromServer] graded/isGraded=true, 자동 재채점 시도');
        setTimeout(() => {
          if (typeof window.gradeQuiz === 'function') {
            try {
              window.gradeQuiz();
              console.log('[restoreReadingStateFromServer] 자동 재채점 완료');
              // ✅ 본문학습 채점 완료 플래그 설정
              window.isReadingGraded = true;
            } catch (e) {
              console.warn('[restoreReadingStateFromServer] 자동 재채점 오류:', e);
            }
          }
        }, 100);
      }

      // ★ 옛 저장 기록 점수 헤더 재계산 (서술형 포함·분모=문항수) — DB 미변경, 표시만 교정
      //   과거 코드가 "N / 4"(서술형 제외)로 저장한 기록도, 복원된 ⭕✖(5문항)로 "N / 5"로 일관 표시
      //   마크가 복원된 경우(q1ok형식·results배열)만 실행 (자동 재채점 경로는 gradeQuiz가 알아서 처리)
      if (window.READING_SCORE_RECALC !== false && (hasGradingData || hasResultsArray)) {
        try {
          const rb = document.getElementById("grade-result");
          const blocks = document.querySelectorAll('#tab-reading .quiz-block');
          if (rb && blocks.length > 0) {
            let correct = 0;
            blocks.forEach(b => { const n = b.querySelector('.quiz-num'); if (n && n.classList.contains('correct')) correct++; });
            const strong = rb.querySelector('strong');
            if (strong && strong.textContent.indexOf('점수:') === 0) {
              strong.textContent = '점수: ' + correct + ' / ' + blocks.length;
            }
          }
        } catch (e) { console.warn('[restoreReadingStateFromServer] 점수 재계산 skip:', e); }
      }

      console.log('[restoreReadingStateFromServer] 복원 완료');
    }

    // ★ 서버 데이터로 어휘학습 상태 복원
    function restoreVocabStateFromServer(vocabState) {
      if (!vocabState || !vocabState.vocabData) {
        console.log('[restoreVocabStateFromServer] 복원할 어휘 데이터 없음');
        return;
      }

      try {
        const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
        const vocabData = vocabState.vocabData;

        console.log('[restoreVocabStateFromServer] blanks 개수:', blanks.length);
        console.log('[restoreVocabStateFromServer] vocabData 개수:', vocabData.length);

        blanks.forEach((bw, idx) => {
          if (vocabData[idx]) {
            const data = vocabData[idx];
            const input = bw.querySelector('.blank-input');
            const mark = bw.querySelector('.blank-mark');

            if (input) input.value = data.value || '';
            bw.classList.remove('correct', 'wrong');
            if (data.isCorrect) bw.classList.add('correct');
            if (data.isWrong) bw.classList.add('wrong');
            // markText가 없으면 isCorrect/isWrong으로 생성 (하위호환)
            if (mark) {
              if (data.markText) {
                mark.textContent = data.markText;
              } else if (data.isCorrect) {
                mark.textContent = '✔';
              } else if (data.isWrong) {
                mark.textContent = '✖';
              }
            }
          }
        });

        // 결과 박스 복원
        const vocabResultBox = document.getElementById('vocab-result');
        if (vocabResultBox && vocabState.resultHTML) {
          vocabResultBox.style.display = 'block';
          vocabResultBox.innerHTML = vocabState.resultHTML;
        }

        // 채점 완료 상태면 버튼 표시
        if (vocabState.isGraded) {
          const vocabGradeBtn = document.getElementById('vocab-grade');
          const vocabResetBtn = document.getElementById('vocab-reset');
          const vocabSubmitBtn = document.getElementById('vocab-submit');
          const vocabSaveBtn = document.getElementById('vocab-save'); // 새 버튼 구조 (채점 및 제출하기)
          if (vocabGradeBtn) vocabGradeBtn.style.display = 'inline-block';
          if (vocabResetBtn) vocabResetBtn.style.display = 'inline-block';
          if (vocabSubmitBtn) vocabSubmitBtn.style.display = 'inline-block';
          // 새 버튼 구조: 채점 완료 시 vocab-save 숨기고 vocab-reset 보이기
          if (vocabSaveBtn) vocabSaveBtn.style.display = 'none';
          // 입력 비활성화
          const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
          blanks.forEach(bw => {
            const input = bw.querySelector('.blank-input');
            if (input) input.disabled = true;
          });

          // ✅ 어휘학습 채점 완료 플래그 설정
          window.isVocabGraded = true;
        }

        console.log('[restoreVocabStateFromServer] 어휘학습 복원 완료');
      } catch (e) {
        console.error('[restoreVocabStateFromServer] 복원 실패:', e);
      }
    }

    // 페이지 들어올 때 로그인 정보 있으면 학년/이름 자동 채우기(전화 입력칸 숨김)
    document.addEventListener('DOMContentLoaded', () => {
      const stu = getCurrentStudent();
      const gradeInput = document.querySelector('#student-grade');
      const nameInput = document.querySelector('#student-name');
      const phoneWrap = document.querySelector('#student-phone-wrap'); // 있으면 숨김

      console.log('[학습페이지] 현재 학생 정보:', stu);
      console.log('[학습페이지] 학년 입력 필드:', gradeInput);
      console.log('[학습페이지] 이름 입력 필드:', nameInput);

      if (stu) {
        if (gradeInput) {
          gradeInput.value = stu.grade || '';
          console.log('[학습페이지] 학년 자동 입력:', stu.grade);
        }
        if (nameInput) {
          // 👀 표시 전용: 동명이인 "(N)" 숨김. 저장/채점은 getCurrentStudent(stu.name 풀키)를 쓰므로
          //    이 입력칸값(getStudentInfo→제출오버레이·PDF 표시용)만 베이스 이름으로 둬도 데이터는 정상 분리됨.
          nameInput.value = (stu.name || '').replace(/\(\d+\)$/, '');
          console.log('[학습페이지] 이름 자동 입력(표시):', nameInput.value);
        }
        if (phoneWrap) phoneWrap.style.display = 'none';
      } else {
        console.log('[학습페이지] 로그인 정보 없음 - localStorage 확인 필요');
        if (phoneWrap) phoneWrap.style.display = 'none';
      }

      // 현재 날짜로 월/일 자동 채우기
      const today = new Date();
      const monthInput = document.querySelector('#month-input');
      const dayInput = document.querySelector('#day-input');

      if (monthInput) monthInput.value = today.getMonth() + 1; // 월은 0부터 시작하므로 +1
      if (dayInput) dayInput.value = today.getDate();
    });
    // 🔑 동명이인 "(N)" — 각 단원 HTML의 인라인 핸들러가 #student-name을 풀네임("이름(N)")으로
    //    다시 채우므로(1,897개 공통), 로드 이후 다시 베이스로 정리한다. 이 입력칸값은 getStudentInfo→
    //    제출 오버레이·PDF 표시용으로만 읽히고, 저장/채점은 getCurrentStudent(풀키)라 데이터 분리엔 무관.
    (function () {
      function __stripStudentNameDisplay() {
        try {
          var ni = document.querySelector('#student-name');
          if (ni && ni.value) { var b = ni.value.replace(/\(\d+\)$/, ''); if (b !== ni.value) ni.value = b; }
        } catch (e) {}
      }
      window.addEventListener('load', __stripStudentNameDisplay);
      setTimeout(__stripStudentNameDisplay, 0);
      setTimeout(__stripStudentNameDisplay, 500);
      setTimeout(__stripStudentNameDisplay, 1500);
      window.__stripStudentNameDisplay = __stripStudentNameDisplay;
    })();
    // 탭 이름 고정
    document.title = "BRAIN업 | 지리 01 지도를 통해 세상을 이해하다";

    // ===== 타이머 기능 =====
    var timerInterval = null;
    var totalSeconds = 0;
    var isTimerRunning = false;

    function toggleTimer() {
      return; // 비활성화 - 독해시간 표시용
      const timerIcon = document.getElementById('timer-icon');
      if (!timerIcon) return;

      if (isTimerRunning) {
        // 타이머 중지
        isTimerRunning = false;
        clearInterval(timerInterval);
        timerIcon.classList.remove('running');
        updateTimerDisplay();
      } else {
        // 타이머 시작
        isTimerRunning = true;
        timerIcon.classList.add('running');
        timerInterval = setInterval(function() {
          totalSeconds++;
          updateTimerDisplay();
        }, 1000);
      }
    }

    function updateTimerDisplay() {
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      const minuteInput = document.getElementById('minute-input');
      const secondInput = document.getElementById('second-input');

      if (minuteInput) minuteInput.value = String(minutes).padStart(2, '0');
      if (secondInput) secondInput.value = String(seconds).padStart(2, '0');
    }

    // ===== 달력 팝업 관련 함수들 =====
    var currentCalendarYear = new Date().getFullYear();
    var currentCalendarMonth = new Date().getMonth();
    var selectedDate = null;

    function toggleCalendar() {
      const popup = document.getElementById('calendar-popup');
      const overlay = document.getElementById('calendar-overlay');

      if (popup.classList.contains('show')) {
        closeCalendar();
      } else {
        currentCalendarYear = new Date().getFullYear();
        currentCalendarMonth = new Date().getMonth();
        renderCalendar();
        popup.classList.add('show');
        overlay.classList.add('show');
      }
    }

    function closeCalendar() {
      const popup = document.getElementById('calendar-popup');
      const overlay = document.getElementById('calendar-overlay');
      popup.classList.remove('show');
      overlay.classList.remove('show');
    }

    function changeMonth(direction) {
      currentCalendarMonth += direction;
      if (currentCalendarMonth < 0) {
        currentCalendarMonth = 11;
        currentCalendarYear--;
      } else if (currentCalendarMonth > 11) {
        currentCalendarMonth = 0;
        currentCalendarYear++;
      }
      renderCalendar();
    }

    function renderCalendar() {
      const grid = document.getElementById('calendar-grid');
      const title = document.getElementById('calendar-title');

      // 제목 업데이트
      title.textContent = currentCalendarYear + '년 ' + (currentCalendarMonth + 1) + '월';

      // 기존 날짜 제거 (요일 헤더는 유지)
      const dayElements = grid.querySelectorAll('.calendar-day');
      dayElements.forEach(function(el) { el.remove(); });

      // 해당 월의 첫날과 마지막날
      const firstDay = new Date(currentCalendarYear, currentCalendarMonth, 1);
      const lastDay = new Date(currentCalendarYear, currentCalendarMonth + 1, 0);
      const prevLastDay = new Date(currentCalendarYear, currentCalendarMonth, 0);

      const firstDayOfWeek = firstDay.getDay();
      const lastDate = lastDay.getDate();
      const prevLastDate = prevLastDay.getDate();

      const today = new Date();
      const isCurrentMonth = today.getFullYear() === currentCalendarYear && today.getMonth() === currentCalendarMonth;
      const todayDate = today.getDate();

      // 이전 달 날짜들
      for (var i = firstDayOfWeek - 1; i >= 0; i--) {
        var day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = prevLastDate - i;
        grid.appendChild(day);
      }

      // 현재 달 날짜들
      for (var date = 1; date <= lastDate; date++) {
        var day = document.createElement('div');
        day.className = 'calendar-day';
        day.textContent = date;

        if (isCurrentMonth && date === todayDate) {
          day.classList.add('today');
        }

        if (selectedDate && selectedDate.year === currentCalendarYear &&
            selectedDate.month === currentCalendarMonth && selectedDate.date === date) {
          day.classList.add('selected');
        }

        (function(d) {
          day.onclick = function() { selectDate(d); };
        })(date);

        grid.appendChild(day);
      }

      // 다음 달 날짜들 (7의 배수가 되도록)
      const totalCells = firstDayOfWeek + lastDate;
      const remainingCells = 7 - (totalCells % 7);
      if (remainingCells < 7) {
        for (var i = 1; i <= remainingCells; i++) {
          var day = document.createElement('div');
          day.className = 'calendar-day other-month';
          day.textContent = i;
          grid.appendChild(day);
        }
      }
    }

    function selectDate(date) {
      selectedDate = {
        year: currentCalendarYear,
        month: currentCalendarMonth,
        date: date
      };

      // 월/일 입력 필드 업데이트
      const monthInput = document.getElementById('month-input');
      const dayInput = document.getElementById('day-input');

      if (monthInput) monthInput.value = currentCalendarMonth + 1;
      if (dayInput) dayInput.value = date;

      closeCalendar();
    }

    // ===== 자동 피드백 생성 함수 =====
    function generateFeedback(scores) {
      const feedback = [];

      if (scores.literal < 7) {
        feedback.push("① 지문의 핵심 문장을 먼저 찾고, 그 문장을 중심으로 세부 내용을 정리해 보세요.");
      }
      if (scores.structural < 7) {
        feedback.push("② 문단의 앞뒤 연결어를 표시하면서 읽으면 구조 파악이 쉬워집니다.");
      }
      if (scores.lexical < 7) {
        feedback.push("③ 모르는 낱말은 문맥으로 뜻을 짐작한 뒤 어휘칸에 정리해 보세요.");
      }
      if (scores.inferential < 7) {
        feedback.push("④ 글쓴이의 의도나 숨은 의미를 '왜 이렇게 말했지?' 하고 추론하는 연습을 해보세요.");
      }
      if (scores.critical < 7) {
        feedback.push("⑤ 주장과 근거를 나누어 표시하고, 근거가 충분한지 살펴보는 비판적 읽기를 해보세요.");
      }

      if (feedback.length === 0) {
        feedback.push("모든 영역이 고르게 잘 나왔어요. 지금처럼 단계별 학습을 이어가면 됩니다 👍");
      }
      return feedback;
    }

    function renderFeedback(scores) {
      const box = document.getElementById('report-feedback');
      if (!box) return;
      const feedbackList = generateFeedback(scores);
      let html = '<h3>보완이 필요한 영역</h3><ul>';
      feedbackList.forEach(msg => {
        html += '<li>' + msg + '</li>';
      });
      html += '</ul>';
      box.innerHTML = html;
    }

    /* ======= (임시 alert 버전 openRemedial 삭제) ======= */
    // ===== 보완학습 문제 뱅크 (객관식 2문제씩) =====
    // window 객체로 선언하여 개별 페이지에서 덮어쓸 수 있도록 함
    console.log('[learning-common.js] REMEDIAL_BANK 체크 전:', window.REMEDIAL_BANK ? '이미 있음' : '없음');
    if (window.REMEDIAL_BANK) {
      console.log('[learning-common.js] 기존 REMEDIAL_BANK 유지, lexical:', window.REMEDIAL_BANK.lexical?.problems?.[0]?.q);
    }
    window.REMEDIAL_BANK = window.REMEDIAL_BANK || {
      literal: {
        title: "보완학습 | 핵심 이해력",
        problems: [
          { type: "mcq", q: "지도를 만들 때 약속된 기호를 쓰는 까닭은?", options: ["보기 쉽도록", "예쁘게 하려고", "값싸게 하려고", "사진처럼 하려고"], answer: 0 },
          { type: "mcq", q: "이 글의 중심 내용으로 알맞은 것은?", options: ["지도는 장식품이다", "지도는 약속에 따라 정보를 표현한다", "지도는 사진보다 선명하다", "지도는 세계지도를 말한다"], answer: 1 }
        ]
      },
      structural: {
        title: "보완학습 | 구조 파악력",
        problems: [
          { type: "mcq", q: "글에서 '먼저-다음-마지막으로' 순으로 설명하는 것은?", options: ["순서 구조", "비교 구조", "문제해결 구조", "열거 구조"], answer: 0 },
          { type: "mcq", q: "등고선 설명 글의 전개 방식으로 알맞은 것은?", options: ["원인-결과", "설명-예시", "비교-대조", "문제-해결"], answer: 1 }
        ]
      },
      lexical: {
        title: "보완학습 | 어휘 맥락력",
        problems: [
          { type: "mcq", q: "'촘촘하다'와 가장 비슷한 말은?", options: ["드문드문하다", "빽빽하다", "느슨하다", "엉성하다"], answer: 1 },
          { type: "mcq", q: "'경사가 가파르다'의 뜻과 가까운 것은?", options: ["평평하다", "비탈이 심하다", "길다", "넓다"], answer: 1 }
        ]
      },
      inferential: {
        title: "보완학습 | 추론·통합력",
        problems: [
          { type: "mcq", q: "이 글을 쓴 사람의 의도로 알맞은 것은?", options: ["지도를 그려 보이려는 것", "지도를 활용하는 법을 알려 주려는 것", "그림을 소개하려는 것", "사진을 비교하려는 것"], answer: 1 },
          { type: "mcq", q: "산과 강의 위치를 함께 보면 알 수 있는 것은?", options: ["마을 위치를 추측할 수 있다", "국가 면적을 알 수 있다", "세계 인구를 안다", "기온을 안다"], answer: 0 }
        ]
      },
      critical: {
        title: "보완학습 | 비판·적용형",
        problems: [
          { type: "mcq", q: "관광용 지도를 볼 때 주의할 점으로 알맞은 것은?", options: ["항상 축척이 정확하다", "목적에 따라 내용이 달라질 수 있다", "산이 없다고 볼 수 있다", "기호는 임의로 바꾼다"], answer: 1 },
          { type: "mcq", q: "다음 중 지도를 비판적으로 보는 태도와 거리가 먼 것은?", options: ["누가 만들었는지 살핀다", "어떤 목적인지 본다", "전부 사실이라고 믿는다", "필요한 정보가 있는지 본다"], answer: 2 }
        ]
      }
    };

    // ===== 보완학습 열기(실구현 버전만 유지) =====
    function openRemedial() {
      // 항상 5개 영역 모두 표시
      const needKeys = ['literal', 'structural', 'lexical', 'inferential', 'critical'];

      const panel = document.getElementById('remedial-panel');
      const body = document.getElementById('remedial-panel-body');
      if (!panel || !body) return;

      let html = "";
      needKeys.forEach(key => {
        const data = window.REMEDIAL_BANK[key];
        if (!data) return;
        html += `<div style="margin-bottom:16px;">
          <h4 style="margin:4px 0 6px; color:#8b2f2f;">${data.title}</h4>
          <ol style="padding-left:18px;">`;
        (data.problems || []).forEach((p, idx) => {
          html += `<li style="margin-bottom:6px;">${p.q}<br>`;
          p.options.forEach((opt, optIdx) => {
            html += `<label style="display:block;font-weight:normal;"><input type="radio" name="${key}-q${idx}" value="${optIdx}"> ${["①","②","③","④"][optIdx]} ${opt}</label>`;
          });
          html += `</li>`;
        });
        html += `</ol></div>`;
      });

      body.innerHTML = html;
      panel.style.display = 'flex';
    }

    // 보완학습 채점/리셋
    function gradeRemedial() {
      const body = document.getElementById('remedial-panel-body');
      if (!body) return;
      for (const key in window.REMEDIAL_BANK) {
        const data = window.REMEDIAL_BANK[key];
        if (!data) continue;
        (data.problems || []).forEach((p, idx) => {
          const name = key + '-q' + idx;
          const inputs = body.querySelectorAll(`input[name="${name}"]`);
          if (!inputs.length) return;
          let selected = -1;
          inputs.forEach((inp, i) => { if (inp.checked) selected = parseInt(inp.value); });
          const li = inputs[0].closest('li');
          if (!li) return;
          const old = li.querySelector('.remed-result');
          if (old) old.remove();
          if (selected === p.answer) {
            li.insertAdjacentHTML('beforeend', '<div class="remed-result" style="margin-top:3px; color:#157347; font-size:12px;">정답입니다 ✅ <span style="color:#555;">| ' + (p.explanation || p.explain || '') + '</span></div>');
          } else {
            const correctText = p.options[p.answer];
            li.insertAdjacentHTML('beforeend', `<div class="remed-result" style="margin-top:3px; color:#b3261e; font-size:12px;">틀렸어요 ❌ 정답: ${correctText} <span style="color:#555;">| ${p.explanation || p.explain || ''}</span></div>`);
          }
        });
      }
    }
    function resetRemedial() {
      const body = document.getElementById('remedial-panel-body');
      if (!body) return;
      body.querySelectorAll('input[type="radio"]').forEach(r => r.checked = false);
      body.querySelectorAll('.remed-result').forEach(el => el.remove());
    }

    // ✅ 보완학습 함수 전역 노출
    window.openRemedial = openRemedial;
    window.gradeRemedial = gradeRemedial;
    window.resetRemedial = resetRemedial;

    // 🔧 단원 파일마다 다른 옛 보완학습 함수(다 맞히면 안 열림·해설 안 나옴) 대신 이 공용 함수를 쓴다
    //    브레인딥 2026-12-31, 온·업·핏 2027-01-01. 되돌리려면 아래 조건에서 해당 이름을 빼면 된다
    if (/\/(deep_|on_|fit_)?(bio|chem|earth|physics|geo|law|pol|soc|classic|modern|people1|people2|world1|world2)_\d\d(\.html)?$/.test(location.pathname)) {
      // 단원 파일의 같은 이름 함수가 이 이름들을 덮어쓰므로, 지금 시점의 공용 함수를 따로 붙잡아 둔다
      const commonRemedial = [openRemedial, gradeRemedial, resetRemedial];
      const useCommonRemedial = function () {
        // 단원 파일이 const REMEDIAL_BANK로 선언하면 window에는 안 붙으므로 맞춰 준다
        try { if (typeof REMEDIAL_BANK !== 'undefined') window.REMEDIAL_BANK = REMEDIAL_BANK; } catch (e) {}
        window.openRemedial = commonRemedial[0];
        window.gradeRemedial = commonRemedial[1];
        window.resetRemedial = commonRemedial[2];
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', useCommonRemedial);
      else useCommonRemedial();
    }

    /* ===== 전역 리포트 상태 ===== */
    // window 객체로 선언하여 개별 페이지에서 덮어쓸 수 있도록 함
    window.reportState = window.reportState || { q1ok:false, q2ok:false, q3ok:false, q4ok:false, q5ok:false, vocabScoreRatio:0 };

    /* ===== 탭 전환 ===== */
    // 분석리포트 새로고침 함수 (서버에서 최신 데이터 가져오기)
    // 참고: activateTab에서 이미 ai-loading-overlay를 표시하므로 여기서는 별도 스피너 사용 안함
    async function refreshReportTab() {

      try {
        const unit = window.CUR_UNIT || 'geo_01';

        // 학생 정보 가져오기
        const stu = getCurrentStudent();
        if (!stu) {
          console.log('[refreshReportTab] 학생 정보 없음');
          return;
        }

        console.log(`[refreshReportTab] unit=${unit}, grade=${stu.grade}, name=${stu.name}`);

        // 서버에서 해당 단원의 최신 학습 기록 가져오기
        const res = await fetch(`/api/unit-grades?grade=${encodeURIComponent(stu.grade)}&name=${encodeURIComponent(stu.name)}`);
        const unitGradesMap = await res.json();

        console.log('[refreshReportTab] 서버 응답:', unitGradesMap);

        // unitGradesMap은 { bio_01: { grade: '양호', radar: {...} }, ... } 형태
        const unitData = unitGradesMap[unit];

        if (unitData && unitData.radar) {
          console.log('[refreshReportTab] 서버에서 가져온 데이터:', unitData);

          // 레이더 차트 업데이트
          if (typeof window.drawRadarChart === 'function') {
            window.drawRadarChart({
              literal: unitData.radar.literal || 0,
              structural: unitData.radar.structural || 0,
              lexical: unitData.radar.lexical || 0,
              inferential: unitData.radar.inferential || 0,
              critical: unitData.radar.critical || 0
            });
          }

          // 리포트 패널 업데이트 (10점이면 ok)
          if (typeof updateReportPanel === 'function') {
            updateReportPanel({
              q1ok: unitData.radar.literal >= 10,
              q2ok: unitData.radar.structural >= 10,
              q3ok: unitData.radar.lexical >= 7,
              q4ok: unitData.radar.inferential >= 10,
              q5ok: unitData.radar.critical >= 10
            });
          }

          console.log('[refreshReportTab] 서버 데이터로 분석리포트 업데이트 완료');
        } else {
          console.log('[refreshReportTab] 서버에 해당 단원 데이터 없음, localStorage 확인');
          refreshReportTabFromLocalStorage(unit, stu);
        }
      } catch(e) {
        console.error('[refreshReportTab] 서버 요청 오류:', e);
        // 서버 오류 시 localStorage에서 읽기
        const unit = window.CUR_UNIT || 'geo_01';
        const stu = getCurrentStudent();
        if (stu) refreshReportTabFromLocalStorage(unit, stu);
      }
    }

    // localStorage에서 분석리포트 데이터 읽기 (fallback)
    function refreshReportTabFromLocalStorage(unit, stu) {
      try {
        const stuKey = `${stu.grade}_${stu.name}`;
        const progressKey = `dan-progress:${stuKey}:${unit}`;

        const progressData = localStorage.getItem(progressKey);
        if (progressData) {
          const saved = JSON.parse(progressData);
          if (saved.length > 0) {
            const latest = saved[saved.length - 1];

            updateReportPanel({
              q1ok: latest.q1ok || false,
              q2ok: latest.q2ok || false,
              q3ok: latest.q3ok || false,
              q4ok: latest.q4ok || false,
              q5ok: latest.q5ok || false
            });

            drawRadarChart({
              literal: latest.literal || 0,
              structural: latest.structural || 0,
              lexical: latest.lexical || 0,
              inferential: latest.inferential || 0,
              critical: latest.critical || 0
            });

            console.log('[refreshReportTabFromLocalStorage] localStorage 데이터로 업데이트 완료');
          }
        }
      } catch(e) {
        console.error('[refreshReportTabFromLocalStorage] 오류:', e);
      }
    }

    // AI 로딩 오버레이 생성 (한 번만)
    function createAILoadingOverlay() {
      if (document.getElementById('ai-loading-overlay')) return;

      const overlay = document.createElement('div');
      overlay.id = 'ai-loading-overlay';
      overlay.innerHTML = `
        <div class="ai-loading-content">
          <div class="ai-spinner"></div>
          <p class="ai-loading-text">AI 학습 인식 중...</p>
        </div>
      `;
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.95);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        flex-direction: column;
      `;

      const style = document.createElement('style');
      style.textContent = `
        #ai-loading-overlay .ai-loading-content {
          text-align: center;
        }
        #ai-loading-overlay .ai-spinner {
          width: 60px;
          height: 60px;
          border: 4px solid #f3d3b4;
          border-top: 4px solid #c04a3b;
          border-radius: 50%;
          animation: ai-spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        #ai-loading-overlay .ai-loading-text {
          font-size: 18px;
          color: #5b4334;
          font-weight: 600;
        }
        @keyframes ai-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(overlay);
    }

    // AI 로딩 표시
    function showAILoading() {
      createAILoadingOverlay();
      const overlay = document.getElementById('ai-loading-overlay');
      if (overlay) {
        overlay.style.display = 'flex';
      }
    }

    // AI 로딩 숨기기
    function hideAILoading() {
      const overlay = document.getElementById('ai-loading-overlay');
      if (overlay) {
        overlay.style.display = 'none';
      }
    }

    // 탭 활성화 함수
    function activateTab(tabName) {
      console.log('[activateTab] 탭 전환:', tabName);

      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

      const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
      const targetPanel = document.getElementById('tab-' + tabName);

      if (targetBtn && targetPanel) {
        targetBtn.classList.add('active');
        targetPanel.classList.add('active');

        // 분석리포트 탭인 경우: AI 로딩 표시 후 데이터 새로고침
        if (tabName === 'report') {
          console.log('[activateTab] 분석리포트 탭 감지 - AI 로딩 시작');
          showAILoading();

          // 1.5초 후 로딩 숨기고 레이더 차트 표시
          setTimeout(() => {
            hideAILoading();
            refreshReportTab();
            console.log('[activateTab] AI 로딩 완료 - 분석리포트 표시');
          }, 1500);
        }

        // 어휘학습 탭인 경우 지문 렌더링 및 상태 복원
        if (tabName === 'vocab') {
          const fn = window.renderVocabFromContent || window.renderVocabFill;
          if (typeof fn === 'function') {
            fn();
          }
          // 탭 전환 시 어휘학습 상태 복원
          if (typeof loadVocabState === 'function') {
            loadVocabState();
          }
          // 채점 전 입력 초안 복원 (빈 칸에만 — 채점 상태가 있으면 내부에서 무시)
          if (typeof window.restoreVocabDraft === 'function') {
            setTimeout(window.restoreVocabDraft, 80);
          }
        }
      }
    }

  /* ===== ✅ playSubmitCelebration - DOMContentLoaded 외부에서 전역 접근 가능 ===== */
  function playSubmitCelebration() {
    // 폭죽 효과만 (효과음 비활성화)
    const confettiZIndex = 999999;
    if (typeof confetti === 'function') {
      confetti({ particleCount: 100, spread: 70, origin: { x: 0.5, y: 0.6 }, colors: ['#ff0000', '#ff7700', '#ffff00', '#00ff00', '#0099ff', '#6633ff'], zIndex: confettiZIndex });
      setTimeout(() => { confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors: ['#ff69b4', '#ffd700', '#00ffff'], zIndex: confettiZIndex }); }, 200);
      setTimeout(() => { confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors: ['#ff69b4', '#ffd700', '#00ffff'], zIndex: confettiZIndex }); }, 200);
      setTimeout(() => { confetti({ particleCount: 80, spread: 100, origin: { x: 0.5, y: 0.5 }, shapes: ['star'], colors: ['#ffd700', '#ffec8b', '#fff8dc'], zIndex: confettiZIndex }); }, 500);
    }
  }
  // 전역으로 노출
  window.playSubmitCelebration = playSubmitCelebration;

  /* ===== ✅ showSubmitSuccess - DOMContentLoaded 외부에서 전역 접근 가능 ===== */
  function showSubmitSuccess(kind) {
    const { grade, name } = getStudentInfo();
    const who = (grade || name) ? `${grade ? grade + ' ' : ''}${name ? name + ' ' : ''}`.trim() + ' ' : '';
    showSubmitOverlay(`${who}${kind} 제출되었습니다 ✅`);
  }
  // 전역으로 노출
  window.showSubmitSuccess = showSubmitSuccess;

  /* ===== ✅ 미완료 항목 팝업 ===== */
  function showIncompletePopup(isReadingDone, isVocabDone, isCreativeDone) {
    // 이미 있으면 제거
    const existing = document.getElementById('incomplete-popup-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'incomplete-popup-overlay';
    overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5); display: flex; align-items: center;
      justify-content: center; z-index: 99999;
    `;

    // 상태 아이콘 및 메시지 생성
    const readingStatus = isReadingDone
      ? '<span style="color: #2e7d32;">✅ 본문학습 완료</span>'
      : '<span style="color: #c62828;">❌ 본문학습 미완료</span>';
    const vocabStatus = isVocabDone
      ? '<span style="color: #2e7d32;">✅ 어휘학습 완료</span>'
      : '<span style="color: #c62828;">❌ 어휘학습 미완료</span>';
    const creativeStatus = isCreativeDone
      ? '<span style="color: #2e7d32;">✅ 창의활동 완료</span>'
      : '<span style="color: #c62828;">❌ 창의활동 미완료</span>';

    // 미완료 항목 안내 메시지
    let guideMessages = [];
    if (!isReadingDone) guideMessages.push('📖 본문학습을 채점해주세요');
    if (!isVocabDone) guideMessages.push('📝 어휘학습을 채점해주세요');
    if (!isCreativeDone) guideMessages.push('✏️ 창의활동을 제출해주세요');

    const box = document.createElement('div');
    box.style.cssText = `
      background: #fffdf8; border-radius: 16px; padding: 28px 36px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25); text-align: center;
      max-width: 360px; animation: popIn 0.25s ease-out;
    `;

    box.innerHTML = `
      <div style="font-size: 40px; margin-bottom: 12px;">📋</div>
      <div style="font-size: 18px; font-weight: 700; color: #333; margin-bottom: 16px;">학습 완료 현황</div>
      <div style="text-align: left; background: #f5f5f5; padding: 14px 18px; border-radius: 10px; margin-bottom: 16px;">
        <div style="margin-bottom: 8px; font-size: 15px;">${readingStatus}</div>
        <div style="margin-bottom: 8px; font-size: 15px;">${vocabStatus}</div>
        <div style="font-size: 15px;">${creativeStatus}</div>
      </div>
      <div style="background: #fff3e0; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; text-align: left;">
        ${guideMessages.map(m => `<div style="font-size: 14px; color: #e65100; margin-bottom: 4px;">${m}</div>`).join('')}
      </div>
      <button id="incomplete-popup-ok" style="
        background: linear-gradient(135deg, #d16355 0%, #c04a3b 100%);
        color: #fff; border: none; border-radius: 10px;
        padding: 12px 32px; font-size: 15px; font-weight: 600;
        cursor: pointer; box-shadow: 0 2px 8px rgba(193,74,59,0.3);
      ">확인</button>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // 팝업 애니메이션 스타일 추가
    if (!document.getElementById('incomplete-popup-style')) {
      const style = document.createElement('style');
      style.id = 'incomplete-popup-style';
      style.textContent = `
        @keyframes popIn {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    // 확인 버튼 클릭 시 닫기
    document.getElementById('incomplete-popup-ok').addEventListener('click', () => {
      overlay.remove();
    });

    // 배경 클릭 시 닫기
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
      }
    });
  }
  // 전역으로 노출
  window.showIncompletePopup = showIncompletePopup;

  /* ===== ✅ submitReport - DOMContentLoaded 외부에서 전역 접근 가능 ===== */
  async function submitReport() {
    // 0) 로그인 정보 확인
    const stu = getCurrentStudent();
    if (!stu) {
      alert('로그인한 학생 정보가 없습니다. 먼저 로그인 해주세요.');
      return;
    }

    // ✅ 각 탭 완료 여부 체크
    const isReadingDone = window.isReadingGraded === true;
    const isVocabDone = window.isVocabGraded === true;
    const isCreativeDone = window.isCreativeSubmitted === true;

    // 하나라도 미완료면 팝업 표시
    if (!isReadingDone || !isVocabDone || !isCreativeDone) {
      showIncompletePopup(isReadingDone, isVocabDone, isCreativeDone);
      return;
    }

    // 1) 리포트 PDF 저장 (비활성화 - 나중에 다시 활성화 가능)
    // await captureElementToPDF('capture-report', '단단국어_분석리포트.pdf', { withStudentInfo: true });

    // 2) 학생 고유키
    const studentKey = buildStudentKey(stu);

    // 3) 현재 단원 번호와 PAGE_KEY
    const cur = (window.CUR_UNIT || 'geo_01');
    const m = cur.match(/geo_(\d{1,2})/);
    const no = m ? m[1].padStart(2, '0') : '01';
    const pk = window.PAGE_KEY || `BRAINUP_social_geo_${no}`;

    // 4) 과거/변형 키까지 한 번에 흡수
    const legacyPath = `./BRAINUP/social/geo_${no}.html`;
    const pageIds = [pk, legacyPath, `BRAINUP_geo_${no}`, `BRAINUP_social_geo${no}`];
    console.log('[study page] PAGE_IDs =', pageIds);

    // 5) 현재 단원에 해당하는 키에만 저장
    const currentUnitKey = `dan-progress:${studentKey}:${cur}`;
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(currentUnitKey) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch(e) { saved = []; }

    pageIds.forEach(id => { if (!saved.includes(id)) saved.push(id); });
    localStorage.setItem(currentUnitKey, JSON.stringify(saved));
    console.log('[study page] Saved completion to', currentUnitKey, '=>', saved);

    // 6) 부모 창에 완료 메시지 전송 (점수 데이터 포함 — 부모가 별표 즉시 갱신, reload 없이 정확)
    if (window.parent && window.parent !== window) {
      const rs = window.reportState || (typeof reportState !== 'undefined' ? reportState : null);
      window.parent.postMessage({
        type: 'UNIT_COMPLETED',
        unitCode: cur,
        radarScores: rs && rs.radarScores ? rs.radarScores : null,
        completedAt: Date.now()
      }, window.location.origin);
      console.log('[study page] Sent UNIT_COMPLETED to parent (with scores)');
    }

    // 7) 완료 표시 + 축하 효과 (먼저 실행 - 딜레이 방지)
    playSubmitCelebration();
    window.showSubmitSuccess('분석리포트');

    // 7-1) 완료 문구(약 2.6초) 노출 후 학습창 자동 닫기 — 우측 상단 X 수동 클릭 불필요
    //  · 서버 저장(step 9)·과제완료(step 8)는 이미 요청이 전송된 상태라 닫혀도 영향 없음
    setTimeout(() => {
      try {
        if (window.parent && window.parent !== window && typeof window.parent.closeUnitModal === 'function') {
          window.parent.closeUnitModal();            // 메뉴 모달(iframe) 닫기
        } else if (typeof goToMenu === 'function') {
          goToMenu();
        } else {
          window.location.href = '/menu.html';
        }
      } catch (e) {
        console.log('[submitReport] 학습창 자동 닫기 실패:', e);
      }
    }, 2800);

    // 8) AI 추천 과제 복습 완료 처리 (백그라운드)
    if (typeof window.markAITaskAsCompleted === 'function') {
      window.markAITaskAsCompleted(stu.grade, stu.name, cur).catch(error => {
        console.error('[AI 과제 복습 완료 처리 오류]', error);
      });
    }

    // 9) 분석리포트 상태 서버 저장 (백그라운드)
    const saveFn = window.saveUnitProgressToServer;
    if (typeof saveFn === 'function') {
      const rs = window.reportState || (typeof reportState !== 'undefined' ? reportState : null);
      if (rs) {
        const reportLogEl = document.getElementById('report-log');
        const dataToSave = {
          reportState: {
            q1ok: rs.q1ok || false, q2ok: rs.q2ok || false, q3ok: rs.q3ok || false,
            q4ok: rs.q4ok || false, q5ok: rs.q5ok || false,
            vocabScoreRatio: rs.vocabScoreRatio || 0, radarScores: rs.radarScores || {},
            reportLogHTML: reportLogEl ? reportLogEl.innerHTML : '', isSubmitted: true
          }
        };
        saveFn(dataToSave).then(() => {
          console.log('[submitReport] 분석리포트 서버 저장 완료!');
        }).catch(err => {
          console.error('[submitReport] 분석리포트 서버 저장 실패:', err);
        });
      }
    }
  }
  // 전역으로 노출
  window.submitReport = submitReport;

  // 페이지 로드 시 탭 이벤트 등록 및 저장된 탭 복원
  window.addEventListener('DOMContentLoaded', async () => {
    // 탭 버튼 클릭 이벤트
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        activateTab(target);
        // 현재 탭을 단원별로 localStorage에 저장
        const unit = window.CUR_UNIT || 'geo_01';
        localStorage.setItem(`current-geo-tab:${unit}`, target);
      });
    });

    // 학생 정보 가져오기
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const grade = user.grade || '';
    const name = user.name || '';
    const phone = user.phone || '';
    const unit = window.CUR_UNIT || 'geo_01';

    // URL 파라미터에서 tab 확인 (예: ?tab=vocab)
    const urlParams = new URLSearchParams(window.location.search);
    const tabFromUrl = urlParams.get('tab');

    // 페이지 로드 시 탭 선택: URL 파라미터가 있으면 해당 탭, 없으면 본문학습 탭
    if (tabFromUrl && ['reading', 'vocab', 'quiz', 'report'].includes(tabFromUrl)) {
      console.log('[learning-common] 탭 선택: URL 파라미터로 ' + tabFromUrl + ' 탭으로 시작');
      activateTab(tabFromUrl);
      // ⚠️ 일부 과목(과학/국어문학/세계문학/인물/사회 법·정치·사회) 단원 HTML은 body 하단에
      //    "항상 본문학습으로 시작"하는 인라인 DOMContentLoaded 핸들러(activateTab('reading'))가 있어
      //    여기서 지정한 어휘/퀴즈/리포트 탭을 나중에 덮어씀. 그보다 더 늦게 재적용해 URL 지정 탭을 보장.
      setTimeout(() => activateTab(tabFromUrl), 0);                       // 동기 override 이후
      window.addEventListener('load', () => activateTab(tabFromUrl));     // 지연/비동기 override 이후
    } else {
      console.log('[learning-common] 탭 선택: 본문학습으로 시작');
      activateTab('reading');
    }
    // 저장된 탭 기록 초기화
    localStorage.removeItem(`current-geo-tab:${unit}`);

    // ★ 서버에서 학습 진행 데이터 복원
    let hasServerReadingData = false;  // 서버에서 본문학습 데이터 복원 여부
    try {
      console.log('[learning-common] ★ 서버 데이터 로딩 시작...');

      // ★ AI 추천과제인 경우 서버 복원 건너뛰기 (새로 시작)
      if (window.isAITaskMode) {
        console.log('[learning-common] ★ AI 추천과제 모드 - 서버 데이터 복원 건너뜀 (초기화 상태 유지)');
      } else {
      const serverData = await loadUnitProgressFromServer();
      console.log('[learning-common] ★ 서버 데이터 로드 결과:', serverData);
      console.log('[learning-common] ★ 서버 데이터 키 목록:', serverData ? Object.keys(serverData) : 'null');
      if (serverData) {
        // 본문학습 상태 복원 (DOM이 이미 있으므로 즉시 복원)
        // readingState 사용 (reportState는 분석리포트 전용이므로 제외)
        const readingData = serverData.readingState;
        if (readingData) {
          console.log('[learning-common] 서버 데이터 복원 시작:', readingData);
          restoreReadingStateFromServer(readingData);
          hasServerReadingData = true;  // 서버에서 복원 완료
        } else {
          console.log('[learning-common] ★ reportState/readingState 없음 - 본문학습 복원 건너뜀');
        }
        // 어휘학습 상태 복원
        if (serverData.vocabState) {
          console.log('[learning-common] ★★★ 어휘학습 서버 데이터:', serverData.vocabState);
          // blank-wrap이 이미 있으면 즉시 복원, 없으면 나중에 복원하도록 저장
          const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
          if (blanks.length > 0) {
            console.log('[learning-common] blank-wrap 이미 있음, 즉시 복원');
            restoreVocabStateFromServer(serverData.vocabState);
          } else {
            console.log('[learning-common] blank-wrap 아직 없음, 나중에 복원');
            window._pendingVocabServerData = serverData.vocabState;
          }
        } else {
          console.log('[learning-common] ★ vocabState 없음');
        }
        // ★ 창의활동 상태 복원
        if (serverData.creativeState) {
          console.log('[learning-common] ★★★ 창의활동 서버 데이터:', serverData.creativeState);
          restoreCreativeStateFromServer(serverData.creativeState);
        } else {
          console.log('[learning-common] ★ creativeState 없음');
        }
      } else {
        console.log('[learning-common] ★ 서버에서 데이터 없음 (null)');
      }
      } // AI 추천과제 else 블록 끝
    } catch (err) {
      console.error('[learning-common] 서버 데이터 복원 오류:', err);
    }

    // ★ 나중에 content.js에서 호출할 서버 데이터 복원 함수
    window.restoreVocabFromServerData = function() {
      if (window._pendingVocabServerData) {
        console.log('[restoreVocabFromServerData] 서버 데이터로 어휘학습 복원 시작');
        restoreVocabStateFromServer(window._pendingVocabServerData);
        delete window._pendingVocabServerData;
      }
    };

    // 어휘학습 버튼 초기화
    initVocabButtons();

    // 창의활동 내용 동적 로드 (content.js에서)
    loadCreativeContent();

    // 창의활동 버튼 초기화
    initCreativeButtons();

    // 본문학습 & 어휘학습 입력 검증 초기화
    initInputValidation();

    // 시작: 빈 레이더 (서버에서 복원한 경우 건너뜀)
    if (!hasServerReadingData) {
      drawRadarChart({ literal:0, structural:0, lexical:0, inferential:0, critical:0 });
    }

    // ✅ 어휘학습 상태 복원
    loadVocabState();

    // ✅ 창의활동 상태 복원
    loadCreativeState();
});

  /* =========================================================
     창의활동 내용 동적 로드 (content.js에서 가져오기)
  ========================================================= */
  function loadCreativeContent() {
    const unit = window.CUR_UNIT || 'geo_01';
    const pack = window.CONTENTS && window.CONTENTS[unit];

    if (!pack || !pack.creative) {
      console.log('[loadCreativeContent] 창의활동 데이터 없음:', unit);
      return;
    }

    const creative = pack.creative;
    console.log('[loadCreativeContent] 창의활동 로드:', unit, creative.title);

    // 창의활동 제목 업데이트
    const titleEl = document.querySelector('.creative-title');
    if (titleEl && creative.title) {
      titleEl.textContent = 'Ai고래쌤과 함께하는 창의활동 — ' + creative.title;
    }

    // 주제 업데이트
    const topicBox = document.querySelector('.creative-topic-box');
    if (topicBox) {
      const topicText = creative.topic || creative.title || creative.description || creative.subtitle || '';
      const topicDiv = topicBox.querySelector('div:first-child');
      if (topicDiv && topicText) {
        topicDiv.innerHTML = '<strong>주제:</strong> <strong>"' + topicText + '"</strong>';
      }

      // 힌트 업데이트 (있으면)
      const hintDiv = topicBox.querySelector('.creative-hint');
      if (hintDiv) {
        if (creative.hint) {
          hintDiv.innerHTML = creative.hint;   // <b> 등 강조 태그 렌더링 (힌트는 정적 콘텐츠)
          hintDiv.style.display = 'block';
        } else {
          // 힌트가 없으면 숨김
          hintDiv.style.display = 'none';
        }
      }
    }

    // 예시 업데이트
    const examplesBox = document.querySelector('.creative-examples-box');
    if (examplesBox && creative.examples && creative.examples.length > 0) {
      // 기존 예시 div들 제거 (제목 제외)
      const existingExamples = examplesBox.querySelectorAll('div:not(.example-title)');
      existingExamples.forEach(el => el.remove());

      // 새 예시 추가 (예시 1), 예시 2) 번호 붙이기)
      creative.examples.forEach((ex, i) => {
        const div = document.createElement('div');
        // 이미 "예시"로 시작하면 그대로, 아니면 번호 붙임
        if (ex.startsWith('예시')) {
          div.textContent = ex;
        } else {
          div.textContent = '예시 ' + (i + 1) + ') ' + ex;
        }
        examplesBox.appendChild(div);
      });
    } else if (examplesBox && (creative.example1 || creative.example2 || creative.example3)) {
      // 기존 예시 div들 제거 (제목 제외)
      const existingExamples = examplesBox.querySelectorAll('div:not(.example-title)');
      existingExamples.forEach(el => el.remove());

      // example1, example2, example3 형식 처리
      if (creative.example1) {
        const div1 = document.createElement('div');
        div1.textContent = '예시 1) ' + creative.example1;
        examplesBox.appendChild(div1);
      }
      if (creative.example2) {
        const div2 = document.createElement('div');
        div2.textContent = '예시 2) ' + creative.example2;
        examplesBox.appendChild(div2);
      }
      if (creative.example3) {
        const div3 = document.createElement('div');
        div3.textContent = '예시 3) ' + creative.example3;
        examplesBox.appendChild(div3);
      }
    }

    // 활용 키워드 박스 — 칩 형태 + 가사 자동 동기화 체크
    if (pack && pack.vocab && pack.vocab.length > 0) {
      // 📖 낱말(명사)만 키워드로 노출 — 서술어(용언 ~다)는 제외
      // '다'로 끝나는 명사 예외(이 단어들만 유지). 그 외 공백없는 ~다는 전부 용언 처리
      //  → 식다·꾀다 같은 1음절 어간 용언도 정확히 제외됨
      const _NOUN_DA_KEEP = new Set(['바다', '수다', '사이다', '소다']);
      function _isPredicateKw(kw) {
        const w = String(kw).trim();
        if (w.indexOf(' ') !== -1) return false;   // 공백 포함 명사구 → 낱말로 유지
        if (!/다$/.test(w)) return false;          // ~다로 끝나지 않으면 낱말
        if (_NOUN_DA_KEEP.has(w)) return false;    // 다로 끝나는 명사 예외 → 유지
        return true;                               // 그 외 공백없는 ~다 = 용언(서술어) → 제외
      }
      const vocabKeywords = pack.vocab.map(v => v[0]).filter(function (kw) { return !_isPredicateKw(kw); });
      // 낱말이 하나도 없으면 키워드 박스 미표시
      if (vocabKeywords.length === 0) {
        const _emptyKb = document.querySelector('.creative-keyword-box');
        if (_emptyKb) _emptyKb.remove();
        return;
      }

      // 기존 키워드 박스가 있으면 업데이트, 없으면 생성
      let keywordBox = document.querySelector('.creative-keyword-box');
      if (!keywordBox) {
        keywordBox = document.createElement('div');
        keywordBox.className = 'creative-keyword-box';
        keywordBox.style.cssText = 'background: linear-gradient(135deg, #fff9e6 0%, #fff3cc 100%); border: 2px solid #f0c14b; border-radius: 12px; padding: 14px 16px; margin-bottom: 18px; font-size: 14px; line-height: 1.8;';

        // 예시 박스 다음에 삽입
        if (examplesBox && examplesBox.nextSibling) {
          examplesBox.parentNode.insertBefore(keywordBox, examplesBox.nextSibling);
        } else if (examplesBox) {
          examplesBox.parentNode.appendChild(keywordBox);
        }
      }

      // 칩 CSS 한 번만 주입
      if (!document.getElementById('creative-keyword-chip-styles')) {
        const styleEl = document.createElement('style');
        styleEl.id = 'creative-keyword-chip-styles';
        styleEl.textContent =
          '.creative-keyword-box .kw-chip {' +
          '  display: inline-flex; align-items: center;' +
          '  padding: 5px 12px;' +
          '  background: #fff;' +
          '  border: 1.5px solid #f0c14b;' +
          '  border-radius: 999px;' +
          '  color: #5a4a00;' +
          '  font-size: 13px; font-weight: 600;' +
          '  transition: all 0.15s;' +
          '}' +
          '.creative-keyword-box .kw-chip.checked {' +
          '  background: linear-gradient(135deg, #4ade80 0%, #16a34a 100%);' +  // 연녹 → 진녹
          '  color: #fff;' +
          '  border-color: #15803d;' +
          '  box-shadow: 0 2px 8px rgba(22, 163, 74, 0.4);' +
          '  transform: translateY(-1px);' +  // 살짝 떠 보임
          '}' +
          '.creative-keyword-box .kw-chip.checked::before {' +
          '  content: "✓ "; font-weight: 800; margin-right: 2px;' +
          '}' +
          '.creative-keyword-box .kw-count {' +
          '  font-size: 12px; color: #b8860b; font-weight: 700;' +
          '  background: rgba(255,255,255,0.7); padding: 2px 8px; border-radius: 999px;' +
          '}';
        document.head.appendChild(styleEl);
      }

      // 서술어형 키워드 → 단어(명사/어간) 기준으로 넓게 인식
      //  '섭취하다' → 표시·매칭 모두 '섭취' (섭취했어요/섭취하면 전부 체크)
      //  '꾸짖다' 등 고유 용언 → 표시는 그대로, 매칭은 어간 '꾸짖' (어간 2자 이상일 때만 — '식다'는 오인식 방지 위해 그대로)
      //  '마그마 바다'처럼 공백 있는 명사는 변환 안 함
      function kwForms(kw) {
        let w = String(kw).trim();
        // 끝의 괄호 보충설명 제거: "마그마(녹은 돌)"→"마그마", "지각(지구의 껍질)"→"지각"
        //  (괄호 때문에 "마그마(녹은 돌)" 전체를 적어야 인식되던 문제 해소 — 표시·매칭 모두 낱말로)
        const _noParen = w.replace(/\s*[\(（][^\(（\)）]*[\)）]\s*$/, '').trim();
        if (_noParen) w = _noParen;
        if (w.indexOf(' ') === -1 && /다$/.test(w)) {
          if (/하다$/.test(w) && w.length >= 4) {
            const noun = w.slice(0, -2);
            return { label: noun, match: noun };
          }
          const stem = w.slice(0, -1);
          if (stem.length >= 2) return { label: w, match: stem };
        }
        return { label: w, match: w };
      }
      // 칩 HTML 생성
      const chipsHtml = vocabKeywords.map(function(kw) {
        const f = kwForms(kw);
        // 데이터 속성에 들어가니 따옴표 escape
        const safe = String(f.label).replace(/"/g, '&quot;');
        const safeMatch = String(f.match).replace(/"/g, '&quot;');
        return '<span class="kw-chip" data-kw="' + safeMatch + '">' + safe + '</span>';
      }).join(' ');

      keywordBox.innerHTML =
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">' +
          '<div style="font-weight: 700; color: #b8860b;">💡 본문에서 배운 키워드를 2개 이상 활용해서 작성해보세요</div>' +
          '<div class="kw-count">0/' + vocabKeywords.length + ' 사용</div>' +
        '</div>' +
        '<div style="display:flex; flex-wrap:wrap; gap:6px;">' + chipsHtml + '</div>';

      // 동기화 함수 — textarea 본문에 키워드 포함 여부로 .checked 토글
      function syncCreativeKeywords() {
        const ta = document.getElementById('creative-input');
        if (!ta) return;
        const text = ta.value || '';
        const chips = document.querySelectorAll('.creative-keyword-box .kw-chip');
        let checked = 0;
        chips.forEach(function(chip) {
          const kw = chip.dataset.kw;
          if (kw && text.indexOf(kw) !== -1) {
            chip.classList.add('checked');
            checked++;
          } else {
            chip.classList.remove('checked');
          }
        });
        const counter = document.querySelector('.creative-keyword-box .kw-count');
        if (counter) counter.textContent = checked + '/' + chips.length + ' 사용';
      }

      // textarea 이벤트는 1회만 등록 (중복 방지)
      const taKw = document.getElementById('creative-input');
      if (taKw && !taKw.dataset.kwBound) {
        taKw.addEventListener('input', syncCreativeKeywords);
        taKw.dataset.kwBound = '1';
      }
      window.syncCreativeKeywords = syncCreativeKeywords;
      // 초기 동기화 (저장 복원 / OCR 채움 / 단원 전환 시)
      syncCreativeKeywords();
    }
  }

    /* ===== 뒤로 가기 확인 팝업 ===== */
    function showBackConfirm() {
      const overlay = document.getElementById('back-confirm-overlay');
      if (overlay) {
        overlay.classList.add('show');
      }
    }

    function hideBackConfirm() {
      const overlay = document.getElementById('back-confirm-overlay');
      if (overlay) {
        overlay.classList.remove('show');
      }
    }

    function goToMenu() {
      // iframe 내부에서 실행 중인지 확인
      if (window.parent && window.parent !== window) {
        // 부모 창(menu.html)의 모달 닫기 함수 호출
        try {
          if (window.parent.closeUnitModal) {
            window.parent.closeUnitModal();
          }
        } catch (e) {
          console.log('모달 닫기 실패, 페이지 이동:', e);
          window.location.href = '/menu.html';
        }
      } else {
        // 일반 브라우저에서 직접 열었을 때는 메뉴로 이동
        window.location.href = '/menu.html';
      }
    }

    // 브라우저 뒤로 가기 감지
    window.addEventListener('popstate', (e) => {
      e.preventDefault();
      showBackConfirm();
      // 히스토리를 다시 앞으로 밀어서 뒤로 가기를 막음
      history.pushState(null, '', location.href);
    });

    // 페이지 로드 시 히스토리 상태 추가
    window.addEventListener('load', () => {
      history.pushState(null, '', location.href);
    });

    /* ===== 원형 스탑워치 ===== */
    // window 객체로 선언하여 개별 페이지에서 덮어쓸 수 있도록 함
    window.timer = window.timer || null;
    window.seconds = window.seconds || 0;
    window.isRunning = window.isRunning || false;
    window.RADIUS = 45;
    window.CIRCUMFERENCE = 2 * Math.PI * window.RADIUS;
    window.TOTAL_SECONDS = 600; // 10분
    window.formatTime = function(sec){ const m=String(Math.floor(sec/60)).padStart(2,'0'); const s=String(sec%60).padStart(2,'0'); return `${m}:${s}`; };
    window.updateDisplay = function(){ const t=document.getElementById("timer-text"); if (t) t.textContent = window.formatTime(window.seconds); window.updateRing(); };
    window.updateRing = function(){ const c=document.querySelector(".timer-ring .progress"); if(!c) return; const r=(window.seconds%window.TOTAL_SECONDS)/window.TOTAL_SECONDS; c.style.strokeDashoffset = window.CIRCUMFERENCE - r*window.CIRCUMFERENCE; };
    window.startTimer = function(){ if(!window.isRunning){ window.isRunning=true; const b=document.getElementById("timer-display"); b.classList.remove("paused","reset"); b.classList.add("active"); window.timer=setInterval(()=>{ window.seconds++; window.updateDisplay(); },1000);} };
    window.pauseTimer = function(){ clearInterval(window.timer); window.isRunning=false; const b=document.getElementById("timer-display"); b.classList.remove("active"); b.classList.add("paused"); };
    window.resetTimer = function(){ clearInterval(window.timer); window.isRunning=false; const m=document.getElementById("minute-input"), s=document.getElementById("second-input"); if(m) m.value=Math.floor(window.seconds/60); if(s) s.value=window.seconds%60; window.seconds=0; window.updateDisplay(); const b=document.getElementById("timer-display"); b.classList.remove("active","paused"); b.classList.add("reset"); };

    /* ===== 공통: 학생정보/파일명 ===== */
    function getStudentInfo(){ const grade=document.getElementById('student-grade')?.value.trim()||''; const name=document.getElementById('student-name')?.value.trim()||''; return {grade,name}; }
    function ensureStudentInfo(){ const {grade,name}=getStudentInfo(); return grade!=='' && name!==''; }
    function buildFilename(base){ const {grade,name}=getStudentInfo(); let extra=''; if(grade) extra+='_'+grade; if(name) extra+='_'+name; extra=extra.replace(/[\/\\\s]+/g,'_'); return base.replace(/\.pdf$/,'')+extra+'.pdf'; }

    /* ===== 캡처 → PDF ===== */
    async function captureElementToPDF(elementId, filenameBase, options = {}) {
      // PDF 다운로드 비활성화 (나중에 다시 활성화하려면 아래 return 삭제)
      return;

      try {
        // 📖 분할 스크롤 일시 해제 — 고정높이+overflow 상태로 캡처하면 화면 밖 내용이 잘림
        if (window.__lcReadingSplitPause) window.__lcReadingSplitPause();
        window.scrollTo(0,0);
        const target = document.getElementById(elementId);
        if (!target) return;

        const finalFilename = buildFilename(filenameBase);

        const prevPosition = target.style.position;
        let tempInfo = null;
        if (options.withStudentInfo) {
          const { grade, name } = getStudentInfo();
          if (!target.style.position || target.style.position === '') target.style.position = 'relative';

          tempInfo = document.createElement('div');
          tempInfo.innerHTML = `<strong>학년:</strong> ${grade || '-'} &nbsp; | &nbsp; <strong>이름:</strong> ${name || '-'}`;
          tempInfo.style.position = 'absolute';
          tempInfo.style.top = '0'; tempInfo.style.left = '0'; tempInfo.style.right = '0';
          tempInfo.style.background = '#fff7ea'; tempInfo.style.borderBottom = '1px solid #f3d3b4';
          tempInfo.style.padding = '6px 12px'; tempInfo.style.fontSize = '13px'; tempInfo.style.color = '#5b4334';
          tempInfo.style.zIndex = '999'; tempInfo.style.pointerEvents = 'none';
          target.appendChild(tempInfo);
        }

        const canvas = await html2canvas(target, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p','mm','a4');
        const pdfW = pdf.internal.pageSize.getWidth();
        const pdfH = pdf.internal.pageSize.getHeight();

        const imgW = pdfW;
        const imgH = canvas.height * imgW / canvas.width;

        let heightLeft = imgH;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgW, imgH);
        heightLeft -= pdfH;

        while (heightLeft > 0) {
          position = heightLeft - imgH;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgW, imgH);
          heightLeft -= pdfH;
        }

        if (tempInfo) target.removeChild(tempInfo);
        target.style.position = prevPosition;

        pdf.save(finalFilename);
      } catch (e) {
        console.error(e);
        alert("PDF 만드는 중에 이미지 때문에 캡처가 막혔어. BRAINON.png를 빼거나 같은 경로로 옮겨줘!");
      } finally {
        // 📖 분할 스크롤 복원 (캡처 가드 해제)
        if (window.__lcReadingSplitResume) window.__lcReadingSplitResume();
      }
    }

    /* ===== 오버레이 ===== */
    function showSubmitOverlay(message) {
      const overlay = document.getElementById("submit-overlay");
      const textBox = document.getElementById("submit-overlay-text");
      textBox.textContent = message;
      overlay.style.display = "flex";
      overlay.classList.add("show");
      setTimeout(() => { overlay.classList.remove("show"); overlay.style.display = "none"; }, 2600);
    }
    // confetti 라이브러리 동적 로드
    if (typeof confetti === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
      document.head.appendChild(script);
    }

    /* ===== 분석리포트 갱신 ===== */
    // 랜덤 피드백 메시지 데이터
    const feedbackMessages = {
      q1: {
        success: [
          '글의 핵심을 정확히 잡아내는 능력이 뛰어나서 어떤 글도 자신 있게 이해할 수 있어요!',
          '중요한 내용을 빠르게 찾아내는 감각이 좋아서 전체 흐름을 안정적으로 파악하고 있어요!',
          '중심 생각을 명확하게 읽어내는 힘이 있어 지문을 깊이 있게 이해하는 데 큰 장점이 있어요!',
          '핵심을 흔들림 없이 정확히 이해해 주어서 읽기 과정이 아주 안정적이에요!',
          '필요한 정보와 그렇지 않은 정보를 구별하는 눈이 뛰어나 글 해석에 큰 강점이 보여요!'
        ],
        warning: [
          '핵심 내용을 찾는 과정이 조금 흔들릴 수 있지만, 중심 문장만 잡아도 훨씬 수월해질 거예요!',
          '중요한 부분이 살짝 흐려졌지만, 요점 정리 연습을 조금만 더 하면 금방 좋아질 실력이에요!',
          '글의 중심이 한 번에 보이지 않을 때도 있지만, 지금처럼 꾸준히 연습하면 확실히 잡힐 거예요!',
          '핵심 이해에서 약간의 혼란이 있었지만, 방향은 맞고 있어서 바로 성장할 여지가 커요!',
          '중심 내용을 선명하게 잡는 연습이 필요하지만, 이미 기본기가 있어 금방 탄탄해질 거예요!'
        ]
      },
      q2: {
        success: [
          '글의 전개 흐름을 매끄럽게 읽어내는 능력이 뛰어나서 전체 구조가 한눈에 보이는 느낌이에요!',
          '설명·전개·예시 구조를 자연스럽게 구분해내는 감각이 아주 좋아요!',
          '글이 어떤 방식으로 구성되었는지 빠르게 파악하는 능력이 돋보여요!',
          '구조적 연결을 잘 읽어내서 글 전체가 정말 명확하게 보이고 있어요!',
          '문단 간 관계를 자연스럽게 이해해 흐름을 읽는 데 강점이 있어요!'
        ],
        warning: [
          '전개 흐름이 헷갈릴 수 있지만, 순서와 목적만 잡으면 구조는 금방 보이기 시작해요!',
          '글의 구성 방식이 조금 어렵게 느껴질 수 있지만, 반복 연습으로 충분히 잡아갈 수 있어요!',
          '구조 파악이 살짝 흔들렸지만, 문단 역할을 하나씩 보면 훨씬 쉬워질 거예요!',
          '흐름 이해가 조금 막혔지만, 이미 기본 틀은 알고 있어서 금방 올라갈 실력이에요!',
          '구조가 복잡하게 느껴질 수 있지만, 차분히 분석하면 충분히 따라갈 수 있어요!'
        ]
      },
      q3: {
        success: [
          '문맥에 따라 단어의 의미를 정확히 파악하는 능력이 좋아서 읽기 안정감이 뛰어나요!',
          '단어가 지문에서 어떤 역할을 하는지 자연스럽게 이해하고 있어요!',
          '어휘 변화를 문맥 속에서 정확하게 잡아내는 감각이 굉장히 좋네요!',
          '낯선 단어도 글의 흐름으로 유추해내는 힘이 있어 독해가 매끄러워요!',
          '어휘가 문맥에 따라 달라지는 의미를 섬세하게 읽어내는 능력이 뛰어나요!'
        ],
        warning: [
          '모르는 단어가 나와도 문맥 힌트를 더 찾는 연습을 하면 이해가 훨씬 쉬워질 거예요!',
          '어휘 의미가 조금 헷갈릴 때도 있지만, 문장 구조를 함께 보면 금방 해결돼요!',
          '단어 의미가 막힐 때가 있었지만, 흐름을 천천히 읽으면 충분히 유추할 수 있어요!',
          '어휘 파악이 어려울 수 있지만, 연습할수록 문맥의 도움을 잘 받을 수 있어요!',
          '낯선 단어가 부담될 수 있지만, 의미를 찾는 기초 감각은 이미 탄탄해요!'
        ]
      },
      q4: {
        success: [
          '여러 정보를 연결해 숨은 의미를 찾아내는 능력이 뛰어나 고난도 문제에도 강해요!',
          '글의 내용 뒤에 숨은 의도를 자연스럽게 이해하는 능력이 돋보여요!',
          '단서를 모아 결론을 도출하는 추론 능력이 정말 탄탄해요!',
          '여러 문장을 통합해 스스로 의미를 정리하는 힘이 매우 좋아요!',
          '글 속에 드러나지 않은 의도까지 잘 캐치해서 통찰력이 뛰어나요!'
        ],
        warning: [
          '깊게 생각해야 하는 부분에서 막힘이 있었지만, 이런 문제는 경험을 쌓으면 훨씬 쉬워져요!',
          '숨은 의미를 찾는 과정이 어려웠지만, 차근차근 단서를 모으면 충분히 해결할 수 있어요!',
          '내용을 통합하는 데 약간 어려움이 있었지만, 전체 흐름을 다시 보면 답이 보여요!',
          '추론 과정이 복잡하게 느껴질 수 있지만, 기본 방향은 잘 잡혀 있었어요!',
          '통합적 사고가 아직 다듬어지지 않았지만, 꾸준히 연습하면 빠르게 성장할 수 있어요!'
        ]
      },
      q5: {
        success: [
          '글의 내용을 자신의 생각과 자연스럽게 연결해 판단하는 능력이 뛰어나요!',
          '제시된 정보를 비판적으로 바라보는 시각이 아주 좋아요!',
          '글의 논리를 분석하고 자기 의견으로 확장하는 능력이 돋보여요!',
          '주어진 상황을 새로운 관점으로 적용하는 힘이 탄탄해요!',
          '글 속 메시지를 자기 삶과 연결해 깊이 있게 해석하는 능력이 뛰어나요!'
        ],
        warning: [
          '비판적 해석이 조금 어려웠지만, 질문을 던지며 읽으면 충분히 더 좋아질 수 있어요!',
          '적용 문제에서 고민이 되었지만, 사고폭을 조금만 넓히면 바로 해결돼요!',
          '자기 의견을 정리하는 과정이 막힐 수 있지만, 구조를 잡아 보면 훨씬 쉬워져요!',
          '비판적 시각이 살짝 흔들렸지만, 이미 기본 감각은 있어서 조금만 다듬으면 돼요!',
          '적용 단계에서 어려움이 있었지만, 내용 이해도를 보면 곧바로 성장할 수 있는 실력이에요!'
        ]
      }
    };

    function getRandomMessage(questionKey, isSuccess) {
      const messages = feedbackMessages[questionKey][isSuccess ? 'success' : 'warning'];
      return messages[Math.floor(Math.random() * messages.length)];
    }

    function updateReportPanel(data) {
      const r1 = document.querySelector('#tab-report .rp-1');
      const r2 = document.querySelector('#tab-report .rp-2');
      const r3 = document.querySelector('#tab-report .rp-3');
      const r4 = document.querySelector('#tab-report .rp-4');
      const r5 = document.querySelector('#tab-report .rp-5');
      const log = document.getElementById('report-log');

      [r1,r2,r3,r4,r5].forEach(el => el && el.classList.remove('ok'));
      if (data.q1ok) r1?.classList.add('ok');
      if (data.q2ok) r2?.classList.add('ok');
      if (data.q3ok) r3?.classList.add('ok');
      if (data.q4ok) r4?.classList.add('ok');
      if (data.q5ok) r5?.classList.add('ok');

      // 박스 형태로 결과 표시 (랜덤 메시지)
      if (log) {
        const items = [
          { label: '① 핵심 이해력', ok: data.q1ok, key: 'q1' },
          { label: '② 구조 파악력', ok: data.q2ok, key: 'q2' },
          { label: '③ 어휘 맥락력', ok: data.q3ok, key: 'q3' },
          { label: '④ 추론·통합력', ok: data.q4ok, key: 'q4' },
          { label: '⑤ 비판·적용력', ok: data.q5ok, key: 'q5' }
        ];

        log.innerHTML = items.map(item => {
          const className = item.ok ? 'success' : 'warning';
          const emoji = item.ok ? '❤️' : '😅';
          const message = getRandomMessage(item.key, item.ok);
          return `<div class="report-log-item ${className}">
            <span>${item.label}: ${message} ${emoji}</span>
          </div>`;
        }).join('');
      }
    }

    /* ===== 레이더 차트 ===== */
    window.drawRadarChart = function drawRadarChart(scores) {
      const canvas = document.getElementById('report-radar');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const cx = w/2, cy = h/2, maxR = 130, steps = 5, maxScore = 10;

      const labels = ["① 핵심 이해력","② 구조 파악력","③ 어휘 맥락력","④ 추론·통합력","⑤ 비판·적용력"];
      const values = [scores.literal, scores.structural, scores.lexical, scores.inferential, scores.critical];

      ctx.strokeStyle = "#d3c9bd"; ctx.lineWidth = 1;
      for (let s=1; s<=steps; s++){
        const r = (maxR/steps)*s; ctx.beginPath();
        for (let i=0;i<5;i++){
          const ang = -Math.PI/2 + (Math.PI*2/5)*i;
          const x = cx + r*Math.cos(ang), y = cy + r*Math.sin(ang);
          if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.closePath(); ctx.stroke();
      }

      ctx.fillStyle = "#3b2f27"; ctx.font = "bold 12px sans-serif";
      for (let i=0;i<5;i++){
        const ang = -Math.PI/2 + (Math.PI*2/5)*i;
        const x = cx + maxR*Math.cos(ang), y = cy + maxR*Math.sin(ang);
        ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(x,y); ctx.stroke();
        const lx = cx + (maxR+22)*Math.cos(ang), ly = cy + (maxR+22)*Math.sin(ang);
        ctx.textAlign = "center"; ctx.fillText(labels[i], lx, ly);
      }

      ctx.beginPath();
      for (let i=0;i<5;i++){
        const ang = -Math.PI/2 + (Math.PI*2/5)*i;
        const ratio = Math.max(0, Math.min(values[i]/maxScore, 1));
        const r = maxR * ratio;
        const x = cx + r*Math.cos(ang), y = cy + r*Math.sin(ang);
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.closePath(); ctx.fillStyle="rgba(192,74,59,0.25)"; ctx.fill();
      ctx.strokeStyle="#c04a3b"; ctx.lineWidth=2; ctx.stroke();

      ctx.fillStyle="#c04a3b";
      for (let i=0;i<5;i++){
        const ang = -Math.PI/2 + (Math.PI*2/5)*i;
        const ratio = Math.max(0, Math.min(values[i]/maxScore, 1));
        const r = maxR * ratio;
        const x = cx + r*Math.cos(ang), y = cy + r*Math.sin(ang);
        ctx.beginPath(); ctx.arc(x,y,3.5,0,Math.PI*2); ctx.fill();
      }
    }

    /* ===== 본문 채점 ===== */
    let fullResultHTML = "";
    function gradeQuiz() {
      // 콘텐츠에서 정답과 해설 가져오기
      const unit = window.CUR_UNIT || 'geo_01';
      const pack = window.CONTENTS && window.CONTENTS[unit];

      // 콘텐츠에서 answerKey 가져오기 (없으면 기본값 사용)
      const answerKey = (pack && pack.answerKey) ? pack.answerKey : {
        q1: "2",
        q2: "3",
        q3_1: ["경계"],
        q3_2: ["일반도"],
        q4_1: ["디지털", "디지털지도", "디지털 지도"],
        q4_2: ["실시간"]
      };

      // 콘텐츠에서 explain 가져오기 (없으면 기본값 사용)
      const explain = (pack && pack.explain) ? pack.explain : {
        q1: "해설: 지도에는 단순 길 안내를 넘어 지역의 생활 모습과 자연환경 정보가 들어 있어 세상을 이해하는 창이 됨.",
        q2: "해설: 주제도는 교통·관광·기후처럼 한 주제에 집중해 정보를 표현하는 지도.",
        q3: "해설: 산과 강, 도시와 나라의 경계를 보여 주는 지도는 '일반도'라고 합니다.",
        q4: "해설: 디지털 지도는 전자기기에서 실시간으로 정보를 확인할 수 있는 지도입니다.",
        q5: "서술형 예시: 지도를 통해 지역의 구조, 사람들의 생활, 자연환경을 함께 읽어내는 사람이라는 뜻."
      };

      const quizBlocks = document.querySelectorAll('#tab-reading .quiz-block');
      const numLabels = ["01","02","03","04","05"];
      quizBlocks.forEach((block, idx) => {
        const numEl = block.querySelector('.quiz-num');
        const markEl = numEl.querySelector('.mark');
        numEl.textContent = numLabels[idx];
        numEl.appendChild(markEl);
        numEl.classList.remove('correct','wrong');
        markEl.textContent = "";
      });

      let score = 0;
      let totalAuto = 4;
      let shortMsgs = [];
      let fullMsgs = [];

      // 1번
      const q1 = document.querySelector('input[name="q1"]:checked');
      const q1Num = quizBlocks[0].querySelector('.quiz-num');
      const q1Mark = q1Num.querySelector('.mark');
      const q1ok = (q1 && q1.value === answerKey.q1);
      if (q1ok) { score++; q1Num.classList.add('correct'); q1Mark.textContent="⭕"; shortMsgs.push("① 정답 ✅"); fullMsgs.push("① 정답 ✅ " + explain.q1); }
      else { q1Num.classList.add('wrong'); q1Mark.textContent="✖"; shortMsgs.push("① 오답 ❌"); fullMsgs.push("① 오답 ❌ " + explain.q1); }

      // 2번
      const q2 = document.querySelector('input[name="q2"]:checked');
      const q2Num = quizBlocks[1].querySelector('.quiz-num');
      const q2Mark = q2Num.querySelector('.mark');
      const q2ok = (q2 && q2.value === answerKey.q2);
      if (q2ok) { score++; q2Num.classList.add('correct'); q2Mark.textContent="⭕"; shortMsgs.push("② 정답 ✅"); fullMsgs.push("② 정답 ✅ " + explain.q2); }
      else { q2Num.classList.add('wrong'); q2Mark.textContent="✖"; shortMsgs.push("② 오답 ❌"); fullMsgs.push("② 오답 ❌ " + explain.q2); }

      // 3번 (객관식 또는 빈칸)
      const q3Num = quizBlocks[2].querySelector('.quiz-num');
      const q3Mark = q3Num.querySelector('.mark');
      let q3ok = false;
      if (answerKey.q3 && typeof answerKey.q3 === 'string') {
        // 객관식: answerKey.q3 = '2' 형태
        const q3Radio = document.querySelector('input[name="q3"]:checked');
        q3ok = (q3Radio && q3Radio.value === answerKey.q3);
      } else if (answerKey.q3_1) {
        // 빈칸: answerKey.q3_1 = ['답'] 형태
        const q3_1 = document.getElementById("q3-1")?.value.trim() || '';
        const q3_2 = document.getElementById("q3-2")?.value.trim() || '';
        const ok3_1 = answerKey.q3_1.some(a => a.replace(/\s+/g,"").toLowerCase() === q3_1.replace(/\s+/g,"").toLowerCase());
        const ok3_2 = answerKey.q3_2.some(a => a.replace(/\s+/g,"").toLowerCase() === q3_2.replace(/\s+/g,"").toLowerCase());
        q3ok = (ok3_1 && ok3_2);
      }
      if (q3ok) { score++; q3Num.classList.add('correct'); q3Mark.textContent="⭕"; shortMsgs.push("③ 정답 ✅"); fullMsgs.push("③ 정답 ✅ " + explain.q3); }
      else { q3Num.classList.add('wrong'); q3Mark.textContent="✖"; shortMsgs.push("③ 오답 ❌"); fullMsgs.push("③ 오답 ❌ " + explain.q3); }

      // 4번 (객관식 또는 빈칸)
      const q4Num = quizBlocks[3].querySelector('.quiz-num');
      const q4Mark = q4Num.querySelector('.mark');
      let q4ok = false;
      if (answerKey.q4 && typeof answerKey.q4 === 'string') {
        // 객관식: answerKey.q4 = '3' 형태
        const q4Radio = document.querySelector('input[name="q4"]:checked');
        q4ok = (q4Radio && q4Radio.value === answerKey.q4);
      } else if (answerKey.q4_1) {
        // 빈칸: answerKey.q4_1 = ['답'] 형태
        const q4_1 = document.getElementById("q4-1")?.value.trim() || '';
        const q4_2 = document.getElementById("q4-2")?.value.trim() || '';
        const ok4_1 = answerKey.q4_1.some(a => a.replace(/\s+/g,"").toLowerCase() === q4_1.replace(/\s+/g,"").toLowerCase());
        const ok4_2 = answerKey.q4_2.some(a => a.replace(/\s+/g,"").toLowerCase() === q4_2.replace(/\s+/g,"").toLowerCase());
        q4ok = (ok4_1 && ok4_2);
      }
      if (q4ok) { score++; q4Num.classList.add('correct'); q4Mark.textContent="⭕"; shortMsgs.push("④ 정답 ✅"); fullMsgs.push("④ 정답 ✅ " + explain.q4); }
      else { q4Num.classList.add('wrong'); q4Mark.textContent="✖"; shortMsgs.push("④ 오답 ❌"); fullMsgs.push("④ 오답 ❌ " + explain.q4); }

      // 5번 서술형
      const essay = document.getElementById("q5").value.trim().toLowerCase();
      const q5Num = quizBlocks[4].querySelector('.quiz-num');
      const q5Mark = q5Num.querySelector('.mark');
      // 콘텐츠에서 essayKeywords 가져오기 (없으면 기본값 사용)
      const essayKeywords = (pack && pack.essayKeywords) ? pack.essayKeywords : ["지도의 정보를 통해","생활","자연환경","구조","공간","세상","다양성","이해","지역","특징","주제도","일반도"];
      let hit = 0;
      essayKeywords.forEach(kw => { if (essay.includes(kw.replace(/\s+/g,""))) hit++; });
      let q5ok = false;

      if (essay.length === 0) {
        q5Num.classList.add('wrong'); q5Mark.textContent="✖";
        shortMsgs.push("⑤ 서술형: 미작성 ❌");
        fullMsgs.push("⑤ 서술형: 미작성 ❌ " + explain.q5);
      } else if (hit >= 1) {
        q5Num.classList.add('correct'); q5Mark.textContent="⭕";
        shortMsgs.push("⑤ 서술형: 핵심어 표현 감지 ✅");
        fullMsgs.push("⑤ 서술형: 핵심어 표현 감지 ✅ " + explain.q5);
        q5ok = true;
      } else {
        q5Num.classList.add('wrong'); q5Mark.textContent="✖";
        shortMsgs.push("⑤ 서술형: 핵심어 표현 부족 ❌");
        fullMsgs.push("⑤ 서술형: 핵심어 표현 부족 ❌ " + explain.q5);
      }

      const box = document.getElementById("grade-result");
      box.style.display = "block";
      box.innerHTML = `<p><strong>점수: ${score} / ${totalAuto}</strong></p>` + shortMsgs.map(m => `<p>${m}</p>`).join("");
      fullResultHTML = `<p><strong>점수: ${score} / ${totalAuto}</strong></p>` + fullMsgs.map(m => `<p>${m}</p>`).join("");

      document.getElementById("grade-btn").style.display = "inline-block";
      document.getElementById("reset-btn").style.display = "inline-block";
      document.getElementById("submit-btn").style.display = "inline-block";

      // ★ 전역 상태에 저장
      window.reportState.q1ok = q1ok;
      window.reportState.q2ok = q2ok;
      window.reportState.q3ok = q3ok;
      window.reportState.q4ok = q4ok;
      window.reportState.q5ok = q5ok;

      // ✅ 본문학습 채점 완료 플래그 설정
      window.isReadingGraded = true;

      // ★ 분석리포트 텍스트/박스 동기화
      updateReportPanel({
        q1ok: window.reportState.q1ok,
        q2ok: window.reportState.q2ok,
        q3ok: window.reportState.q3ok,
        q4ok: window.reportState.q4ok,
        q5ok: window.reportState.q5ok,
        messages: (function(){
          const lexicalRatio = (typeof window.reportState.vocabScoreRatio === "number") ? window.reportState.vocabScoreRatio : 0;
          const lexicalOk = lexicalRatio >= 0.7;
          return [
            "① 핵심 이해력(객관식): " + (window.reportState.q1ok ? "핵심 이해력이 좋아요! ✅" : "보완 필요해요 ❗"),
            "② 구조 파악력(객관식): " + (window.reportState.q2ok ? "구조 파악력이 좋아요! ✅" : "보완 필요해요 ❗"),
            "③ 어휘 맥락력(빈칸): " + (lexicalOk ? "어휘 맥락력이 좋아요! ✅" : "어휘 복습이 필요해요 ❗"),
            "④ 추론·통합력(빈칸): " + (window.reportState.q4ok ? "추론·통합력이 좋아요! ✅" : "보완 필요해요 ❗"),
            "⑤ 비판·적용력(서술형): " + (window.reportState.q5ok ? "비판·적용력이 좋아요! ✅" : "보완 필요해요 ❗")
          ];
        })()
      });

      // 레이더 차트
      drawRadarChart({
        literal:     window.reportState.q1ok ? 10 : 6,
        structural:  window.reportState.q2ok ? 10 : 6,
        lexical:     window.reportState.q3ok ? 10 : 6,
        inferential: window.reportState.q4ok ? 10 : 6,
        critical:    window.reportState.q5ok ? 10 : 6
      });

      // 어휘 피드백 반영
      const lexicalRatio = (typeof window.reportState.vocabScoreRatio === "number") ? window.reportState.vocabScoreRatio : 0;
      const lexicalFromRatio = Math.round(lexicalRatio * 10);
      renderFeedback({
        literal:    window.reportState.q1ok ? 10 : 6,
        structural: window.reportState.q2ok ? 10 : 6,
        lexical:    lexicalFromRatio,
        inferential:window.reportState.q4ok ? 10 : 6,
        critical:   window.reportState.q5ok ? 10 : 6
      });

      // ★ localStorage에 분석리포트 상태 저장 (분석리포트 탭 즉시 반영용)
      // unit 변수는 위에서 이미 선언됨
      const storageKey = `dan-geo-report-state:${unit}`;
      console.log(`[gradeQuiz] unit=${unit}로 localStorage에 저장`);
      const reportDataToSave = {
        q1ok: window.reportState.q1ok,
        q2ok: window.reportState.q2ok,
        q3ok: window.reportState.q3ok,
        q4ok: window.reportState.q4ok,
        q5ok: window.reportState.q5ok,
        vocabScoreRatio: window.reportState.vocabScoreRatio,
        literal: window.reportState.q1ok ? 10 : 6,
        structural: window.reportState.q2ok ? 10 : 6,
        lexical: lexicalFromRatio,
        inferential: window.reportState.q4ok ? 10 : 6,
        critical: window.reportState.q5ok ? 10 : 6,
        // 본문학습 입력값도 저장
        inputs: {
          q1: q1 ? q1.value : '',
          q2: q2 ? q2.value : '',
          // 객관식 q3, q4 라디오 버튼 값 저장
          q3: (function() {
            const q3Radio = document.querySelector('input[name="q3"]:checked');
            return q3Radio ? q3Radio.value : '';
          })(),
          q4: (function() {
            const q4Radio = document.querySelector('input[name="q4"]:checked');
            return q4Radio ? q4Radio.value : '';
          })(),
          // 빈칸형 q3, q4 텍스트 입력 값 저장
          q3_1: document.getElementById("q3-1")?.value || '',
          q3_2: document.getElementById("q3-2")?.value || '',
          q4_1: document.getElementById("q4-1")?.value || '',
          q4_2: document.getElementById("q4-2")?.value || '',
          q5: document.getElementById("q5")?.value || ''
        },
        resultHTML: fullResultHTML
      };
      localStorage.setItem(storageKey, JSON.stringify(reportDataToSave));

      // ★ 서버에도 저장
      saveUnitProgressToServer({
        reportState: reportDataToSave
      });

      // ★ 분석리포트 탭 즉시 업데이트
      refreshReportTab();
    }

    function resetQuiz() {
      // 페이지별 커스텀 resetQuiz가 있으면 그것을 호출
      if (window._customResetQuiz) {
        window._customResetQuiz();
        return;
      }

      // ★ 정답 근거 하이라이트 제거
      if (typeof clearEvidenceHighlights === 'function') {
        clearEvidenceHighlights();
      }

      document.querySelectorAll('#tab-reading input[type="radio"]').forEach(r => r.checked = false);
      const q31 = document.getElementById("q3-1"); if (q31) q31.value = "";
      const q32 = document.getElementById("q3-2"); if (q32) q32.value = "";
      const q41 = document.getElementById("q4-1"); if (q41) q41.value = "";
      const q42 = document.getElementById("q4-2"); if (q42) q42.value = "";
      const q5 = document.getElementById("q5"); if (q5) q5.value = "";

      const quizBlocks = document.querySelectorAll('#tab-reading .quiz-block');
      const numLabels = ["01","02","03","04","05"];
      quizBlocks.forEach((block, idx) => {
        const numEl = block.querySelector('.quiz-num');
        if (!numEl) return;
        const markEl = numEl.querySelector('.mark');
        numEl.textContent = numLabels[idx];
        if (markEl) numEl.appendChild(markEl);
        numEl.classList.remove('correct','wrong');
        if (markEl) markEl.textContent = "";
      });

      const resultBox = document.getElementById("grade-result");
      if (resultBox) {
        resultBox.style.display = "none";
        resultBox.innerHTML = "";
      }
      fullResultHTML = "";

      // solutions-box 제거 (제출하기에서 생성된 해설 박스)
      const solutionsBox = document.getElementById("solutions-box");
      if (solutionsBox) {
        solutionsBox.remove();
      }

      // 버튼 처리 - 페이지에 따라 다른 버튼이 있을 수 있음
      const gradeBtn = document.getElementById("grade-btn");
      const resetBtn = document.getElementById("reset-btn");
      const submitBtn = document.getElementById("submit-btn");
      const saveProgressBtn = document.getElementById("save-progress-btn");

      if (gradeBtn) gradeBtn.style.display = "inline-block";
      if (resetBtn) resetBtn.style.display = "none";
      if (submitBtn) submitBtn.style.display = "none";
      if (saveProgressBtn) saveProgressBtn.style.display = "inline-block";

      reportState = { q1ok:false, q2ok:false, q3ok:false, q4ok:false, q5ok:false, vocabScoreRatio:0 };

      updateReportPanel({ q1ok:false, q2ok:false, q3ok:false, q4ok:false, q5ok:false, messages: ["채점 결과가 초기화되었습니다. 다시 풀고 채점해 주세요."] });

      drawRadarChart({ literal:0, structural:0, lexical:0, inferential:0, critical:0 });
    }

    // 본문 제출
    async function submitQuiz() {
      if (!ensureStudentInfo()) { showSubmitOverlay('학년과 이름을 입력해주세요'); return; }

      // ★ 제출 전에 localStorage에 리포트 상태 저장
      const lexicalRatio = (typeof window.reportState.vocabScoreRatio === "number") ? window.reportState.vocabScoreRatio : 0;
      const lexicalFromRatio = Math.round(lexicalRatio * 10);

      const unit = window.CUR_UNIT || 'geo_01';
      const storageKey = `dan-geo-report-state:${unit}`;
      console.log(`[submitQuiz] unit=${unit}로 localStorage에 저장`);
      localStorage.setItem(storageKey, JSON.stringify({
        q1ok: window.reportState.q1ok,
        q2ok: window.reportState.q2ok,
        q3ok: window.reportState.q3ok,
        q4ok: window.reportState.q4ok,
        q5ok: window.reportState.q5ok,
        vocabScoreRatio: window.reportState.vocabScoreRatio,
        literal: window.reportState.q1ok ? 10 : 6,
        structural: window.reportState.q2ok ? 10 : 6,
        lexical: lexicalFromRatio,
        inferential: window.reportState.q4ok ? 10 : 6,
        critical: window.reportState.q5ok ? 10 : 6
      }));

      console.log('[submitQuiz] localStorage에 리포트 상태 저장 완료');

      // PDF 다운로드 비활성화 (나중에 다시 활성화 가능)
      // await captureElementToPDF('capture-reading', '단단국어_본문학습.pdf', { withStudentInfo: true });
      showSubmitSuccess('본문학습');
      const resultBox = document.getElementById("grade-result");
      resultBox.style.display = "block";
      resultBox.innerHTML = fullResultHTML;
    }

    /* ===== 어휘학습 상태 저장/복원 ===== */
    function saveVocabState() {
      const stu = getCurrentStudent();
      if (!stu) return;
      const stuKey = buildStudentKey(stu);
      const unit = window.CUR_UNIT || 'geo_01';
      const stateKey = `vocab-state:${stuKey}:${unit}`;

      const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
      const vocabData = [];
      blanks.forEach(bw => {
        const input = bw.querySelector('.blank-input');
        const mark = bw.querySelector('.blank-mark');
        vocabData.push({
          value: input.value,
          isCorrect: bw.classList.contains('correct'),
          isWrong: bw.classList.contains('wrong'),
          markText: mark ? mark.textContent : '',
          disabled: input.disabled
        });
      });

      // 채점 완료 여부 (correct 또는 wrong 클래스가 하나라도 있으면 채점됨)
      const isGraded = blanks.length > 0 && Array.from(blanks).some(bw =>
        bw.classList.contains('correct') || bw.classList.contains('wrong')
      );

      const vocabStateData = {
        vocabData: vocabData,
        resultHTML: vocabResultBox ? vocabResultBox.innerHTML : '',
        isGraded: isGraded
      };

      localStorage.setItem(stateKey, JSON.stringify(vocabStateData));
      console.log('[saveVocabState] localStorage 저장 완료:', stateKey);

      // 정식 저장이 완료됐으니 채점 전 입력 초안은 제거
      if (typeof window.clearVocabDraft === 'function') window.clearVocabDraft();

      // ★ 서버에도 저장
      if (typeof saveUnitProgressToServer === 'function') {
        saveUnitProgressToServer({
          vocabState: vocabStateData
        });
        console.log('[saveVocabState] 서버 저장 호출');
      }
    }
    // ★ window에 노출
    window.saveVocabState = saveVocabState;

    function loadVocabState() {
      const stu = getCurrentStudent();
      if (!stu) return;
      const stuKey = buildStudentKey(stu);
      const unit = window.CUR_UNIT || 'geo_01';
      const stateKey = `vocab-state:${stuKey}:${unit}`;

      const saved = localStorage.getItem(stateKey);
      if (!saved) return;

      try {
        const state = JSON.parse(saved);
        const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');

        blanks.forEach((bw, idx) => {
          if (state.vocabData[idx]) {
            const data = state.vocabData[idx];
            const input = bw.querySelector('.blank-input');
            const mark = bw.querySelector('.blank-mark');

            input.value = data.value;
            if (data.isCorrect) bw.classList.add('correct');
            if (data.isWrong) bw.classList.add('wrong');
            if (mark) mark.textContent = data.markText;
            if (data.disabled) input.disabled = true;
          }
        });

        if (state.isGraded) {
          // vocabResultBox가 있으면 결과 표시
          const resultBox = vocabResultBox || document.getElementById('vocab-result');
          if (resultBox) {
            resultBox.innerHTML = state.resultHTML;
            resultBox.style.display = "block";
          }

          // 3버튼 구조 (vocab-grade, vocab-reset, vocab-submit)
          if (vocabGradeBtn) vocabGradeBtn.style.display = "inline-block";
          if (vocabResetBtn) vocabResetBtn.style.display = "inline-block";
          if (vocabSubmitBtn) vocabSubmitBtn.style.display = "inline-block";

          // 2버튼 구조 (vocab-save, vocab-reset)
          const vocabSaveBtn = document.getElementById('vocab-save');
          const vocabResetBtn2 = document.getElementById('vocab-reset');
          if (vocabSaveBtn) vocabSaveBtn.style.display = "none";
          if (vocabResetBtn2) vocabResetBtn2.style.display = "inline-block";
        }

        console.log('[loadVocabState] 복원 완료:', stateKey);
      } catch (e) {
        console.warn('[loadVocabState] 복원 실패:', e);
      }
    }
    // ★ window에 노출
    window.loadVocabState = loadVocabState;

  /* ===== 어휘학습 채점 & 제출 ===== */
  let vocabGradeBtn, vocabResetBtn, vocabSubmitBtn, vocabResultBox;
  let vocabFullResultHTML = "";

  function initVocabButtons() {
    vocabGradeBtn = document.getElementById('vocab-grade');
    vocabResetBtn = document.getElementById('vocab-reset');
    vocabSubmitBtn = document.getElementById('vocab-submit');
    vocabResultBox = document.getElementById('vocab-result');

    // 3버튼 구조가 아닌 경우 (2버튼 구조 - vocab-save, vocab-reset)는 개별 HTML에서 처리
    if (!vocabGradeBtn || !vocabResetBtn || !vocabSubmitBtn || !vocabResultBox) {
      console.log('[initVocabButtons] 3버튼 구조 없음 - 개별 HTML에서 처리됨');
      return;
    }

  vocabGradeBtn.addEventListener('click', () => {
      const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
      let basicMsgs = [];
      let fullMsgs = [];
      let correctCnt = 0;
      const total = blanks.length;

      blanks.forEach((bw, idx) => {
        const ans = bw.dataset.answer.trim();
        const input = bw.querySelector('.blank-input').value.trim();
        const mark = bw.querySelector('.blank-mark');

        const choMap = {
          "지도": ["ㅈㄷ"],
          "지리적 특징": ["ㅈㄹㅈㅌㅈ", "지리적특징"],
          "일반도": ["ㅇㅂㄷ"],
          "주제도": ["ㅈㅈㄷ"],
          "기후도": ["ㄱㅎㄷ"],
          "인구 분포도": ["ㅇㄱㅂㅍㄷ","인구분포도"],
          "디지털 지도": ["ㄷㅈㅌㅈㄷ","ㄷㅈㅌ지도","디지털지도"],
          "내비게이션": ["ㄴㅂㄱㅇㅅ"],
          "실시간": ["ㅅㅅㄱ"]
        };

        const normIn = input.replace(/\s+/g,"").replace(/[\u00B7\u318D\u30FB\uFF65\u2022\u2219\u2027\u3002]/g,"").toLowerCase();
        const normAns = ans.replace(/\s+/g,"").replace(/[\u00B7\u318D\u30FB\uFF65\u2022\u2219\u2027\u3002]/g,"").toLowerCase();

        let ok = false;
        if (normIn === normAns) ok = true;
        else if (choMap[ans] && choMap[ans].includes(normIn)) ok = true;

        bw.classList.remove('correct','wrong');
        if (ok) {
          bw.classList.add('correct');
          if (mark) mark.textContent = "⭕";
          correctCnt++;
          basicMsgs.push(`${idx+1}번: 정답 ✅`);
          fullMsgs.push(`${idx+1}번: 정답 ✅ (${ans})`);
        } else {
          bw.classList.add('wrong');
          if (mark) mark.textContent = "✖";
          basicMsgs.push(`${idx+1}번: 오답 ❌`);
          fullMsgs.push(`${idx+1}번: 오답 ❌ (정답: ${ans})`);
        }
      });

      // 채점 즉시 정답(해설) 표시
      const scorePercent = Math.round((correctCnt / total) * 100);
      vocabResultBox.style.display = "block";
      vocabResultBox.innerHTML =
        `<div style="background:#f5f5f5; padding:12px; border-radius:8px; margin-bottom:10px;">
          <p style="font-size:18px; margin:0;"><strong>📊 채점 결과: ${correctCnt} / ${total} (${scorePercent}점)</strong></p>
        </div>
        <div style="background:#fff; padding:10px; border:1px solid #ddd; border-radius:8px;">
          <p style="font-weight:bold; margin:0 0 8px; color:#333;">📝 정답 해설</p>
          ${fullMsgs.map(m => `<p style="margin:4px 0;">${m.replace('정답 ✅', '<span style="color:#2e7d32">정답 ✅</span>').replace('오답 ❌', '<span style="color:#c62828">오답 ❌</span>').replace(/\(정답: ([^)]+)\)/, '<span style="color:#1565c0; font-weight:bold">(정답: $1)</span>')}</p>`).join("")}
        </div>`;

      vocabFullResultHTML = vocabResultBox.innerHTML;

      // ★ 본문 3번(어휘) 1문항까지 합산한 비율
      const mainQ3Correct = window.reportState.q3ok ? 1 : 0;
      const totalCorrect = correctCnt + mainQ3Correct;
      const totalQuestions = total + 1;
      window.reportState.vocabScoreRatio = totalQuestions > 0 ? (totalCorrect / totalQuestions) : 0;

      // ✅ 어휘학습 채점 완료 플래그 설정
      window.isVocabGraded = true;

      // 🇰🇷 BRAIN한국사(kh_*, khadv_*) 어휘학습 — 전용 KhSubmission에 저장
      try {
        const _khUnit = window.CUR_UNIT || '';
        if (typeof _khUnit === 'string' && (_khUnit.startsWith('kh_') || _khUnit.startsWith('khadv_') || /^[amc]\d{2}$/.test(_khUnit))) {
          const _khStu = getCurrentStudent();
          if (_khStu) {
            const answers = Array.from(blanks).map(bw => (bw.querySelector('.blank-input').value || '').trim());
            isViewAsSaveBlocked().then(function (_blocked) {
              if (_blocked) { console.log('🔒 선생님 모드(view-as) — 한국사 어휘 저장 건너뜀'); return; }
              fetch('/api/kh/save-vocab', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  grade: _khStu.grade,
                  name: _khStu.name,
                  phone: _khStu.phone || '',
                  unit: _khUnit,
                  answers,
                  score: correctCnt,
                  total
                })
              }).then(r => r.json()).then(d => {
                console.log(`[한국사] ${_khUnit} 어휘학습 저장:`, d.ok ? 'OK' : d.message);
              }).catch(e => console.warn('[한국사] save-vocab 실패:', e));
            });
          }
        }
      } catch (e) { console.warn('[한국사] save-vocab 훅 오류:', e); }

      const lexicalScore = Math.round((window.reportState.vocabScoreRatio || 0) * 10);

      drawRadarChart({
        literal:     window.reportState.q1ok ? 10 : 6,
        structural:  window.reportState.q2ok ? 10 : 6,
        lexical:     lexicalScore,
        inferential: window.reportState.q4ok ? 10 : 6,
        critical:    window.reportState.q5ok ? 10 : 6
      });

      updateReportPanel({
        q1ok: window.reportState.q1ok,
        q2ok: window.reportState.q2ok,
        q3ok: true,
        q4ok: window.reportState.q4ok,
        q5ok: window.reportState.q5ok,
        messages: [
          "① 핵심 이해력(객관식): " + (window.reportState.q1ok ? "좋아요 ✅" : "보완 필요해요 ❗"),
          "② 구조 파악력(객관식): " + (window.reportState.q2ok ? "좋아요 ✅" : "보완 필요해요 ❗"),
          "③ 어휘 맥락력(어휘학습): " + ((window.reportState.vocabScoreRatio || 0) >= 0.7 ? "어휘 맥락력이 좋아요! ✅" : "어휘 복습이 해요 ❗") + " (정답 " + (totalCorrect) + " / " + (total + 1) + ")",
          "④ 추론·통합력(빈칸): " + (window.reportState.q4ok ? "좋아요 ✅" : "보완 필요해요 ❗"),
          "⑤ 비판·적용력(서술형): " + (window.reportState.q5ok ? "좋아요 ✅" : "보완 필요해요 ❗")
        ]
      });

      vocabGradeBtn.style.display = "inline-block";
      vocabResetBtn.style.display = "inline-block";
      vocabSubmitBtn.style.display = "inline-block";

      // ✅ 어휘학습 상태 저장
      saveVocabState();
    });

    vocabResetBtn.addEventListener('click', () => {
      document.querySelectorAll('#tab-vocab .blank-wrap').forEach(bw => {
        bw.classList.remove('correct','wrong');
        const input = bw.querySelector('.blank-input');
        if (input) {
          input.value = "";
          input.disabled = false;  // 입력창 다시 활성화
        }
        const mark = bw.querySelector('.blank-mark');
        if (mark) mark.textContent = "";
      });
      vocabResultBox.style.display = "none";

      // ✅ 어휘학습 상태 삭제
      const stu = getCurrentStudent();
      if (stu) {
        const stuKey = buildStudentKey(stu);
        const unit = window.CUR_UNIT || 'geo_01';
        const stateKey = `vocab-state:${stuKey}:${unit}`;
        localStorage.removeItem(stateKey);
        console.log('[vocabReset] 저장 삭제:', stateKey);
      }

      const baseCorrect = window.reportState.q3ok ? 1 : 0;
      window.reportState.vocabScoreRatio = baseCorrect / 1;
      const lexicalScore = Math.round(window.reportState.vocabScoreRatio * 10);
      drawRadarChart({
        literal:     window.reportState.q1ok ? 10 : 6,
        structural:  window.reportState.q2ok ? 10 : 6,
        lexical:     lexicalScore,
        inferential: window.reportState.q4ok ? 10 : 6,
        critical:    window.reportState.q5ok ? 10 : 6
      });

      vocabGradeBtn.style.display = "inline-block";
      vocabResetBtn.style.display = "none";
      vocabSubmitBtn.style.display = "none";
    });

    // 어휘 제출
    vocabSubmitBtn.addEventListener('click', async () => {
      if (!ensureStudentInfo()) { showSubmitOverlay('학년과 이름을 입력해주세요'); return; }
      // PDF 다운로드 비활성화 (나중에 다시 활성화 가능)
      // await captureElementToPDF('capture-vocab', '단단국어_어휘학습.pdf', { withStudentInfo: true });
      showSubmitSuccess('어휘학습');
      vocabResultBox.style.display = "block";
      vocabResultBox.innerHTML = vocabFullResultHTML;
    });
  }

    /* ===== 창의활동 저장/복원 함수 ===== */
    function saveCreativeState() {
      const stu = getCurrentStudent();
      if (!stu) return;
      const stuKey = buildStudentKey(stu);
      const unit = window.CUR_UNIT || 'geo_01';
      const stateKey = `creative-state:${stuKey}:${unit}`;

      const textarea = document.getElementById('creative-input');
      if (!textarea) return;

      localStorage.setItem(stateKey, textarea.value);
      console.log('[saveCreativeState] 저장 완료:', stateKey);
    }

    // 저장된 글을 넣은 직후 글자 수·키워드 표시를 다시 계산 (값만 넣으면 input 이벤트가 없어 0으로 남음)
    function refreshCreativeCounters() {
      if (typeof window.updateCreativeCharCount === 'function') window.updateCreativeCharCount();
      if (typeof window.syncCreativeKeywords === 'function') window.syncCreativeKeywords();
    }
    window.refreshCreativeCounters = refreshCreativeCounters;
    // 한국사·세계사처럼 단원 파일이 글을 직접 복원하는 경우까지 맞춤: 로드 완료 후·창의활동 탭을 열 때 다시 계산
    window.addEventListener('load', function () { setTimeout(refreshCreativeCounters, 0); });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.tab-btn')) setTimeout(refreshCreativeCounters, 0);
    });

    function loadCreativeState() {
      const stu = getCurrentStudent();
      if (!stu) return;
      const stuKey = buildStudentKey(stu);
      const unit = window.CUR_UNIT || 'geo_01';
      const stateKey = `creative-state:${stuKey}:${unit}`;

      const saved = localStorage.getItem(stateKey);
      if (!saved) return;

      const textarea = document.getElementById('creative-input');
      if (textarea) {
        textarea.value = saved;
        refreshCreativeCounters();
        console.log('[loadCreativeState] 복원 완료:', stateKey);
      }
    }

    // ★ 서버 데이터로 창의활동 상태 복원
    function restoreCreativeStateFromServer(creativeState) {
      if (!creativeState) {
        console.log('[restoreCreativeStateFromServer] 복원할 데이터 없음');
        return;
      }
      console.log('[restoreCreativeStateFromServer] 복원 시작:', creativeState);

      // 1. 텍스트 복원
      const textarea = document.getElementById('creative-input');
      if (textarea && creativeState.text) {
        textarea.value = creativeState.text;
        refreshCreativeCounters();
        console.log('[restoreCreativeStateFromServer] 텍스트 복원 완료');
      }

      // 2. 맞춤법 검사 결과 복원 (실제 내용이 있을 때만 박스 표시)
      if (creativeState.resultHTML && String(creativeState.resultHTML).replace(/<[^>]*>/g, '').trim()) {
        const spellingResult = document.getElementById('spelling-result');
        if (spellingResult) {
          spellingResult.innerHTML = creativeState.resultHTML;
          spellingResult.style.display = 'block';
        }
      }

      // 3. 올바른 맞춤법 결과 복원 (실제 내용이 있을 때만 박스 표시)
      if (creativeState.correctHTML && String(creativeState.correctHTML).replace(/<[^>]*>/g, '').trim()) {
        const spellingCorrect = document.getElementById('spelling-correct');
        if (spellingCorrect) {
          spellingCorrect.innerHTML = creativeState.correctHTML;
          spellingCorrect.style.display = 'block';
        }
      }

      // ✅ 창의활동 제출 완료 플래그 설정 (isSubmitted가 true인 경우)
      if (creativeState.isSubmitted) {
        window.isCreativeSubmitted = true;
      }

      console.log('[restoreCreativeStateFromServer] 복원 완료');
    }

    /* ===== 한글 맞춤법 검사 함수 ===== */
    async function checkSpelling(text) {
      try {
        // 서버의 맞춤법 검사 API 호출
        const response = await fetch('/api/spell-check', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text: text })
        });

        if (!response.ok) {
          throw new Error('서버 응답 오류');
        }

        const data = await response.json();
        return data;

      } catch (error) {
        console.error('맞춤법 검사 오류:', error);
        // API 실패 시 간단한 폴백: 원본 텍스트 반환
        return { errata_count: 0, origin_html: text, html: text, notag_html: text };
      }
    }

    /* ===== AI 글 다듬기 함수 ===== */
    async function polishWriting(text) {
      try {
        // 🐋 현재 단원 키워드(명사 칩) 수집 → 모범답안에 1~2개 자연스럽게 포함되도록 전달
        let keywords = [];
        try {
          keywords = Array.from(document.querySelectorAll('.creative-keyword-box .kw-chip'))
            .map(function (c) { return (c.textContent || '').trim(); })
            .filter(Boolean)
            .slice(0, 12);
        } catch (e) { keywords = []; }

        const response = await fetch('/api/polish-writing', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text: text, keywords: keywords })
        });

        if (!response.ok) {
          throw new Error('서버 응답 오류');
        }

        const data = await response.json();
        return data;

      } catch (error) {
        console.error('AI 글 다듬기 오류:', error);
        return { success: false, error: error.message };
      }
    }

  /* ===== 창의활동 제출 ===== */
  let creativeBtn, creativeCheckBtn, creativeTextarea;
  const MIN_CHAR_COUNT = 150; // 기본 최소 글자수 (BRAIN 업/핏/딥)

  // 단원 시리즈에 따른 최소 글자수
  // - BRAIN 온 (on_* 단원, 저학년) → 100자
  // - 세계사 타임머신 (a/m/c + 두 자리) → 100자
  // - 그 외 (BRAIN 업/핏/딥) → 150자
  function getMinCharCount() {
    const u = (window.CUR_UNIT || '').toLowerCase();
    return (u.startsWith('on_') || /^[amc]\d{2}$/.test(u)) ? 100 : MIN_CHAR_COUNT;
  }

  // 예쁜 커스텀 알림 팝업
  function showCreativeAlert(message) {
    // 이미 있으면 제거
    const existing = document.getElementById('creative-alert-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'creative-alert-overlay';
    overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5); display: flex; align-items: center;
      justify-content: center; z-index: 99999;
    `;

    const box = document.createElement('div');
    box.style.cssText = `
      background: #fffdf8; border-radius: 16px; padding: 28px 36px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.25); text-align: center;
      max-width: 320px; animation: popIn 0.25s ease-out;
    `;

    box.innerHTML = `
      <div style="font-size: 40px; margin-bottom: 12px;">✏️</div>
      <div style="font-size: 17px; color: #333; line-height: 1.6; margin-bottom: 20px; font-weight: 500;">${message}</div>
      <button id="creative-alert-ok" style="
        background: linear-gradient(135deg, #d16355 0%, #c04a3b 100%);
        color: #fff; border: none; border-radius: 10px;
        padding: 12px 32px; font-size: 15px; font-weight: 600;
        cursor: pointer; box-shadow: 0 2px 8px rgba(193,74,59,0.3);
      ">확인</button>
    `;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // 팝업 애니메이션 스타일 추가
    if (!document.getElementById('creative-alert-style')) {
      const style = document.createElement('style');
      style.id = 'creative-alert-style';
      style.textContent = `
        @keyframes popIn {
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    // 확인 버튼 클릭 시 닫기
    document.getElementById('creative-alert-ok').addEventListener('click', () => {
      overlay.remove();
      if (creativeTextarea) creativeTextarea.focus();
    });

    // 배경 클릭 시 닫기
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        if (creativeTextarea) creativeTextarea.focus();
      }
    });
  }

  // 전역으로 노출
  window.showCreativeAlert = showCreativeAlert;

  /* ===== 본문학습 & 어휘학습 입력 검증 ===== */
  function initInputValidation() {
    // 본문학습 채점 버튼 (save-progress-btn)
    const readingBtn = document.getElementById('save-progress-btn');
    if (readingBtn && !readingBtn._hasValidation) {
      readingBtn._hasValidation = true;
      readingBtn.addEventListener('click', (e) => {
        // 객관식 체크 (q1, q2)
        const q1 = document.querySelector('input[name="q1"]:checked');
        const q2 = document.querySelector('input[name="q2"]:checked');

        // fit 계열인지 확인 (q3, q4가 객관식인 경우)
        const isFitType = document.querySelector('input[name="q3"]') !== null;

        let q3Valid = false;
        let q4Valid = false;

        if (isFitType) {
          // fit 계열: q3, q4가 객관식
          q3Valid = document.querySelector('input[name="q3"]:checked') !== null;
          q4Valid = document.querySelector('input[name="q4"]:checked') !== null;
        } else {
          // 일반 계열: q3-1, q3-2, q4-1, q4-2가 빈칸 입력
          const q3_1 = document.getElementById('q3-1')?.value?.trim();
          const q3_2 = document.getElementById('q3-2')?.value?.trim();
          const q4_1 = document.getElementById('q4-1')?.value?.trim();
          const q4_2 = document.getElementById('q4-2')?.value?.trim();
          q3Valid = q3_1 && q3_2;
          q4Valid = q4_1 && q4_2;
        }

        // q5 체크 (객관식 우선 / 서술형 fallback)
        let q5Valid;
        if (document.querySelector('input[name="q5"]')) {
          // 객관식: 라디오 선택 여부
          q5Valid = document.querySelector('input[name="q5"]:checked') !== null;
        } else {
          // 서술형: 텍스트 입력 여부
          const q5 = document.getElementById('q5')?.value?.trim();
          q5Valid = !!q5;
        }

        // 모든 문제가 입력되었는지 확인
        if (!q1 || !q2 || !q3Valid || !q4Valid || !q5Valid) {
          e.stopImmediatePropagation();
          showCreativeAlert('모든 문제의 정답을 입력해주세요.');
          return false;
        }
      }, true); // capture phase로 먼저 실행
    }

    // 어휘학습 채점 버튼 (vocab-save)
    const vocabBtn = document.getElementById('vocab-save');
    if (vocabBtn && !vocabBtn._hasValidation) {
      vocabBtn._hasValidation = true;
      vocabBtn.addEventListener('click', (e) => {
        const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
        let hasEmpty = false;

        blanks.forEach(bw => {
          const input = bw.querySelector('.blank-input');
          if (input && !input.value.trim()) hasEmpty = true;
        });

        if (hasEmpty) {
          e.stopImmediatePropagation();
          showCreativeAlert('모든 어휘를 입력해주세요.');
          return false;
        }
      }, true); // capture phase로 먼저 실행
    }
  }

  // ============================================
  // 📷 창의활동 OCR — 사진으로 입력 (on_bio_01 PoC)
  // ============================================
  let _creativeOcrImageData = null;

  function injectCreativeOcrButton(checkBtn) {
    // 1) OCR 버튼 (📷 사진으로 입력) — 고래쌤 버튼 왼쪽에 삽입
    const ocrBtn = document.createElement('button');
    ocrBtn.type = 'button';
    ocrBtn.id = 'creative-ocr-btn';
    ocrBtn.className = checkBtn.className;          // 동일 스타일
    ocrBtn.textContent = '📷 사진으로 입력';
    ocrBtn.style.cssText = 'background:#fff7ed; color:#92400e; border:2px solid #fb923c;';
    checkBtn.parentNode.insertBefore(ocrBtn, checkBtn);
    ocrBtn.addEventListener('click', openCreativeOcrModal);

    // 2) 모달 + 스타일 1회 주입
    if (!document.getElementById('creativeOcrStyles')) {
      const style = document.createElement('style');
      style.id = 'creativeOcrStyles';
      style.textContent = `
        .creative-ocr-overlay {
          display:none; position:fixed; inset:0; z-index:10000;
          background:rgba(0,0,0,0.55); backdrop-filter:blur(4px);
          align-items:center; justify-content:center;
        }
        .creative-ocr-overlay.show { display:flex; }
        .creative-ocr-modal {
          background:#fff; border-radius:18px; padding:22px;
          max-width:480px; width:92%; max-height:88vh; overflow-y:auto;
          box-shadow:0 20px 60px rgba(0,0,0,0.3);
          border:2px solid rgba(217,119,6,0.2);
        }
        .creative-ocr-head {
          display:flex; justify-content:space-between; align-items:center;
          margin-bottom:14px;
        }
        .creative-ocr-title { font-size:17px; font-weight:800; color:#92400e; margin:0; }
        .creative-ocr-close {
          border:none; background:#f3f4f6; width:32px; height:32px;
          border-radius:8px; cursor:pointer; font-size:18px; color:#6b7280;
        }
        .creative-ocr-close:hover { background:#e5e7eb; color:#111827; }
        .creative-ocr-tabs {
          display:grid; grid-template-columns:1fr; gap:10px; margin-bottom:14px;  /* 촬영 버튼 숨김 — 파일 불러오기만 (인식률 ↑) */
        }
        .creative-ocr-source {
          display:flex; flex-direction:column; align-items:center; gap:4px;
          padding:18px 10px; border:2px dashed #fed7aa; border-radius:12px;
          background:#fff7ed; color:#92400e; cursor:pointer;
          font-size:13px; font-weight:700; transition:all 0.15s;
        }
        .creative-ocr-source:hover { background:#ffedd5; border-color:#f59e0b; }
        .creative-ocr-source .icon { font-size:32px; }
        .creative-ocr-source .hint { font-size:10px; color:#b45309; font-weight:500; }
        .creative-ocr-preview {
          margin-bottom:12px; text-align:center;
          background:#f9fafb; border-radius:10px; padding:8px; max-height:280px;
          overflow:auto;
        }
        .creative-ocr-preview img { max-width:100%; border-radius:8px; }
        .creative-ocr-loading {
          display:none; text-align:center; padding:16px;
          background:#fff7ed; border-radius:10px; margin-bottom:12px;
        }
        .creative-ocr-loading.show { display:block; }
        .creative-ocr-spinner {
          width:32px; height:32px; margin:0 auto 8px;
          border:3px solid #fed7aa; border-top-color:#f59e0b;
          border-radius:50%; animation:creativeOcrSpin 0.8s linear infinite;
        }
        @keyframes creativeOcrSpin { to { transform:rotate(360deg); } }
        .creative-ocr-actions {
          display:flex; gap:8px; justify-content:flex-end;
        }
        .creative-ocr-btn {
          padding:9px 18px; border-radius:10px; border:none;
          font-size:13px; font-weight:700; cursor:pointer;
          transition:all 0.15s;
        }
        .creative-ocr-btn-cancel {
          background:#f3f4f6; color:#6b7280;
        }
        .creative-ocr-btn-cancel:hover { background:#e5e7eb; }
        .creative-ocr-btn-primary {
          background:linear-gradient(135deg, #f59e0b, #d97706); color:#fff;
        }
        .creative-ocr-btn-primary:hover:not(:disabled) {
          background:linear-gradient(135deg, #d97706, #b45309);
        }
        .creative-ocr-btn-primary:disabled {
          background:#d1d5db; cursor:not-allowed; color:#9ca3af;
        }
        /* 덮어쓰기 확인 미니 팝업 */
        .creative-ocr-confirm-overlay {
          display:none; position:fixed; inset:0; z-index:10100;
          background:rgba(0,0,0,0.5); align-items:center; justify-content:center;
        }
        .creative-ocr-confirm-overlay.show { display:flex; }
        .creative-ocr-confirm-box {
          background:#fff; border-radius:14px; padding:22px 24px;
          max-width:360px; width:90%; text-align:center;
          box-shadow:0 12px 40px rgba(0,0,0,0.3);
        }
        .creative-ocr-confirm-icon { font-size:36px; margin-bottom:10px; }
        .creative-ocr-confirm-title { font-size:15px; font-weight:800; color:#1f2937; margin-bottom:6px; }
        .creative-ocr-confirm-msg { font-size:13px; color:#6b7280; line-height:1.5; margin-bottom:16px; }
        .creative-ocr-confirm-actions { display:flex; gap:8px; }
        .creative-ocr-confirm-actions button {
          flex:1; padding:10px; border:none; border-radius:8px;
          font-size:13px; font-weight:700; cursor:pointer;
        }
        .creative-ocr-confirm-no  { background:#f3f4f6; color:#6b7280; }
        .creative-ocr-confirm-yes { background:#f59e0b; color:#fff; }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById('creativeOcrOverlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'creativeOcrOverlay';
      overlay.className = 'creative-ocr-overlay';
      overlay.innerHTML = `
        <div class="creative-ocr-modal" role="dialog" aria-modal="true">
          <div class="creative-ocr-head">
            <h3 class="creative-ocr-title">📷 글쓰기 사진 자동 입력</h3>
            <button class="creative-ocr-close" onclick="closeCreativeOcrModal()" aria-label="닫기">✕</button>
          </div>
          <div class="creative-ocr-tabs">
            <!-- 📸 직접 촬영 버튼 숨김 — 기기 촬영본 저해상도로 인식률 낮아 파일 불러오기만 노출 (복구하려면 아래 버튼 주석 해제 + .creative-ocr-tabs grid 1fr→1fr 1fr)
            <button class="creative-ocr-source" onclick="document.getElementById('creativeOcrCameraInput').click()">
              <span class="icon">📸</span>
              <span>직접 촬영하기</span>
              <span class="hint">(찍자마자 자동 인식)</span>
            </button>
            -->
            <button class="creative-ocr-source" onclick="document.getElementById('creativeOcrFileInput').click()">
              <span class="icon">🖼️</span>
              <span>파일 불러오기</span>
              <span class="hint">(갤러리/PC)</span>
            </button>
          </div>
          <input type="file" id="creativeOcrCameraInput" accept="image/*" capture="environment" style="display:none;" />
          <input type="file" id="creativeOcrFileInput" accept="image/*" style="display:none;" />
          <div class="creative-ocr-preview" id="creativeOcrPreview" style="display:none;">
            <img id="creativeOcrPreviewImg" alt="미리보기" />
          </div>
          <div class="creative-ocr-loading" id="creativeOcrLoading">
            <div class="creative-ocr-spinner"></div>
            <div style="color:#92400e; font-weight:600;">AI가 손글씨를 읽고 있어요...</div>
            <div style="color:#b45309; font-size:11px; margin-top:4px;">보통 3~6초 정도 걸립니다</div>
          </div>
          <div class="creative-ocr-actions">
            <button class="creative-ocr-btn creative-ocr-btn-cancel" onclick="closeCreativeOcrModal()">취소</button>
            <button class="creative-ocr-btn creative-ocr-btn-primary" id="creativeOcrSubmitBtn" onclick="runCreativeOcr()" disabled>🤖 AI로 인식하기</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      // 입력 이벤트
      document.getElementById('creativeOcrCameraInput').addEventListener('change', handleCreativeOcrCamera);
      document.getElementById('creativeOcrFileInput').addEventListener('change', handleCreativeOcrFile);
      // 바깥 클릭 닫기
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCreativeOcrModal();
      });
    }

    // 덮어쓰기 확인 미니 팝업도 1회 주입
    if (!document.getElementById('creativeOcrConfirm')) {
      const c = document.createElement('div');
      c.id = 'creativeOcrConfirm';
      c.className = 'creative-ocr-confirm-overlay';
      c.innerHTML = `
        <div class="creative-ocr-confirm-box">
          <div class="creative-ocr-confirm-icon">⚠️</div>
          <div class="creative-ocr-confirm-title">기존 글을 덮어쓸까요?</div>
          <div class="creative-ocr-confirm-msg">이미 작성한 내용이 있어요.<br>사진으로 인식한 글로 바꾸시겠어요?</div>
          <div class="creative-ocr-confirm-actions">
            <button class="creative-ocr-confirm-no"  data-answer="no">취소</button>
            <button class="creative-ocr-confirm-yes" data-answer="yes">덮어쓰기</button>
          </div>
        </div>
      `;
      document.body.appendChild(c);
    }
  }

  function openCreativeOcrModal() {
    const overlay = document.getElementById('creativeOcrOverlay');
    if (!overlay) return;
    _creativeOcrImageData = null;
    document.getElementById('creativeOcrPreview').style.display = 'none';
    document.getElementById('creativeOcrSubmitBtn').disabled = true;
    document.getElementById('creativeOcrLoading').classList.remove('show');
    document.getElementById('creativeOcrCameraInput').value = '';
    document.getElementById('creativeOcrFileInput').value = '';
    overlay.classList.add('show');
  }
  window.openCreativeOcrModal = openCreativeOcrModal;

  function closeCreativeOcrModal() {
    const overlay = document.getElementById('creativeOcrOverlay');
    if (overlay) overlay.classList.remove('show');
  }
  window.closeCreativeOcrModal = closeCreativeOcrModal;

  // 🔧 EXIF 회전 보정 — 태블릿/폰 "바로 촬영" 사진이 옆으로 누워 OCR 인식률이 급락하던 문제.
  //    createImageBitmap({imageOrientation:'from-image'})가 EXIF 회전을 자동 적용한다.
  //    (이미 똑바른 사진은 그대로 유지 → 기존에 잘 되던 케이스는 영향 없음)
  function _creativeOcrDrawToJpeg(srcW, srcH, maxWidth, quality, draw) {
    const ratio = Math.min(1, maxWidth / srcW);
    const w = Math.round(srcW * ratio);
    const h = Math.round(srcH * ratio);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    draw(ctx, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  }

  function _creativeOcrResizeFallback(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(
          _creativeOcrDrawToJpeg(img.width, img.height, maxWidth, quality, (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h))
        );
        img.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
      reader.readAsDataURL(file);
    });
  }

  function _creativeOcrResize(file, maxWidth, quality) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' })
        .then((bmp) => {
          const dataUrl = _creativeOcrDrawToJpeg(bmp.width, bmp.height, maxWidth, quality, (ctx, w, h) => ctx.drawImage(bmp, 0, 0, w, h));
          if (bmp.close) bmp.close();
          return dataUrl;
        })
        .catch(() => _creativeOcrResizeFallback(file, maxWidth, quality));
    }
    return _creativeOcrResizeFallback(file, maxWidth, quality);
  }

  // 파일 불러오기 — 미리보기 후 수동 인식
  async function handleCreativeOcrFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('이미지 파일만 선택할 수 있습니다.'); return; }
    try {
      const dataUrl = await _creativeOcrResize(file, 2400, 0.9);
      _creativeOcrImageData = dataUrl;
      document.getElementById('creativeOcrPreviewImg').src = dataUrl;
      document.getElementById('creativeOcrPreview').style.display = 'block';
      document.getElementById('creativeOcrSubmitBtn').disabled = false;
    } catch (err) {
      console.error('[Creative OCR file]', err);
      alert('이미지 처리 중 오류: ' + err.message);
    }
  }

  // 직접 촬영 — 자동 인식
  async function handleCreativeOcrCamera(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('이미지 파일만 선택할 수 있습니다.'); return; }
    try {
      const dataUrl = await _creativeOcrResize(file, 2400, 0.9);
      _creativeOcrImageData = dataUrl;
      document.getElementById('creativeOcrPreviewImg').src = dataUrl;
      document.getElementById('creativeOcrPreview').style.display = 'block';
      document.getElementById('creativeOcrSubmitBtn').disabled = false;
      setTimeout(() => runCreativeOcr(), 100);
    } catch (err) {
      console.error('[Creative OCR camera]', err);
      alert('이미지 처리 중 오류: ' + err.message);
    }
  }

  function _creativeOcrConfirmOverwrite() {
    return new Promise((resolve) => {
      const c = document.getElementById('creativeOcrConfirm');
      if (!c) { resolve(true); return; }
      c.classList.add('show');
      const handler = (ev) => {
        const ans = ev.target.dataset.answer;
        if (!ans) return;
        c.classList.remove('show');
        c.querySelectorAll('button').forEach(b => b.removeEventListener('click', handler));
        resolve(ans === 'yes');
      };
      c.querySelectorAll('button').forEach(b => b.addEventListener('click', handler));
    });
  }

  async function runCreativeOcr() {
    if (!_creativeOcrImageData) return;

    const ta = document.getElementById('creative-input');
    if (ta && ta.value.trim().length > 0) {
      const ok = await _creativeOcrConfirmOverwrite();
      if (!ok) return;
    }

    const submitBtn = document.getElementById('creativeOcrSubmitBtn');
    const loading = document.getElementById('creativeOcrLoading');
    submitBtn.disabled = true;
    loading.classList.add('show');

    try {
      const res = await fetch('/api/creative-ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: _creativeOcrImageData })
      });
      const json = await res.json();
      if (!json.ok) {
        alert('AI 인식 실패: ' + (json.message || '알 수 없는 오류'));
        return;
      }
      const text = (json.text || '').trim();
      if (ta) {
        ta.value = text;
        // input 이벤트 강제 발생 — 자동저장 + 글자수 갱신
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        // 입력란으로 스크롤
        ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
        ta.focus();
      }
      closeCreativeOcrModal();
    } catch (err) {
      console.error('[Creative OCR]', err);
      alert('네트워크 오류: ' + err.message);
    } finally {
      loading.classList.remove('show');
      submitBtn.disabled = false;
    }
  }
  window.runCreativeOcr = runCreativeOcr;

  /* ===== 🐋 고래쌤 도와줘요 — 단원당 1번 ===== */
  let _creativeHelpMemo = null;   // 저장소를 못 쓰는 경우 대비(현재 화면 동안 유지)

  function creativeHelpKey() {
    const stu = getCurrentStudent();
    return stu ? `creative-help:${buildStudentKey(stu)}:${window.CUR_UNIT || 'unknown'}` : null;
  }
  function loadCreativeHelp() {
    try {
      const key = creativeHelpKey();
      const saved = key && JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && saved.polished_text) return saved;
    } catch (e) {}
    return _creativeHelpMemo;
  }
  function saveCreativeHelp(r) {
    _creativeHelpMemo = { directions: r.directions || [], polished_text: r.polished_text, feedback: r.feedback || '' };
    try {
      const key = creativeHelpKey();
      if (key) localStorage.setItem(key, JSON.stringify(_creativeHelpMemo));
    } catch (e) {}
  }
  // '다시 풀기' 시 초기화
  window.clearCreativeHelp = function () {
    _creativeHelpMemo = null;
    try { const key = creativeHelpKey(); if (key) localStorage.removeItem(key); } catch (e) {}
    const el = document.getElementById('ai-feedback-result');
    if (el) el.remove();
  };

  function getCreativeHelpEl() {
    let el = document.getElementById('ai-feedback-result');
    if (!el) {
      const anchor = document.getElementById('spelling-correct');
      if (!anchor) return null;
      el = document.createElement('div');
      el.id = 'ai-feedback-result';
      el.className = 'creative-result';
      el.style.cssText = 'margin-top: 18px; background: #f0f7ff; border: 2px solid #7d9fc9; border-radius: 10px; padding: 14px 16px; font-size: 15px; line-height: 1.7;';
      anchor.parentNode.insertBefore(el, anchor.nextSibling);
    }
    return el;
  }

  function renderCreativeHelp(polishResult) {
    const aiFeedbackEl = getCreativeHelpEl();
    if (!aiFeedbackEl) return;
    // 다듬은 방향 HTML 생성
    let directionsHtml = '';
    if (polishResult.directions && polishResult.directions.length > 0) {
      directionsHtml = `
        <div style="background: #fff8e8; padding: 12px; border-radius: 8px; border: 1px solid #f0d9a0; margin-bottom: 12px;">
          <div style="font-weight: 600; color: #c08030; margin-bottom: 8px;">이렇게하면 더 글을 잘 쓸 수 있어요!</div>
          <ol style="margin: 0; padding-left: 20px; line-height: 1.8; color: #555;">
            ${polishResult.directions.map(d => `<li>${d}</li>`).join('')}
          </ol>
        </div>
      `;
    }

    aiFeedbackEl.innerHTML = `
      <style>
        #ai-feedback-result mark {
          background: linear-gradient(180deg, transparent 60%, #ffe066 60%);
          padding: 0 2px;
          border-radius: 2px;
        }
      </style>
      <div style="margin-bottom: 10px; font-weight: 700; color: #4a7ab0; font-size: 16px;">
        고래샘의 글쓰기 추천 방향
      </div>
      ${directionsHtml}
      <div style="background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #d4e4f7;">
        <div style="font-weight: 600; color: #333; margin-bottom: 8px;">고래쌤 모범답안 — 참고해서 스스로 다시 써보세요!</div>
        <div style="line-height: 1.8; white-space: pre-wrap; color: #333;">${polishResult.polished_text}</div>
      </div>
      <div style="margin-top: 12px; padding: 10px; background: #e8f4e8; border-radius: 8px;">
        <span style="font-weight: 600; color: #3a8755;">고래샘 한마디:</span> ${polishResult.feedback}
      </div>
    `;
    aiFeedbackEl.style.display = 'block';
  }

  // 두 번째부터 뜨는 안내 팝업
  function showCreativeHelpUsedPopup() {
    const old = document.getElementById('creative-help-used-overlay');
    if (old) old.remove();
    const overlay = document.createElement('div');
    overlay.id = 'creative-help-used-overlay';
    overlay.style.cssText = 'position:fixed; inset:0; background:rgba(20,50,70,0.55); display:flex; align-items:center; justify-content:center; z-index:99999; padding:20px; box-sizing:border-box;';
    overlay.innerHTML = `
      <style>
        @keyframes creativeHelpPop { from { transform: scale(0.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      </style>
      <div role="dialog" aria-modal="true" style="background:linear-gradient(180deg,#e6f5fd 0%,#ffffff 46%); border:3px solid #9fd0ea; border-radius:24px; padding:28px 28px 24px; width:100%; max-width:380px; box-sizing:border-box; text-align:center; box-shadow:0 14px 40px rgba(0,0,0,0.28); animation:creativeHelpPop 0.25s ease-out; word-break:keep-all;">
        <div style="font-size:58px; line-height:1; margin-bottom:14px;">🐳</div>
        <div style="font-size:20px; font-weight:800; color:#23607f; line-height:1.45; margin-bottom:10px;">고래쌤이 더 이상 도울 수 없어요</div>
        <div style="font-size:16px; color:#4a5a63; line-height:1.7; margin-bottom:22px;">모범답안을 보면서<br><b style="color:#2f7d4f;">스스로 써보세요!</b></div>
        <button type="button" id="creative-help-used-ok" style="width:100%; background:linear-gradient(135deg,#4f9a6c 0%,#3a7f56 100%); color:#fff; border:none; border-radius:14px; padding:14px 20px; font-size:16px; font-weight:700; cursor:pointer; box-shadow:0 3px 10px rgba(58,127,86,0.35);">모범답안 보러 가기</button>
      </div>`;
    document.body.appendChild(overlay);
    const close = () => {
      overlay.remove();
      const el = document.getElementById('ai-feedback-result');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    overlay.querySelector('#creative-help-used-ok').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  }

  function initCreativeButtons() {
    creativeBtn = document.getElementById('creative-submit-btn');
    creativeCheckBtn = document.getElementById('creative-check-btn');
    creativeTextarea = document.getElementById('creative-input');

    // 글자수 카운터 동적 생성
    if (creativeTextarea && !document.getElementById('creative-char-counter')) {
      const counterEl = document.createElement('div');
      counterEl.id = 'creative-char-counter';
      counterEl.style.cssText = 'display:block; clear:both; text-align: right; font-size: 14px; color: #888; margin-top: 10px; margin-bottom: 18px; line-height: 1.4;';
      counterEl.innerHTML = '<span id="current-char-count">0</span> / <span style="color: #d16355; font-weight: 600;">' + getMinCharCount() + '자 이상 입력해주세요</span>';
      creativeTextarea.parentNode.insertBefore(counterEl, creativeTextarea.nextSibling);
    }

    // 글자수 업데이트 함수
    function updateCharCount() {
      const countEl = document.getElementById('current-char-count');
      const counterEl = document.getElementById('creative-char-counter');
      if (!countEl || !creativeTextarea) return;

      const charCount = creativeTextarea.value.length;
      countEl.textContent = charCount;

      // 기준 자수 이상이면 초록색, 미만이면 빨간색
      if (charCount >= getMinCharCount()) {
        countEl.style.color = '#3a8755';
        countEl.style.fontWeight = '600';
      } else {
        countEl.style.color = '#d16355';
        countEl.style.fontWeight = '400';
      }
    }

    // 입력할 때마다 자동 저장 + 글자수 업데이트
    if (creativeTextarea) {
      creativeTextarea.addEventListener('input', () => {
        saveCreativeState();
        updateCharCount();
      });
      // 초기 글자수 표시
      updateCharCount();
      window.updateCreativeCharCount = updateCharCount;
      // 이전에 받은 고래쌤 도움이 있으면 다시 표시 (새로고침·재접속 시)
      const savedHelp = loadCreativeHelp();
      if (savedHelp) renderCreativeHelp(savedHelp);
    }

    // 📷 창의활동 OCR 버튼 동적 주입 (모든 단원 적용)
    if (creativeCheckBtn && !document.getElementById('creative-ocr-btn')) {
      injectCreativeOcrButton(creativeCheckBtn);
    }

    // 맞춤법 검사 + AI 다듬기 버튼 클릭 시
    if (creativeCheckBtn) {
      creativeCheckBtn.addEventListener('click', async () => {
        // 🐋 이미 도움을 받은 단원이면 모범답안을 다시 보여 주고 안내 팝업
        const usedHelp = loadCreativeHelp();
        if (usedHelp) {
          renderCreativeHelp(usedHelp);
          showCreativeHelpUsedPopup();
          return;
        }

        const text = creativeTextarea ? creativeTextarea.value.trim() : '';

        // 🐋 AI 글다듬기 최소 글자 수 — 학생이 어느 정도 써야 의미 있는 피드백이 가능
        const AI_HELP_MIN_CHARS = 50;
        if (text.length < AI_HELP_MIN_CHARS) {
          const remain = AI_HELP_MIN_CHARS - text.length;
          showCreativeAlert(
            text.length === 0
              ? `먼저 <b style="color:#d16355;">${AI_HELP_MIN_CHARS}자 이상</b> 글을 써 주세요.<br><span style="font-size:14px; color:#888;">짧은 글로는 정확한 피드백이 어려워요</span>`
              : `현재 <b style="color:#d16355;">${text.length}자</b>예요.<br><b style="color:#d16355;">${remain}자</b>만 더 써주면 고래쌤이 도와줄 수 있어요!`
          );
          return;
        }

        // 로딩 팝업 표시
        const loadingPopup = document.getElementById('spell-check-loading');
        const loadingText = loadingPopup.querySelector('.spell-check-loading-text');
        if (loadingText) {
          loadingText.textContent = '고래쌤이 열심히 글쓰기 방법을 정리 중이에요...';
        }
        loadingPopup.style.display = 'flex';
        creativeCheckBtn.disabled = true;

        try {
          // AI 글 다듬기
          const polishResult = await polishWriting(text);

          // 결과 영역
          const spellingResult = document.getElementById('spelling-result');
          const spellingCorrect = document.getElementById('spelling-correct');

          const aiFeedbackEl = getCreativeHelpEl();

          // 맞춤법 결과 숨김 (AI 고래샘 피드백만 표시)
          spellingResult.style.display = 'none';
          spellingCorrect.style.display = 'none';

          // AI 피드백 결과 표시
          if (polishResult.success) {
            renderCreativeHelp(polishResult);
            saveCreativeHelp(polishResult);   // 도움은 단원당 1번 — 성공했을 때만 사용한 것으로 기록
          } else {
            aiFeedbackEl.innerHTML = `
              <div style="color: #b0563f; font-weight: 600;">고래쌤이 답을 준비하지 못했어요. 잠시 후 버튼을 다시 눌러 주세요.</div>
            `;
            aiFeedbackEl.style.display = 'block';
          }

        } catch (error) {
          alert('검사 중 오류가 발생했습니다. 다시 시도해주세요.');
          console.error('맞춤법 검사/AI 다듬기 오류:', error);
        } finally {
          // 로딩 팝업 숨기기
          loadingPopup.style.display = 'none';
          // 버튼 복원
          creativeCheckBtn.disabled = false;
          // 로딩 텍스트 원복
          const loadingText = loadingPopup.querySelector('.spell-check-loading-text');
          if (loadingText) {
            loadingText.textContent = '맞춤법 검사 중입니다...';
          }
        }
      });
    }

    if (creativeBtn) {
      // 기존 이벤트 리스너 제거를 위해 버튼 복제 후 교체
      const newBtn = creativeBtn.cloneNode(true);
      creativeBtn.parentNode.replaceChild(newBtn, creativeBtn);
      creativeBtn = newBtn;

      creativeBtn.addEventListener('click', async () => {
        if (!ensureStudentInfo()) { showSubmitOverlay('학년과 이름을 입력해주세요'); return; }

        const text = creativeTextarea ? creativeTextarea.value : '';

        // 기준 자수 미만 체크 (BRAIN 온: 100자, 그 외: 150자)
        const minChars = getMinCharCount();
        if (text.length < minChars) {
          showCreativeAlert(minChars + '자 이상 글쓰기를 완료해주세요.');
          return;
        }

        // ★ 본문 키워드 2개 이상 활용 체크 (제출 조건: 글자수 + 키워드 2개) — 전 단원 적용
        //   키워드 칩이 있는 단원만 적용(없으면 자동 스킵). 칩 2개 미만이면 가능한 만큼만 요구.
        //   판정은 syncCreativeKeywords와 동일(data-kw indexOf) → 초록 체크/"N/L 사용"과 일치
        {
          const _kwChips = document.querySelectorAll('.creative-keyword-box .kw-chip');
          if (_kwChips.length > 0) {
            const _need = Math.min(2, _kwChips.length);
            let _used = 0;
            _kwChips.forEach(function (c) { if (c.dataset.kw && text.indexOf(c.dataset.kw) !== -1) _used++; });
            if (_used < _need) {
              showCreativeAlert('본문에서 배운 키워드를 ' + _need + '개 이상 활용해서 작성해주세요. (현재 ' + _used + '개)');
              return;
            }
          }
        }

        // localStorage 저장
        saveCreativeState();

        // PDF 다운로드 비활성화 (나중에 다시 활성화 가능)
        // await captureElementToPDF('capture-creative', '단단국어_창의활동.pdf', { withStudentInfo: true });

        // ★ 서버 저장
        const saveFn = window.saveUnitProgressToServer;
        if (typeof saveFn === 'function') {
          // 맞춤법 검사 결과도 함께 저장
          const spellingResult = document.getElementById('spelling-result');
          const spellingCorrect = document.getElementById('spelling-correct');

          // 주제 가져오기
          let topic = '';
          const topicBox = document.querySelector('.creative-topic-box');
          if (topicBox) {
            const topicDiv = topicBox.querySelector('div:first-child');
            if (topicDiv) {
              // "주제: "허 생원과 동이가..."" 형식에서 주제 내용만 추출
              const topicMatch = topicDiv.textContent.match(/주제[:\s]*[""]?(.+?)[""]?\s*$/);
              if (topicMatch) {
                topic = topicMatch[1].replace(/^[""]|[""]$/g, '').trim();
              } else {
                topic = topicDiv.textContent.replace(/주제[:\s]*/i, '').replace(/^[""]|[""]$/g, '').trim();
              }
            }
          }

          const dataToSave = {
            creativeState: {
              text: text,
              topic: topic,
              resultHTML: spellingResult ? spellingResult.innerHTML : '',
              correctHTML: spellingCorrect ? spellingCorrect.innerHTML : '',
              isSubmitted: true,
              submittedAt: new Date().toISOString()
            }
          };
          await saveFn(dataToSave);
          console.log('[creative-submit] 서버 저장 완료!');
        }

        // ✅ 창의활동 제출 완료 플래그 설정
        window.isCreativeSubmitted = true;

        // 🇰🇷 BRAIN한국사(kh_*) 창의활동 — 전용 KhSubmission에 저장
        try {
          const _khUnit = window.CUR_UNIT || '';
          if (typeof _khUnit === 'string' && (_khUnit.startsWith('kh_') || _khUnit.startsWith('khadv_') || /^[amc]\d{2}$/.test(_khUnit))) {
            const _khStu = getCurrentStudent();
            if (_khStu) {
              // 주제(질문) 추출
              let _khQuestion = '';
              const topicBox = document.querySelector('.creative-topic-box');
              if (topicBox) {
                const t = topicBox.querySelector('div:first-child');
                if (t) _khQuestion = t.textContent.replace(/주제[:\s]*/i, '').trim();
              }
              await fetch('/api/kh/save-creative', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  grade: _khStu.grade,
                  name: _khStu.name,
                  phone: _khStu.phone || '',
                  unit: _khUnit,
                  question: _khQuestion,
                  answer: text
                })
              });
              console.log(`[한국사] ${_khUnit} 창의활동 저장 완료`);
            }
          }
        } catch (e) { console.warn('[한국사] save-creative 실패:', e); }

        showSubmitSuccess('창의활동');
      });
    }
  }

// ===== 뒤로가기 버튼 (나의 학습분석으로 돌아가기) - 제거됨 =====
// 기존 화살표 버튼 대신 menu.html의 "홈으로" 버튼으로 대체됨

/* =========================================================
   🚫 창의활동 + 본문 복붙 차단
   - 출력 영역(AI 다듬은 글, 예시, 본문 지문 .passage-text): 드래그/복사/우클릭/드래그앤드롭 차단
   - 입력 영역(#creative-input): 외부 텍스트 paste 차단
   - 학생/선생님 모두 적용 (복사할 일 없음, 본문 클릭 읽기는 click 이벤트라 영향 없음)
========================================================= */
(function initCreativeCopyGuard() {
  if (window._creativeCopyGuardAttached) return;
  window._creativeCopyGuardAttached = true;

  // 🧪 본사 테스트/QA 계정(초3 김윤슬)은 본문(.passage-text) 복사 허용 (콘텐츠 검수·복사용).
  //    창의활동 영역(AI 결과·예시·입력칸) 차단은 전원 그대로 유지. 상단 disableTextSelection() 화이트리스트와 동일 기준.
  let _allowPassageCopy = false;
  try {
    const _u = JSON.parse(sessionStorage.getItem('user') || '{}');
    const _PASSAGE_COPY_ALLOWED = [{ grade: '초3', name: '김윤슬' }];
    _allowPassageCopy = _PASSAGE_COPY_ALLOWED.some(t => t.grade === _u.grade && t.name === _u.name);
  } catch (e) { /* sessionStorage 실패 시 기본 차단 유지 */ }

  // 가드 대상 선택자 — 김윤슬이면 .passage-text 제외
  const _guardSel = _allowPassageCopy
    ? '#ai-feedback-result, .creative-examples-box'
    : '#ai-feedback-result, .creative-examples-box, .passage-text';
  const _cssSel = _allowPassageCopy
    ? '#ai-feedback-result, #ai-feedback-result *, .creative-examples-box, .creative-examples-box *'
    : '#ai-feedback-result, #ai-feedback-result *, .creative-examples-box, .creative-examples-box *, .passage-text, .passage-text *';

  // 1) CSS — 텍스트 선택 자체 차단
  const styleId = 'creative-copy-guard-style';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      ${_cssSel} {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      @keyframes creativeCopyToastIn {
        from { opacity: 0; transform: translate(-50%, 12px); }
        to   { opacity: 1; transform: translate(-50%, 0); }
      }
    `;
    document.head.appendChild(style);
  }

  // 2) 차단 안내 토스트
  let _toastTimer = null;
  function showBlockToast(msg) {
    let toast = document.getElementById('creative-copy-block-toast');
    if (toast) {
      toast.textContent = msg;
    } else {
      toast = document.createElement('div');
      toast.id = 'creative-copy-block-toast';
      toast.textContent = msg;
      toast.style.cssText =
        'position: fixed; bottom: 36px; left: 50%; transform: translateX(-50%);' +
        'background: linear-gradient(135deg, #d97706, #b45309); color: #fff;' +
        'padding: 14px 28px; border-radius: 999px; font-size: 15px; font-weight: 600;' +
        'z-index: 999999; box-shadow: 0 6px 20px rgba(146, 64, 14, 0.35);' +
        'animation: creativeCopyToastIn 0.25s ease-out;';
      document.body.appendChild(toast);
    }
    if (_toastTimer) clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => {
      if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      _toastTimer = null;
    }, 1800);
  }

  // 3) 출력 영역(AI 결과 + 예시) — 복사/잘라내기/우클릭/드래그 차단
  function isGuardedOutputArea(target) {
    if (!target || !target.closest) return false;
    return !!target.closest(_guardSel);
  }

  ['copy', 'cut'].forEach(function(evt) {
    document.addEventListener(evt, function(e) {
      if (isGuardedOutputArea(e.target)) {
        e.preventDefault();
        showBlockToast('✏️ 복사 대신 직접 써보세요!');
      }
    }, true);
  });

  document.addEventListener('contextmenu', function(e) {
    if (isGuardedOutputArea(e.target)) {
      e.preventDefault();
      showBlockToast('✏️ 복사 대신 직접 써보세요!');
    }
  }, true);

  document.addEventListener('dragstart', function(e) {
    if (isGuardedOutputArea(e.target)) {
      e.preventDefault();
    }
  }, true);

  // 4) 입력 영역(#creative-input) — paste 차단
  document.addEventListener('paste', function(e) {
    const t = e.target;
    if (t && (t.id === 'creative-input' || (t.closest && t.closest('#creative-input')))) {
      e.preventDefault();
      showBlockToast('✏️ 붙여넣기 대신 직접 써보세요!');
    }
  }, true);

  // 5) 입력 영역 — 외부에서 텍스트를 드롭하는 것도 차단
  document.addEventListener('drop', function(e) {
    const t = e.target;
    if (t && (t.id === 'creative-input' || (t.closest && t.closest('#creative-input')))) {
      e.preventDefault();
      showBlockToast('✏️ 끌어다 넣기 대신 직접 써보세요!');
    }
  }, true);
})();

/* =========================================================
   글씨 크기 조절 기능
========================================================= */
(function initFontSizeControl() {
  document.addEventListener('DOMContentLoaded', function() {
    // 기본 글씨 크기 (단계: 0=기본, -4~+3 범위)
    let passageFontLevel = parseInt(localStorage.getItem('passageFontLevel') || '0');
    let quizFontLevel = parseInt(localStorage.getItem('quizFontLevel') || '0');
    const minLevel = -4;
    const maxLevel = 3;

    // 버튼 생성 함수
    function createFontControl(id) {
      const fontControl = document.createElement('div');
      fontControl.className = 'font-size-control';
      fontControl.id = id;
      fontControl.innerHTML = `
        <button type="button" class="font-btn font-decrease" title="글씨 축소">-</button>
        <button type="button" class="font-btn font-increase" title="글씨 확대">+</button>
      `;
      return fontControl;
    }

    // === 본문 지문 영역 ===
    const passageLabel = document.querySelector('.passage-label');
    if (passageLabel) {
      const passageControl = createFontControl('passage-font-control');
      passageLabel.parentNode.insertBefore(passageControl, passageLabel.nextSibling);

      function applyPassageFontSize() {
        const passageText = document.querySelector('.passage-text');
        const passageVocab = document.querySelector('.passage-vocab');
        const baseSize = 17.5;
        const newSize = baseSize + (passageFontLevel * 2);

        if (passageText) passageText.style.fontSize = newSize + 'px';
        if (passageVocab) passageVocab.style.fontSize = newSize + 'px';

        const decreaseBtn = passageControl.querySelector('.font-decrease');
        const increaseBtn = passageControl.querySelector('.font-increase');
        decreaseBtn.disabled = passageFontLevel <= minLevel;
        increaseBtn.disabled = passageFontLevel >= maxLevel;
        decreaseBtn.style.opacity = passageFontLevel <= minLevel ? '0.4' : '1';
        increaseBtn.style.opacity = passageFontLevel >= maxLevel ? '0.4' : '1';

        localStorage.setItem('passageFontLevel', passageFontLevel.toString());
      }

      passageControl.querySelector('.font-decrease').addEventListener('click', function() {
        if (passageFontLevel > minLevel) { passageFontLevel--; applyPassageFontSize(); }
      });
      passageControl.querySelector('.font-increase').addEventListener('click', function() {
        if (passageFontLevel < maxLevel) { passageFontLevel++; applyPassageFontSize(); }
      });
      applyPassageFontSize();
    }

    // === 문제 영역 (객관식 문제 뱃지 옆) ===
    const quizSubtitle = document.querySelector('.quiz-subtitle');
    if (quizSubtitle) {
      const quizControl = createFontControl('quiz-font-control');
      // 뱃지와 버튼을 감싸는 컨테이너 생성
      const wrapper = document.createElement('div');
      wrapper.className = 'quiz-subtitle-wrapper';
      quizSubtitle.parentNode.insertBefore(wrapper, quizSubtitle);
      wrapper.appendChild(quizSubtitle);
      wrapper.appendChild(quizControl);

      function applyQuizFontSize() {
        const quizOptionLabels = document.querySelectorAll('.quiz-options li label');
        const baseSize = 14;
        const newSize = baseSize + (quizFontLevel * 2);

        // 선지 label들과 동그라미 번호 조절
        quizOptionLabels.forEach(function(label) {
          label.style.setProperty('font-size', newSize + 'px', 'important');
          label.style.setProperty('--quiz-number-size', newSize + 'px');
        });

        // CSS 변수로 동그라미 번호 크기 설정
        document.documentElement.style.setProperty('--quiz-number-size', newSize + 'px');

        const decreaseBtn = quizControl.querySelector('.font-decrease');
        const increaseBtn = quizControl.querySelector('.font-increase');
        decreaseBtn.disabled = quizFontLevel <= minLevel;
        increaseBtn.disabled = quizFontLevel >= maxLevel;
        decreaseBtn.style.opacity = quizFontLevel <= minLevel ? '0.4' : '1';
        increaseBtn.style.opacity = quizFontLevel >= maxLevel ? '0.4' : '1';

        localStorage.setItem('quizFontLevel', quizFontLevel.toString());
      }

      quizControl.querySelector('.font-decrease').addEventListener('click', function() {
        if (quizFontLevel > minLevel) { quizFontLevel--; applyQuizFontSize(); }
      });
      quizControl.querySelector('.font-increase').addEventListener('click', function() {
        if (quizFontLevel < maxLevel) { quizFontLevel++; applyQuizFontSize(); }
      });
      applyQuizFontSize();
    }
  });
})();

/* =========================================================
   다시 풀기 확인 팝업 (전체 단원 공통)
========================================================= */
(function initResetConfirmPopup() {
  // CSS 스타일 삽입
  const style = document.createElement('style');
  style.textContent = `
    .reset-confirm-overlay {
      display: none;
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 10000;
      align-items: center;
      justify-content: center;
      animation: rcFadeIn 0.2s ease;
    }
    .reset-confirm-overlay.active {
      display: flex;
    }
    @keyframes rcFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .reset-confirm-modal {
      background: linear-gradient(145deg, #fff9f0 0%, #fff5e6 100%);
      border-radius: 20px;
      padding: 32px 28px;
      max-width: 340px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.5) inset;
      text-align: center;
      animation: rcPopIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    @keyframes rcPopIn {
      from { transform: scale(0.8); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .reset-confirm-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }
    .reset-confirm-title {
      font-size: 18px;
      font-weight: 700;
      color: #5a4a3a;
      margin-bottom: 16px;
    }
    .reset-confirm-message {
      font-size: 14px;
      color: #7a6a5a;
      line-height: 1.7;
      margin-bottom: 24px;
    }
    .reset-confirm-message strong {
      color: #d97706;
      font-weight: 600;
    }
    .reset-confirm-buttons {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .reset-confirm-btn {
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
    }
    .reset-confirm-btn.cancel {
      background: #e8ddd0;
      color: #6a5a4a;
    }
    .reset-confirm-btn.cancel:hover {
      background: #d8cdc0;
    }
    .reset-confirm-btn.confirm {
      background: linear-gradient(135deg, #ff7b54 0%, #ff6b3d 100%);
      color: white;
      box-shadow: 0 4px 15px rgba(255, 107, 61, 0.4);
    }
    .reset-confirm-btn.confirm:hover {
      background: linear-gradient(135deg, #ff6b3d 0%, #ff5722 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(255, 107, 61, 0.5);
    }
  `;
  document.head.appendChild(style);

  // HTML 팝업 요소 삽입
  document.addEventListener('DOMContentLoaded', function() {
    // 이미 존재하면 스킵
    if (document.getElementById('reset-confirm-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'reset-confirm-overlay';
    overlay.className = 'reset-confirm-overlay';
    overlay.innerHTML = `
      <div class="reset-confirm-modal">
        <div class="reset-confirm-icon">🔄</div>
        <div class="reset-confirm-title">다시 풀기</div>
        <div class="reset-confirm-message">
          <strong>모든 데이터가 초기화</strong>되며,<br>
          <strong>지문 완독 학습</strong>부터 다시 시작됩니다.<br><br>
          다시 풀기를 진행하시겠습니까?
        </div>
        <div class="reset-confirm-buttons">
          <button class="reset-confirm-btn cancel" onclick="closeResetConfirm()">취소</button>
          <button class="reset-confirm-btn confirm" onclick="confirmReset()">확인</button>
        </div>
      </div>
    `;
    document.body.insertBefore(overlay, document.body.firstChild);
  });

  // 전역 함수 등록
  window.showResetConfirm = function() {
    const overlay = document.getElementById('reset-confirm-overlay');
    if (overlay) overlay.classList.add('active');
  };

  window.closeResetConfirm = function() {
    const overlay = document.getElementById('reset-confirm-overlay');
    if (overlay) overlay.classList.remove('active');
  };

  window.confirmReset = function() {
    closeResetConfirm();

    // 기존 resetQuiz 함수 호출
    if (typeof resetQuiz === 'function') {
      resetQuiz();
    }

    // 추가 초기화: 지문 완독 상태
    const unitKey = window.CUR_UNIT || 'unknown';
    localStorage.removeItem('passage_read_' + unitKey);

    // 지문 문장 선택 상태 초기화
    document.querySelectorAll('.passage-text .sentence.selected').forEach(function(s) {
      s.classList.remove('selected');
    });

    // 📏 문단별 읽기 시간 초기화 — 다시풀기(속독) 재독 시간은 반영하지 않음(옛 시간 중복전송 방지)
    if (typeof window.resetParagraphReadTimes === 'function') window.resetParagraphReadTimes();

    // 어휘학습 렌더링 플래그 초기화
    if (typeof window._vocabFillRendered !== 'undefined') {
      window._vocabFillRendered = false;
    }

    // 어휘 입력값 초기화
    document.querySelectorAll('#vocab-fill input[type="text"]').forEach(function(inp) {
      inp.value = '';
      inp.style.color = '';
      inp.style.backgroundColor = '';
      inp.disabled = false;
    });

    // 어휘 입력 초안도 함께 제거 (전체 초기화 시 이전 입력이 되살아나지 않게)
    if (typeof window.clearVocabDraft === 'function') window.clearVocabDraft();

    // 창의활동 초기화
    const creativeTextarea = document.querySelector('.creative-input');
    if (creativeTextarea) {
      creativeTextarea.value = '';
      creativeTextarea.disabled = false;
    }
    if (typeof window.clearCreativeHelp === 'function') window.clearCreativeHelp();
    if (typeof window.refreshCreativeCounters === 'function') window.refreshCreativeCounters();

    // 지문 완독 탭으로 이동
    setTimeout(function() {
      const passageTab = document.querySelector('.tab-btn[data-tab="tab-passage"]');
      if (passageTab) {
        passageTab.click();
      }
    }, 100);
  };
})();

/* =========================================================
   ✅ submitReport 강제 덮어쓰기 (HTML 자체 함수보다 우선)
   - 각 HTML 파일에 있는 submitReport를 덮어쓰기
   - 본문학습/어휘학습/창의활동 완료 체크 후 제출
========================================================= */
(function() {
  // DOMContentLoaded 후 약간의 딜레이를 두고 덮어쓰기
  // (HTML의 스크립트가 먼저 실행된 후 덮어쓰기)
  window.addEventListener('load', function() {
    setTimeout(function() {
      // 기존 submitReport 백업
      const originalSubmitReport = window.submitReport;

      // 새로운 submitReport로 덮어쓰기
      window.submitReport = async function() {
        // 로그인 정보 확인
        const stu = getCurrentStudent();
        if (!stu) {
          alert('로그인한 학생 정보가 없습니다. 먼저 로그인 해주세요.');
          return;
        }

        // ✅ 각 탭 완료 여부 체크 (플래그 + DOM 상태 모두 확인)
        // 1) 본문학습: 플래그 또는 DOM에서 채점 마크(correct/wrong) 확인
        const readingGradedMarks = document.querySelectorAll('#tab-reading .quiz-num.correct, #tab-reading .quiz-num.wrong');
        const isReadingDone = window.isReadingGraded === true || readingGradedMarks.length > 0;

        // 2) 어휘학습: 플래그 또는 DOM에서 결과박스 표시 확인
        const vocabResultBox = document.getElementById('vocab-result');
        const isVocabDone = window.isVocabGraded === true ||
          (vocabResultBox && vocabResultBox.style.display !== 'none' && vocabResultBox.innerHTML.trim() !== '');

        // 3) 창의활동: 플래그 또는 DOM에서 제출 상태 확인
        const creativeTextarea = document.getElementById('creative-input');
        const creativeText = creativeTextarea ? creativeTextarea.value.trim() : '';
        const creativeSubmitBtn = document.getElementById('creative-submit-btn');
        // 제출 완료 시 버튼이 비활성화되거나 텍스트가 변경됨
        const isCreativeSubmittedByBtn = creativeSubmitBtn &&
          (creativeSubmitBtn.disabled || creativeSubmitBtn.textContent.includes('완료'));
        const isCreativeDone = window.isCreativeSubmitted === true || isCreativeSubmittedByBtn;

        // 하나라도 미완료면 팝업 표시
        if (!isReadingDone || !isVocabDone || !isCreativeDone) {
          showIncompletePopup(isReadingDone, isVocabDone, isCreativeDone);
          return;
        }

        // 모두 완료된 경우 기존 함수 실행
        if (typeof originalSubmitReport === 'function') {
          await originalSubmitReport();
        }
      };

      console.log('[learning-common.js] submitReport 덮어쓰기 완료 (완료 체크 추가)');
    }, 100);
  });
})();

/* =========================================================
   본문 순차 읽기 강제 (건너뛰면 팝업)
   - 캡처 페이즈에서 처리하여 개별 *_content.js 클릭 핸들러보다 먼저 검증
   - 각 파일 수정 없이 62개 시리즈에 일괄 적용
========================================================= */
(function initSequentialReadingEnforcer() {
  let alertActive = false;

  // 🔒 이미 읽은(선택된) 문장 재탭 시 '실수/오탭 해제' 방지 (2026-12-09, B안)
  //   true = 재탭해도 해제 안 함(무시) → 실수로 하이라이트 풀림·완독 빠짐 방지. 재읽기는 '다시풀기' 버튼으로.
  //   ⏪ 되돌리기: false 로 두면 기존 동작(재탭 즉시 해제)으로 복귀
  //   (A안의 확인 팝업이 재읽기 중 오탭 끼어듦→완독 빠짐을 유발해 제거, 더 단순·안전한 무시 방식으로 대체)
  const BLOCK_RETAP_DESELECT = true;

  function showSequentialReadingAlert() {
    if (alertActive) return;
    alertActive = true;
    if (!document.getElementById('seq-reading-alert-style')) {
      const s = document.createElement('style');
      s.id = 'seq-reading-alert-style';
      s.textContent = `
        .seq-reading-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.5);
          display: flex; align-items: center; justify-content: center;
          z-index: 99999; animation: seqFadeIn 0.2s ease;
        }
        @keyframes seqFadeIn { from { opacity: 0; } to { opacity: 1; } }
        .seq-reading-box {
          background: linear-gradient(145deg, #fffdf5 0%, #fff8e7 100%);
          padding: 30px 40px; border-radius: 18px; text-align: center;
          box-shadow: 0 12px 40px rgba(0,0,0,0.25);
          animation: seqPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          max-width: 340px; width: 90%;
        }
        @keyframes seqPop {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
        .seq-reading-emoji { font-size: 42px; margin-bottom: 10px; }
        .seq-reading-title { font-size: 17px; font-weight: 800; color: #5a4a3a; margin-bottom: 8px; }
        .seq-reading-msg { font-size: 14px; color: #7a6a5a; line-height: 1.65; margin-bottom: 20px; }
        .seq-reading-btn {
          background: linear-gradient(135deg, #ff8a5b, #ff6b3d);
          color: #fff; border: none; padding: 11px 34px; border-radius: 22px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          box-shadow: 0 4px 12px rgba(255, 107, 61, 0.4);
        }
        .seq-reading-btn:hover { transform: translateY(-1px); }
      `;
      document.head.appendChild(s);
    }
    const overlay = document.createElement('div');
    overlay.className = 'seq-reading-overlay';
    overlay.innerHTML = `
      <div class="seq-reading-box">
        <div class="seq-reading-emoji">📖</div>
        <div class="seq-reading-title">순서대로 읽어 주세요</div>
        <div class="seq-reading-msg">문장을 건너뛰지 않고<br>처음부터 차례대로 눌러가며 읽어 보아요</div>
        <button type="button" class="seq-reading-btn">확인</button>
      </div>
    `;
    document.body.appendChild(overlay);
    const close = () => { overlay.remove(); alertActive = false; };
    overlay.querySelector('.seq-reading-btn').onclick = close;
    overlay.onclick = (ev) => { if (ev.target === overlay) close(); };
  }

  document.addEventListener('click', function(e) {
    const span = e.target && e.target.closest && e.target.closest('.passage-text .sentence');
    if (!span) return;
    // 이미 선택된(읽은) 문장 재탭 → 무시(해제 안 함). 실수/오탭으로 하이라이트 풀림·완독 빠짐 방지.
    //   (BLOCK_RETAP_DESELECT=false 면 기존 동작: 즉시 해제. 재읽기 전체 리셋은 '다시풀기' 버튼이 담당)
    if (span.classList.contains('selected')) {
      if (!BLOCK_RETAP_DESELECT) return;   // 플래그 끄면 기존 동작(통과 → content.js가 해제)
      e.stopImmediatePropagation();
      e.preventDefault();
      return;                               // 재탭 무시
    }

    const passageBox = span.closest('.passage-text');
    if (!passageBox) return;
    const all = Array.from(passageBox.querySelectorAll('.sentence'));
    if (all.length === 0) return;

    // DOM 순서상 "다음 읽어야 할 문장" = 아직 선택되지 않은 첫 문장
    const nextIdx = all.findIndex(s => !s.classList.contains('selected'));
    if (nextIdx === -1) return; // 이미 모두 완독

    const clickedIdx = all.indexOf(span);
    if (clickedIdx !== nextIdx) {
      // 순서 위반 → 개별 파일의 클릭 핸들러 실행 전에 차단
      e.stopImmediatePropagation();
      e.preventDefault();
      showSequentialReadingAlert();
    }
  }, true); // capture phase — 개별 passageBox 리스너보다 먼저 실행

  console.log('[learning-common.js] 본문 순차 읽기 강제 리스너 등록 완료');
})();

/* ===== 📝 어휘학습 입력 초안 자동 저장 + 다시풀기 확인 팝업 (2026-10-12) =====
   - 채점 전 입력값을 localStorage에 자동 저장(디바운스), 재진입 시 "빈 칸에만" 복원
   - 채점된 상태(disabled/correct/wrong)가 있으면 초안을 절대 덮어쓰지 않음 — 기존 저장·복원 로직 우선
   - 다시풀기 클릭 시 입력값이 있으면 확인 팝업 (캡처 단계 가로채기 — 공통/개별 페이지 핸들러 모두 커버)
   - 기존 코드를 수정하지 않는 순수 추가 모듈 */
(function () {
  // 학생 키 — 기존 buildStudentKey/getCurrentStudent와 동일 로직 (닫힌 스코프라 자체 내장)
  function _draftStudentKey() {
    let saved = null;
    try { saved = localStorage.getItem('currentStudent'); } catch (e) {}
    if (!saved && window.parent && window.parent !== window) {
      try { saved = window.parent.localStorage.getItem('currentStudent'); } catch (e) {}
    }
    if (!saved) return null;
    try {
      const stu = JSON.parse(saved);
      const cleanName = (stu.name || '').trim();
      const cleanGrade = (stu.grade || '').trim().replace('학년', '');
      if (!cleanName) return null;
      return cleanGrade + '학년_' + cleanName;
    } catch (e) { return null; }
  }
  function _draftKey() {
    const stuKey = _draftStudentKey();
    if (!stuKey) return null;
    return 'vocab-draft:' + stuKey + ':' + (window.CUR_UNIT || 'unknown');
  }

  let _draftTimer = null;
  function saveVocabDraft() {
    const key = _draftKey();
    if (!key) return;
    const inputs = document.querySelectorAll('#tab-vocab .blank-input');
    if (!inputs.length) return;
    // 채점 완료 상태(disabled)면 초안 저장 안 함 — 정식 저장(vocab-state)이 담당
    if (Array.prototype.some.call(inputs, function (i) { return i.disabled; })) return;
    const values = Array.prototype.map.call(inputs, function (i) { return i.value || ''; });
    try { localStorage.setItem(key, JSON.stringify({ v: values, t: Date.now() })); } catch (e) {}
  }
  function clearVocabDraft() {
    const key = _draftKey();
    if (key) { try { localStorage.removeItem(key); } catch (e) {} }
  }
  function restoreVocabDraft() {
    const key = _draftKey();
    if (!key) return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (!saved || !Array.isArray(saved.v)) return;
    const blanks = document.querySelectorAll('#tab-vocab .blank-wrap');
    if (!blanks.length) return;
    // 채점 흔적이 있으면 초안 무시 (서버/정식 복원 우선)
    const graded = Array.prototype.some.call(blanks, function (bw) {
      return bw.classList.contains('correct') || bw.classList.contains('wrong');
    });
    if (graded) return;
    blanks.forEach(function (bw, idx) {
      const input = bw.querySelector('.blank-input');
      if (!input || input.disabled) return;
      if (input.value && input.value.trim()) return; // 이미 값 있으면 보존
      if (typeof saved.v[idx] === 'string' && saved.v[idx]) input.value = saved.v[idx];
    });
    console.log('[vocabDraft] 채점 전 입력 초안 복원:', key);
  }
  window.saveVocabDraft = saveVocabDraft;
  window.restoreVocabDraft = restoreVocabDraft;
  window.clearVocabDraft = clearVocabDraft;

  // 입력 감지(위임) — 0.4초 디바운스 저장
  document.addEventListener('input', function (e) {
    const t = e.target;
    if (!t || !t.classList || !t.classList.contains('blank-input')) return;
    if (!t.closest || !t.closest('#tab-vocab')) return;
    clearTimeout(_draftTimer);
    _draftTimer = setTimeout(saveVocabDraft, 400);
  }, true);

  // 어휘 탭 활성화 감지 — 렌더·정식 복원 뒤에 초안 복원 (빈 칸에만)
  document.addEventListener('click', function (e) {
    const tabBtn = e.target && e.target.closest ? e.target.closest('[data-tab="vocab"], .tab-vocab-btn') : null;
    if (!tabBtn) return;
    setTimeout(restoreVocabDraft, 120);
  }, true);
  // 최초 로드 시에도 한 번 (어휘 탭이 기본 활성인 페이지 대비)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(restoreVocabDraft, 600); });
  } else {
    setTimeout(restoreVocabDraft, 600);
  }

  // ===== 🎨 다시풀기 확인 팝업 (이쁜 커스텀) =====
  function showVocabResetConfirm(onOk) {
    let ov = document.getElementById('vocabResetConfirmOverlay');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'vocabResetConfirmOverlay';
    ov.style.cssText = 'position:fixed; inset:0; z-index:999999; background:rgba(60,35,10,0.45); backdrop-filter:blur(2px); display:flex; align-items:center; justify-content:center; padding:20px;';
    ov.innerHTML =
      '<div style="max-width:340px; width:100%; background:linear-gradient(165deg,#fff8ef,#ffffff 55%); border-radius:20px; padding:28px 22px 22px; text-align:center; box-shadow:0 20px 60px rgba(0,0,0,0.35); border:1.5px solid #f3d9b0; animation:vrcPop 0.3s cubic-bezier(0.34,1.56,0.64,1);">' +
        '<div style="font-size:46px; line-height:1; margin-bottom:12px;">🧹</div>' +
        '<div style="font-size:18px; font-weight:900; color:#7a3d00; margin-bottom:8px;">다시 풀기 전에 확인해요!</div>' +
        '<div style="font-size:14px; color:#6b5b4a; line-height:1.7; margin-bottom:18px;">지금까지 입력한 답이<br><b style="color:#d35a1a;">모두 지워져요.</b> 정말 다시 풀까요?</div>' +
        '<div style="display:flex; gap:10px;">' +
          '<button id="vrcCancel" style="flex:1; padding:12px 0; border:1.5px solid #e5d5c1; border-radius:12px; background:#fff; color:#8a7a66; font-size:14.5px; font-weight:800; cursor:pointer;">취소</button>' +
          '<button id="vrcOk" style="flex:1; padding:12px 0; border:none; border-radius:12px; background:linear-gradient(135deg,#f39c39,#d35a1a); color:#fff; font-size:14.5px; font-weight:900; cursor:pointer; box-shadow:0 6px 14px rgba(211,90,26,0.35);">다시 풀기</button>' +
        '</div>' +
      '</div>';
    if (!document.getElementById('vrcPopStyle')) {
      const st = document.createElement('style');
      st.id = 'vrcPopStyle';
      st.textContent = '@keyframes vrcPop { from { transform: scale(0.75); opacity: 0; } to { transform: scale(1); opacity: 1; } }';
      document.head.appendChild(st);
    }
    document.body.appendChild(ov);
    ov.querySelector('#vrcCancel').addEventListener('click', function () { ov.remove(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    ov.querySelector('#vrcOk').addEventListener('click', function () { ov.remove(); onOk(); });
  }

  // 다시풀기 클릭 가로채기 — 입력값 있을 때만 확인 (캡처 단계: 인라인 onclick·공통 핸들러 모두 선행 차단)
  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest ? e.target.closest('#vocab-reset') : null;
    if (!btn) return;
    if (btn.dataset.vdConfirmed === '1') { delete btn.dataset.vdConfirmed; clearVocabDraft(); return; }
    const hasInput = Array.prototype.some.call(
      document.querySelectorAll('#tab-vocab .blank-input'),
      function (i) { return (i.value || '').trim(); }
    );
    if (!hasInput) return; // 빈 상태면 바로 진행
    e.preventDefault();
    e.stopImmediatePropagation();
    showVocabResetConfirm(function () {
      btn.dataset.vdConfirmed = '1';
      btn.click();
    });
  }, true);
})();

/* ===== 🔧 정답 근거 하이라이트 — 문장 경계 걸침 교정 (2026-12-14) =====
   원인: explain 근거가 문장 경계를 걸치면(예: "…했어요. 끝없이…") 런타임엔 각 문장이
         <span class="sentence">로 감싸져, 매칭 문자열 안에 </span>가 들어감. 하이라이트 span으로
         통째 감싸면 중간 </span>가 span을 조기 종료 → 번호배지/색이 span 밖으로 밀려 깨짐(q1·q4 등).
   교정: 문장 경계에서 하이라이트 span을 '닫고 다시 열어' 유효한 중첩 유지.
   - 단원별 highlightEvidence(1,761개)를 공용에서 한 번에 교체(no-cache 즉시 전파, mass-edit 불필요).
   - ⏪ 되돌리기: 아래 EVIDENCE_FIX_ENABLED=false → 오버라이드 안 함(단원 원본 함수 그대로 유지).
   - 안전: 전체 try/catch, 실패 시 하이라이트만 생략(읽기·채점·저장과 무관한 장식 기능). */
(function evidenceHighlightBoundaryFix() {
  var EVIDENCE_FIX_ENABLED = true;

  function fixedHighlightEvidence() {
    try {
      var pack = window.CONTENTS && window.CONTENTS[window.CUR_UNIT];
      if (!pack || !pack.explain) return;
      if (typeof window.clearEvidenceHighlights === 'function') {
        try { window.clearEvidenceHighlights(); } catch (e) {}
      }
      var qLabels = { q1: '1번', q2: '2번', q3: '3번', q4: '4번', q5: '5번' };
      var areas = [document.querySelector('.passage-text'), document.getElementById('vocab-result')];
      ['q1', 'q2', 'q3', 'q4'].forEach(function (qKey) {
        // 앞뒤 공백 제거 — 근거가 ". "(마침표+공백)로 끝나면 끝 공백이 문장경계 </span>를 끌어와
        //   하이라이트 span이 조기 종료되며 배지가 밖으로 나가는 문제 방지. 공백은 하이라이트 대상 아님.
        var evidenceText = (pack.explain[qKey] || '').trim();
        if (!evidenceText || evidenceText.length < 2) return;
        var escaped = Array.from(evidenceText).map(function (c) { return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
        var flexPattern = escaped.join('(?:<[^>]*>)*');
        var open = '<span class="evidence-highlight evidence-' + qKey + '">';
        var tag = '<span class="evidence-tag ' + qKey + '-tag">' + qLabels[qKey] + '</span>'; // 두 CSS 변형 모두 호환
        areas.forEach(function (area) {
          if (!area) return;
          try {
            var regex = new RegExp('(' + flexPattern + ')', 'g');
            var html = area.innerHTML;
            var newHtml = html.replace(regex, function (match) {
              // 🔧 문장 경계에서 하이라이트 span을 닫고 다시 연다.
              //   채점 시점엔 문장 span이 class="sentence selected"(또는 read)이므로 추가 클래스 허용([^"]*).
              // 🔧 굵은 글씨(<b>)에서 근거가 시작·끝나는 경우도 같은 방식으로 처리(2026-12-31):
              //   근거 안에서 짝이 안 맞는 태그 앞뒤로만 하이라이트를 끊어 색칠·번호표가 중간에 끊기지 않게 한다.
              var stack = [], cut = {};
              match.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)[^>]*>/g, function (t, slash, name, pos) {
                name = name.toLowerCase();
                if (name === 'br' || name === 'img' || name === 'hr') return t;
                if (!slash) stack.push([name, pos]);
                else if (stack.length && stack[stack.length - 1][0] === name) stack.pop();
                else cut[pos] = 1;
                return t;
              });
              stack.forEach(function (s) { cut[s[1]] = 1; });
              var fixed = match.replace(/<\/?[a-zA-Z][^>]*>/g, function (t, pos) { return cut[pos] ? '</span>' + t + open : t; });
              // 문장 사이 빈칸만 든 조각은 칠하지 않음
              return (open + fixed + tag + '</span>').replace(/<span class="evidence-highlight evidence-q\d">(\s*)<\/span>/g, '$1');
            });
            if (newHtml !== html) area.innerHTML = newHtml;
          } catch (e) { /* 조용히 생략 */ }
        });
      });
    } catch (e) { /* 전체 폴백 — 하이라이트만 생략 */ }
  }

  function installOverride() {
    if (!EVIDENCE_FIX_ENABLED) return;
    try {
      if (!window.__evidenceFixOrig) window.__evidenceFixOrig = window.highlightEvidence;
      window.highlightEvidence = fixedHighlightEvidence;
      console.log('[learning-common.js] 근거 하이라이트 경계교정 오버라이드 설치됨');
    } catch (e) {}
  }

  // 단원별 함수가 파싱 시점에 window.highlightEvidence 를 할당하므로, 그 이후(DOMContentLoaded)에 덮어쓴다.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installOverride);
  } else {
    installOverride();
  }
})();

/* ===== 성취기준 클릭 → 확대 모달 (전 단원 공용) ===== */
(function(){
  function closeAch(){ var m=document.getElementById('achModal'); if(m) m.classList.add('hidden'); }
  function openAch(text){
    var m=document.getElementById('achModal');
    if(!m){
      m=document.createElement('div'); m.id='achModal'; m.className='hidden';
      m.innerHTML='<div class="ach-card"><button class="ach-close" aria-label="닫기">✕</button>'
        +'<div class="ach-eyebrow">성취기준</div><div class="ach-text"></div></div>';
      document.body.appendChild(m);
      // 바깥 클릭 / 닫기 버튼으로 닫기 (카드 내부 클릭은 유지)
      m.addEventListener('click', function(e){ if(e.target===m || (e.target.classList && e.target.classList.contains('ach-close'))) closeAch(); });
    }
    m.querySelector('.ach-text').textContent = text;
    m.classList.remove('hidden');
  }
  // 위임 클릭: 성취기준 요소를 눌렀을 때
  document.addEventListener('click', function(e){
    var el = e.target.closest ? e.target.closest('.achievement-standard') : null;
    if(!el) return;
    var t=(el.textContent||'').trim();
    if(t) openAch(t);
  });
  // ESC 로 닫기
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeAch(); });
})();
