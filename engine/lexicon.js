// 미회신 추적관 — 어휘 사전 (유형·사유 이름 · 거절 사유 · 런북 요약)
// "조용히 닫음" 과 "답장 필요" 를 가르는 근거가 되는 이름표.

export const KIND_LABELS = {
  inquiry: '직접 문의',
  proposal: '제안·견적',
  deadline: '마감·계약',
  followup: '내 후속 약속',
  newsletter: '뉴스레터',
  notice: '공지·알림',
  thanks: '감사·확인 인사',
  auto: '자동 회신',
  bounce: '발송 실패',
  info: '정보 공유',
  declined: '거절 완료 스레드',
  promo: '광고·협찬 제안',
  group: '공유 질문',
};

export const BOX_LABELS = { inbox: '받은편지함', newsletter: '뉴스레터', notify: '알림', cc: '참조', sent: '보낸편지함' };

/** 답장이 필요한 이유(알림 유형) */
export const REASON_LABELS = {
  inquiry: '직접 문의',
  proposal: '제안·견적',
  followup: '내 후속 약속',
  deadline: '마감·계약',
  gray: '판단 갈림',
};

/** 조용히 닫는 이유 */
export const QUIET_LABELS = {
  already_replied: '이미 답장 끝',
  cc_notice: '참조·공지·뉴스레터',
  auto_system: '자동 회신·발송 실패',
  thanks_close: '단순 감사·확인',
  closed_declined: '거절 완료 스레드',
  low_priority: '정보 공유·낮은 우선순위',
};

export const QUIET_REASONS = {
  already_replied: '내가 마지막에 답장을 보내 스레드가 끝났습니다',
  cc_notice: '나에게 직접 온 메일이 아닙니다 — 참조·공지·뉴스레터',
  auto_system: '자동 회신·부재중·발송 실패 알림입니다',
  thanks_close: '단순 감사·확인 인사 — 답장할 내용이 없습니다',
  closed_declined: '이미 거절을 마치고 상대가 확인한 스레드입니다',
  low_priority: '정보 공유·낮은 우선순위 메일입니다',
};

/** 판단이 갈리는 알림의 분류 */
export const GRAY_LABELS = {
  promo_offer: '광고·협찬 제안',
  group_question: '공유 질문',
  stale_inquiry: '오래 묵은 문의',
  unclassified: '미분류 판단 갈림',
};

export const GRAY_REASONS = {
  promo_offer: '광고·협찬·제휴 문의 — 답장할 가치가 있는지 사람이 정합니다.',
  group_question: '여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 사람이 정합니다.',
  stale_inquiry: '받은 지 오래된 문의 — 지금 답장할지 사람이 정합니다.',
  unclassified: '명확한 런북 규칙에 걸리지 않았습니다 — 사람이 확인합니다.',
};

/** 거절 사유 — 사람이 고르는 이유와 그것이 만드는 규칙의 범위 */
export const REJECT_REASONS = [
  {
    code: 'promo_ok', label: '광고·협찬 제안은 알리지 않음',
    hint: '광고·협찬·제휴 제안을 앞으로 조용히 닫습니다.',
    scope: { reasonType: 'gray', grayClass: 'promo_offer' },
  },
  {
    code: 'group_ok', label: '공유 질문은 알리지 않음',
    hint: '여러 명에게 함께 뿌린 질문을 앞으로 조용히 닫습니다.',
    scope: { reasonType: 'gray', grayClass: 'group_question' },
  },
  {
    code: 'gray_ok', label: '이 유형의 판단 갈림은 알리지 않음',
    hint: '이 분류의 판단 갈림 스레드를 앞으로 조용히 닫습니다.',
    dynamicGray: true, scope: { reasonType: 'gray' },
  },
  {
    code: 'this_only', label: '이 스레드만 넘어감',
    hint: '이 메일함의 이 스레드 한 건에만 적용합니다.',
    scope: { exact: true },
  },
];
