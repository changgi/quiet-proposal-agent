// 미회신 추적관 — 메일함 스레드 선별 에이전트 핵심 (브라우저·Node 공용, 의존성 0)
// 한 메일함(하루)에 들어온 스레드를 받아 ① 진짜 답장이 필요한 미회신 문의·제안·후속 약속
// ② 조용히 닫을 스레드 ③ 판단이 갈리는 스레드를 가르고, 상태 머신 파이프라인의 판단 과정을 trace 로 남긴다.

import { nfc, squeeze } from './text.js';
import {
  KIND_LABELS, REASON_LABELS, GRAY_LABELS, GRAY_REASONS, QUIET_REASONS,
} from './lexicon.js';

export const VERSION = '1.0.0';
export const ME = 'changgi@studio.kr';

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const round = (x) => Math.round(x * 100) / 100;

// ───────────────────────────── 상태 머신 ─────────────────────────────
// 스레드 하나가 거치는 상태 전이. 파이프라인은 이 표에 있는 전이만 허용한다.

export const STATE_MACHINE = {
  initial: 'ingested',
  states: ['ingested', 'normalized', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending', 'closed', 'approved', 'rejected'],
  transitions: {
    ingested: ['normalized'],
    normalized: ['signalized'],
    signalized: ['scored'],
    scored: ['triaged'],
    triaged: ['policy_checked'],
    policy_checked: ['alert_pending', 'closed'],
    alert_pending: ['approved', 'rejected'],
    closed: [],
    approved: [],
    rejected: [],
  },
};

function walkStates(steps) {
  let cur = STATE_MACHINE.initial;
  const path = [cur];
  for (const next of steps) {
    const allowed = STATE_MACHINE.transitions[cur] || [];
    if (!allowed.includes(next)) throw new Error(`invalid state transition ${cur} → ${next}`);
    cur = next;
    path.push(cur);
  }
  return path;
}

// ───────────────────────────── 런북 규칙표 ─────────────────────────────

export const RUNBOOK = [
  { id: 'Q1', kind: 'quiet', quietClass: 'already_replied', name: '이미 답장 끝', when: '내가 마지막에 답장을 보냄 (미이행 약속 없음)' },
  { id: 'Q2', kind: 'quiet', quietClass: 'cc_notice', name: '참조·공지·뉴스레터', when: '참조만 됐거나 뉴스레터·공지·알림 메일 — 직접 수신 아님' },
  { id: 'Q3', kind: 'quiet', quietClass: 'auto_system', name: '자동 회신·발송 실패', when: '부재중 자동 회신·수신 확인·발송 실패(반송) 메일' },
  { id: 'Q4', kind: 'quiet', quietClass: 'thanks_close', name: '단순 감사·확인', when: '감사·확인 인사만 있고 질문이 없음' },
  { id: 'Q5', kind: 'quiet', quietClass: 'closed_declined', name: '거절 완료 스레드', when: '이미 거절을 마치고 상대가 확인·종료한 스레드' },
  { id: 'Q6', kind: 'quiet', quietClass: 'low_priority', name: '정보 공유·낮은 우선순위', when: '읽고 끝내면 되는 정보 공유 메일' },
  { id: 'W1', kind: 'alert', reasonType: 'inquiry', name: '직접 문의', when: '나에게만 온 질문(?)이 아직 답장을 기다림' },
  { id: 'W2', kind: 'alert', reasonType: 'proposal', name: '제안·견적', when: '나에게만 온 제안·협업·견적 요청이 아직 답장을 기다림' },
  { id: 'W3', kind: 'alert', reasonType: 'followup', name: '내 후속 약속', when: '내가 "보내드리겠습니다" 라고 한 약속을 아직 이행하지 않음' },
  { id: 'W4', kind: 'alert', reasonType: 'deadline', name: '마감·계약 임박', when: '계약·마감·발행 기한이 5일 안으로 다가온 미회신 스레드' },
  { id: 'G1', kind: 'gray', reasonType: 'gray', name: '판단 갈림', when: '런북에 걸리지 않았지만 조용히 넘기기도 이른 스레드' },
];

export const DEADLINE_WINDOW_DAYS = 5;
export const STALE_DAYS = 7;

// ───────────────────────────── 신호 추출 ─────────────────────────────

const THANKS_RE = /^(감사합니다|고맙습니다|잘\s*받았습니다|확인했습니다|알겠습니다|수고하셨습니다|넵\b|네\s*,?\s*감사)/;

export function deriveSignals(t) {
  const s = t.signals || {};
  const msgs = Array.isArray(t.messages) ? t.messages : [];
  const last = msgs[msgs.length - 1] || { role: 'them', body: '' };
  const lastRole = last.role === 'me' ? 'me' : 'them';
  const lastBody = nfc(last.body || '');
  const to = Array.isArray(t.to) && t.to.length ? t.to : [ME];
  const cc = Array.isArray(t.cc) ? t.cc : [];

  const directToMe = s.directToMe === true || (to.includes(ME) && to.length === 1 && !cc.includes(ME));
  const ccOnly = cc.includes(ME) && !to.includes(ME);
  const bulk = s.bulk === true || t.list === 'newsletter' || t.list === 'notify' || t.kind === 'newsletter' || t.kind === 'notice';
  const autoReply = s.autoReply === true || t.kind === 'auto' || t.kind === 'bounce';
  const declined = s.declined === true || t.kind === 'declined';
  const thanksOnly = s.thanksOnly === true || t.kind === 'thanks' || (lastRole === 'them' && !/\?|？/.test(lastBody) && THANKS_RE.test(lastBody.trim()));
  const promise = s.myPromise === true;
  const lastFromMe = lastRole === 'me';
  const myLast = lastFromMe && !promise; // 내가 마지막에 답장을 보내 스레드가 끝남
  const hasQuestion = s.hasQuestion === true || /\?|？/.test(lastBody);
  const deadlineDaysLeft = typeof s.deadlineDaysLeft === 'number' ? s.deadlineDaysLeft : null;
  const lowPriority = s.lowPriority === true || t.kind === 'info';
  const promoOffer = s.promoOffer === true || t.kind === 'promo';
  const groupQuestion = s.groupQuestion === true || t.kind === 'group';
  const ageDays = typeof s.ageDays === 'number' ? s.ageDays : null;
  const staleInquiry = s.staleInquiry === true || (ageDays != null && ageDays >= STALE_DAYS && t.kind === 'inquiry');

  return {
    directToMe, ccOnly, bulk, autoReply, declined, thanksOnly, promise, lastFromMe, myLast,
    hasQuestion, deadlineDaysLeft, lowPriority, promoOffer, groupQuestion, staleInquiry, ageDays,
    messageCount: msgs.length, lastRole,
  };
}

export function priorityOf(t, sig) {
  const reasons = [];
  let level = 'low';
  if (sig.deadlineDaysLeft != null && sig.deadlineDaysLeft <= DEADLINE_WINDOW_DAYS) { reasons.push(`마감 D-${sig.deadlineDaysLeft}`); level = 'high'; }
  if (sig.promise) { reasons.push('내가 한 후속 약속 미이행'); level = 'high'; }
  if (t.kind === 'proposal' && sig.directToMe && !sig.promoOffer) { reasons.push('제안·견적 요청'); level = level === 'high' ? 'high' : 'high'; }
  if (t.kind === 'inquiry' && sig.directToMe && sig.hasQuestion && !sig.staleInquiry) { reasons.push('직접 문의'); level = level === 'high' ? 'high' : 'high'; }
  if (sig.promoOffer) reasons.push('광고·협찬 제안');
  if (sig.groupQuestion) reasons.push('공유 질문');
  if (sig.staleInquiry) reasons.push(`오래 묵은 문의(${sig.ageDays != null ? `${sig.ageDays}일` : '7일+'})`);
  if (sig.myLast) reasons.push('이미 답장함');
  if (sig.thanksOnly) reasons.push('단순 감사·확인');
  if (sig.declined) reasons.push('거절 완료');
  if (sig.autoReply) reasons.push('자동·시스템 메일');
  if (sig.bulk || sig.ccOnly) reasons.push('참조·공지·뉴스레터');
  if (sig.lowPriority) reasons.push('정보 공유');
  if (!reasons.length) reasons.push('신호 없음');
  return { level, reasons };
}

// ───────────────────────────── 스레드 분류 ─────────────────────────────

function kindLabel(t) {
  return KIND_LABELS[t.kind] || t.kind || '알 수 없는 유형';
}

/**
 * 스레드 하나를 런북(Q1..Q6 → W1..W4 → G1)에 태워 disposition·분류를 정한다.
 * @returns {{disposition:'quiet'|'alert', reasonType:string|null, quietClass:string|null, grayClass:string|null, runbookId:string, confidence:string|null, detail:string}}
 */
export function classifyThread(t) {
  const sig = deriveSignals(t);
  const k = kindLabel(t);
  const who = t.from ? ` ${t.from}` : '';

  if (sig.autoReply) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'auto_system', grayClass: null, runbookId: 'Q3', confidence: null,
      detail: '자동 회신·부재중·발송 실패 메일입니다 — 조용히 닫습니다.',
    };
  }
  if (sig.bulk || sig.ccOnly) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'cc_notice', grayClass: null, runbookId: 'Q2', confidence: null,
      detail: '나에게 직접 온 메일이 아닙니다(참조·공지·뉴스레터) — 조용히 닫습니다.',
    };
  }
  if (sig.declined) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'closed_declined', grayClass: null, runbookId: 'Q5', confidence: null,
      detail: '이미 거절을 마치고 상대가 확인한 스레드입니다 — 조용히 닫습니다.',
    };
  }
  if (sig.thanksOnly) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'thanks_close', grayClass: null, runbookId: 'Q4', confidence: null,
      detail: '단순 감사·확인 인사만 있는 메일입니다 — 조용히 닫습니다.',
    };
  }
  if (sig.promise) {
    return {
      disposition: 'alert', reasonType: 'followup', quietClass: null, grayClass: null, runbookId: 'W3', confidence: 'high',
      detail: '내가 "보내드리겠습니다" 라고 한 후속 약속을 아직 이행하지 않았습니다 — 지금 보내야 합니다.',
    };
  }
  if (sig.myLast) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'already_replied', grayClass: null, runbookId: 'Q1', confidence: null,
      detail: '내가 마지막에 답장을 보내 스레드가 끝났습니다 — 조용히 닫습니다.',
    };
  }
  if (sig.lowPriority) {
    return {
      disposition: 'quiet', reasonType: null, quietClass: 'low_priority', grayClass: null, runbookId: 'Q6', confidence: null,
      detail: '읽고 끝내면 되는 정보 공유 메일입니다 — 조용히 닫습니다.',
    };
  }
  if (sig.deadlineDaysLeft != null && sig.deadlineDaysLeft <= DEADLINE_WINDOW_DAYS) {
    return {
      disposition: 'alert', reasonType: 'deadline', quietClass: null, grayClass: null, runbookId: 'W4', confidence: 'high',
      detail: `마감이 D-${sig.deadlineDaysLeft} — 계약·발행 기한이 다가와 지금 답장해야 합니다.`,
    };
  }
  if (t.kind === 'inquiry' && sig.directToMe && sig.hasQuestion && !sig.staleInquiry) {
    return {
      disposition: 'alert', reasonType: 'inquiry', quietClass: null, grayClass: null, runbookId: 'W1', confidence: 'high',
      detail: `${k} — 나에게만 온 질문이 아직 답장을 기다립니다.`,
    };
  }
  if (t.kind === 'proposal' && sig.directToMe && !sig.promoOffer) {
    return {
      disposition: 'alert', reasonType: 'proposal', quietClass: null, grayClass: null, runbookId: 'W2', confidence: 'high',
      detail: `${k} — 나에게만 온 요청이 아직 답장을 기다립니다.`,
    };
  }

  // 런북에 걸리지 않았다 → 판단 갈림(사람에게 묻는다)
  let grayClass = 'unclassified';
  if (sig.promoOffer) grayClass = 'promo_offer';
  else if (sig.groupQuestion) grayClass = 'group_question';
  else if (sig.staleInquiry) grayClass = 'stale_inquiry';
  return {
    disposition: 'alert', reasonType: 'gray', quietClass: null, grayClass, runbookId: 'G1', confidence: 'low',
    detail: `${GRAY_LABELS[grayClass] || grayClass} — ${GRAY_REASONS[grayClass] || GRAY_REASONS.unclassified}`,
  };
}

