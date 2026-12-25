import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes, nextRuleId } from '../engine/policy.js';
import { analyzeInbox, ruleMatches } from '../engine/triage.js';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const fpOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeInbox(s, { rules })), s.mustReply).fp, 0);
const fnOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeInbox(s, { rules })), s.mustReply).fn, 0);

test('nextRuleId — 기존 번호 다음으로', () => {
  assert.equal(nextRuleId([]), 'R-1');
  assert.equal(nextRuleId([{ id: 'R-1' }, { id: 'R-3' }]), 'R-4');
});

test('buildRuleCandidate — promo_ok 는 "광고·협찬 제안" 분류 전체 규칙으로', () => {
  const res = analyzeInbox(sc('N27'), { rules: [] });
  const f = res.alerts.find((x) => x.threadId === 'T1');
  const rule = buildRuleCandidate(f, 'promo_ok', '광고·협찬은 알리지 않음', 'N27', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'promo_offer');
  assert.equal(rule.scope.exact, undefined);
  assert.equal(rule.effect, 'quiet');
  assert.equal(rule.status, 'pending');
});

test('buildRuleCandidate — group_ok 는 공유 질문 분류 규칙으로', () => {
  const res = analyzeInbox(sc('N28'), { rules: [] });
  const f = res.alerts.find((x) => x.threadId === 'T1');
  const rule = buildRuleCandidate(f, 'group_ok', '', 'N28', []);
  assert.equal(rule.scope.grayClass, 'group_question');
});

test('buildRuleCandidate — gray_ok 는 이 판단 갈림 분류에만', () => {
  const res = analyzeInbox(sc('N29'), { rules: [] });
  const f = res.alerts.find((x) => x.threadId === 'T2');
  const rule = buildRuleCandidate(f, 'gray_ok', '', 'N29', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'stale_inquiry');
});

test('buildRuleCandidate — this_only 는 그 메일함·그 스레드 한 건에만 (quoteSq 포함)', () => {
  const res = analyzeInbox(sc('N29'), { rules: [] });
  const group = res.alerts.find((x) => x.threadId === 'T1');
  const stale = res.alerts.find((x) => x.threadId === 'T2');
  const rule = buildRuleCandidate(stale, 'this_only', '', 'N29', []);
  assert.equal(rule.scope.exact, true);
  assert.equal(rule.scope.scenarioId, 'N29');
  assert.ok(rule.scope.quoteSq.length > 0);
  assert.equal(ruleMatches(rule, stale, 'N29'), true);
  assert.equal(ruleMatches(rule, group, 'N29'), false);
  assert.equal(ruleMatches(rule, stale, 'N27'), false);
});

test('validateCandidate — promo_ok: 오탐 3건 감소, 미탐 0건 → 통과', () => {
  const res = analyzeInbox(sc('N27'), { rules: [] });
  const f = res.alerts.find((x) => x.threadId === 'T1');
  const rule = buildRuleCandidate(f, 'promo_ok', '', 'N27', []);
  const before = fpOf([]);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, before);
  assert.equal(v.fpAfter, before - 3);
  assert.equal(v.misses, 0);
  assert.equal(v.cases, 32);
  assert.equal(v.fpFixed.length, 3);
});

test('validateCandidate — this_only(오래 묵은 문의): 오탐 1건만 감소, 공유 질문은 남는다 → 통과', () => {
  const r1 = buildRuleCandidate(analyzeInbox(sc('N27'), { rules: [] }).alerts.find((x) => x.threadId === 'T1'), 'promo_ok', '', 'N27', []);
  const r1v = validateCandidate(r1, SCENARIOS, []);
  assert.equal(r1v.passed, true);
  r1.status = 'active';

  const r2 = buildRuleCandidate(analyzeInbox(sc('N28'), { rules: [r1] }).alerts.find((x) => x.threadId === 'T1'), 'group_ok', '', 'N28', [r1]);
  const r2v = validateCandidate(r2, SCENARIOS, [r1]);
  assert.equal(r2v.passed, true);
  assert.equal(r2v.fpBefore, 4);
  assert.equal(r2v.fpAfter, 1);
  assert.equal(r2v.misses, 0);
  r2.status = 'active';

  const res = analyzeInbox(sc('N29'), { rules: [r1, r2] });
  const stale = res.alerts.find((x) => x.threadId === 'T2');
  assert.ok(stale, '오래 묵은 문의만 남는다');
  const rule = buildRuleCandidate(stale, 'this_only', '', 'N29', [r1, r2]);
  const v = validateCandidate(rule, SCENARIOS, [r1, r2]);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, 1);
  assert.equal(v.fpAfter, 0);
  assert.equal(v.fpReduced, 1);
  assert.equal(v.misses, 0);
  assert.equal(v.fpFixed.length, 1);
  assert.equal(v.fpFixed[0].scenarioId, 'N29');
  assert.equal(ruleMatches(rule, stale, 'N29'), true);
});

test('validateCandidate — 계약 마감(N16 T1)을 넘기면 미탐 1건으로 차단', () => {
  const res = analyzeInbox(sc('N16'), { rules: [] });
  const f = res.alerts.find((x) => x.threadId === 'T1');
  assert.equal(f.reasonType, 'deadline');
  const rule = buildRuleCandidate(f, 'this_only', '마감 건을 넘기려 함', 'N16', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, false);
  assert.equal(v.misses, 1);
  assert.equal(v.missList.length, 1);
  assert.equal(v.missList[0].scenarioId, 'N16');
  assert.equal(v.missList[0].thread, 'T1');
  assert.match(v.reason, /미탐 1건/);
});

test('validateCandidate — 효과 없는 규칙(이미 같은 규칙이 활성)은 차단', () => {
  const r1 = buildRuleCandidate(analyzeInbox(sc('N27'), { rules: [] }).alerts.find((x) => x.threadId === 'T1'), 'promo_ok', '', 'N27', []);
  r1.status = 'active';
  const dup = { ...r1, id: 'R-9', status: 'pending' };
  const v = validateCandidate(dup, SCENARIOS, [r1]);
  assert.equal(v.passed, false);
  assert.match(v.reason, /오탐 감소 없음/);
});

test('learnFromEpisodes — 스크립트 에피소드 3건: 2건 활성, 1건 차단', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(learned.activeRules.length, 2);
  assert.deepEqual(learned.activeRules.map((r) => r.id), ['R-1', 'R-2']);
  assert.equal(learned.activeRules[0].reasonCode, 'promo_ok');
  assert.equal(learned.activeRules[1].reasonCode, 'group_ok');
  assert.equal(learned.log[0].accepted, true);
  assert.equal(learned.log[1].accepted, true);
  assert.equal(learned.log[2].accepted, false);
  assert.equal(learned.log[2].rule.id, 'R-3');
  assert.equal(learned.log[2].rule.status, 'blocked');
  assert.equal(learned.log[2].rule.reasonCode, 'this_only');

  assert.equal(fpOf(learned.activeRules), 1);
  assert.equal(fnOf(learned.activeRules), 0);
  assert.equal(fpOf([]), 7);
});

test('차단된 규칙은 판단에 쓰지 않는다', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const blocked = learned.log[2].rule;
  assert.equal(blocked.status, 'blocked');
  // 호출 측이 넘기더라도 status==='blocked' 는 analyzeInbox 가 거른다
  const res = analyzeInbox(sc('N16'), { rules: [blocked] });
  assert.equal(res.alerts.length, 1);
  assert.equal(res.alerts[0].threadId, 'T1');
});
