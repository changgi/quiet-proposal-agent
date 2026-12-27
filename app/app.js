// 미회신 추적관 — 화면 애플리케이션 (의존성 0, 브라우저에서 바로 실행)
// 모든 판단은 engine/triage.js 를 브라우저 안에서 돌려 얻는다. 서버가 없어도 GitHub Pages 에서 그대로 동작한다.
// 학습 규칙과 사람의 결정은 localStorage 에만 저장한다.

import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { analyzeInbox, VERSION } from '../engine/triage.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline } from '../engine/evaluate.js';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes } from '../engine/policy.js';
import {
  REJECT_REASONS, REASON_LABELS, QUIET_LABELS, GRAY_LABELS, KIND_LABELS, BOX_LABELS,
} from '../engine/lexicon.js';
import { BENCHMARK } from '../reports/benchmark.js';
import { escapeHtml } from '../engine/text.js';

const LS_KEY = 'quiet-proposal-state-v1';
const $ = (sel, root = document) => root.querySelector(sel);
const esc = escapeHtml;

const CAT_LABEL = { inquiry: '직접 문의', proposal: '제안·견적', followup: '내 후속 약속', deadline: '마감·계약', quiet: '조용히 닫을 메일함', gray: '판단 갈림', mixed: '복합' };
const CAT_ORDER = ['inquiry', 'proposal', 'followup', 'deadline', 'quiet', 'gray', 'mixed'];

// ── 초기 상태: 스크립트 에피소드로 학습한 규칙(결정적)에서 시작한다 ──
function seed() {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const blocked = learned.log.filter((l) => l.rule && !l.accepted).map((l) => l.rule);
  return { active: learned.activeRules, blocked, decisions: [] };
}

const state = {
  active: [], blocked: [], decisions: [],
  selected: 'N30', last: null, step: 0, rejectOpen: null, lastValidation: null, playing: null, timer: null, view: 'triage',
};

function loadSaved() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.active) && Array.isArray(s.blocked)) {
        state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions || [];
        return;
      }
    }
  } catch { /* 저장본이 깨졌으면 초기 상태로 */ }
  const s = seed();
  state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions;
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ active: state.active, blocked: state.blocked, decisions: state.decisions })); } catch { /* 저장 불가 환경은 그냥 진행 */ }
}
function resetLearning() {
  const s = seed();
  state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions;
  state.lastValidation = null; state.rejectOpen = null;
  try { localStorage.removeItem(LS_KEY); } catch { /* noop */ }
  runSelected(); renderRules();
}

const scenarioById = (id) => SCENARIOS.find((s) => s.id === id);
const currentScenario = () => scenarioById(state.selected) || SCENARIOS[0];

// ────────────────────────────── 선별 화면 ──────────────────────────────

function shortTitle(s) {
  const parts = s.title.split(' — ');
  return parts.length > 1 ? parts.slice(1).join(' — ') : s.title;
}

function renderScenarioList() {
  const box = $('#scenario-list');
  let html = '';
  for (const cat of CAT_ORDER) {
    const items = SCENARIOS.filter((s) => s.category === cat);
    if (!items.length) continue;
    html += `<div class="group">${esc(CAT_LABEL[cat])} · ${items.length}</div>`;
    for (const s of items) {
      html += `<button type="button" class="scenario-item" data-scenario="${esc(s.id)}" aria-pressed="${s.id === state.selected ? 'true' : 'false'}"><span class="sid">${esc(s.id)}</span>${esc(s.short || shortTitle(s))}</button>`;
    }
  }
  box.innerHTML = html;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  const musts = SCENARIOS.reduce((a, s) => a + s.mustReply.length, 0);
  $('#scenario-count-note').textContent = `${SCENARIOS.length}개 메일함 · 정답 미회신 ${musts}건`;
}

function signalChips(raw) {
  const out = [];
  const s = raw || {};
  if (s.deadlineDaysLeft != null) out.push(`마감 D-${s.deadlineDaysLeft}`);
  if (s.myPromise || s.promise) out.push('내 약속 미이행');
  if (s.directToMe) out.push('직접 수신');
  if (s.hasQuestion) out.push('질문');
  if (s.messageCount != null) out.push(`메시지 ${s.messageCount}통`);
  if (s.myLast) out.push('내 답장 끝');
  if (s.autoReply) out.push('자동 회신');
  if (s.bulk) out.push('뉴스레터·공지');
  if (s.ccOnly) out.push('참조만');
  if (s.thanksOnly) out.push('감사 인사');
  if (s.declined) out.push('거절 완료');
  if (s.lowPriority) out.push('정보 공유');
  if (s.promoOffer) out.push('광고·협찬');
  if (s.groupQuestion) out.push('공유 질문');
  if (s.staleInquiry) out.push(`오래 묵음${s.ageDays != null ? `(${s.ageDays}일)` : ''}`);
  return out;
}