// ───────────────────────────── 규칙 매칭 ─────────────────────────────

export function ruleMatches(rule, finding, scenarioId) {
  const s = rule.scope || {};
  if (s.scenarioId && s.scenarioId !== scenarioId) return false;
  if (s.reasonType && s.reasonType !== finding.reasonType) return false;
  if (s.grayClass && s.grayClass !== (finding.grayClass || null)) return false;
  if (s.quoteSq && squeeze(finding.quote || '') !== s.quoteSq) return false;
  return true;
}

// ───────────────────────────── 메인 ─────────────────────────────

export function analyzeInbox(input, opts = {}) {
  const started = now();
  const rawThreads = Array.isArray(input && input.threads) ? input.threads : [];
  const id = (input && input.id) || 'adhoc';
  const title = (input && input.title) || '';
  const rules = (opts.rules || []).filter((r) => r && r.status !== 'blocked');
  const trace = [];
  let seq = 0;
  const step = (tool, label, detail, data, ms) => {
    trace.push({ seq: ++seq, tool, label, detail, data, ms: round(ms || 0) });
  };

  // 1) 스레드 정규화
  const threads = rawThreads.map((t, i) => ({
    ...t,
    id: t.id || `T${i + 1}`,
    at: t.at || null,
    from: nfc(t.from || ''),
    to: Array.isArray(t.to) && t.to.length ? t.to : [ME],
    cc: Array.isArray(t.cc) ? t.cc : [],
    subject: nfc(t.subject || '제목 없음'),
    kind: t.kind || 'inquiry',
    list: t.list || 'inbox',
    messages: (Array.isArray(t.messages) ? t.messages : []).map((m) => ({
      role: m.role === 'me' ? 'me' : 'them', at: m.at || null, body: nfc(m.body || ''),
    })),
    signals: t.signals || {},
  }));
  {
    const t = now();
    const byKind = {};
    threads.forEach((x) => { byKind[x.kind] = (byKind[x.kind] || 0) + 1; });
    step('normalize_threads', '메일함 스레드 정규화',
      `스레드 ${threads.length}건 정규화 — ${Object.entries(byKind).map(([k, v]) => `${KIND_LABELS[k] || k} ${v}`).join(' · ') || '없음'}`,
      { count: threads.length, byKind, threads: threads.map((x) => ({ id: x.id, at: x.at, from: x.from, kind: x.kind })) }, now() - t);
  }

  // 2) 유형 분류
  {
    const t = now();
    const kinds = threads.map((x) => ({ threadId: x.id, kind: x.kind, label: kindLabel(x) }));
    const boxes = {};
    threads.forEach((x) => { boxes[x.list] = (boxes[x.list] || 0) + 1; });
    step('classify_kind', '유형 분류',
      `유형 ${[...new Set(threads.map((x) => x.kind))].length}종 — ${Object.entries(boxes).map(([k, v]) => `${k} ${v}`).join(' · ')}`,
      { kinds, boxes }, now() - t);
  }

  // 3) 신호 추출
  const signalsById = {};
  {
    const t = now();
    const rows = [];
    threads.forEach((x) => {
      const sig = deriveSignals(x);
      signalsById[x.id] = sig;
      rows.push({
        threadId: x.id, directToMe: sig.directToMe, ccOnly: sig.ccOnly, bulk: sig.bulk, autoReply: sig.autoReply,
        declined: sig.declined, thanksOnly: sig.thanksOnly, promise: sig.promise, myLast: sig.myLast,
        hasQuestion: sig.hasQuestion, deadlineDaysLeft: sig.deadlineDaysLeft, lowPriority: sig.lowPriority,
        promoOffer: sig.promoOffer, groupQuestion: sig.groupQuestion, staleInquiry: sig.staleInquiry,
        ageDays: sig.ageDays, messageCount: sig.messageCount,
      });
    });
    const n = (k) => rows.filter((r) => r[k]).length;
    step('extract_signals', '신호 추출',
      `직접 수신 ${n('directToMe')} · 질문 ${n('hasQuestion')} · 내 답장 끝 ${n('myLast')} · 내 약속 ${n('promise')} · 마감 ${n('deadlineDaysLeft')} · 자동 ${n('autoReply')} · 참조·공지 ${rows.filter((r) => r.ccOnly || r.bulk).length}`,
      { signals: rows }, now() - t);
  }

  // 4) 긴급도 평가
  {
    const t = now();
    const priority = threads.map((x) => ({ threadId: x.id, ...priorityOf(x, signalsById[x.id]) }));
    const c = { high: 0, medium: 0, low: 0 };
    priority.forEach((p) => { c[p.level] = (c[p.level] || 0) + 1; });
    step('assess_priority', '긴급도 평가',
      `높음 ${c.high}건 · 보통 ${c.medium}건 · 낮음 ${c.low}건`,
      { priority }, now() - t);
  }

  // 5) 스레드 상태 확인
  {
    const t = now();
    const rows = threads.map((x) => {
      const s = signalsById[x.id];
      return {
        threadId: x.id, myLast: s.myLast, lastRole: s.lastRole, messageCount: s.messageCount,
        autoReply: s.autoReply, thanksOnly: s.thanksOnly, declined: s.declined, bulk: s.bulk, ccOnly: s.ccOnly,
        lowPriority: s.lowPriority, promise: s.promise, staleInquiry: s.staleInquiry,
      };
    });
    const n = (k) => rows.filter((r) => r[k]).length;
    step('check_thread_state', '스레드 상태 확인',
      `내 답장 끝 ${n('myLast')} · 감사 종료 ${n('thanksOnly')} · 거절 종료 ${n('declined')} · 자동 ${n('autoReply')} · 참조·공지 ${rows.filter((r) => r.bulk || r.ccOnly).length} · 정보 ${n('lowPriority')}`,
      { states: rows }, now() - t);
  }

  // 6) 런북 규칙 매칭 → 7) Quiet vs Alert 분류
  const findings = [];
  let findingSeq = 0;
  {
    const t = now();
    const hits = [];
    for (const x of threads) {
      const cls = classifyThread(x);
      const sig = signalsById[x.id];
      const isAlert = cls.disposition === 'alert';
      const stepsToFinal = ['normalized', 'signalized', 'scored', 'triaged', 'policy_checked', isAlert ? 'alert_pending' : 'closed'];
      const path = walkStates(stepsToFinal);
      const f = {
        id: `F-${String(++findingSeq).padStart(2, '0')}`,
        threadId: x.id,
        at: x.at,
        from: x.from,
        to: x.to,
        cc: x.cc,
        subject: x.subject,
        kind: x.kind,
        list: x.list,
        reasonType: isAlert ? cls.reasonType : null,
        grayClass: isAlert && cls.reasonType === 'gray' ? cls.grayClass : null,
        quietClass: isAlert ? null : cls.quietClass,
        runbookId: cls.runbookId,
        disposition: cls.disposition,
        confidence: cls.confidence,
        hitl: isAlert,
        decision: isAlert ? 'pending' : null,
        ruleId: null,
        quietReason: isAlert ? null : QUIET_REASONS[cls.quietClass] || cls.quietClass,
        title: x.subject,
        detail: cls.detail,
        quote: `${x.from} — ${x.subject}`,
        draft: isAlert ? (x.draft || '') : '',
        evidence: {
          thread: {
            id: x.id, at: x.at, from: x.from, to: x.to, cc: x.cc, subject: x.subject,
            kind: x.kind, label: kindLabel(x), list: x.list,
          },
          signals: {
            directToMe: sig.directToMe, ccOnly: sig.ccOnly, bulk: sig.bulk, autoReply: sig.autoReply,
            declined: sig.declined, thanksOnly: sig.thanksOnly, promise: sig.promise, myLast: sig.myLast,
            hasQuestion: sig.hasQuestion, deadlineDaysLeft: sig.deadlineDaysLeft, lowPriority: sig.lowPriority,
            promoOffer: sig.promoOffer, groupQuestion: sig.groupQuestion, staleInquiry: sig.staleInquiry,
            ageDays: sig.ageDays, messageCount: sig.messageCount, lastRole: sig.lastRole,
          },
          messages: x.messages,
        },
        states: path,
        state: path[path.length - 1],
      };
      findings.push(f);
      hits.push({ threadId: x.id, ruleId: cls.runbookId, disposition: cls.disposition, reasonType: f.reasonType, quietClass: f.quietClass, grayClass: f.grayClass });
    }
    const rc = {};
    hits.forEach((h) => { rc[h.ruleId] = (rc[h.ruleId] || 0) + 1; });
    step('match_runbook', '런북 규칙 매칭',
      `런북 ${RUNBOOK.length}종 중 ${Object.keys(rc).length}종 적중 — ${Object.entries(rc).map(([k, v]) => `${k} ${v}`).join(' · ') || '없음'}`,
      { hits, runbook: RUNBOOK.map((r) => ({ id: r.id, name: r.name, kind: r.kind })) }, now() - t);
  }
  {
    const t = now();
    const alerts = findings.filter((f) => f.disposition === 'alert');
    const quies = findings.filter((f) => f.disposition === 'quiet');
    const byReason = {};
    alerts.forEach((f) => { byReason[f.reasonType] = (byReason[f.reasonType] || 0) + 1; });
    const byQuiet = {};
    quies.forEach((f) => { byQuiet[f.quietClass] = (byQuiet[f.quietClass] || 0) + 1; });
    step('classify_thread', 'Quiet vs Alert 분류',
      `답장 필요 후보 ${alerts.length}건(높은 확신 ${alerts.filter((f) => f.confidence === 'high').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}) · 조용히 닫음 ${quies.length}건(${Object.entries(byQuiet).map(([k, v]) => `${k} ${v}`).join(' · ') || '없음'})`,
      { alerts: alerts.map((f) => ({ id: f.id, threadId: f.threadId, reasonType: f.reasonType, grayClass: f.grayClass, runbookId: f.runbookId })), quiet: quies.map((f) => ({ id: f.id, threadId: f.threadId, quietClass: f.quietClass, runbookId: f.runbookId })), byReason, byQuiet }, now() - t);
  }

  // 8) 학습 규칙 적용
  {
    const t = now();
    const hits = [];
    for (const f of findings) {
      if (f.disposition !== 'alert') continue;
      for (const rule of rules) {
        if (!ruleMatches(rule, f, id)) continue;
        f.disposition = 'quiet';
        f.ruleId = rule.id;
        f.hitl = false;
        f.decision = null;
        f.confidence = null;
        f.quietReason = `학습 규칙 ${rule.id} — ${rule.reasonText}`;
        f.state = 'closed';
        f.states = walkStates(['normalized', 'signalized', 'scored', 'triaged', 'policy_checked', 'closed']);
        hits.push({ findingId: f.id, threadId: f.threadId, ruleId: rule.id, reason: rule.reasonText, title: f.title });
        break;
      }
    }
    const quietN = findings.filter((f) => f.disposition === 'quiet').length;
    step('apply_policy', '학습 규칙 적용',
      `활성 규칙 ${rules.length}건 중 적용 ${hits.length}건 — 조용히 ${quietN} · 남은 알림 ${findings.length - quietN}`,
      { activeRules: rules.map((r) => ({ id: r.id, reason: r.reasonText, scope: r.scope })), hits }, now() - t);
  }

  // 9) HITL 승인 요청
  const alerts = findings.filter((f) => f.disposition === 'alert');
  const quies = findings.filter((f) => f.disposition === 'quiet');
  {
    const t = now();
    const gray = alerts.filter((f) => f.reasonType === 'gray').length;
    const dl = alerts.filter((f) => f.reasonType === 'deadline').length;
    step('escalate_hitl', '사람 승인 요청(HITL)',
      alerts.length
        ? `후속 발송 승인 요청 ${alerts.length}건 — 높은 확신 ${alerts.length - gray} · 판단 갈림 ${gray} · 마감 ${dl}`
        : '알림 없음 — 조용한 메일함',
      { pending: alerts.map((f) => ({ id: f.id, threadId: f.threadId, title: f.title, reasonType: f.reasonType, confidence: f.confidence })), closed: quies.map((f) => ({ id: f.id, threadId: f.threadId, quietClass: f.quietClass })) },
      now() - t);
  }

  const totalMs = now() - started;
  return {
    version: VERSION,
    scenarioId: id,
    title,
    findings,
    alerts,
    quies,
    summary: {
      threads: threads.length,
      alerts: alerts.length,
      urgent: alerts.filter((f) => f.reasonType !== 'gray').length,
      gray: alerts.filter((f) => f.reasonType === 'gray').length,
      closed: quies.length,
      deadline: alerts.filter((f) => f.reasonType === 'deadline').length,
      rulesApplied: findings.filter((f) => f.ruleId).length,
    },
    trace,
    latencyMs: round(totalMs),
  };
}

export { REASON_LABELS };
