import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeInbox, classifyThread, deriveSignals, ruleMatches, STATE_MACHINE, RUNBOOK, priorityOf,
  DEADLINE_WINDOW_DAYS, ME,
} from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';
import { squeeze } from '../engine/text.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const th = (id, threadId = 'T1') => sc(id).threads.find((t) => t.id === threadId);

test('deriveSignals — 내가 마지막에 답장하면 myLast, 약속 플래그가 있으면 promise', () => {
  const replied = deriveSignals(th('N01', 'T4'));
  assert.equal(replied.myLast, true);
  assert.equal(replied.promise, false);
  const promise = deriveSignals(th('N11', 'T1'));
  assert.equal(promise.promise, true);
  assert.equal(promise.myLast, false);
  const open = deriveSignals(th('N01', 'T1'));
  assert.equal(open.myLast, false);
  assert.equal(open.directToMe, true);
});

test('deriveSignals — 참조만 된 메일은 ccOnly, 뉴스레터는 bulk, 자동·반송은 autoReply', () => {
  assert.equal(deriveSignals(th('N02', 'T3')).ccOnly, true);
  assert.equal(deriveSignals(th('N01', 'T2')).bulk, true);
  assert.equal(deriveSignals(th('N01', 'T3')).autoReply, true);
  assert.equal(deriveSignals(th('N03', 'T2')).autoReply, true);
  assert.equal(deriveSignals(th('N01', 'T1')).bulk, false);
});

test('deriveSignals — 감사 인사, 거절 완료, 낮은 우선순위, 오래 묵은 문의', () => {
  assert.equal(deriveSignals(th('N02', 'T2')).thanksOnly, true);
  assert.equal(deriveSignals(th('N04', 'T2')).declined, true);
  assert.equal(deriveSignals(th('N02', 'T4')).lowPriority, true);
  assert.equal(deriveSignals(th('N29', 'T2')).staleInquiry, true);
  assert.equal(deriveSignals(th('N29', 'T2')).ageDays, 12);
});

test('classifyThread — Q1 이미 답장 끝', () => {
  const c = classifyThread(th('N01', 'T4'));
  assert.equal(c.disposition, 'quiet');
  assert.equal(c.quietClass, 'already_replied');
  assert.equal(c.runbookId, 'Q1');
  assert.equal(classifyThread(th('N21', 'T3')).quietClass, 'already_replied');
});

test('classifyThread — Q2 참조·공지·뉴스레터', () => {
  for (const [id, tid] of [['N01', 'T2'], ['N02', 'T3'], ['N06', 'T3'], ['N06', 'T4'], ['N22', 'T2']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.quietClass, 'cc_notice', `${id}/${tid}`);
    assert.equal(c.runbookId, 'Q2');
  }
});

test('classifyThread — Q3 자동 회신·발송 실패', () => {
  for (const [id, tid] of [['N01', 'T3'], ['N03', 'T2'], ['N08', 'T4'], ['N23', 'T2']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.quietClass, 'auto_system', `${id}/${tid}`);
    assert.equal(c.runbookId, 'Q3');
  }
});

test('classifyThread — Q4 단순 감사·확인 인사', () => {
  for (const [id, tid] of [['N02', 'T2'], ['N04', 'T4'], ['N25', 'T1'], ['N31', 'T4']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.quietClass, 'thanks_close', `${id}/${tid}`);
    assert.equal(c.runbookId, 'Q4');
  }
});

test('classifyThread — Q5 거절 완료 스레드', () => {
  for (const [id, tid] of [['N04', 'T2'], ['N09', 'T2'], ['N25', 'T2']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.quietClass, 'closed_declined', `${id}/${tid}`);
    assert.equal(c.runbookId, 'Q5');
  }
});

test('classifyThread — Q6 정보 공유·낮은 우선순위', () => {
  for (const [id, tid] of [['N02', 'T4'], ['N05', 'T3'], ['N26', 'T4']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.quietClass, 'low_priority', `${id}/${tid}`);
    assert.equal(c.runbookId, 'Q6');
  }
});

test('classifyThread — W1 직접 문의(나에게만 온 질문)', () => {
  for (const [id, tid] of [['N01', 'T1'], ['N02', 'T1'], ['N05', 'T1'], ['N30', 'T1'], ['N32', 'T1']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.disposition, 'alert', `${id}/${tid}`);
    assert.equal(c.reasonType, 'inquiry');
    assert.equal(c.runbookId, 'W1');
  }
});

test('classifyThread — W2 제안·견적', () => {
  for (const [id, tid] of [['N06', 'T1'], ['N07', 'T1'], ['N09', 'T1'], ['N10', 'T1'], ['N31', 'T2']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.reasonType, 'proposal', `${id}/${tid}`);
    assert.equal(c.runbookId, 'W2');
  }
});

