// 단순 규칙 Baseline — "마지막 메일이 내가 아니고, 물음표·키워드가 있으면 답장 필요" 만 보는 흔한 첫 알림 봇
// 이미 답장·거절·감사·자동 회신·뉴스레터를 구분하지 못해 메일함을 알림으로 채우고,
// 내가 한 후속 약속(내가 마지막 발신자)과 물음표 없는 계약 마감은 놓친다.

import { nfc } from './text.js';

export const KEYWORD_RE = /(\?|？|문의|제안|견적|회신|답변|요청|부탁|드립니다|가능할까요|있을까요|알려)/;

export function baselineAnalyze(input) {
  const t0 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  const threads = Array.isArray(input && input.threads) ? input.threads : [];
  const replies = [];
  for (const t of threads) {
    const msgs = Array.isArray(t.messages) ? t.messages : [];
    const last = msgs[msgs.length - 1] || { role: 'them', body: '' };
    if (last.role === 'me') continue; // 내가 마지막에 보낸 스레드는 "이미 답장했다"고 본다
    const text = `${nfc(t.subject || '')} ${nfc(last.body || '')}`;
    if (KEYWORD_RE.test(text)) {
      replies.push({
        threadId: t.id,
        reason: 'keyword',
        text: text.trim().slice(0, 160),
      });
    }
  }
  const t1 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  return { replies, latencyMs: Math.round((t1 - t0) * 100) / 100 };
}
