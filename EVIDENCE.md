# EVIDENCE — 미회신 추적관 (quiet-proposal-agent) 3호

> 2026-12-25 실측 증빙. 모든 수치는 직접 돌려 얻은 값이며, 재현 명령을 함께 적는다.
> 저장소: https://github.com/changgi/quiet-proposal-agent · 라이브: https://changgi.github.io/quiet-proposal-agent/

## 1. 한눈에

| 확인 | 결과 | 근거 |
| --- | --- | --- |
| 벤치마크 (32개 메일함 · 스레드 128건 · 정답 미회신 26건 · 7회 반복) | Baseline F1 **0.298** → 에이전트 기본 **0.881** → 학습 규칙 후 **0.981** · 미탐 **0** | `BENCHMARK_REPORT.md` · `reports/benchmark.json` · `node scripts/benchmark.mjs --gate --no-write` |
| 거절 → 규칙 → 회귀시험 | 3건 중 2건 활성(R-1 광고·협찬 제안 오탐 7→4, R-2 공유 질문 4→1, 미탐 0) · 1건 차단(R-3 미탐 1) | `BENCHMARK_REPORT.md §4` · `tests/policy.test.mjs` |
| 단위 시험 | **55 / 55** 통과 | `npm test` |
| 화면 E2E (Chromium) | 로컬 **37 / 37** · 라이브 **37 / 37** | `python3 tests/e2e_ui.py --base …` · `docs/screenshots/e2e-results.json` · `e2e-results-live.json` |
| `agentic-repo-standard` lint | **PASS 100.0 / 100** (RS-1~RS-10 전부) | `python3 …/repo_standard.py lint --project .` |
| `agentic-repo-standard` run | **PASS** · 체크 7/7 · 기동 455ms (`ready_ms` 한도 1500) | `docs/verify-report.json` · `.verify/` |
| 문서-수치 대조 | **55 / 55** 통과 · 어긋남 0 | `python3 scripts/verify_doc_sync.py --gate` |
| AI 티 정적 스캔 (`slop_scan.py`) | 파일 11 · **fail 0 · warn 0 · info 0** (신호 0) | `python3 …/ui-craft-harness/scripts/slop_scan.py check --path .` |
| UI Craft 감사 (`audit_ui_craft.py`, 로컬 · 라이브) | **100.0 A+** · core 6/6 · extended 9/9 · release gate ok (failed 0 · warned 0) | 로컬 `--url http://127.0.0.1:8787/` · 라이브 `--url https://changgi.github.io/quiet-proposal-agent/` (`docs/ui-craft-live.json`) |
| GitHub Actions CI | **success** — run `51762879605` (커밋 `ee5677f`) | https://github.com/changgi/quiet-proposal-agent/actions/runs/51762879605 |
| GitHub Pages | **success** — pages build `51762875524` (`ee5677f`) · `51762614625` (`a286ff5`) · 라이브 `/` **200**, 13,225 B · `/app/app.js` 200 · `/reports/benchmark.js` 200 · og-cover 200 | https://changgi.github.io/quiet-proposal-agent/ |

## 2. 벤치마크 실측 (7회 반복 평균 · 시스템당 224회 실행)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (키워드·물음표) | 0.189 | 0.692 | 0.298 | 18 | 77 | 8 | 81.1% | 0.00 | 0.00 |
| 에이전트 · 기본 규칙 | 0.788 | 1.000 | 0.881 | 26 | 7 | 0 | 21.2% | 0.03 | 0.08 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.03** | **0.07** |

- 코퍼스 32개 메일함 · 스레드 128건 · 정답 미회신 26건: 직접 문의 5 · 제안·견적 5 · 내 후속 약속 5 · 마감·계약 5 · 조용히 닫을 메일함 6 · 판단 갈림 3 · 복합 3. 정답 미회신 = inquiry 7 · proposal 7 · followup 6 · deadline 6.
- 7회 반복에서 정밀도·재현율·F1 은 매번 같았다(결정적). 지연만 달라졌다: 학습 후 평균 0.060ms ± 0.183ms, 최소 0.03 · 최대 1.58 · 중앙 0.03 · p95 0.07. Baseline 평균 0.001ms ± 0.008ms.
- 학습 후 남은 오탐 1건 = N29 T2 “인테리어 브랜드 로고 문의” 오래 묵은 문의(판단 갈림).
- 게이트(`--gate`) 통과 기준 6개: 재현율 1 · 정밀도 ≥ 0.95 · Baseline F1 + 0.25 초과 · 기본 규칙 대비 학습 효과 · Baseline 에 미탐 존재 · 학습 2건 활성/1건 차단 — 6/6 PASS.

## 3. 거절 → 규칙 → 회귀시험 (화면에서 직접 확인한 흐름)

| # | 화면 시나리오 | 거절 사유 | 회귀시험 결과 | 판정 |
| ---: | --- | --- | --- | --- |
| 1 | N27 유튜브 협찬 제안 | 광고·협찬 제안은 알리지 않음 | 오탐 7 → 4 (−3) · 미탐 0 | R-1 활성화 |
| 2 | N28 공유 질문 (레퍼런스 방향) | 공유 질문은 알리지 않음 | 오탐 4 → 1 (−3) · 미탐 0 | R-2 활성화 |
| 3 | N16 계약서 서명본 마감 D-1 | 이 스레드만 넘어감 | 오탐 1 → 1 (변화 없음) · **미탐 1** | R-3 차단 |