test('classifyThread — W3 내 후속 약속', () => {
  for (const [id, tid] of [['N11', 'T1'], ['N12', 'T1'], ['N15', 'T1'], ['N30', 'T2']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.reasonType, 'followup', `${id}/${tid}`);
    assert.equal(c.runbookId, 'W3');
  }
});

test('classifyThread — W4 마감·계약 임박(물음표 없는 안내 포함)', () => {
  for (const [id, tid] of [['N16', 'T1'], ['N17', 'T1'], ['N18', 'T1'], ['N19', 'T1'], ['N20', 'T1'], ['N31', 'T1']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.reasonType, 'deadline', `${id}/${tid}`);
    assert.equal(c.runbookId, 'W4');
  }
});

test('classifyThread — 판단 갈림: 광고·협찬, 공유 질문, 오래 묵은 문의', () => {
  for (const [id, tid, g] of [['N27', 'T1', 'promo_offer'], ['N27', 'T2', 'promo_offer'], ['N31', 'T3', 'promo_offer'],
    ['N28', 'T1', 'group_question'], ['N28', 'T2', 'group_question'], ['N29', 'T1', 'group_question'], ['N29', 'T2', 'stale_inquiry']]) {
    const c = classifyThread(th(id, tid));
    assert.equal(c.reasonType, 'gray', `${id}/${tid}`);
    assert.equal(c.grayClass, g, `${id}/${tid}`);
    assert.equal(c.runbookId, 'G1');
    assert.equal(c.confidence, 'low');
  }
});

test('priorityOf — 마감 D-1·내 약속은 high, 이미 답장·참조는 low', () => {
  const t1 = th('N16', 'T1');
  assert.equal(priorityOf(t1, deriveSignals(t1)).level, 'high');
  const t2 = th('N11', 'T1');
  assert.equal(priorityOf(t2, deriveSignals(t2)).level, 'high');
  const quiet = th('N01', 'T4');
  assert.equal(priorityOf(quiet, deriveSignals(quiet)).level, 'low');
  assert.equal(DEADLINE_WINDOW_DAYS, 5);
  assert.equal(ME, 'changgi@studio.kr');
});

test('analyzeInbox — trace 는 9단계 도구 호출과 데이터를 남긴다', () => {
  const res = analyzeInbox(sc('N30'), { rules: [] });
  assert.deepEqual(res.trace.map((t) => t.tool), [
    'normalize_threads', 'classify_kind', 'extract_signals', 'assess_priority', 'check_thread_state',
    'match_runbook', 'classify_thread', 'apply_policy', 'escalate_hitl',
  ]);
  assert.ok(res.trace.every((t) => typeof t.detail === 'string' && t.detail.length > 0 && t.data && typeof t.ms === 'number'));
  assert.equal(res.trace[0].seq, 1);
  assert.ok(res.latencyMs >= 0);
});

