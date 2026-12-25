# 미회신 추적관 — Quiet Proposal

**답장해야 할 메일만 골라 알립니다.**

메일함에는 회신하면 끝나는 문의·제안·약속과, 열지 않아도 되는 뉴스레터·참조 공지·자동 회신·감사 인사가 섞여 있습니다. 미회신 추적관은 하루치 메일함 스레드를 받아 ① **진짜 답장이 필요한 미회신**(직접 문의 · 제안·견적 · 내 후속 약속 · 마감·계약)만 후속 메일 초안과 함께 알림으로 올리고 ② 이미 답장을 마쳤거나 참조·공지·뉴스레터·단순 감사·자동 회신·거절 완료 스레드는 이유와 함께 **조용히 닫으며** ③ 런북 밖의 **판단 갈림**(광고·협찬·공유 질문·오래 묵은 문의)은 지우지 않고 사람에게 묻습니다.

- 라이브 데모: **https://changgi.github.io/quiet-proposal-agent/** (GitHub Pages, 브라우저 안에서 결정적으로 실행 — 서버 없음)
- 벤치마크 전문: [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md)
- 증빙: [EVIDENCE.md](EVIDENCE.md)

> 2026 LangChain Personal Agent Hackathon 심사 총평(타산지석)의 5대 필승 구조를 그대로 구현한 10대 프로젝트 중 **3호**. 모티브는 3위 조석호의 “문의·제안·미회신 추적 + 거절 규칙화·과거 회귀시험”.

---

## 30초 데모 (화면에 그대로 있는 순서)

1. **선별** 탭 — 메일함 32개(직접 문의 5 · 제안·견적 5 · 내 후속 약속 5 · 마감·계약 5 · 조용히 닫을 메일함 6 · 판단 갈림 3 · 복합 3). 기본 N30을 열면 스레드 4건 중 **2건만 답장 필요 알림**(직접 문의 · 내 후속 약속)으로 올라오고, 이미 답장한 스레드(Q1)와 뉴스레터(Q2) 2건은 이유와 함께 조용히 닫힙니다.
2. **HITL 승인/거절** — 알림 카드마다 `보낼 후속 메일 초안`이 붙어 있고, `타당 · 후속 발송 승인` 또는 `거절…` → 사유 선택(광고·협찬 제안은 알리지 않음 / 공유 질문은 알리지 않음 / 이 유형의 판단 갈림은 알리지 않음 / 이 스레드만 넘어감) → `거절하고 회귀시험 돌리기`.
   - N29의 오래 묵은 문의(판단 갈림)를 “이 스레드만 넘어감”으로 거절 → 과거 32개 메일함 회귀시험 **오탐 1 → 0 · 미탐 0** 통과 → 규칙 `R-4` 활성화, 알림 0건.
   - N16의 계약서 서명본 마감(D-1) 알림을 거절 → 회귀시험에서 **미탐 1건**(진짜 미회신을 놓침) → 규칙 **차단**.
3. **재생** 탭 — 스레드 정규화부터 HITL 승인 요청까지 9단계 도구 호출(`normalize_threads` → `classify_kind` → `extract_signals` → `assess_priority` → `check_thread_state` → `match_runbook` → `classify_thread` → `apply_policy` → `escalate_hitl`)과 각 단계의 데이터를 타임라인으로 재생합니다.
4. **규칙** 탭 — 활성 규칙, 차단된 후보(놓치게 되는 정답 스레드 목록), 스크립트 학습 기록 3건, 내가 내린 결정 기록.
5. **벤치마크** 탭 — Baseline · 에이전트 기본 · 에이전트 학습 후 비교표, 7회 반복 분산, 메일함별 FP/FN.

---

## 실측 결과 (단순 Baseline 대비 · 같은 32개 메일함 · 7회 반복)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (키워드·물음표) | 0.189 | 0.692 | 0.298 | 18 | 77 | 8 | 81.1% | 0.00 | 0.00 |
| 에이전트 · 기본 규칙 | 0.788 | 1.000 | 0.881 | 26 | 7 | 0 | 21.2% | 0.03 | 0.08 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.03** | **0.07** |

- 코퍼스: **시나리오 32개 · 정답 미회신 26건 · 스레드 128건** · 7회 반복(시스템마다 224회 실행). 판단은 결정적이라 정밀도·재현율은 회차마다 같고 지연만 달라진다.
- 에이전트는 기본 규칙만으로 정답 미회신 26건을 모두 잡습니다(미탐 0). 남은 오탐 7건은 모두 **판단 갈림**(광고·협찬 제안 3 · 공유 질문 3 · 오래 묵은 문의 1)이고, 사람의 거절 2건이 규칙이 되어 6건이 내려가 **1건**이 남습니다.
- 사람이 거절한 3번째 사유(계약서 서명본 마감을 넘기려는 시도)는 회귀시험에서 미탐 1건이 생겨 **차단**되었습니다 — “미탐 0건 + 오탐 감소”를 모두 만족해야만 규칙이 활성화됩니다.
- Baseline은 내가 마지막에 보낸 **내 후속 약속**(6건)과 물음표·키워드 없는 **마감 안내**(2건)를 놓치고(미탐 8), 뉴스레터·참조 공지·자동 회신·발송 실패·감사 인사·거절 완료까지 답장 알림으로 올려 오탐 77건을 냅니다. 자세한 정의·산식·메일함별 표는 [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md).