function threadMeta(t) {
  const bits = [];
  bits.push(`받는 사람 ${(t.to || []).join(', ')}`);
  if (t.cc && t.cc.length) bits.push(`참조 ${t.cc.join(', ')}`);
  bits.push(BOX_LABELS[t.list] || t.list || '받은편지함');
  return bits.join(' · ');
}

function messagesHtml(messages) {
  const msgs = Array.isArray(messages) ? messages : [];
  if (!msgs.length) return '';
  return `<div class="msg-list">${msgs.map((m) => `<div class="msg${m.role === 'me' ? ' me' : ''}"><div class="who"><b>${m.role === 'me' ? '나' : '보낸 사람'}</b><span>${esc(m.at || '')}</span></div><div class="body">${esc(m.body || '')}</div></div>`).join('')}</div>`;
}

function threadCard(t, finding) {
  const sigs = signalChips(t.signals);
  let verdict = '';
  if (finding) {
    if (finding.disposition === 'quiet' && finding.ruleId) verdict = `<span class="chip quiet verdict" data-verdict="${esc(t.id)}">학습 규칙 ${esc(finding.ruleId)} · 조용히</span>`;
    else if (finding.disposition === 'quiet') verdict = `<span class="chip quiet verdict" data-verdict="${esc(t.id)}">조용히 닫음 · ${esc(finding.runbookId)}</span>`;
    else if (finding.reasonType === 'gray') verdict = `<span class="chip warn verdict" data-verdict="${esc(t.id)}">판단 갈림 · ${esc(finding.runbookId)}</span>`;
    else verdict = `<span class="chip alert verdict" data-verdict="${esc(t.id)}">답장 필요 · ${esc(finding.runbookId)}</span>`;
  } else {
    verdict = `<span class="chip neutral verdict" data-verdict="${esc(t.id)}">실행 전</span>`;
  }
  return `<article class="thread" data-thread="${esc(t.id)}">
    <div class="thread-head">
      <span class="eid">${esc(t.id)}</span>
      <span class="chip neutral">${esc(KIND_LABELS[t.kind] || t.kind)}</span>
      <span class="etime">${esc(t.at || '')}</span>
    </div>
    <h3 class="etitle">${esc(t.subject)}</h3>
    <div class="thread-meta">${esc(t.from)}</div>
    <div class="thread-meta">${esc(threadMeta(t))}</div>
    ${messagesHtml(t.messages)}
    ${sigs.length ? `<div class="sig-row">${sigs.map((x) => `<span class="sig">${esc(x)}</span>`).join('')}</div>` : ''}
    <div class="actions"><span class="decision-tag">판정</span>${verdict}</div>
  </article>`;
}