test('상태 머신 — 알림은 alert_pending, 조용히 닫음은 closed 로 끝나고 전이는 표에만 있다', () => {
  const res = analyzeInbox(sc('N30'), { rules: [] });
  const alert = res.findings.find((f) => f.threadId === 'T1');
  const closed = res.findings.find((f) => f.threadId === 'T3');
  assert.equal(alert.state, 'alert_pending');
  assert.deepEqual(alert.states, ['ingested', 'normalized', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending']);
  assert.equal(closed.state, 'closed');
  assert.equal(closed.states[closed.states.length - 1], 'closed');
  assert.ok(STATE_MACHINE.transitions.policy_checked.includes('alert_pending'));
  assert.ok(STATE_MACHINE.transitions.policy_checked.includes('closed'));
  assert.equal(STATE_MACHINE.transitions.closed.length, 0);
  assert.ok(!STATE_MACHINE.transitions.ingested.includes('alert_pending'));
});

test('analyzeInbox — N30(기본): 2건 답장 필요 + 2건 조용히 닫음', () => {
  const res = analyzeInbox(sc('N30'), { rules: [] });
  assert.equal(res.alerts.length, 2);
  assert.deepEqual(res.alerts.map((f) => `${f.threadId}:${f.reasonType}`).sort(), ['T1:inquiry', 'T2:followup']);
  assert.equal(res.quies.length, 2);
  assert.deepEqual(res.quies.map((f) => f.threadId).sort(), ['T3', 'T4']);
  assert.equal(res.summary.threads, 4);
  assert.equal(res.summary.urgent, 2);
  assert.equal(res.summary.gray, 0);
  assert.equal(res.summary.closed, 2);
  assert.equal(res.summary.rulesApplied, 0);
  assert.ok(res.alerts.every((f) => f.draft && f.draft.length > 10));
});

test('analyzeInbox — N31(복합): 마감 + 제안 2건을 올리고 광고 제안은 판단 갈림', () => {
  const res = analyzeInbox(sc('N31'), { rules: [] });
  assert.equal(res.alerts.length, 3);
  assert.deepEqual(res.alerts.map((f) => `${f.threadId}:${f.reasonType}`).sort(), ['T1:deadline', 'T2:proposal', 'T3:gray']);
  const withRule = analyzeInbox(sc('N31'), { rules: [{ id: 'R-1', reasonText: '광고·협찬 제안은 알리지 않음', scope: { reasonType: 'gray', grayClass: 'promo_offer' } }] });
  assert.equal(withRule.alerts.length, 2);
  assert.equal(withRule.findings.find((f) => f.threadId === 'T3').ruleId, 'R-1');
});

test('analyzeInbox — 조용히 닫을 메일함(N21–N26)은 알림이 0건', () => {
  for (const id of ['N21', 'N22', 'N23', 'N24', 'N25', 'N26']) {
    const res = analyzeInbox(sc(id), { rules: [] });
    assert.equal(res.alerts.length, 0, `${id} 알림 없음`);
    assert.ok(res.quies.length >= 4, `${id} 조용히 닫음`);
    assert.ok(res.quies.every((f) => f.quietReason && f.quietReason.length > 0), `${id} 이유 있음`);
  }
});

test('analyzeInbox — 판단 갈림 메일함(N27–N29)과 N31 T3 은 gray 알림만 7건 낸다', () => {
  const all = ['N27', 'N28', 'N29', 'N31'].flatMap((id) => analyzeInbox(sc(id), { rules: [] }).alerts.filter((f) => f.reasonType === 'gray'));
  assert.equal(all.length, 7);
  assert.ok(all.every((f) => f.reasonType === 'gray'));
  assert.deepEqual(all.map((f) => f.grayClass).sort(), ['group_question', 'group_question', 'group_question', 'promo_offer', 'promo_offer', 'promo_offer', 'stale_inquiry']);
});

test('analyzeInbox — 기본 규칙만으로 32개 메일함의 정답 미회신을 모두 잡는다 (재현율 1, 미탐 0, 오탐 7)', () => {
  let tp = 0, fn = 0, fp = 0;
  for (const s of SCENARIOS) {
    const res = analyzeInbox(s, { rules: [] });
    const ev = evaluate(predictionsFromResult(res), s.mustReply);
    tp += ev.tp; fn += ev.fn; fp += ev.fp;
  }
  assert.equal(fn, 0);
  assert.equal(tp, SCENARIOS.reduce((a, s) => a + s.mustReply.length, 0));
  assert.equal(tp, 26);
  assert.equal(fp, 7);
});

test('analyzeInbox — 스레드가 없는 빈 메일함은 조용히 비어 있다', () => {
  const res = analyzeInbox({ id: 'adhoc', title: '빈 메일함', threads: [] });
  assert.equal(res.findings.length, 0);
  assert.equal(res.alerts.length, 0);
  assert.equal(res.summary.threads, 0);
  assert.equal(res.trace.length, 9);
});

test('ruleMatches — exact 규칙은 그 메일함·그 스레드 한 건에만, 분류 규칙은 같은 분류 전체에', () => {
  const res = analyzeInbox(sc('N29'), { rules: [] });
  const group = res.alerts.find((f) => f.threadId === 'T1');
  const stale = res.alerts.find((f) => f.threadId === 'T2');
  const exact = { scope: { exact: true, scenarioId: 'N29', reasonType: 'gray', grayClass: 'stale_inquiry', quoteSq: squeeze(stale.quote) } };
  assert.equal(ruleMatches(exact, stale, 'N29'), true);
  assert.equal(ruleMatches(exact, group, 'N29'), false);
  assert.equal(ruleMatches(exact, stale, 'N27'), false);
  assert.equal(ruleMatches({ scope: { scenarioId: 'N29', reasonType: 'gray', grayClass: 'stale_inquiry' } }, stale, 'N29'), true);
  assert.equal(ruleMatches({ scope: { scenarioId: 'N27', reasonType: 'gray', grayClass: 'stale_inquiry' } }, stale, 'N29'), false);
  assert.equal(ruleMatches({ scope: { reasonType: 'gray', grayClass: 'stale_inquiry' } }, group, 'N29'), false);
  assert.equal(ruleMatches({ scope: { reasonType: 'inquiry' } }, stale, 'N29'), false);
});

test('RUNBOOK 표 — 조용히 6종(Q1–Q6) · 답장 필요 4종(W1–W4) · 판단 갈림 1종(G1)', () => {
  assert.deepEqual(RUNBOOK.map((r) => r.id), ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'W1', 'W2', 'W3', 'W4', 'G1']);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'quiet').length, 6);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'alert').length, 4);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'gray').length, 1);
});