E2E 가 실제 Chromium 으로 같은 흐름을 몰았다: N29 오래 묵은 문의 거절 → “규칙 활성화 · 오탐 1 → 0 · 미탐 0” 표시, 알림 0건, 카드에 “학습 규칙으로 조용히 R-4”; N16 계약서 서명본 마감 거절 → “규칙 차단 · 미탐 1건 — 규칙 차단” 표시와 놓친 스레드(N16 · 계약서 서명본 회신 마감 D-1) 목록.

## 4. 화면 증빙 (docs/screenshots/)

| 파일 | 무엇을 보여 주나 |
| --- | --- |
| `01-triage-desktop.png` | 선별 첫 화면(1440px) — 기본 N30 자동 선별: 스레드 4 · 답장 필요 2 · 조용히 닫음 2, 스레드 카드의 메시지 말풍선·판정 칩과 알림 카드의 후속 메일 초안 |
| `02-hitl-approved.png` | N30 직접 문의를 “타당 · 후속 발송 승인”으로 승인 → 승인한 후속 메일 목록으로 이동, 초안 유지 |
| `03-reject-reasons.png` | N29 오래 묵은 문의 알림의 거절 사유 선택 상자(4가지 사유 + 메모) |
| `04-rule-activated.png` | N29 거절 → 회귀시험 통과(오탐 1 → 0 · 미탐 0) → R-4 활성화, 카드가 학습 규칙으로 내려가고 알림 0건(“조용한 메일함”) |
| `05-rule-blocked.png` | N16 계약서 마감 거절 → 미탐 1건으로 규칙 차단, 차단 사유 표시 |
| `06-replay.png` | 재생 화면 — N30 9단계 타임라인(match_runbook 단계 선택)과 단계 데이터 |
| `07-rules.png` | 규칙 화면 — 활성 R-1·R-2·R-4, 차단 R-3·R-5, 스크립트 학습 기록 3건, 결정 기록 |
| `08-benchmark.png` | 벤치마크 화면 — 3시스템 비교표, F1 막대, 코퍼스 구성, 7회 반복, 메일함별 FP/FN, 학습 표 |
| `09-how.png` | 작동 방식 — 5대 필승 구조 · 9단계 상태 머신 파이프라인 · 한계 |
| `10-triage-390.png` | 390px 좁은 화면 — 가로 넘침 0 |
| `og-cover.png` | 1200×630 공유 카드(og:image) |
| `e2e-results.json` · `e2e-results-live.json` | 로컬·라이브 E2E 원시 결과 |

## 5. 저장소 · 커밋 · 배포

- 저장소: https://github.com/changgi/quiet-proposal-agent (public, MIT)
- 커밋: `a286ff5` v1.0.0 (47파일) → `ee5677f` Add CI workflow for testing and health checks (GitHub 웹 편집기로 추가된 워크플로) → `4889602` 실측 증빙 통합 (이 문서·라이브 E2E·UI 감사 결과) → 최종 커밋은 증빙 문서만 갱신
- CI: `.github/workflows/ci.yml` — 구문 검사 → `npm test`(55) → `node scripts/benchmark.mjs --gate --no-write` → `python3 scripts/verify_doc_sync.py --gate` → 서버 `/api/health`·`/`·`/app/app.js` 200·`/api/scenarios`. run `51762879605` (`ee5677f`) **success** · `51763100717` (`4889602`) **success**.
- Pages: `main` / `/ (root)` (Deploy from a branch) — pages build `51763099595` (`4889602`) · `51762875524` (`ee5677f`) · `51762614625` (`a286ff5`) **success** 후 라이브 200(13,225 B). 라이브 E2E 37/37 통과(같은 Chromium, GitHub Pages 대상).
- `agentic-repo-standard` 구성: `docs/PRODUCT.md` · `DESIGN.md` · `docs/SECURITY.md` · `.claude/skills/verify/SKILL.md` + `verify.recipe.json` · `docs/WEEKLY_MAINTENANCE.md` · `AGENTS.md` 절. lint 10/10 게이트 100.0, run 7/7 체크 PASS(기동 455ms, `ci_p90_minutes` 는 못 잼 N/A).

## 6. Google Drive 백업

- `peacle`(폴더 `17Bdq5_KlIoiXu69X8JAibyOWtTWMZ8dL`) 아래 `2026_타산지석3호_quiet-proposal-agent_20261225` 폴더(폴더 `1awxkC7ioB3ss3ryZ37P419XAF4O-6y0f`, https://drive.google.com/drive/folders/1awxkC7ioB3ss3ryZ37P419XAF4O-6y0f).
- 업로드: `quiet-proposal-agent_20261225.zip`(저장소 원문 51파일 + 스크린샷 + 실측), `BENCHMARK_REPORT.md`, `EVIDENCE.md`, `README.md`, `benchmark.json`, 대표 스크린샷 7장(01·02·04·05·06·08·og-cover).

## 7. 확인하지 못한 것 · 경계

- `ci_p90_minutes` 예산은 `run` 이 직접 재지 못해 N/A 로 남겼다.
- 화면 E2E 는 레시피의 필수 체크가 아니다(Chromium 이 없는 CI 에서도 레시피가 통과해야 하므로). 로컬에서 따로 돌려 37/37 확인.
- 에이전트는 결정적 규칙 기반이라 구조화 신호(수신자·유형·내 답장·약속·마감·단체)에 없는 의미 판단(문장 속 숨은 요청 등)은 잡지 못한다. 런북 밖 신호는 “판단 갈림” 알림으로 사람에게 올림.
- GitHub App 권한 제한으로 저장소 생성·Pages 활성화·워크플로 파일 추가는 메인 에이전트의 브라우저 작업으로 처리된다(저장소 생성 403 · Pages API 403 · workflow push 거부 확인).
- 아직 하지 않은 것: 다른 타산지석 4~10호 프로젝트(각각 별도 핸드오프).