---

## 5대 필승 구조 ↔ 이 저장소

| # | 원칙 | 구현 |
| --- | --- | --- |
| 1 | **초선명 고통 1점** | “답장해야 할 메일만 알림” 하나만. 자동 발송·예약 발송·일정 등록·재촉 메일은 하지 않는다 |
| 2 | **Quiet vs Alert + HITL** | `engine/triage.js` 의 9단계 상태 머신 파이프라인(런북 Q1–Q6 조용히 · W1–W4 답장 필요 · G1 판단 갈림) + 카드별 승인/거절 UI·API(`POST /api/decide`) + 후속 메일 초안 |
| 3 | **거절 이유 → 규칙화 → 과거 회귀시험** | `engine/policy.js` — `buildRuleCandidate` → `validateCandidate`(32개 메일함 전체에 적용해 전/후 비교) → 미탐 0 & 오탐 감소일 때만 `active`, 아니면 `blocked` + 차단 사유 |
| 4 | **Baseline 대비 실측 + 다회 반복** | `engine/baseline.js`(물음표·키워드) vs 에이전트. `scripts/benchmark.mjs` 7회 반복 → `reports/benchmark.json` → [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md) |
| 5 | **Trace + Replay 웹 UI + 표준 100점** | 9단계 trace 를 남기고 재생 화면에서 타임라인·스테이지로 재생. `agentic-repo-standard` lint 100.0 · run PASS |

---

## 판단 파이프라인 (9단계 · 상태 머신)

```
한 메일함 ─▶ 1 normalize_threads ─ 발신자·수신자·유형·메시지 정규화              [ingested → normalized]
           ─▶ 2 classify_kind     ─ 문의·제안·마감·후속 약속·뉴스레터·감사·자동 유형 분류
           ─▶ 3 extract_signals   ─ 직접 수신·질문·내 답장 끝·자동 회신·내 약속·마감 D-n·거절·단체 신호
           ─▶ 4 assess_priority   ─ 마감 D-n·내 후속 약속·직접 문의·제안 요청 → 긴급도 평가
           ─▶ 5 check_thread_state ─ 내 답장 끝·감사 종료·거절 종료·자동·참조·오래 묵음 확인
           ─▶ 6 match_runbook     ─ Q1–Q6(조용히) · W1–W4(답장 필요) · G1(판단 갈림)
           ─▶ 7 classify_thread   ─ Quiet(조용히 닫음) vs Alert(답장 필요) vs 판단 갈림
           ─▶ 8 apply_policy      ─ 학습 규칙으로 알림을 조용히 닫음으로
           ─▶ 9 escalate_hitl     ─ 남은 알림을 후속 메일 초안과 함께 사람 승인 요청  [policy_checked → alert_pending | closed]
```

- **상태 머신**: 스레드 하나가 `ingested → normalized → signalized → scored → triaged → policy_checked → alert_pending | closed` 로만 전이합니다. 표에 없는 전이는 `walkStates` 가 거부합니다. HITL 승인·거절 뒤에는 `alert_pending → approved | rejected`.
- **런북**: 조용히 닫음 — Q1 이미 답장 끝 · Q2 참조·공지·뉴스레터 · Q3 자동 회신·발송 실패 · Q4 단순 감사·확인 · Q5 거절 완료 스레드 · Q6 정보 공유. 답장 필요 — W1 직접 문의 · W2 제안·견적 · W3 내 후속 약속 · W4 마감·계약(5일 안). 판단 갈림 — G1(광고·협찬 제안 · 공유 질문 · 오래 묵은 문의 · 미분류).

---

## 실행·검증

```bash
npm test                                           # 단위 시험 55개 (node:test)
node scripts/benchmark.mjs --gate --no-write       # 벤치마크 게이트 6/6
node scripts/benchmark.mjs                         # 7회 반복 → reports/benchmark.json · .js
python3 scripts/verify_doc_sync.py --gate          # 문서 수치 ↔ 실측 대조
HOST=127.0.0.1 PORT=8787 node server/server.mjs    # 로컬 서버 + 정적 화면
python3 tests/e2e_ui.py --base http://127.0.0.1:8787 --shots docs/screenshots   # 화면 E2E 37검사
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py run --project . --out .verify
```

- 브라우저 화면은 GitHub Pages 정적 호스팅에서 서버 없이 돌아갑니다(외부 요청 0, iPhone Safari 호환, 판단·학습 기록은 `localStorage` 키 `quiet-proposal-state-v1`).
- 의존성 0 — Node 20+ 표준 라이브러리와 브라우저 표준 API 만 씁니다. 외부 LLM·네트워크 호출이 없습니다.
- 구조: `engine/{triage,policy,evaluate,baseline,text,lexicon}.js` · `data/scenarios.js` · `app/{app.js,styles.css}` · `index.html` · `server/server.mjs` · `tests/` · `scripts/` · `docs/`.
- 화면 파일: `index.html`, `app/app.js`, `app/styles.css`, `reports/benchmark.js`, `data/scenarios.js`, `engine/*.js` — 모두 상대 경로 ES 모듈.

## 라이선스

MIT — [LICENSE](LICENSE)