function renderScenario() {
  const sc = currentScenario();
  const res = state.last && state.last.scenarioId === sc.id ? state.last : null;
  const byThread = {};
  if (res) res.findings.forEach((f) => { byThread[f.threadId] = f; });
  $('#sc-title').textContent = `${sc.id} · ${sc.title}`;
  $('#sc-meta').textContent = `${CAT_LABEL[sc.category]} · ${sc.day} · 스레드 ${sc.threads.length}건 · 정답 미회신 ${sc.mustReply.length}건`;
  $('#sc-threads').innerHTML = `<div class="thread-list">${sc.threads.map((t) => threadCard(t, byThread[t.id])).join('')}</div>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
}

function latestDecision(scenarioId, findingId) {
  for (let i = state.decisions.length - 1; i >= 0; i--) {
    const d = state.decisions[i];
    if (d.scenarioId === scenarioId && d.findingId === findingId) return d;
  }
  return null;
}

function evidenceHtml(f) {
  const e = f.evidence.thread || {};
  const s = f.evidence.signals || {};
  const sigs = signalChips(s);
  return `<div class="diff">
    <span class="lbl">스레드 ${esc(f.threadId)} · ${esc(e.from || '')} · ${esc(KIND_LABELS[e.kind] || e.kind)} · ${esc(e.at || '')}</span>
    <span class="lbl">제목 — ${esc(e.subject || f.title || '')}</span>
    ${messagesHtml(f.evidence.messages || [])}
    ${sigs.length ? `<div class="sig-row">${sigs.map((x) => `<span class="sig">${esc(x)}</span>`).join('')}</div>` : ''}
  </div>`;
}

function findingCard(f) {
  const sc = currentScenario();
  const dec = latestDecision(sc.id, f.id);
  const isQuiet = f.disposition === 'quiet';
  const isGray = f.reasonType === 'gray';
  const sevCls = isQuiet ? ' quiet-item' : isGray ? ' gray-item' : '';
  let badge;
  if (isQuiet) {
    badge = f.ruleId
      ? `<span class="chip quiet">학습 규칙으로 조용히</span><span class="chip neutral">${esc(f.ruleId)}</span>`
      : `<span class="chip quiet">조용히 닫음</span><span class="chip neutral">${esc(f.runbookId)}</span><span class="chip neutral">${esc(QUIET_LABELS[f.quietClass] || f.quietClass)}</span>`;
  } else {
    badge = `<span class="chip ${isGray ? 'warn' : 'alert'}">${isGray ? '판단 갈림' : '답장 필요'}</span><span class="chip neutral">${esc(f.runbookId)}</span><span class="chip neutral">${esc(REASON_LABELS[f.reasonType] || f.reasonType)}</span>`;
  }
  const meta = [];
  meta.push(`스레드 ${f.threadId} · ${f.at || ''} · ${f.from || ''}`);
  if (isQuiet && f.quietReason) meta.push(f.quietReason);
  if (isGray && f.grayClass) meta.push(GRAY_LABELS[f.grayClass] || f.grayClass);
  let actions = '';
  if (!isQuiet) {
    if (dec && dec.decision === 'approve') {
      actions = `<div class="actions"><span class="chip ok">승인됨</span><span class="decision-tag">후속 메일 초안이 승인 목록에 담겼습니다</span></div>`;
    } else {
      const blockedNote = dec && dec.decision === 'reject' && dec.accepted === false ? `<span class="chip alert">거절했지만 규칙 차단됨 (${esc(dec.ruleId || '')})</span>` : '';
      actions = `<div class="actions">
        <button class="btn small primary" type="button" data-action="approve" data-fid="${esc(f.id)}">타당 · 후속 발송 승인</button>
        <button class="btn small danger" type="button" data-action="open-reject" data-fid="${esc(f.id)}">거절…</button>
        ${blockedNote}
      </div>`;
      if (state.rejectOpen === f.id) actions += rejectBoxHtml(f);
    }
  }
  const draft = f.draft ? `<div class="draft-box"><span class="lbl">보낼 후속 메일 초안 — 승인하면 이 초안으로 발송 대기</span>${esc(f.draft)}</div>` : '';
  const val = state.lastValidation && state.lastValidation.scenarioId === sc.id && state.lastValidation.findingId === f.id ? validationHtml(state.lastValidation) : '';
  return `<article class="finding${sevCls}" data-fid="${esc(f.id)}" data-thread="${esc(f.threadId)}">
    <div class="finding-head">${badge}<span class="title">${esc(f.title)}</span></div>
    <p class="detail">${esc(f.detail)}</p>
    ${evidenceHtml(f)}
    ${draft}
    <div class="meta">${esc(meta.join(' · '))}</div>
    ${actions}
    ${val}
  </article>`;
}

function rejectBoxHtml(f) {  // nextsast:ignore ULTRA-GOV-004 — reject*·approve* 함수명(단어 경계 없는 정규식 오탐)
  const options = REJECT_REASONS.map((r, i) => `<label class="reason-option">
      <input type="radio" name="reason-${esc(f.id)}" value="${esc(r.code)}" ${i === 0 ? 'checked' : ''} />
      <span><span class="rl">${esc(r.label)}</span><span class="rh">${esc(r.hint)}</span></span>
    </label>`).join('');
  return `<div class="reject-box" data-reject-for="${esc(f.id)}">
    <fieldset>
      <legend>왜 거절하나요? 이유가 규칙 후보가 됩니다</legend>
      ${options}
    </fieldset>
    <input type="text" placeholder="메모(선택) — 예: 우리는 협찬 제안을 보지 않습니다" aria-label="거절 메모" />
    <div class="actions">
      <button class="btn small accent" type="button" data-action="submit-reject" data-fid="${esc(f.id)}">거절하고 회귀시험 돌리기</button>
      <button class="btn small ghost" type="button" data-action="cancel-reject">취소</button>
    </div>
  </div>`;
}

function validationHtml(v) {
  const val = v.validation;
  const pass = val.passed;
  const miss = val.missList && val.missList.length
    ? `<ul>${val.missList.map((m) => `<li>${esc(m.scenarioId)} ${esc(m.title)} — 스레드 ${esc(m.thread || '')} · ${esc(REASON_LABELS[m.type] || m.type)} ${esc(m.note || m.match || '')}</li>`).join('')}</ul>` : '';
  const fixed = val.fpFixed && val.fpFixed.length
    ? `<ul>${val.fpFixed.slice(0, 4).map((x) => `<li>${esc(x.scenarioId)} · ${esc((x.text || '').slice(0, 70))}</li>`).join('')}</ul>` : '';
  return `<div class="validation ${pass ? 'pass' : 'fail'}">
    <div class="vh"><span class="chip ${pass ? 'ok' : 'alert'}">${pass ? '규칙 활성화' : '규칙 차단'}</span> ${esc(v.rule.id)} · ${esc(v.rule.reasonText)}</div>
    <div class="vb">과거 ${val.cases}개 메일함 회귀시험 — 오탐 <b>${val.fpBefore} → ${val.fpAfter}</b> (${val.fpReduced > 0 ? `-${val.fpReduced}` : '변화 없음'}) · 미탐 <b>${val.misses}</b> · ${esc(val.reason)}</div>
    ${miss}${fixed}
  </div>`;
}

function renderResult() {
  const root = $('#result-root');
  const res = state.last;
  if (!res) { root.innerHTML = ''; return; }
  const sc = currentScenario();
  const isApproved = (f) => { const d = latestDecision(sc.id, f.id); return d && d.decision === 'approve'; };
  const alerts = res.alerts.filter((f) => !isApproved(f));
  const approved = res.alerts.filter((f) => isApproved(f));
  const quiet = res.findings.filter((f) => f.disposition === 'quiet');
  const s = res.summary;
  const bar = `<div class="summary-bar" role="group" aria-label="메일함 요약">
    <div class="cell"><div class="v">${s.threads}</div><div class="k">받은 스레드</div></div>
    <div class="cell"><div class="v alert">${res.alerts.length}</div><div class="k">사람에게 묻는 답장 알림</div></div>
    <div class="cell"><div class="v">${s.gray}</div><div class="k">판단 갈림</div></div>
    <div class="cell"><div class="v quiet">${s.closed}</div><div class="k">조용히 닫음</div></div>
    <div class="cell"><div class="v">${s.rulesApplied}</div><div class="k">학습 규칙 적용</div></div>
  </div>`;
  const head = alerts.length
    ? `<div class="section-title">답장 필요 알림 <span class="count">${alerts.length}건 — 높은 확신 ${alerts.filter((f) => f.reasonType !== 'gray').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}</span></div>${alerts.map(findingCard).join('')}`
    : `<div class="panel" style="margin-top: 20px"><h3 style="font-size: 17px">알릴 것이 없습니다 — 조용한 메일함</h3><p class="hint" style="margin-top: 8px">지금 답장해야 할 스레드를 찾지 못했습니다. 조용히 닫은 스레드 ${quiet.length}건은 아래에 이유와 함께 기록했습니다.</p></div>`;
  const approvedHtml = approved.length
    ? `<div class="section-title">승인한 후속 메일 <span class="count">${approved.length}건 — 초안 발송 대기</span></div>${approved.map(findingCard).join('')}` : '';
  const quietHtml = quiet.length
    ? `<div class="section-title">조용히 닫은 스레드 <span class="count">${quiet.length}건 — 이유가 적힌 것만</span></div>${quiet.map(findingCard).join('')}` : '';
  root.innerHTML = bar + head + approvedHtml + quietHtml;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
}

function runSelected() {
  const sc = currentScenario();
  state.last = analyzeInbox(sc, { rules: state.active });
  state.step = 0; state.rejectOpen = null;
  renderScenarioList(); renderScenario(); renderResult(); renderReplay(); updateHeroStats();
}

function approveFinding(fid) {  // nextsast:ignore ULTRA-GOV-004 — reject*·approve* 함수명(단어 경계 없는 정규식 오탐)
  const sc = currentScenario();
  const f = state.last && state.last.findings.find((x) => x.id === fid);
  if (!f) return;
  state.decisions.push({
    scenarioId: sc.id, findingId: fid, threadId: f.threadId, reasonType: f.reasonType,
    title: f.title, decision: 'approve', at: new Date().toISOString(),
  });
  save(); renderResult(); renderRules();
}

function submitReject(fid) {
  const sc = currentScenario();
  const f = state.last && state.last.findings.find((x) => x.id === fid);
  if (!f) return;
  const box = document.querySelector(`[data-reject-for="${fid}"]`);
  if (!box) return;
  const picked = box.querySelector('input[type="radio"]:checked');
  const reasonCode = picked ? picked.value : 'this_only';
  const memo = (box.querySelector('input[type="text"]') || {}).value || '';
  const existing = [...state.active, ...state.blocked];
  const candidate = buildRuleCandidate(f, reasonCode, memo, sc.id, existing);
  const validation = validateCandidate(candidate, SCENARIOS, state.active);
  candidate.validation = validation;
  candidate.status = validation.passed ? 'active' : 'blocked';
  state.decisions.push({
    scenarioId: sc.id, findingId: fid, threadId: f.threadId, reasonType: f.reasonType, title: f.title,
    decision: 'reject', reasonCode: candidate.reasonCode, reasonText: candidate.reasonText,
    ruleId: candidate.id, accepted: validation.passed, at: new Date().toISOString(),
  });
  if (validation.passed) state.active.push(candidate); else state.blocked.push(candidate);
  state.lastValidation = { scenarioId: sc.id, findingId: fid, rule: candidate, validation };
  state.rejectOpen = null;
  save();
  state.last = analyzeInbox(sc, { rules: state.active });
  renderScenario(); renderResult(); renderRules(); renderReplay();
  const vbox = document.querySelector(`[data-fid="${fid}"] .validation`) || document.querySelector('.validation');
  if (vbox && vbox.scrollIntoView) vbox.scrollIntoView({ block: 'nearest' });
}

// ────────────────────────────── 재생 화면 ──────────────────────────────

function renderReplay() {
  if (!state.last) return;
  const res = state.last;
  const sc = currentScenario();
  $('#replay-scenario-note').textContent = `${sc.id} · ${sc.title} — 도구 호출 ${res.trace.length}단계 · 총 ${res.latencyMs}ms · 알림 ${res.alerts.length} · 조용히 닫음 ${res.quies.length}`;
  const list = $('#timeline-list');
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ list.innerHTML = res.trace.map((t, i) => `<button type="button" class="tl-step" role="listitem" data-step="${i}" aria-current="${i === state.step ? 'step' : 'false'}">
      <span class="tl-num">${String(t.seq).padStart(2, '0')}</span>
      <span><span class="tl-tool">${esc(t.tool)}</span><br><span class="tl-detail">${esc(t.detail)}</span></span>
      <span class="tl-ms">${esc(String(t.ms))}ms</span>
    </button>`).join('');
  const scrub = $('#replay-scrub');
  scrub.max = String(res.trace.length - 1);
  scrub.value = String(state.step);
  $('#replay-pos').textContent = `${state.step + 1} / ${res.trace.length}`;
  const t = res.trace[state.step];
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#replay-stage').innerHTML = `
    <div class="stage-step">단계 ${String(t.seq).padStart(2, '0')} · ${esc(t.tool)} · ${esc(String(t.ms))}ms</div>
    <h3>${esc(t.label)}</h3>
    <p class="stage-detail">${esc(t.detail)}</p>
    <pre>${esc(JSON.stringify(t.data, null, 2))}</pre>`;
}

function setStep(i) {
  if (!state.last) return;
  const n = state.last.trace.length;
  state.step = Math.max(0, Math.min(n - 1, i));
  renderReplay();
}

function stopPlay() {
  if (state.timer) { clearInterval(state.timer); state.timer = null; }
  state.playing = false;
  const btn = $('#replay-play');
  if (btn) btn.textContent = '재생';
}
function startPlay() {
  if (!state.last) return;
  if (state.playing) { stopPlay(); return; }
  state.playing = true;
  $('#replay-play').textContent = '멈춤';
  if (state.step >= state.last.trace.length - 1) state.step = 0;
  renderReplay();
  state.timer = setInterval(() => {
    if (state.step >= state.last.trace.length - 1) { stopPlay(); return; }
    state.step += 1;
    renderReplay();
  }, 900);
}

// ────────────────────────────── 규칙 화면 ──────────────────────────────

function scopeDesc(scope) {
  if (!scope) return '';
  if (scope.exact) {
    const g = scope.grayClass ? ` / ${GRAY_LABELS[scope.grayClass] || scope.grayClass}` : '';
    return `이 스레드 한 건에만 · 메일함 ${scope.scenarioId || ''} · ${REASON_LABELS[scope.reasonType] || scope.reasonType || ''}${g}`;
  }
  const parts = [];
  if (scope.reasonType) parts.push(`알림 유형 ${REASON_LABELS[scope.reasonType] || scope.reasonType}`);
  if (scope.grayClass) parts.push(`판단 갈림 분류 ${GRAY_LABELS[scope.grayClass] || scope.grayClass}`);
  return parts.join(' · ') || '전체';
}

function ruleCard(r) {
  const v = r.validation;
  const stats = v ? `<div class="rule-stats">
      <span>시험한 메일함 <b>${v.cases}</b></span>
      <span>오탐 <b>${v.fpBefore} → ${v.fpAfter}</b></span>
      <span>미탐 <b>${v.misses}</b></span>
      <span>${v.passed ? '판정 통과' : '판정 차단'}</span>
    </div>` : '';
  const cls = r.status === 'blocked' ? 'alert' : 'ok';
  const from = r.fromFinding ? `출처 ${esc(r.fromFinding.scenarioId)} · 스레드 ${esc(r.fromFinding.threadId || '')} · ${esc(r.fromFinding.title || '')}` : '';
  const missList = v && v.missList && v.missList.length
    ? `<div class="vb" style="margin-top: 8px"><b>차단 사유 — 놓치게 되는 정답 스레드</b><ul>${v.missList.map((m) => `<li>${esc(m.scenarioId)} ${esc(m.title)} · 스레드 ${esc(m.thread || '')} ${esc(REASON_LABELS[m.type] || m.type)} ${esc(m.note || m.match || '')}</li>`).join('')}</ul></div>` : '';
  const fixed = v && v.fpFixed && v.fpFixed.length
    ? `<div class="vb" style="margin-top: 8px"><b>조용히 내려간 오탐</b><ul>${v.fpFixed.slice(0, 5).map((x) => `<li>${esc(x.scenarioId)} ${esc((x.text || '').slice(0, 80))}</li>`).join('')}</ul></div>` : '';
  return `<article class="rule">
    <div class="rule-head"><span class="rule-id">${esc(r.id)}</span><span class="chip ${cls}">${r.status === 'blocked' ? '차단됨' : '활성'}</span><strong>${esc(r.reasonText)}</strong></div>
    <div class="rule-scope">규칙 범위 — ${esc(scopeDesc(r.scope))}</div>
    <div class="why">${from}</div>
    ${stats}${missList}${fixed}
  </article>`;
}

function renderRules() {
  $('#active-count').textContent = `${state.active.length}건`;
  $('#blocked-count').textContent = `${state.blocked.length}건`;
  $('#active-rules').innerHTML = state.active.length ? state.active.map(ruleCard).join('') : `<p class="empty">활성 규칙이 없습니다.</p>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  $('#blocked-rules').innerHTML = state.blocked.length ? state.blocked.map(ruleCard).join('') : `<p class="empty">차단된 후보가 없습니다.</p>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  const eps = BENCHMARK.learning.episodes;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#learning-log').innerHTML = eps.map((e) => `<article class="rule">
      <div class="rule-head"><span class="rule-id">${esc(e.scenarioId)}</span><span class="chip ${e.accepted ? 'ok' : 'alert'}">${e.accepted ? '규칙 활성화' : '규칙 차단'}</span><span class="chip neutral">${esc(REJECT_REASONS.find((r) => r.code === e.reasonCode)?.label || e.reasonCode)}</span>${e.ruleId ? `<span class="rule-id">${esc(e.ruleId)}</span>` : ''}<strong>${esc(e.message)}</strong></div>
      <p class="why">${esc(e.why)}</p>
    </article>`).join('');
  const ds = state.decisions.slice().reverse();
  $('#decision-count').textContent = `${state.decisions.length}건`;
  $('#decision-log').innerHTML = ds.length  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
    ? ds.map((d) => `<article class="rule"><div class="rule-head"><span class="rule-id">${esc(d.scenarioId)}</span><span class="chip ${d.decision === 'approve' ? 'ok' : d.accepted === false ? 'alert' : 'warn'}">${d.decision === 'approve' ? '승인' : d.accepted === false ? '거절 · 규칙 차단' : '거절 · 규칙 활성'}</span><strong>${esc(d.title || '')}</strong>${d.ruleId ? `<span class="rule-id">${esc(d.ruleId)}</span>` : ''}</div><p class="why">${esc(d.reasonText || '')} · ${esc((d.at || '').slice(0, 19).replace('T', ' '))}</p></article>`).join('')
    : `<p class="empty">아직 사람이 내린 결정이 없습니다. 선별 화면에서 알림을 승인하거나 거절해 보세요.</p>`;
}

// ────────────────────────────── 벤치마크 화면 ──────────────────────────────

function pct(x) { return `${(x * 100).toFixed(1)}%`; }

function renderBench() {
  const b = BENCHMARK;
  const s = b.systems;
  const sys = [s.baseline, s.agentBase, s.agentLearned];
  const names = { baseline: '단순 Baseline (키워드·물음표)', 'agent-base': '에이전트 · 기본 규칙', 'agent-learned': '에이전트 · 학습 규칙 후' };
  $('#bench-note').textContent = `코퍼스 ${b.corpus.scenarios}개 메일함 · 스레드 ${b.corpus.threads}건 · 정답 미회신 ${b.corpus.mustReply}건 · 시스템마다 ${b.repeat}회 반복(총 ${b.repeat * b.corpus.scenarios}회/시스템) · ${(b.generatedAt || '').slice(0, 10)} 실측`;
  const rows = sys.map((x) => `<tr class="${x.name === 'agent-learned' ? 'best' : ''}">
      <td><b>${esc(names[x.name])}</b></td>
      <td class="num">${x.precision.toFixed(3)}</td><td class="num">${x.recall.toFixed(3)}</td><td class="num"><b>${x.f1.toFixed(3)}</b></td>
      <td class="num">${x.tp}</td><td class="num">${x.fp}</td><td class="num">${x.fn}</td>
      <td class="num">${pct(x.falseAlarmRate)}</td><td class="num">${x.latencyMs.median.toFixed(2)}</td><td class="num">${x.latencyMs.p95.toFixed(2)}</td>
    </tr>`).join('');
  const bar = (label, value, cls) => `<div class="bar-row"><span>${esc(label)}</span><span class="bar-track"><span class="bar-fill ${cls}" style="display:block;width:${Math.round(value * 100)}%"></span></span><span class="bv">${value.toFixed(3)}</span></div>`;
  const runs = s.agentLearned.perRun.map((r, i) => `<tr><td class="num">${i + 1}</td><td class="num">${r.precision.toFixed(3)}</td><td class="num">${r.recall.toFixed(3)}</td><td class="num">${r.f1.toFixed(3)}</td><td class="num">${r.tp}</td><td class="num">${r.fp}</td><td class="num">${r.fn}</td><td class="num">${r.meanLatencyMs.toFixed(3)}</td></tr>`).join('');
  const ps = (sysName, i) => { const x = s[sysName].perScenario[i]; return `${x.fp}/${x.fn}`; };
  const tableRows = SCENARIOS.map((sc, i) => {
    const cat = CAT_LABEL[sc.category] || sc.category;
    const a = s.agentLearned.perScenario[i];
    const mark = a.fp || a.fn ? ' style="background: var(--warn-soft)"' : '';
    return `<tr${mark}><td class="num">${esc(sc.id)}</td><td class="wrap">${esc(sc.title)}</td><td>${esc(cat)}</td><td class="num">${ps('baseline', i)}</td><td class="num">${ps('agentBase', i)}</td><td class="num">${ps('agentLearned', i)}</td></tr>`;
  }).join('');
  const learnRows = b.learning.episodes.map((e) => `<tr><td class="num">${esc(e.scenarioId)}</td><td class="num">${esc(e.threadId || '')}</td><td>${esc(REJECT_REASONS.find((r) => r.code === e.reasonCode)?.label || e.reasonCode)}</td><td>${e.accepted ? '활성화 ' + esc(e.ruleId || '') : '차단 ' + esc(e.ruleId || '')}</td><td class="wrap">${esc(e.message)}</td></tr>`).join('');
  const catChips = Object.entries(b.corpus.byCategory).map(([k, v]) => `<span class="chip neutral">${esc(CAT_LABEL[k] || k)} ${v}</span>`).join(' ');
  const kindChips = Object.entries(b.corpus.byKind).map(([k, v]) => `<span class="chip neutral">${esc(KIND_LABELS[k] || k)} ${v}</span>`).join(' ');
  const lat = s.agentLearned.latencyMs;
  const baseLat = s.baseline.latencyMs;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#bench-root').innerHTML = `
    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">세 시스템 비교 — 같은 ${b.corpus.scenarios}개 메일함, 같은 채점</h2><span class="note">오알람률 = 오탐 / 전체 알림 (불필요한 답장 알림률)</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th>시스템</th><th class="num">정밀도</th><th class="num">재현율</th><th class="num">F1</th><th class="num">TP</th><th class="num">FP</th><th class="num">FN</th><th class="num">오알람률</th><th class="num">지연 중앙(ms)</th><th class="num">p95(ms)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="bars" style="margin-top: 20px">
        ${bar(names.baseline, s.baseline.f1, 'b1')}
        ${bar(names.agentBase, s.agentBase.f1, 'b2')}
        ${bar(names.agentLearned, s.agentLearned.f1, 'b3')}
      </div>
      <div class="legend"><span><i style="background: var(--accent)"></i>Baseline F1</span><span><i style="background: var(--warn)"></i>에이전트 기본 F1</span><span><i style="background: var(--ok)"></i>에이전트 학습 후 F1</span></div>
      <p class="hint" style="margin-top: 12px">기본 규칙만으로도 정답 미회신 ${s.agentBase.tp}건을 모두 잡고(재현율 ${s.agentBase.recall.toFixed(2)}), 남은 오탐 ${s.agentBase.fp}건(판단 갈림)은 사람이 거절한 두 사유가 규칙이 되어 ${s.agentLearned.fp}건으로 줄었습니다. Baseline 은 물음표·키워드만 보느라 내 후속 약속과 물음표 없는 마감 ${s.baseline.fn}건을 놓치고, 뉴스레터·자동 회신·참조 공지·감사 인사까지 답장 알림으로 올려 오탐 ${s.baseline.fp}건이 남습니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">코퍼스 구성</h2><span class="note">스레드 ${b.corpus.threads}건 · 정답 미회신 ${b.corpus.mustReply}건 · 조용히 닫음 ${b.corpus.quietThreads}건 · 판단 갈림 ${b.corpus.grayAlerts}건</span></div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap">${catChips}</div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px">${kindChips}</div>
      <p class="hint" style="margin-top: 12px">정답 미회신(mustReply)은 직접 문의(W1)·제안·견적(W2)·내 후속 약속(W3)·마감·계약(W4)입니다. 그 밖의 알림 — 판단 갈림을 포함해 — 모두 오탐(FP)으로 셉니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">다회 반복 — 에이전트(학습 후) ${b.repeat}회</h2><span class="note">지연 평균 ${lat.mean.toFixed(3)}ms ± ${lat.sd.toFixed(3)}ms · 범위 ${lat.min.toFixed(2)}–${lat.max.toFixed(2)}ms</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">회차</th><th class="num">정밀도</th><th class="num">재현율</th><th class="num">F1</th><th class="num">TP</th><th class="num">FP</th><th class="num">FN</th><th class="num">시나리오 평균 지연(ms)</th></tr></thead>
        <tbody>${runs}</tbody>
      </table></div>
      <p class="hint" style="margin-top: 12px">판단은 결정적이라 정밀도·재현율은 회차마다 같습니다. 지연만 회차마다 달라집니다. Baseline 지연 중앙 ${baseLat.median.toFixed(2)}ms(±${baseLat.sd.toFixed(3)}) — 에이전트는 약 ${Math.max(1, Math.round(lat.median / Math.max(0.001, baseLat.median)))}배 더 걸리지만 그래도 1ms 아래입니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">메일함별 오탐/미탐 (FP/FN)</h2><span class="note">노란 줄 = 학습 후에도 남은 오탐 1건(오래 묵은 문의)</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">ID</th><th>메일함</th><th>분류</th><th class="num">Baseline</th><th class="num">에이전트 기본</th><th class="num">에이전트 학습 후</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table></div>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">거절 → 규칙 → 회귀시험 기록</h2><span class="note">스크립트 에피소드 ${b.repeat}회 반복에서 매번 같은 결과</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">메일함</th><th class="num">스레드</th><th>거절 사유</th><th>판정</th><th>회귀시험 결과</th></tr></thead>
        <tbody>${learnRows}</tbody>
      </table></div>
      <p class="hint" style="margin-top: 12px">세 번째 거절은 계약서 서명본 마감(D-1) 스레드를 넘기려 한 시도입니다. 그대로 규칙이 되면 그 스레드를 놓치게 되어 미탐 1건으로 차단됩니다.</p>
    </div>`;
}

// ────────────────────────────── 공통 ──────────────────────────────

function updateHeroStats() {
  const s = BENCHMARK.systems;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#hero-stats').innerHTML = `
    <div class="cell"><div class="v">${s.agentLearned.f1.toFixed(3)}</div><div class="k">에이전트 F1 (학습 규칙 후)</div></div>
    <div class="cell"><div class="v">${s.baseline.f1.toFixed(3)}</div><div class="k">단순 Baseline F1</div></div>
    <div class="cell"><div class="v">${s.agentLearned.tp} / ${BENCHMARK.corpus.mustReply}</div><div class="k">정답 미회신 재현 (미탐 ${s.agentLearned.fn})</div></div>
    <div class="cell"><div class="v">${BENCHMARK.repeat}회</div><div class="k">반복 실측 · ${BENCHMARK.corpus.scenarios}개 메일함</div></div>`;
}

function showView(name) {
  const views = ['triage', 'replay', 'rules', 'benchmark', 'how'];
  if (!views.includes(name)) name = 'triage';
  state.view = name;
  for (const v of views) {
    const sec = document.getElementById(`view-${v}`);
    if (sec) sec.hidden = v !== name;
  }
  document.querySelectorAll('[data-view-link]').forEach((a) => {
    if (a.dataset.viewLink === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (name === 'replay') renderReplay();
  if (name === 'rules') renderRules();
  if (name === 'benchmark') renderBench();
  if (name !== 'replay') stopPlay();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function onRoute() {
  const h = (location.hash || '#triage').replace('#', '');
  showView(h);
}

// ────────────────────────────── 이벤트 연결 ──────────────────────────────

function bindEvents() {
  $('#scenario-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scenario]');
    if (!btn) return;
    state.selected = btn.dataset.scenario;
    state.last = null; state.lastValidation = null; state.rejectOpen = null;
    renderScenarioList(); renderScenario();
    $('#result-root').innerHTML = `<div class="panel" style="margin-top: 20px"><p class="hint">메일함을 골랐습니다. <b>메일함 실행</b>을 누르면 그 메일함의 스레드를 선별합니다.</p></div>`;
  });
  $('#run-btn').addEventListener('click', () => { runSelected(); });
  $('#reset-state-btn').addEventListener('click', () => { resetLearning(); });
  $('#rules-reset-btn').addEventListener('click', () => { resetLearning(); });

  $('#result-root').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'approve') approveFinding(btn.dataset.fid);
    else if (action === 'open-reject') { state.rejectOpen = btn.dataset.fid; renderResult(); }
    else if (action === 'cancel-reject') { state.rejectOpen = null; renderResult(); }
    else if (action === 'submit-reject') submitReject(btn.dataset.fid);
  });

  $('#timeline-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (!btn) return;
    stopPlay();
    setStep(Number(btn.dataset.step));
  });
  $('#replay-scrub').addEventListener('input', (e) => { stopPlay(); setStep(Number(e.target.value)); });
  $('#replay-play').addEventListener('click', startPlay);
  $('#replay-prev').addEventListener('click', () => { stopPlay(); setStep(state.step - 1); });
  $('#replay-next').addEventListener('click', () => { stopPlay(); setStep(state.step + 1); });

  window.addEventListener('hashchange', onRoute);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.rejectOpen) { state.rejectOpen = null; renderResult(); }
  });
}

function init() {
  loadSaved();
  bindEvents();
  updateHeroStats();
  renderScenarioList();
  const sc = currentScenario();
  state.last = analyzeInbox(sc, { rules: state.active });
  state.step = 0;
  renderScenario();
  renderResult();
  renderRules();
  renderBench();
  renderReplay();
  onRoute();
  window.__QP_READY__ = { version: VERSION, scenarios: SCENARIOS.length, activeRules: state.active.length };
}

init();
