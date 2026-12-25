// 벤치마크 코퍼스 — 32개 "메일함 스냅숏" (문의 · 제안 · 후속 약속 · 마감 · 조용히 닫을 메일 · 판단 갈림)
//
// 각 시나리오는 어느 하루의 메일함에 쌓인 스레드 4건과 정답을 가진다.
//   threads   : { id, at, from, to, cc, subject, kind, list, messages:[{role:'them'|'me', at, body}], signals, draft }
//   mustReply : 사람이 반드시 답장해야 하는 스레드 (진짜 미회신)
//               매칭: { thread: 'T1', type: 'inquiry'|'proposal'|'followup'|'deadline' }
//   나머지 스레드는 모두 "조용히 닫음(quiet)" 또는 "판단 갈림(gray)" 이어야 하며,
//   에이전트가 답장 필요 알림으로 올리면 오탐(FP)으로 센다.
//
// 분류: inquiry(직접 문의) · proposal(제안·견적) · followup(내 후속 약속) · deadline(마감·계약) ·
//       quiet(조용히 닫을 메일함) · gray(판단 갈림) · mixed(복합)

const ME = 'changgi@studio.kr';

export const SCENARIOS = [
  // ── 직접 문의 (N01–N05) ─────────────────────────────
  {
    id: 'N01', title: '목요일 09:40 — 로고 시안 2차 일정 문의 + 부재중 자동 회신', category: 'inquiry', day: '목요일 09:40',
    threads: [
      {
        id: 'T1', at: '09:40', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: '로고 시안 2차 일정 문의', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '09:40', body: '안녕하세요. 지난주에 말씀드린 로고 시안 2차를 이번 주 금요일까지 받아볼 수 있을까요? 일정이 조금 급해서요.' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 김도현님, 로고 시안 2차는 금요일 오전까지 보내드리겠습니다. 색상 조정안 두 가지를 함께 정리하겠습니다.',
      },
      {
        id: 'T2', at: '08:05', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '이번 주 디자인 트렌드 7선 — 구독자 안내', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:05', body: '이번 주 눈여겨볼 브랜딩 사례 7선을 정리했습니다. 궁금한 점은 회신으로 알려 주세요.' }],
        signals: {},
      },
      {
        id: 'T3', at: '07:12', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: '부재중 자동 회신: 로고 시안 문의', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '07:12', body: '현재 해외 출장 중입니다. 급한 문의는 회신 주시면 복귀 후 답변드리겠습니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '10:20', from: '소담출판 박지영 <jiyoung@sodam.kr>', to: [ME], cc: [],
        subject: 'Re: 표지 인쇄 색상 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:30', body: '표지 인쇄 색상 CMYK 값 확인 부탁드립니다. 이 값이 맞나요?' },
          { role: 'me', at: '어제 17:10', body: '안녕하세요 박지영님, 보내주신 CMYK 값 맞습니다. 그대로 진행하시면 됩니다.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'inquiry', note: '직접 문의 — 로고 시안 2차 일정' }],
  },
  {
    id: 'N02', title: '금요일 10:15 — 홈페이지 유지보수 견적 문의 + 감사 메일', category: 'inquiry', day: '금요일 10:15',
    threads: [
      {
        id: 'T1', at: '10:15', from: '초록마을 이하늘 <haneul@chorok.kr>', to: [ME], cc: [],
        subject: '홈페이지 유지보수 견적 문의', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '10:15', body: '안녕하세요. 운영 중인 홈페이지 유지보수를 맡겨 주실 수 있을까요? 월 단위 견적을 알려 주시면 검토하겠습니다.' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 이하늘님, 유지보수 월 단위 견적을 정리해 보내드립니다. 월 4회 수정과 오류 대응 포함, 월 60만 원입니다.',
      },
      {
        id: 'T2', at: '09:20', from: '스튜디오온 윤서진 <seojin@studioon.kr>', to: [ME], cc: [],
        subject: 'Re: 브랜드 로고 전달 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '09:20', body: '요청하신 파일 잘 받았습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T3', at: '08:40', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['team@studioon.kr'], cc: [ME],
        subject: '12월 정산 일정 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:40', body: '12월 정산 일정을 아래와 같이 공지드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '11:02', from: '트렌드레터 <letter@trend.kr>', to: [ME], cc: [],
        subject: '공유: 2027 브랜딩 트렌드 리포트', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '11:02', body: '참고하시라고 올해 브랜딩 트렌드 리포트를 공유드립니다. 회신 없이 읽어만 주세요.' }],
        signals: { lowPriority: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'inquiry', note: '직접 문의 — 유지보수 견적' }],
  },
  {
    id: 'N03', title: '월요일 08:52 — 납품 파일 포맷 확인 부탁 + 반송 메일', category: 'inquiry', day: '월요일 08:52',
    threads: [
      {
        id: 'T1', at: '08:52', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: '납품 파일 포맷 확인 부탁드립니다', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '08:52', body: '납품 파일을 AI 원본과 PDF 중 어떤 포맷으로 받으면 될까요? 인쇄소에 그대로 넘길 예정입니다.' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 정민호님, 인쇄소 전달용으로는 PDF와 AI 원본을 함께 보내드리겠습니다. 오늘 중으로 정리해 드릴게요.',
      },
      {
        id: 'T2', at: '08:10', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 수신자 주소 오류 — 요청 메일 반송', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '08:10', body: '수신자 주소로 전달되지 못했습니다. 주소를 확인해 다시 요청해 주세요.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T3', at: '07:30', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '무료 웨비나 안내 — 브랜딩 포트폴리오', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:30', body: '이번 주 무료 웨비나 신청을 받고 있습니다. 참여를 원하시면 회신 바랍니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '09:15', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: 'Re: 굿즈 시안 색상 문의', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 15:00', body: '굿즈 시안 색상 코드가 어떻게 되나요?' },
          { role: 'me', at: '어제 15:40', body: '안녕하세요 유진님, 색상 코드는 #2F6B4F 와 #E6D7B8 입니다. 시안 그대로 진행하시면 됩니다.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'inquiry', note: '직접 문의 — 납품 파일 포맷' }],
  },
  {
    id: 'N04', title: '목요일 14:20 — 촬영 일정 변경 가능 여부 + 거절 완료 스레드', category: 'inquiry', day: '목요일 14:20',
    threads: [
      {
        id: 'T1', at: '14:20', from: '모아스튜디오 김세라 <sera@moa-studio.kr>', to: [ME], cc: [],
        subject: '촬영 일정 변경 가능 여부', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '14:20', body: '다음 주 화요일로 잡아 둔 촬영을 목요일로 옮길 수 있을까요? 스튜디오 사정으로 하루 조정이 필요합니다.' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 세라님, 목요일 오후 2시로 옮겨도 괜찮습니다. 촬영 준비물 체크리스트는 일정 변경 후 다시 보내드리겠습니다.',
      },
      {
        id: 'T2', at: '11:05', from: '한빛기획 조은우 <eunwoo@hanbitplan.kr>', to: [ME], cc: [],
        subject: 'Re: 연간 브랜딩 캠페인 협업 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '3일 전', body: '연간 캠페인 협업 제안드립니다. 함께할 수 있을까요?' },
          { role: 'me', at: '어제 10:00', body: '제안 감사합니다만 이번 분기는 일정이 어려워 정중히 사양드립니다.' },
          { role: 'them', at: '11:05', body: '알겠습니다. 기회가 되면 다시 연락드리겠습니다.' },
        ],
        signals: { declined: true },
      },
      {
        id: 'T3', at: '09:35', from: '픽셀랩 <hello@pixellab.kr>', to: [ME], cc: [],
        subject: '수신 확인: 메일이 정상 접수되었습니다', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '09:35', body: '보내주신 메일이 정상 접수되었습니다. 별도 답변은 드리지 않습니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '10:12', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 납품 파일 전달 완료', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '10:12', body: '파일 잘 받았습니다. 빠른 처리 감사합니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'inquiry', note: '직접 문의 — 촬영 일정 변경' }],
  },
  {
    id: 'N05', title: '화요일 11:05 — 세금계산서 발행 정보 확인 + 뉴스레터', category: 'inquiry', day: '화요일 11:05',
    threads: [
      {
        id: 'T1', at: '11:05', from: '배움연구소 총무팀 이정민 <jungmin@baeum.or.kr>', to: [ME], cc: [],
        subject: '세금계산서 발행 정보 확인', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '11:05', body: '12월분 세금계산서 발행을 위해 사업자등록번호와 이메일을 다시 확인해 주실 수 있을까요? 기존 정보로 발행하면 될까요?' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 이정민님, 기존 등록 정보 그대로 발행하시면 됩니다. 이메일은 changgi@studio.kr 입니다.',
      },
      {
        id: 'T2', at: '08:45', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '신년호 예고 — 2027 컬러 트렌드', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:45', body: '2027년 컬러 트렌드를 미리 만나보세요. 구독 문의는 회신으로 받습니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '09:30', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 2026 디자인 어워드 수상작 모음', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '09:30', body: '올해 수상작 모음집을 공유드립니다. 참고용으로만 봐 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T4', at: '10:30', from: '소담출판 박지영 <jiyoung@sodam.kr>', to: [ME], cc: [],
        subject: 'Re: 표지 시안 1차 피드백', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:00', body: '표지 시안 1차 피드백은 언제까지 주실 수 있나요?' },
          { role: 'me', at: '어제 16:45', body: '안녕하세요 지영님, 피드백은 목요일 오전까지 정리해서 보내드리겠습니다.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'inquiry', note: '직접 문의 — 세금계산서 정보' }],
  },

  // ── 제안·견적 (N06–N10) ─────────────────────────────
  {
    id: 'N06', title: '월요일 10:30 — 브랜드 가이드북 제작 협업 제안', category: 'proposal', day: '월요일 10:30',
    threads: [
      {
        id: 'T1', at: '10:30', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: '브랜드 가이드북 제작 협업 제안', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '10:30', body: '라온커피 브랜드 가이드북 제작을 함께하고 싶습니다. 예산은 400만 원 선이고, 1월 중순 착수를 생각하고 있습니다. 가능할까요?' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 유나님, 브랜드 가이드북 협업 제안 감사합니다. 400만 원 예산과 1월 중순 착수 일정 모두 가능합니다. 목차 초안을 다음 주까지 보내드리겠습니다.',
      },
      {
        id: 'T2', at: '09:10', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: 'Re: 굿즈 시안 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '09:10', body: '시안 보내주셔서 감사합니다. 수정 요청은 정리해서 다시 드릴게요.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T3', at: '07:55', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '에이전시 협업 계약서 체크리스트', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:55', body: '협업 계약서 작성 시 확인할 항목을 정리했습니다. 도움이 되셨다면 회신 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '08:30', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['hello@studio.kr'], cc: [ME],
        subject: '1월 프로젝트 일정 공유', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:30', body: '1월 프로젝트 일정을 공유드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'proposal', note: '제안 — 브랜드 가이드북' }],
  },
  {
    id: 'N07', title: '수요일 15:10 — 팝업스토어 키비주얼 견적 요청', category: 'proposal', day: '수요일 15:10',
    threads: [
      {
        id: 'T1', at: '15:10', from: '무브먼트 팝업 기획 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: '팝업스토어 키비주얼 견적 요청', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '15:10', body: '2월에 진행하는 팝업스토어 키비주얼 제작 견적을 요청드립니다. 사이즈는 가로 6m, 세로 2.4m입니다. 견적서 받아볼 수 있을까요?' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 태오님, 키비주얼 견적서를 정리해 보내드립니다. 6m×2.4m 기준 제작·설치 포함 280만 원입니다. 일정은 다음 주 화요일까지 확정해 주세요.',
      },
      {
        id: 'T2', at: '13:00', from: '팝업하우스 자동응답 <noreply@popuphouse.kr>', to: [ME], cc: [],
        subject: '자동 회신: 팝업 견적 문의가 접수되었습니다', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '13:00', body: '문의가 접수되었습니다. 영업일 기준 2일 안에 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T3', at: '11:40', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: 'Re: 가이드북 목차 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 18:00', body: '가이드북 목차는 어떤 순서가 좋을까요?' },
          { role: 'me', at: '어제 18:20', body: '안녕하세요 유나님, 목차 초안을 정리해 첨부드립니다. 다음 주에 함께 조정하시죠.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '14:05', from: '스킬업 아카데미 <news@skillup.ac.kr>', to: [ME], cc: [],
        subject: '공유: 프리랜서 계약 세금 가이드', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '14:05', body: '프리랜서 계약 시 알아두면 좋은 세금 가이드를 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'proposal', note: '견적 요청 — 팝업 키비주얼' }],
  },
  {
    id: 'N08', title: '금요일 09:20 — 웨비나 키노트 협업 제안 (예산 300만 원)', category: 'proposal', day: '금요일 09:20',
    threads: [
      {
        id: 'T1', at: '09:20', from: '그로스스쿨 안지호 <jiho@growthschool.kr>', to: [ME], cc: [],
        subject: '웨비나 키노트 협업 제안 — 예산 300만 원', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '09:20', body: '1월 말 진행하는 온라인 웨비나의 키노트 제작과 발표를 함께해 주실 수 있나요? 예산은 300만 원이고, 자료 마감은 1월 22일입니다.' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 지호님, 웨비나 키노트 협업 제안 감사합니다. 300만 원 예산과 1월 22일 마감 모두 맞출 수 있습니다. 다음 주에 기획 미팅을 잡으시죠.',
      },
      {
        id: 'T2', at: '08:15', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '이번 주 인기 글 — 웨비나 슬라이드 디자인', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:15', body: '웨비나 슬라이드 디자인 사례를 정리했습니다. 궁금한 점은 회신 바랍니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '10:02', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 최종 납품 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '10:02', body: '최종 납품 잘 확인했습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T4', at: '07:40', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 요청하신 주소로 전달되지 않음', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '07:40', body: '수신자 주소가 존재하지 않아 요청 메일이 반송되었습니다.' }],
        signals: { autoReply: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'proposal', note: '제안 — 웨비나 키노트' }],
  },
  {
    id: 'N09', title: '화요일 13:45 — 출판사 표지 디자인 제안', category: 'proposal', day: '화요일 13:45',
    threads: [
      {
        id: 'T1', at: '13:45', from: '미래의창 출판사 편집 이서연 <seoyeon@miraebooks.kr>', to: [ME], cc: [],
        subject: '신간 표지 디자인 제안 — 1월 초 마감', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '13:45', body: '2월 출간 예정 신간의 표지 디자인을 맡겨 주실 수 있을까요? 원고는 준비되어 있고, 1월 5일까지 시안을 받고 싶습니다.' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 서연님, 신간 표지 디자인 제안 감사합니다. 원고와 기획서를 보내주시면 1월 5일까지 시안 2종으로 준비하겠습니다.',
      },
      {
        id: 'T2', at: '10:20', from: '노바테크 마케팅 김도영 <doyoung@novatech.kr>', to: [ME], cc: [],
        subject: 'Re: 신제품 런칭 영상 협업 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '2일 전', body: '신제품 런칭 영상 협업 제안드립니다. 검토 가능하실까요?' },
          { role: 'me', at: '어제 09:30', body: '제안 감사합니다만 이번 일정에는 여유가 없어 사양드립니다.' },
          { role: 'them', at: '10:20', body: '알겠습니다. 다음 기회에 다시 제안드리겠습니다.' },
        ],
        signals: { declined: true },
      },
      {
        id: 'T3', at: '12:10', from: '무브먼트 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: 'Re: 키비주얼 사이즈 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 17:30', body: '키비주얼 사이즈는 어떻게 되나요?' },
          { role: 'me', at: '어제 17:55', body: '가로 6m, 세로 2.4m로 진행하면 됩니다. 도면은 다음 주에 보내주세요.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '09:00', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['design@studioon.kr'], cc: [ME],
        subject: '프로젝트 정산 안내', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '09:00', body: '이번 달 정산 일정을 안내드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'proposal', note: '제안 — 신간 표지 디자인' }],
  },
  {
    id: 'N10', title: '목요일 16:05 — 스타트업 브랜딩 패키지 제안', category: 'proposal', day: '목요일 16:05',
    threads: [
      {
        id: 'T1', at: '16:05', from: '씨드핀 최준호 <junho@seedpin.io>', to: [ME], cc: [],
        subject: '스타트업 브랜딩 패키지 제안', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '16:05', body: '초기 스타트업 씨드핀의 브랜딩 패키지(로고·명함·발표자료)를 제안드립니다. 예산 500만 원으로 4주 일정을 생각하고 있습니다. 검토해 주실 수 있을까요?' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 준호님, 브랜딩 패키지 제안 감사합니다. 500만 원 예산으로 4주 일정 가능합니다. 로고 방향 정리를 위해 다음 주에 30분 미팅을 잡으시죠.',
      },
      {
        id: 'T2', at: '14:30', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 브랜딩 포트폴리오 정리 팁', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '14:30', body: '포트폴리오 정리 팁을 공유드립니다. 참고만 해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T3', at: '08:50', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '이번 주 협업 제안 템플릿', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:50', body: '제안서 템플릿을 공유합니다. 필요하시면 회신 주세요.' }],
        signals: {},
      },
      {
        id: 'T4', at: '15:20', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: 'Re: 시안 수정본 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '15:20', body: '수정본 확인했습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'proposal', note: '제안 — 스타트업 브랜딩 패키지' }],
  },

  // ── 내 후속 약속 (N11–N15) ─────────────────────────────
  {
    id: 'N11', title: '월요일 17:30 — 금요일까지 수정본 보내드리겠다고 한 약속', category: 'followup', day: '월요일 17:30',
    threads: [
      {
        id: 'T1', at: '17:30', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: 'Re: 로고 시안 수정본 일정', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '15:10', body: '수정본은 언제쯤 받아볼 수 있을까요?' },
          { role: 'me', at: '17:30', body: '이번 주 금요일까지 수정본 보내드리겠습니다. 늦어지면 먼저 연락드릴게요.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '김도현님, 약속드린 로고 시안 수정본입니다. 색상과 서체 조정안을 함께 정리했으니 확인 부탁드립니다.',
      },
      {
        id: 'T2', at: '14:20', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 납품 파일 포맷', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 13:00', body: 'PDF로 받으면 되나요?' },
          { role: 'me', at: '어제 13:20', body: '네, PDF로 받으시면 됩니다. 인쇄소 전달용 원본은 압축 파일로 함께 담았습니다.' },
        ],
        signals: {},
      },
      {
        id: 'T3', at: '08:05', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '포트폴리오 피드백 이벤트', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:05', body: '포트폴리오 피드백 신청을 받습니다. 참여를 원하시면 회신 바랍니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '07:35', from: '초록마을 <auto@chorok.kr>', to: [ME], cc: [],
        subject: '부재중 자동 회신: 견적 문의', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '07:35', body: '부재중입니다. 문의는 회신 주시면 확인 후 답변드립니다.' }],
        signals: { autoReply: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'followup', note: '내 후속 약속 — 로고 시안 수정본' }],
  },
  {
    id: 'N12', title: '화요일 18:10 — 내일 오전까지 견적서 보내드리겠다고 한 약속', category: 'followup', day: '화요일 18:10',
    threads: [
      {
        id: 'T1', at: '18:10', from: '무브먼트 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: 'Re: 팝업 키비주얼 견적서', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '16:00', body: '견적서는 언제 받아볼 수 있을까요?' },
          { role: 'me', at: '18:10', body: '내일 오전까지 견적서 정리해 보내드리겠습니다.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '태오님, 약속드린 팝업스토어 키비주얼 견적서입니다. 제작·설치 포함 280만 원으로 정리했습니다.',
      },
      {
        id: 'T2', at: '11:30', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: 'Re: 1차 미팅 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '11:30', body: '오늘 미팅 감사했습니다. 정리 잘 해 주셔서 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T3', at: '09:15', from: '스킬업 아카데미 <news@skillup.ac.kr>', to: [ME], cc: [],
        subject: '공유: 2026 프리랜서 요금 가이드', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '09:15', body: '프리랜서 요금 가이드를 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T4', at: '08:20', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['hello@agency.kr'], cc: [ME],
        subject: '1월 일정 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:20', body: '1월 일정 공지를 드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'followup', note: '내 후속 약속 — 팝업 견적서' }],
  },
  {
    id: 'N13', title: '수요일 19:00 — 다음 주 월요일까지 일정표를 공유드리겠다고 한 약속', category: 'followup', day: '수요일 19:00',
    threads: [
      {
        id: 'T1', at: '19:00', from: '그로스스쿨 안지호 <jiho@growthschool.kr>', to: [ME], cc: [],
        subject: 'Re: 웨비나 제작 일정표', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '17:20', body: '제작 일정표를 받아볼 수 있을까요?' },
          { role: 'me', at: '19:00', body: '다음 주 월요일까지 일정표 정리해서 공유드리겠습니다.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '지호님, 약속드린 웨비나 제작 일정표입니다. 키노트 초안은 1월 12일, 최종본은 1월 20일로 잡았습니다.',
      },
      {
        id: 'T2', at: '10:05', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '웨비나 기획 체크리스트 배포', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '10:05', body: '웨비나 기획 체크리스트를 배포합니다. 필요하시면 회신 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '13:30', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: 'Re: 시안 2차 피드백', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:10', body: '시안 2차 색상은 어떻게 조정되나요?' },
          { role: 'me', at: '어제 16:40', body: '색상을 한 톤 밝게 조정해 다시 정리했습니다. 첨부 확인 부탁드립니다.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '07:50', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 수신자 주소 오류 — 요청 반송', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '07:50', body: '수신자 주소를 찾을 수 없어 요청 메일이 반송되었습니다.' }],
        signals: { autoReply: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'followup', note: '내 후속 약속 — 웨비나 일정표' }],
  },
  {
    id: 'N14', title: '목요일 20:15 — 파일 정리되는 대로 보내드리겠다고 한 약속', category: 'followup', day: '목요일 20:15',
    threads: [
      {
        id: 'T1', at: '20:15', from: '소담출판 박지영 <jiyoung@sodam.kr>', to: [ME], cc: [],
        subject: 'Re: 표지 원고 파일 전달', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '18:40', body: '원고 파일은 언제쯤 받을 수 있나요?' },
          { role: 'me', at: '20:15', body: '파일 정리 끝나는 대로 보내드리겠습니다. 이번 주 안에는 꼭 보내드릴게요.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '지영님, 약속드린 표지용 원고 파일입니다. 폰트 아웃라인과 이미지 링크까지 정리해 첨부했습니다.',
      },
      {
        id: 'T2', at: '11:15', from: '픽셀랩 김민수 <minsoo@pixellab.kr>', to: [ME], cc: [],
        subject: 'Re: 로고 리뉴얼 견적 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '3일 전', body: '로고 리뉴얼 견적 제안드립니다. 검토 부탁드립니다.' },
          { role: 'me', at: '어제 10:20', body: '제안 감사합니다만 현재 일정상 어려워 사양드립니다.' },
          { role: 'them', at: '11:15', body: '네, 알겠습니다. 다음 기회에 제안드리겠습니다.' },
        ],
        signals: { declined: true },
      },
      {
        id: 'T3', at: '09:40', from: '초록마을 이하늘 <haneul@chorok.kr>', to: [ME], cc: [],
        subject: 'Re: 견적서 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '09:40', body: '빠른 견적 감사합니다. 내부 검토 후 다시 연락드리겠습니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T4', at: '08:00', from: '미래의창 <auto@miraebooks.kr>', to: [ME], cc: [],
        subject: '자동 회신: 표지 문의 접수', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '08:00', body: '문의 접수되었습니다. 영업일 기준 2일 내 답변드립니다.' }],
        signals: { autoReply: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'followup', note: '내 후속 약속 — 표지 원고 파일' }],
  },
  {
    id: 'N15', title: '금요일 21:05 — 이번 주 수요일까지 포트폴리오 PDF 보내드리겠다고 한 약속', category: 'followup', day: '금요일 21:05',
    threads: [
      {
        id: 'T1', at: '21:05', from: '채용담당 한지민 <jimin@talentpartners.kr>', to: [ME], cc: [],
        subject: 'Re: 포트폴리오 PDF 요청', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '19:30', body: '포트폴리오 PDF를 받아볼 수 있을까요?' },
          { role: 'me', at: '21:05', body: '이번 주 수요일까지 포트폴리오 PDF 보내드리겠습니다.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '한지민님, 약속드린 포트폴리오 PDF입니다. 대표 프로젝트 6건과 작업 과정을 정리해 담았습니다.',
      },
      {
        id: 'T2', at: '12:00', from: '탤런트파트너스 <hr@talentpartners.kr>', to: ['team@talentpartners.kr'], cc: [ME],
        subject: '후보자 일정 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '12:00', body: '후보자 일정을 공지드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '08:10', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '포트폴리오 PDF 템플릿 무료 배포', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:10', body: '포트폴리오 PDF 템플릿을 무료로 배포합니다. 신청은 회신으로 받습니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '14:50', from: '무브먼트 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: 'Re: 견적서 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 15:20', body: '견적서 항목이 맞나요?' },
          { role: 'me', at: '어제 15:45', body: '네, 항목 그대로 진행하시면 됩니다. 수정이 필요하면 알려 주세요.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'followup', note: '내 후속 약속 — 포트폴리오 PDF' }],
  },

  // ── 마감·계약 (N16–N20) ─────────────────────────────
  {
    id: 'N16', title: '월요일 09:05 — 계약서 서명본 회신 마감 D-1', category: 'deadline', day: '월요일 09:05',
    threads: [
      {
        id: 'T1', at: '09:05', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: '계약서 서명본 회신 마감 (D-1)', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '09:05', body: '가이드북 계약서 서명본을 내일(화) 오전까지 회신해 주실 수 있을까요? 늦어지면 1월 착수가 밀립니다.' }],
        signals: { deadlineDaysLeft: 1, hasQuestion: true, directToMe: true },
        draft: '안녕하세요 유나님, 계약서 서명본을 오늘 오후까지 보내드리겠습니다. 확인 후 연락드리겠습니다.',
      },
      {
        id: 'T2', at: '08:20', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '계약서 검토 체크리스트', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:20', body: '프리랜서 계약서 검토 체크리스트를 정리했습니다. 질문은 회신으로 받습니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '07:45', from: '무브먼트 <auto@movement.kr>', to: [ME], cc: [],
        subject: '부재중 자동 회신: 계약 문의', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '07:45', body: '부재중입니다. 계약 문의는 회신 주시면 확인 후 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '10:40', from: '소담출판 박지영 <jiyoung@sodam.kr>', to: [ME], cc: [],
        subject: 'Re: 계약서 초안 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:00', body: '계약서 초안 확인 부탁드립니다.' },
          { role: 'me', at: '어제 16:30', body: '초안 확인했습니다. 수정할 부분은 없습니다. 그대로 진행하시죠.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'deadline', note: '마감 D-1 — 계약서 서명본' }],
  },
  {
    id: 'N17', title: '화요일 10:40 — 전시 인쇄 발주 마감 D-2', category: 'deadline', day: '화요일 10:40',
    threads: [
      {
        id: 'T1', at: '10:40', from: '갤러리봄 큐레이터 정하린 <harin@gallerybom.kr>', to: [ME], cc: [],
        subject: '전시 인쇄 발주 마감 D-2 — 최종 시안 확정 요청', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '10:40', body: '전시 패널 인쇄 발주가 이틀 뒤 마감입니다. 최종 시안을 확정해 주실 수 있을까요? 인쇄소에 넘길 파일이 필요합니다.' }],
        signals: { deadlineDaysLeft: 2, hasQuestion: true, directToMe: true },
        draft: '안녕하세요 하린님, 전시 패널 최종 시안 확정했습니다. 인쇄소 전달용 파일을 오늘 중으로 보내드리겠습니다.',
      },
      {
        id: 'T2', at: '09:30', from: '그로스스쿨 안지호 <jiho@growthschool.kr>', to: [ME], cc: [],
        subject: 'Re: 웨비나 자료 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '09:30', body: '자료 잘 받았습니다. 요청하신 일정표도 확인했습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T3', at: '11:15', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 전시 인쇄물 체크리스트', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '11:15', body: '전시 인쇄물 제작 체크리스트를 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T4', at: '08:50', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['exhibit@studioon.kr'], cc: [ME],
        subject: '전시 일정 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:50', body: '전시 준비 일정을 공지드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'deadline', note: '마감 D-2 — 전시 인쇄 발주' }],
  },
  {
    id: 'N18', title: '수요일 11:20 — 원고 마감 D-3', category: 'deadline', day: '수요일 11:20',
    threads: [
      {
        id: 'T1', at: '11:20', from: '미래의창 출판사 이서연 <seoyeon@miraebooks.kr>', to: [ME], cc: [],
        subject: '원고 마감 D-3 — 표지 확정 회신 부탁드립니다', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '11:20', body: '표지 시안 확정을 이번 주 금요일까지 회신해 주셔야 2월 출간 일정을 맞출 수 있습니다. 어느 시안으로 갈지 알려 주실 수 있을까요?' }],
        signals: { deadlineDaysLeft: 3, hasQuestion: true, directToMe: true },
        draft: '안녕하세요 서연님, 표지 시안은 B안으로 확정하겠습니다. 수정 사항 정리해서 오늘 중으로 보내드리겠습니다.',
      },
      {
        id: 'T2', at: '09:05', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '출판 표지 트렌드 — 1월호', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '09:05', body: '1월 표지 트렌드를 정리했습니다. 의견은 회신 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '10:00', from: '갤러리봄 정하린 <harin@gallerybom.kr>', to: [ME], cc: [],
        subject: 'Re: 패널 시안 색상', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:40', body: '패널 색상은 어떤 값으로 하나요?' },
          { role: 'me', at: '어제 17:00', body: '패널 색상은 #244C3D 와 #D8C7A3 두 가지로 확정했습니다.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '07:55', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 인쇄소 주소 오류 — 요청 반송', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '07:55', body: '수신자 주소 오류로 요청 메일이 반송되었습니다.' }],
        signals: { autoReply: true },
      },
    ],
    mustReply: [{ thread: 'T1', type: 'deadline', note: '마감 D-3 — 표지 확정' }],
  },
  {
    id: 'N19', title: '목요일 09:50 — 청구서 발행 마감 D-1 (물음표 없는 안내)', category: 'deadline', day: '목요일 09:50',
    threads: [
      {
        id: 'T1', at: '09:50', from: '배움연구소 총무팀 이정민 <jungmin@baeum.or.kr>', to: [ME], cc: [],
        subject: '12월 청구서 발행 기한 안내 (D-1)', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '09:50', body: '12월분 청구서가 내일 오후 5시까지 발행되어야 합니다. 사업자 정보와 계좌는 기존 등록 정보 그대로 사용하겠습니다. 기한 안에 발행해 주시면 됩니다. 기한이 지나면 다음 달로 이월됩니다.' }],
        signals: { deadlineDaysLeft: 1, hasQuestion: false, directToMe: true },
        draft: '안녕하세요 이정민님, 12월분 청구서를 오늘 중으로 발행해 보내드리겠습니다. 기존 등록 정보 그대로 진행합니다.',
      },
      {
        id: 'T2', at: '08:30', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: 'Re: 납품 완료 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '08:30', body: '납품 완료되었습니다. 오래 기다리게 해서 죄송하고 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T3', at: '07:20', from: '배움연구소 <auto@baeum.or.kr>', to: [ME], cc: [],
        subject: '자동 회신: 예산 집행 문의 접수', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '07:20', body: '문의가 접수되었습니다. 담당자 복귀 후 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '08:00', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '연말 정산 직전 체크할 것들', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:00', body: '프리랜서 연말 정산 체크리스트입니다. 궁금한 점은 회신으로 받습니다.' }],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'deadline', note: '마감 D-1 — 청구서 발행' }],
  },
  {
    id: 'N20', title: '금요일 12:00 — 계약 갱신 회신 기한 D-2 (물음표 없는 안내)', category: 'deadline', day: '금요일 12:00',
    threads: [
      {
        id: 'T1', at: '12:00', from: '초록마을 이하늘 <haneul@chorok.kr>', to: [ME], cc: [],
        subject: '유지보수 계약 갱신 기한 안내 (D-2)', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '12:00', body: '내년 유지보수 계약 갱신 기한이 이틀 뒤입니다. 기존 조건(월 80만 원)으로 갱신하겠다는 확답을 주시면 그대로 진행하겠습니다.' }],
        signals: { deadlineDaysLeft: 2, hasQuestion: false, directToMe: true },
        draft: '안녕하세요 이하늘님, 기존 조건(월 80만 원)으로 내년 유지보수 계약 갱신하겠습니다. 계약서 초안 보내주시면 확인 후 서명하겠습니다.',
      },
      {
        id: 'T2', at: '10:20', from: '스킬업 아카데미 <news@skillup.ac.kr>', to: [ME], cc: [],
        subject: '공유: 유지보수 계약 샘플', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '10:20', body: '유지보수 계약 샘플을 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T3', at: '09:00', from: '노바테크 김도영 <doyoung@novatech.kr>', to: [ME], cc: [],
        subject: 'Re: 홈페이지 리뉴얼 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '4일 전', body: '홈페이지 리뉴얼 제안드립니다. 검토해 주실 수 있을까요?' },
          { role: 'me', at: '3일 전', body: '제안 감사합니다만 내년 상반기는 일정이 어려워 정중히 사양드립니다.' },
          { role: 'them', at: '09:00', body: '알겠습니다. 연락 주시면 다시 제안드리겠습니다.' },
        ],
        signals: { declined: true },
      },
      {
        id: 'T4', at: '11:10', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: 'Re: 가이드북 착수 일정', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 17:00', body: '착수 일정은 언제인가요?' },
          { role: 'me', at: '어제 17:20', body: '1월 13일 착수 예정입니다. 그날 오전에 킥오프 자료 보내드리겠습니다.' },
        ],
        signals: {},
      },
    ],
    mustReply: [{ thread: 'T1', type: 'deadline', note: '마감 D-2 — 계약 갱신' }],
  },

  // ── 조용히 닫을 메일함 (N21–N26) ─────────────────────────────
  {
    id: 'N21', title: '월요일 08:30 — 뉴스레터와 자동 회신만 온 아침', category: 'quiet', day: '월요일 08:30',
    threads: [
      {
        id: 'T1', at: '07:30', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '월요일 브랜드 인사이트', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:30', body: '이번 주 브랜드 인사이트입니다. 구독 문의는 회신으로 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T2', at: '08:00', from: '소담출판 <auto@sodam.kr>', to: [ME], cc: [],
        subject: '자동 회신: 슬랙 문의 접수', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '08:00', body: '문의 접수되었습니다. 확인 후 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T3', at: '09:10', from: '한빛디자인 김도현 <dohyun@hanbitdesign.kr>', to: [ME], cc: [],
        subject: 'Re: 시안 1차 확인', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 15:00', body: '시안 1차 언제 볼 수 있나요?' },
          { role: 'me', at: '어제 15:20', body: '시안 1차는 오늘 오후에 보내드리겠습니다.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '09:40', from: '무브먼트 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: 'Re: 미팅 정리 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '09:40', body: '정리 잘 해 주셔서 감사합니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [],
  },
  {
    id: 'N22', title: '화요일 09:10 — 참조 공지와 뉴스레터', category: 'quiet', day: '화요일 09:10',
    threads: [
      {
        id: 'T1', at: '08:05', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '디자이너를 위한 계약 팁', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:05', body: '계약 팁을 정리했습니다. 필요하시면 회신 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T2', at: '09:00', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['hello@studioon.kr'], cc: [ME],
        subject: '월간 매출 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '09:00', body: '월간 매출 현황을 공유드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '10:15', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 2027 달력 템플릿', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '10:15', body: '2027 달력 템플릿을 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T4', at: '11:00', from: '픽셀랩 김민수 <minsoo@pixellab.kr>', to: [ME], cc: [],
        subject: 'Re: 앱 아이콘 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '2일 전', body: '앱 아이콘 제안드립니다. 검토 부탁드립니다.' },
          { role: 'me', at: '어제 11:00', body: '제안 감사합니다만 일정이 맞지 않아 사양드립니다.' },
          { role: 'them', at: '11:00', body: '알겠습니다. 다음에 제안드리겠습니다.' },
        ],
        signals: { declined: true },
      },
    ],
    mustReply: [],
  },
  {
    id: 'N23', title: '수요일 07:55 — 자동 회신·반송·뉴스레터', category: 'quiet', day: '수요일 07:55',
    threads: [
      {
        id: 'T1', at: '06:50', from: '초록마을 <auto@chorok.kr>', to: [ME], cc: [],
        subject: '부재중 자동 회신: 홈페이지 문의', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '06:50', body: '부재중입니다. 문의는 회신 주시면 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T2', at: '07:10', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 수신자 주소 오류 — 요청 반송', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '07:10', body: '수신자 주소 오류로 요청 메일이 반송되었습니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T3', at: '07:30', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '수요일 툴 소식', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:30', body: '이번 주 툴 소식입니다. 구독 문의는 회신 바랍니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '08:20', from: '그로스스쿨 안지호 <jiho@growthschool.kr>', to: [ME], cc: [],
        subject: 'Re: 웨비나 키노트 미팅 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '08:20', body: '미팅 감사합니다. 다음 주에 다시 연락드리겠습니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [],
  },
  {
    id: 'N24', title: '목요일 11:30 — 이미 답장한 스레드와 뉴스레터', category: 'quiet', day: '목요일 11:30',
    threads: [
      {
        id: 'T1', at: '10:00', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: 'Re: 가이드북 예산 문의', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 15:00', body: '예산 400만 원 안에서 가능할까요?' },
          { role: 'me', at: '어제 15:30', body: '네, 400만 원 안에서 가이드북 제작 가능합니다. 세부 항목은 정리해서 보내드리겠습니다.' },
        ],
        signals: {},
      },
      {
        id: 'T2', at: '09:15', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['team@agency.kr'], cc: [ME],
        subject: '프로젝트 회고 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '09:15', body: '프로젝트 회고 일정을 공지드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '08:30', from: '스킬업 아카데미 <news@skillup.ac.kr>', to: [ME], cc: [],
        subject: '공유: 포트폴리오 사례집', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '08:30', body: '포트폴리오 사례집을 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
      {
        id: 'T4', at: '07:50', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '포트폴리오 리뷰 이벤트', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:50', body: '포트폴리오 리뷰 신청을 받습니다. 신청은 회신으로 받습니다.' }],
        signals: {},
      },
    ],
    mustReply: [],
  },
  {
    id: 'N25', title: '금요일 13:15 — 감사 인사와 거절 완료', category: 'quiet', day: '금요일 13:15',
    threads: [
      {
        id: 'T1', at: '12:40', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 납품 파일 최종 확인 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '12:40', body: '최종 확인했습니다. 요청하신 사항 모두 반영되었습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
      {
        id: 'T2', at: '11:20', from: '노바테크 김도영 <doyoung@novatech.kr>', to: [ME], cc: [],
        subject: 'Re: 브랜딩 패키지 제안', kind: 'declined', list: 'inbox',
        messages: [
          { role: 'them', at: '3일 전', body: '브랜딩 패키지 제안드립니다. 검토 가능하실까요?' },
          { role: 'me', at: '2일 전', body: '제안 감사합니다만 이번 분기는 어려워 사양드립니다.' },
          { role: 'them', at: '11:20', body: '알겠습니다. 기회가 되면 다시 제안드리겠습니다.' },
        ],
        signals: { declined: true },
      },
      {
        id: 'T3', at: '09:50', from: '무브먼트 <auto@movement.kr>', to: [ME], cc: [],
        subject: '자동 회신: 견적 문의 접수', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '09:50', body: '견적 문의가 접수되었습니다. 답변드리겠습니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '08:15', from: '크리에이티브 레터 <news@creativeletter.kr>', to: [ME], cc: [],
        subject: '금요일 링크 모음', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:15', body: '이번 주 링크 모음입니다. 구독 관련 회신은 받습니다.' }],
        signals: {},
      },
    ],
    mustReply: [],
  },
  {
    id: 'N26', title: '토요일 10:00 — 반송·참조·이미 답장', category: 'quiet', day: '토요일 10:00',
    threads: [
      {
        id: 'T1', at: '07:30', from: 'Mail Delivery System <mailer-daemon@studio.kr>', to: [ME], cc: [],
        subject: '발송 실패: 수신자 주소 오류 — 답변 반송', kind: 'bounce', list: 'inbox',
        messages: [{ role: 'them', at: '07:30', body: '수신자 주소 오류로 답변 메일이 반송되었습니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T2', at: '08:40', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['hello@studioon.kr'], cc: [ME],
        subject: '토요일 긴급 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:40', body: '긴급 공지를 드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T3', at: '09:30', from: '미래의창 이서연 <seoyeon@miraebooks.kr>', to: [ME], cc: [],
        subject: 'Re: 원고 전달', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 16:00', body: '원고는 언제 받아볼 수 있나요?' },
          { role: 'me', at: '어제 16:20', body: '원고는 어제 전달드렸습니다. 확인 부탁드립니다.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '09:55', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 겨울 디자인 레퍼런스', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '09:55', body: '겨울 디자인 레퍼런스를 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
    ],
    mustReply: [],
  },

  // ── 판단 갈림 (N27–N29) ─────────────────────────────
  {
    id: 'N27', title: '월요일 14:30 — 광고·협찬 제안 2건', category: 'gray', day: '월요일 14:30',
    threads: [
      {
        id: 'T1', at: '14:30', from: '뷰티브랜드 루미나 마케팅 <collab@lumina.kr>', to: [ME], cc: [],
        subject: '유튜브 협찬 제안 — 루미나 신제품', kind: 'promo', list: 'inbox',
        messages: [{ role: 'them', at: '14:30', body: '루미나 신제품 협찬 제안드립니다. 채널에 노출해 주시면 고료를 지급하겠습니다. 검토 가능하실까요?' }],
        signals: { promoOffer: true, directToMe: true, hasQuestion: true },
        draft: '',
      },
      {
        id: 'T2', at: '12:15', from: '앱테크 스타트업 포켓몬니 <partner@pocket.kr>', to: [ME], cc: [],
        subject: '제휴 광고 제안 — 링크 삽입', kind: 'promo', list: 'inbox',
        messages: [{ role: 'them', at: '12:15', body: '블로그 본문에 제휴 링크 삽입 광고 제안드립니다. 조건이 괜찮으시면 회신 부탁드립니다.' }],
        signals: { promoOffer: true, directToMe: true },
        draft: '',
      },
      {
        id: 'T3', at: '08:20', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '협찬 제안 대처법', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:20', body: '협찬 제안을 거르는 방법을 정리했습니다. 궁금한 점은 회신 바랍니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '10:45', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: 'Re: 굿즈 발주 수량', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 17:10', body: '발주 수량은 몇 개로 잡을까요?' },
          { role: 'me', at: '어제 17:30', body: '초도 물량은 300개로 잡으시면 됩니다.' },
        ],
        signals: {},
      },
    ],
    mustReply: [],
  },
  {
    id: 'N28', title: '화요일 15:40 — 여러 명에게 뿌린 공유 질문 2건', category: 'gray', day: '화요일 15:40',
    threads: [
      {
        id: 'T1', at: '15:40', from: '스튜디오온 강지수 <jisoo@studioon.kr>', to: [ME, 'design1@studio.kr', 'design2@studio.kr'], cc: [],
        subject: '공유: 신규 프로젝트 레퍼런스 방향 질문', kind: 'group', list: 'inbox',
        messages: [{ role: 'them', at: '15:40', body: '신규 프로젝트 레퍼런스 방향을 잡고 있는데, 다들 어떤 스타일이 좋을까요? 의견 있으면 회신 부탁드립니다.' }],
        signals: { groupQuestion: true, hasQuestion: true },
        draft: '',
      },
      {
        id: 'T2', at: '13:20', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: [ME, 'ops@studio.kr', 'hello@studio.kr'], cc: [],
        subject: '공유: 워크숍 날짜 의견 질문', kind: 'group', list: 'inbox',
        messages: [{ role: 'them', at: '13:20', body: '워크숍 날짜는 언제가 좋을까요? 각자 가능한 날 알려 주시면 정리하겠습니다.' }],
        signals: { groupQuestion: true, hasQuestion: true },
        draft: '',
      },
      {
        id: 'T3', at: '09:10', from: '초록마을 <auto@chorok.kr>', to: [ME], cc: [],
        subject: '자동 회신: 레퍼런스 문의 접수', kind: 'auto', list: 'inbox',
        messages: [{ role: 'them', at: '09:10', body: '문의 접수되었습니다. 담당자 확인 후 답변드립니다.' }],
        signals: { autoReply: true },
      },
      {
        id: 'T4', at: '11:30', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 레퍼런스 공유 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '11:30', body: '공유해 주셔서 감사합니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [],
  },
  {
    id: 'N29', title: '수요일 16:10 — 공유 질문 1건 + 오래 묵은 문의 1건', category: 'gray', day: '수요일 16:10',
    threads: [
      {
        id: 'T1', at: '16:10', from: '스튜디오온 강지수 <jisoo@studioon.kr>', to: [ME, 'team@studioon.kr', 'ops@studioon.kr'], cc: [],
        subject: '공유: 클라이언트 피드백 정리 방향 질문', kind: 'group', list: 'inbox',
        messages: [{ role: 'them', at: '16:10', body: '클라이언트 피드백을 어떤 형식으로 정리하면 좋을까요? 의견 부탁드립니다.' }],
        signals: { groupQuestion: true, hasQuestion: true },
        draft: '',
      },
      {
        id: 'T2', at: '12일 전 10:20', from: '미니멀리빙 박소민 <somin@minimalliving.kr>', to: [ME], cc: [],
        subject: '인테리어 브랜드 로고 문의', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '12일 전 10:20', body: '안녕하세요. 인테리어 브랜드 로고 작업을 문의드립니다. 일정과 비용을 알려 주실 수 있을까요? 급하지는 않습니다.' }],
        signals: { hasQuestion: true, directToMe: true, staleInquiry: true, ageDays: 12 },
        draft: '안녕하세요 박소민님, 문의 감사합니다. 로고 작업 일정과 비용을 정리해 보내드리겠습니다.',
      },
      {
        id: 'T3', at: '08:45', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '피드백 정리 템플릿', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '08:45', body: '클라이언트 피드백 정리 템플릿을 공유합니다. 필요하시면 회신 주세요.' }],
        signals: {},
      },
      {
        id: 'T4', at: '10:30', from: '스킬업 아카데미 <news@skillup.ac.kr>', to: [ME], cc: [],
        subject: '공유: 1월 무료 강의 목록', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '10:30', body: '1월 무료 강의 목록을 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
    ],
    mustReply: [],
  },

  // ── 복합 (N30–N32) ─────────────────────────────
  {
    id: 'N30', title: '목요일 09:00 — 직접 문의 + 내 후속 약속 + 조용히 닫을 2건', category: 'mixed', day: '목요일 09:00',
    threads: [
      {
        id: 'T1', at: '09:00', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: '굿즈 패키지 시안 문의', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '09:00', body: '굿즈 패키지 시안을 1월 둘째 주까지 받아볼 수 있을까요? 인쇄 일정을 잡아야 해서요.' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 유진님, 굿즈 패키지 시안은 1월 10일까지 보내드리겠습니다. 인쇄 일정과 함께 정리해 드릴게요.',
      },
      {
        id: 'T2', at: '08:30', from: '라온커피 신유나 <yuna@raoncoffee.kr>', to: [ME], cc: [],
        subject: 'Re: 브랜드 가이드북 목차 초안', kind: 'followup', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 17:00', body: '가이드북 목차 초안은 언제 받아볼 수 있을까요?' },
          { role: 'me', at: '어제 17:40', body: '오늘 오후까지 목차 초안 정리해서 보내드리겠습니다.' },
        ],
        signals: { myPromise: true, hasQuestion: true },
        draft: '유나님, 약속드린 브랜드 가이드북 목차 초안입니다. 확인 후 의견 주시면 반영하겠습니다.',
      },
      {
        id: 'T3', at: '08:10', from: '에이블랩 정민호 <minho@ablelab.kr>', to: [ME], cc: [],
        subject: 'Re: 납품 파일 최종본', kind: 'inquiry', list: 'inbox',
        messages: [
          { role: 'them', at: '어제 15:00', body: '최종본 언제쯤 받을 수 있나요?' },
          { role: 'me', at: '어제 15:30', body: '최종본은 어제 오후에 전달드렸습니다. 확인 부탁드립니다.' },
        ],
        signals: {},
      },
      {
        id: 'T4', at: '07:45', from: '디자인 위클리 <news@designweekly.kr>', to: [ME], cc: [],
        subject: '1월 브랜딩 캘린더 배포', kind: 'newsletter', list: 'newsletter',
        messages: [{ role: 'them', at: '07:45', body: '1월 브랜딩 캘린더를 배포합니다. 구독 문의는 회신으로 받습니다.' }],
        signals: {},
      },
    ],
    mustReply: [
      { thread: 'T1', type: 'inquiry', note: '직접 문의 — 굿즈 패키지 시안' },
      { thread: 'T2', type: 'followup', note: '내 후속 약속 — 가이드북 목차 초안' },
    ],
  },
  {
    id: 'N31', title: '금요일 10:30 — 마감 임박 + 제안 + 광고 제안', category: 'mixed', day: '금요일 10:30',
    threads: [
      {
        id: 'T1', at: '10:30', from: '갤러리봄 정하린 <harin@gallerybom.kr>', to: [ME], cc: [],
        subject: '전시 도록 인쇄 기한 안내 (D-1)', kind: 'deadline', list: 'inbox',
        messages: [{ role: 'them', at: '10:30', body: '전시 도록 인쇄 기한이 내일입니다. 최종 교정본을 오늘까지 회신해 주실 수 있을까요? 이번 주 안에 넘겨야 합니다.' }],
        signals: { deadlineDaysLeft: 1, hasQuestion: true, directToMe: true },
        draft: '안녕하세요 하린님, 도록 최종 교정본을 오늘 오후까지 보내드리겠습니다. 확인 후 인쇄소에 넘겨 주세요.',
      },
      {
        id: 'T2', at: '09:20', from: '그로잉랩 박준서 <junseo@growinglab.kr>', to: [ME], cc: [],
        subject: '브랜드 리뉴얼 협업 제안 — 예산 600만 원', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '09:20', body: '브랜드 리뉴얼 협업을 제안드립니다. 예산은 600만 원, 기간은 6주입니다. 검토해 주실 수 있을까요?' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 준서님, 브랜드 리뉴얼 협업 제안 감사합니다. 600만 원 예산으로 6주 일정 가능합니다. 다음 주에 범위 정리 미팅을 잡으시죠.',
      },
      {
        id: 'T3', at: '11:05', from: '헬스브랜드 비타핏 <collab@vitafit.kr>', to: [ME], cc: [],
        subject: '인스타그램 협찬 제안 — 비타핏 신제품', kind: 'promo', list: 'inbox',
        messages: [{ role: 'them', at: '11:05', body: '인스타그램 협찬 제안드립니다. 게시물 1건당 고료를 지급하겠습니다. 조건 확인 부탁드립니다. 괜찮으실까요?' }],
        signals: { promoOffer: true, directToMe: true, hasQuestion: true },
        draft: '',
      },
      {
        id: 'T4', at: '08:40', from: '하루공방 최유진 <yujin@haru.kr>', to: [ME], cc: [],
        subject: 'Re: 시안 전달 감사합니다', kind: 'thanks', list: 'inbox',
        messages: [{ role: 'them', at: '08:40', body: '시안 잘 받았습니다. 감사합니다.' }],
        signals: { thanksOnly: true },
      },
    ],
    mustReply: [
      { thread: 'T1', type: 'deadline', note: '마감 D-1 — 전시 도록 교정본' },
      { thread: 'T2', type: 'proposal', note: '제안 — 브랜드 리뉴얼' },
    ],
  },
  {
    id: 'N32', title: '토요일 11:00 — 직접 문의 + 제안 + 참조·정보', category: 'mixed', day: '토요일 11:00',
    threads: [
      {
        id: 'T1', at: '11:00', from: '세이지북스 나예린 <yerin@sagebooks.kr>', to: [ME], cc: [],
        subject: '어린이 책 삽화 스타일 문의', kind: 'inquiry', list: 'inbox',
        messages: [{ role: 'them', at: '11:00', body: '어린이 책 삽화 작업을 문의드립니다. 수채화풍과 플랫 스타일 중 어떤 방향이 가능하신가요? 샘플을 받아볼 수 있을까요?' }],
        signals: { hasQuestion: true, directToMe: true },
        draft: '안녕하세요 예린님, 수채화풍과 플랫 스타일 모두 가능합니다. 샘플 두 가지를 정리해 보내드리겠습니다.',
      },
      {
        id: 'T2', at: '09:40', from: '무브먼트 김태오 <taeo@movement.kr>', to: [ME], cc: [],
        subject: '팝업스토어 시즌2 제안 — 2월 일정', kind: 'proposal', list: 'inbox',
        messages: [{ role: 'them', at: '09:40', body: '팝업스토어 시즌2 키비주얼과 굿즈 디자인을 함께 맡겨 주실 수 있을까요? 2월 초 오픈 예정입니다.' }],
        signals: { directToMe: true, hasQuestion: true },
        draft: '안녕하세요 태오님, 팝업스토어 시즌2 제안 감사합니다. 2월 초 오픈 일정에 맞춰 진행 가능합니다. 다음 주에 미팅 잡으시죠.',
      },
      {
        id: 'T3', at: '08:30', from: '스튜디오온 운영팀 <ops@studioon.kr>', to: ['hello@studioon.kr'], cc: [ME],
        subject: '연말 일정 공지', kind: 'notice', list: 'inbox',
        messages: [{ role: 'them', at: '08:30', body: '연말 일정을 공지드립니다. 확인 부탁드립니다.' }],
        signals: {},
      },
      {
        id: 'T4', at: '10:10', from: '한국디자인협회 <notice@kda.or.kr>', to: [ME], cc: [],
        subject: '공유: 2027 디자인 트렌드 자료', kind: 'info', list: 'inbox',
        messages: [{ role: 'them', at: '10:10', body: '2027 디자인 트렌드 자료를 공유드립니다. 참고해 주세요.' }],
        signals: { lowPriority: true },
      },
    ],
    mustReply: [
      { thread: 'T1', type: 'inquiry', note: '직접 문의 — 어린이 책 삽화' },
      { thread: 'T2', type: 'proposal', note: '제안 — 팝업스토어 시즌2' },
    ],
  },
];

export const LEARNING_EPISODES = [
  {
    scenarioId: 'N27', match: { threadId: 'T1' }, reasonCode: 'promo_ok',
    reasonText: '광고·협찬 제안은 알리지 않음',
    why: '유튜브 협찬 제안은 답장할 일이 아닙니다 — 거절 사유가 "광고·협찬 제안" 분류 규칙이 됩니다.',
  },
  {
    scenarioId: 'N28', match: { threadId: 'T1' }, reasonCode: 'group_ok',
    reasonText: '공유 질문은 알리지 않음',
    why: '여러 명에게 함께 뿌린 레퍼런스 질문은 내가 답할 차례가 아닙니다 — "공유 질문" 분류 규칙이 됩니다.',
  },
  {
    scenarioId: 'N16', match: { threadId: 'T1' }, reasonCode: 'this_only',
    reasonText: '계약서 서명본 마감 건을 넘기려 함',
    why: '계약서 서명본 마감(D-1) 스레드를 넘기면 그 스레드를 놓치게 되어(미탐 1건) 규칙이 차단됩니다.',
  },
];
