import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselineAnalyze, KEYWORD_RE } from '../engine/baseline.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline, round3 } from '../engine/evaluate.js';
import { analyzeInbox } from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const th = (id, tid = 'T1') => sc(id).threads.find((t) => t.id === tid);

test('Baseline — 제목·본문에 물음표·키워드가 있으면 답장 알림을 올린다', () => {
  assert.ok(KEYWORD_RE.test('견적서 받아볼 수 있을까요?'));
  assert.ok(KEYWORD_RE.test('회신 부탁드립니다'));
  const out = baselineAnalyze(sc('N01'));
  assert.equal(out.replies.some((w) => w.threadId === 'T1'), true);
  assert.equal(out.replies.find((w) => w.threadId === 'T1').reason, 'keyword');
});

test('Baseline — 내가 마지막에 보낸 스레드는 건너뛴다 → 내 후속 약속(N11 T1)을 놓친다', () => {
  const out = baselineAnalyze(sc('N11'));
  assert.equal(out.replies.some((w) => w.threadId === 'T1'), false);
  const last = th('N11', 'T1').messages[th('N11', 'T1').messages.length - 1];
  assert.equal(last.role, 'me');
});

test('Baseline — 물음표·키워드 없는 마감 안내(N19 T1, N20 T1)를 놓친다', () => {
  for (const id of ['N19', 'N20']) {
    const out = baselineAnalyze(sc(id));
    assert.equal(out.replies.some((w) => w.threadId === 'T1'), false, `${id} T1 놓침`);
    const t = th(id, 'T1');
    const last = t.messages[t.messages.length - 1];
    assert.equal(KEYWORD_RE.test(`${t.subject} ${last.body}`), false);
  }
});

test('Baseline — 뉴스레터·참조 공지·자동 회신·감사 인사까지 답장 알림으로 올린다(오탐)', () => {
  const out = baselineAnalyze(sc('N22'));
  assert.equal(out.replies.length, 4);
  const out1 = baselineAnalyze(sc('N01'));
  assert.equal(out1.replies.some((w) => w.threadId === 'T2'), true);
  assert.equal(out1.replies.some((w) => w.threadId === 'T3'), true);
});

test('Baseline — 채점하면 미회신을 놓치고 오탐이 많다 (TP 18 · FP 77 · FN 8)', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const base = baselineAnalyze(s);
    const evv = evaluate(predictionsFromBaseline(base), s.mustReply);
    tp += evv.tp; fp += evv.fp; fn += evv.fn;
  }
  assert.equal(tp, 18);
  assert.equal(fp, 77);
  assert.equal(fn, 8);
});

test('evaluate — 정밀도·재현율·F1·오알람률 산식', () => {
  const r = evaluate([{ threadId: 'T1', type: 'inquiry' }, { threadId: 'T2', type: 'gray' }], [{ thread: 'T1', type: 'inquiry' }]);
  assert.equal(r.tp, 1);
  assert.equal(r.fp, 1);
  assert.equal(r.fn, 0);
  assert.equal(round3(r.precision), 0.5);
  assert.equal(r.recall, 1);
  assert.equal(round3(r.f1), 0.667);
  assert.equal(r.falseAlarmRate, 0.5);
});

test('evaluate — 같은 스레드라도 이유 유형이 다르면 맞춘 것으로 세지 않는다', () => {
  const r = evaluate([{ threadId: 'T1', type: 'inquiry' }], [{ thread: 'T1', type: 'proposal' }]);
  assert.equal(r.tp, 0);
  assert.equal(r.fn, 1);
});

test('evaluate — baseline 의 any 유형은 스레드만 같으면 맞춘다', () => {
  const r = evaluate([{ threadId: 'T1', type: 'any' }], [{ thread: 'T1', type: 'deadline' }]);
  assert.equal(r.tp, 1);
});

test('evaluate — 정답이 없고 알림도 없으면 만점(정밀도 1·재현율 1)', () => {
  const r = evaluate([], []);
  assert.equal(r.tp, 0); assert.equal(r.fp, 0); assert.equal(r.fn, 0);
  assert.equal(r.precision, 1); assert.equal(r.recall, 1); assert.equal(r.f1, 1);
});

test('predictions — 에이전트 예측은 스레드·이유 유형을 싣고, Baseline 예측은 any 유형', () => {
  const res = analyzeInbox(sc('N30'), { rules: [] });
  const preds = predictionsFromResult(res);
  assert.equal(preds.length, 2);
  assert.equal(preds[0].threadId, 'T1');
  assert.equal(preds[0].type, 'inquiry');
  const bp = predictionsFromBaseline(baselineAnalyze(sc('N30')));
  assert.ok(bp.length >= 1);
  assert.ok(bp.every((p) => p.type === 'any'));
});

test('N30 한 메일함 — 에이전트가 Baseline 을 이긴다', () => {
  const s = sc('N30');
  const a = evaluate(predictionsFromResult(analyzeInbox(s, { rules: [] })), s.mustReply);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustReply);
  assert.equal(a.tp, 2); assert.equal(a.fp, 0); assert.equal(a.fn, 0);
  assert.ok(b.fn >= 1, 'Baseline 은 내 후속 약속(T2)을 놓친다');
  assert.ok(a.f1 > b.f1);
});
