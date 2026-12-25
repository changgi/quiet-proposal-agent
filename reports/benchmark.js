export const BENCHMARK = {
  "generatedAt": "2026-12-25T09:17:36.267Z",
  "corpus": {
    "scenarios": 32,
    "mustReply": 26,
    "threads": 128,
    "quietThreads": 95,
    "grayAlerts": 7,
    "byCategory": {
      "inquiry": 5,
      "proposal": 5,
      "followup": 5,
      "deadline": 5,
      "quiet": 6,
      "gray": 3,
      "mixed": 3
    },
    "byKind": {
      "inquiry": 24,
      "newsletter": 20,
      "auto": 11,
      "thanks": 14,
      "notice": 10,
      "info": 12,
      "bounce": 6,
      "declined": 6,
      "proposal": 7,
      "followup": 6,
      "deadline": 6,
      "promo": 3,
      "group": 3
    }
  },
  "repeat": 7,
  "systems": {
    "baseline": {
      "name": "baseline",
      "runs": 7,
      "scenarios": 32,
      "mustReply": 26,
      "tp": 18,
      "fp": 77,
      "fn": 8,
      "precision": 0.189,
      "recall": 0.692,
      "f1": 0.298,
      "falseAlarmRate": 0.811,
      "falseAlarmPerScenario": 2.406,
      "scenariosWithFalseAlarm": 32,
      "latencyMs": {
        "n": 224,
        "mean": 0.001,
        "sd": 0.008,
        "min": 0,
        "median": 0,
        "p95": 0,
        "max": 0.11
      },
      "precisionRange": [
        0.189,
        0.189
      ],
      "recallRange": [
        0.692,
        0.692
      ],
      "f1Range": [
        0.298,
        0.298
      ],
      "perRun": [
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0.005
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 77,
          "fn": 8,
          "precision": 0.189,
          "recall": 0.692,
          "f1": 0.298,
          "meanLatencyMs": 0
        }
      ],
      "perScenario": [
        {
          "id": "N01",
          "title": "목요일 09:40 — 로고 시안 2차 일정 문의 + 부재중 자동 회신",
          "category": "inquiry",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "이번 주 디자인 트렌드 7선 — 구독자 안내 이번 주 눈여겨볼 브랜딩 사례 7선을 정리했습니다. 궁금한 점은 회신으로 알려 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "부재중 자동 회신: 로고 시안 문의 현재 해외 출장 중입니다. 급한 문의는 회신 주시면 복귀 후 답변드리겠습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N02",
          "title": "금요일 10:15 — 홈페이지 유지보수 견적 문의 + 감사 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 브랜드 로고 전달 감사합니다 요청하신 파일 잘 받았습니다. 감사합니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "12월 정산 일정 공지 12월 정산 일정을 아래와 같이 공지드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "공유: 2027 브랜딩 트렌드 리포트 참고하시라고 올해 브랜딩 트렌드 리포트를 공유드립니다. 회신 없이 읽어만 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N03",
          "title": "월요일 08:52 — 납품 파일 포맷 확인 부탁 + 반송 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "발송 실패: 수신자 주소 오류 — 요청 메일 반송 수신자 주소로 전달되지 못했습니다. 주소를 확인해 다시 요청해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "무료 웨비나 안내 — 브랜딩 포트폴리오 이번 주 무료 웨비나 신청을 받고 있습니다. 참여를 원하시면 회신 바랍니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N04",
          "title": "목요일 14:20 — 촬영 일정 변경 가능 여부 + 거절 완료 스레드",
          "category": "inquiry",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 연간 브랜딩 캠페인 협업 제안 알겠습니다. 기회가 되면 다시 연락드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "수신 확인: 메일이 정상 접수되었습니다 보내주신 메일이 정상 접수되었습니다. 별도 답변은 드리지 않습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N05",
          "title": "화요일 11:05 — 세금계산서 발행 정보 확인 + 뉴스레터",
          "category": "inquiry",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "신년호 예고 — 2027 컬러 트렌드 2027년 컬러 트렌드를 미리 만나보세요. 구독 문의는 회신으로 받습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "공유: 2026 디자인 어워드 수상작 모음 올해 수상작 모음집을 공유드립니다. 참고용으로만 봐 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N06",
          "title": "월요일 10:30 — 브랜드 가이드북 제작 협업 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 굿즈 시안 감사합니다 시안 보내주셔서 감사합니다. 수정 요청은 정리해서 다시 드릴게요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "에이전시 협업 계약서 체크리스트 협업 계약서 작성 시 확인할 항목을 정리했습니다. 도움이 되셨다면 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "1월 프로젝트 일정 공유 1월 프로젝트 일정을 공유드립니다. 확인 부탁드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N07",
          "title": "수요일 15:10 — 팝업스토어 키비주얼 견적 요청",
          "category": "proposal",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "자동 회신: 팝업 견적 문의가 접수되었습니다 문의가 접수되었습니다. 영업일 기준 2일 안에 답변드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "공유: 프리랜서 계약 세금 가이드 프리랜서 계약 시 알아두면 좋은 세금 가이드를 공유드립니다. 참고해 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N08",
          "title": "금요일 09:20 — 웨비나 키노트 협업 제안 (예산 300만 원)",
          "category": "proposal",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "이번 주 인기 글 — 웨비나 슬라이드 디자인 웨비나 슬라이드 디자인 사례를 정리했습니다. 궁금한 점은 회신 바랍니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "발송 실패: 요청하신 주소로 전달되지 않음 수신자 주소가 존재하지 않아 요청 메일이 반송되었습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N09",
          "title": "화요일 13:45 — 출판사 표지 디자인 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 신제품 런칭 영상 협업 제안 알겠습니다. 다음 기회에 다시 제안드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "프로젝트 정산 안내 이번 달 정산 일정을 안내드립니다. 확인 부탁드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N10",
          "title": "목요일 16:05 — 스타트업 브랜딩 패키지 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "공유: 브랜딩 포트폴리오 정리 팁 포트폴리오 정리 팁을 공유드립니다. 참고만 해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "이번 주 협업 제안 템플릿 제안서 템플릿을 공유합니다. 필요하시면 회신 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N11",
          "title": "월요일 17:30 — 금요일까지 수정본 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "포트폴리오 피드백 이벤트 포트폴리오 피드백 신청을 받습니다. 참여를 원하시면 회신 바랍니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "부재중 자동 회신: 견적 문의 부재중입니다. 문의는 회신 주시면 확인 후 답변드립니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "followup",
              "note": "내 후속 약속 — 로고 시안 수정본"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N12",
          "title": "화요일 18:10 — 내일 오전까지 견적서 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "공유: 2026 프리랜서 요금 가이드 프리랜서 요금 가이드를 공유드립니다. 참고해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "1월 일정 공지 1월 일정 공지를 드립니다. 확인 부탁드립니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "followup",
              "note": "내 후속 약속 — 팝업 견적서"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N13",
          "title": "수요일 19:00 — 다음 주 월요일까지 일정표를 공유드리겠다고 한 약속",
          "category": "followup",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "웨비나 기획 체크리스트 배포 웨비나 기획 체크리스트를 배포합니다. 필요하시면 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "발송 실패: 수신자 주소 오류 — 요청 반송 수신자 주소를 찾을 수 없어 요청 메일이 반송되었습니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "followup",
              "note": "내 후속 약속 — 웨비나 일정표"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N14",
          "title": "목요일 20:15 — 파일 정리되는 대로 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 0,
          "fp": 3,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 로고 리뉴얼 견적 제안 네, 알겠습니다. 다음 기회에 제안드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "Re: 견적서 감사합니다 빠른 견적 감사합니다. 내부 검토 후 다시 연락드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "자동 회신: 표지 문의 접수 문의 접수되었습니다. 영업일 기준 2일 내 답변드립니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "followup",
              "note": "내 후속 약속 — 표지 원고 파일"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N15",
          "title": "금요일 21:05 — 이번 주 수요일까지 포트폴리오 PDF 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "후보자 일정 공지 후보자 일정을 공지드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "포트폴리오 PDF 템플릿 무료 배포 포트폴리오 PDF 템플릿을 무료로 배포합니다. 신청은 회신으로 받습니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "followup",
              "note": "내 후속 약속 — 포트폴리오 PDF"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N16",
          "title": "월요일 09:05 — 계약서 서명본 회신 마감 D-1",
          "category": "deadline",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "계약서 검토 체크리스트 프리랜서 계약서 검토 체크리스트를 정리했습니다. 질문은 회신으로 받습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "부재중 자동 회신: 계약 문의 부재중입니다. 계약 문의는 회신 주시면 확인 후 답변드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N17",
          "title": "화요일 10:40 — 전시 인쇄 발주 마감 D-2",
          "category": "deadline",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 웨비나 자료 감사합니다 자료 잘 받았습니다. 요청하신 일정표도 확인했습니다. 감사합니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "공유: 전시 인쇄물 체크리스트 전시 인쇄물 제작 체크리스트를 공유드립니다. 참고해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "전시 일정 공지 전시 준비 일정을 공지드립니다. 확인 부탁드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N18",
          "title": "수요일 11:20 — 원고 마감 D-3",
          "category": "deadline",
          "tp": 1,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "출판 표지 트렌드 — 1월호 1월 표지 트렌드를 정리했습니다. 의견은 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "발송 실패: 인쇄소 주소 오류 — 요청 반송 수신자 주소 오류로 요청 메일이 반송되었습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N19",
          "title": "목요일 09:50 — 청구서 발행 마감 D-1 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "자동 회신: 예산 집행 문의 접수 문의가 접수되었습니다. 담당자 복귀 후 답변드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "연말 정산 직전 체크할 것들 프리랜서 연말 정산 체크리스트입니다. 궁금한 점은 회신으로 받습니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "deadline",
              "note": "마감 D-1 — 청구서 발행"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N20",
          "title": "금요일 12:00 — 계약 갱신 회신 기한 D-2 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 0,
          "fp": 2,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "공유: 유지보수 계약 샘플 유지보수 계약 샘플을 공유드립니다. 참고해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "Re: 홈페이지 리뉴얼 제안 알겠습니다. 연락 주시면 다시 제안드리겠습니다."
            }
          ],
          "misses": [
            {
              "thread": "T1",
              "type": "deadline",
              "note": "마감 D-2 — 계약 갱신"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N21",
          "title": "월요일 08:30 — 뉴스레터와 자동 회신만 온 아침",
          "category": "quiet",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "월요일 브랜드 인사이트 이번 주 브랜드 인사이트입니다. 구독 문의는 회신으로 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "자동 회신: 슬랙 문의 접수 문의 접수되었습니다. 확인 후 답변드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N22",
          "title": "화요일 09:10 — 참조 공지와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "디자이너를 위한 계약 팁 계약 팁을 정리했습니다. 필요하시면 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "월간 매출 공지 월간 매출 현황을 공유드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "공유: 2027 달력 템플릿 2027 달력 템플릿을 공유드립니다. 참고해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "Re: 앱 아이콘 제안 알겠습니다. 다음에 제안드리겠습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N23",
          "title": "수요일 07:55 — 자동 회신·반송·뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "부재중 자동 회신: 홈페이지 문의 부재중입니다. 문의는 회신 주시면 답변드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "발송 실패: 수신자 주소 오류 — 요청 반송 수신자 주소 오류로 요청 메일이 반송되었습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "수요일 툴 소식 이번 주 툴 소식입니다. 구독 문의는 회신 바랍니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N24",
          "title": "목요일 11:30 — 이미 답장한 스레드와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "프로젝트 회고 공지 프로젝트 회고 일정을 공지드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "공유: 포트폴리오 사례집 포트폴리오 사례집을 공유드립니다. 참고해 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "포트폴리오 리뷰 이벤트 포트폴리오 리뷰 신청을 받습니다. 신청은 회신으로 받습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N25",
          "title": "금요일 13:15 — 감사 인사와 거절 완료",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "Re: 납품 파일 최종 확인 감사합니다 최종 확인했습니다. 요청하신 사항 모두 반영되었습니다. 감사합니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "Re: 브랜딩 패키지 제안 알겠습니다. 기회가 되면 다시 제안드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "자동 회신: 견적 문의 접수 견적 문의가 접수되었습니다. 답변드리겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "금요일 링크 모음 이번 주 링크 모음입니다. 구독 관련 회신은 받습니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N26",
          "title": "토요일 10:00 — 반송·참조·이미 답장",
          "category": "quiet",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "발송 실패: 수신자 주소 오류 — 답변 반송 수신자 주소 오류로 답변 메일이 반송되었습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "토요일 긴급 공지 긴급 공지를 드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "공유: 겨울 디자인 레퍼런스 겨울 디자인 레퍼런스를 공유드립니다. 참고해 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N27",
          "title": "월요일 14:30 — 광고·협찬 제안 2건",
          "category": "gray",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "유튜브 협찬 제안 — 루미나 신제품 루미나 신제품 협찬 제안드립니다. 채널에 노출해 주시면 고료를 지급하겠습니다. 검토 가능하실까요?"
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "제휴 광고 제안 — 링크 삽입 블로그 본문에 제휴 링크 삽입 광고 제안드립니다. 조건이 괜찮으시면 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "협찬 제안 대처법 협찬 제안을 거르는 방법을 정리했습니다. 궁금한 점은 회신 바랍니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N28",
          "title": "화요일 15:40 — 여러 명에게 뿌린 공유 질문 2건",
          "category": "gray",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "공유: 신규 프로젝트 레퍼런스 방향 질문 신규 프로젝트 레퍼런스 방향을 잡고 있는데, 다들 어떤 스타일이 좋을까요? 의견 있으면 회신 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "공유: 워크숍 날짜 의견 질문 워크숍 날짜는 언제가 좋을까요? 각자 가능한 날 알려 주시면 정리하겠습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "자동 회신: 레퍼런스 문의 접수 문의 접수되었습니다. 담당자 확인 후 답변드립니다."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N29",
          "title": "수요일 16:10 — 공유 질문 1건 + 오래 묵은 문의 1건",
          "category": "gray",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T1",
              "text": "공유: 클라이언트 피드백 정리 방향 질문 클라이언트 피드백을 어떤 형식으로 정리하면 좋을까요? 의견 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T2",
              "text": "인테리어 브랜드 로고 문의 안녕하세요. 인테리어 브랜드 로고 작업을 문의드립니다. 일정과 비용을 알려 주실 수 있을까요? 급하지는 않습니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "피드백 정리 템플릿 클라이언트 피드백 정리 템플릿을 공유합니다. 필요하시면 회신 주세요."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "공유: 1월 무료 강의 목록 1월 무료 강의 목록을 공유드립니다. 참고해 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N30",
          "title": "목요일 09:00 — 직접 문의 + 내 후속 약속 + 조용히 닫을 2건",
          "category": "mixed",
          "tp": 1,
          "fp": 1,
          "fn": 1,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "1월 브랜딩 캘린더 배포 1월 브랜딩 캘린더를 배포합니다. 구독 문의는 회신으로 받습니다."
            }
          ],
          "misses": [
            {
              "thread": "T2",
              "type": "followup",
              "note": "내 후속 약속 — 가이드북 목차 초안"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "N31",
          "title": "금요일 10:30 — 마감 임박 + 제안 + 광고 제안",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "인스타그램 협찬 제안 — 비타핏 신제품 인스타그램 협찬 제안드립니다. 게시물 1건당 고료를 지급하겠습니다. 조건 확인 부탁드립니다. 괜찮으실까요?"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "N32",
          "title": "토요일 11:00 — 직접 문의 + 제안 + 참조·정보",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T3",
              "text": "연말 일정 공지 연말 일정을 공지드립니다. 확인 부탁드립니다."
            },
            {
              "type": "any",
              "grayClass": null,
              "threadId": "T4",
              "text": "공유: 2027 디자인 트렌드 자료 2027 디자인 트렌드 자료를 공유드립니다. 참고해 주세요."
            }
          ],
          "misses": [],
          "latencyMs": 0
        }
      ]
    },
    "agentBase": {
      "name": "agent-base",
      "runs": 7,
      "scenarios": 32,
      "mustReply": 26,
      "tp": 26,
      "fp": 7,
      "fn": 0,
      "precision": 0.788,
      "recall": 1,
      "f1": 0.881,
      "falseAlarmRate": 0.212,
      "falseAlarmPerScenario": 0.219,
      "scenariosWithFalseAlarm": 4,
      "latencyMs": {
        "n": 224,
        "mean": 0.07,
        "sd": 0.279,
        "min": 0.03,
        "median": 0.03,
        "p95": 0.08,
        "max": 3.47
      },
      "precisionRange": [
        0.788,
        0.788
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.881,
        0.881
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.04
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.086
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.037
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.056
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.035
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.198
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.038
        }
      ],
      "perScenario": [
        {
          "id": "N01",
          "title": "목요일 09:40 — 로고 시안 2차 일정 문의 + 부재중 자동 회신",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.18
        },
        {
          "id": "N02",
          "title": "금요일 10:15 — 홈페이지 유지보수 견적 문의 + 감사 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "N03",
          "title": "월요일 08:52 — 납품 파일 포맷 확인 부탁 + 반송 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N04",
          "title": "목요일 14:20 — 촬영 일정 변경 가능 여부 + 거절 완료 스레드",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N05",
          "title": "화요일 11:05 — 세금계산서 발행 정보 확인 + 뉴스레터",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N06",
          "title": "월요일 10:30 — 브랜드 가이드북 제작 협업 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N07",
          "title": "수요일 15:10 — 팝업스토어 키비주얼 견적 요청",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N08",
          "title": "금요일 09:20 — 웨비나 키노트 협업 제안 (예산 300만 원)",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N09",
          "title": "화요일 13:45 — 출판사 표지 디자인 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N10",
          "title": "목요일 16:05 — 스타트업 브랜딩 패키지 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N11",
          "title": "월요일 17:30 — 금요일까지 수정본 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N12",
          "title": "화요일 18:10 — 내일 오전까지 견적서 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N13",
          "title": "수요일 19:00 — 다음 주 월요일까지 일정표를 공유드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N14",
          "title": "목요일 20:15 — 파일 정리되는 대로 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N15",
          "title": "금요일 21:05 — 이번 주 수요일까지 포트폴리오 PDF 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N16",
          "title": "월요일 09:05 — 계약서 서명본 회신 마감 D-1",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N17",
          "title": "화요일 10:40 — 전시 인쇄 발주 마감 D-2",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N18",
          "title": "수요일 11:20 — 원고 마감 D-3",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N19",
          "title": "목요일 09:50 — 청구서 발행 마감 D-1 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N20",
          "title": "금요일 12:00 — 계약 갱신 회신 기한 D-2 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N21",
          "title": "월요일 08:30 — 뉴스레터와 자동 회신만 온 아침",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N22",
          "title": "화요일 09:10 — 참조 공지와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N23",
          "title": "수요일 07:55 — 자동 회신·반송·뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N24",
          "title": "목요일 11:30 — 이미 답장한 스레드와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N25",
          "title": "금요일 13:15 — 감사 인사와 거절 완료",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.1
        },
        {
          "id": "N26",
          "title": "토요일 10:00 — 반송·참조·이미 답장",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N27",
          "title": "월요일 14:30 — 광고·협찬 제안 2건",
          "category": "gray",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "promo_offer",
              "threadId": "T1",
              "text": "유튜브 협찬 제안 — 루미나 신제품 뷰티브랜드 루미나 마케팅 <collab@lumina.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 사람이 정합니다."
            },
            {
              "type": "gray",
              "grayClass": "promo_offer",
              "threadId": "T2",
              "text": "제휴 광고 제안 — 링크 삽입 앱테크 스타트업 포켓몬니 <partner@pocket.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 사람이 정합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N28",
          "title": "화요일 15:40 — 여러 명에게 뿌린 공유 질문 2건",
          "category": "gray",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "group_question",
              "threadId": "T1",
              "text": "공유: 신규 프로젝트 레퍼런스 방향 질문 스튜디오온 강지수 <jisoo@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 사람이 정합니다."
            },
            {
              "type": "gray",
              "grayClass": "group_question",
              "threadId": "T2",
              "text": "공유: 워크숍 날짜 의견 질문 스튜디오온 운영팀 <ops@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 사람이 정합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N29",
          "title": "수요일 16:10 — 공유 질문 1건 + 오래 묵은 문의 1건",
          "category": "gray",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "group_question",
              "threadId": "T1",
              "text": "공유: 클라이언트 피드백 정리 방향 질문 스튜디오온 강지수 <jisoo@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 사람이 정합니다."
            },
            {
              "type": "gray",
              "grayClass": "stale_inquiry",
              "threadId": "T2",
              "text": "인테리어 브랜드 로고 문의 미니멀리빙 박소민 <somin@minimalliving.kr> 오래 묵은 문의 — 받은 지 오래된 문의 — 지금 답장할지 사람이 정합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "N30",
          "title": "목요일 09:00 — 직접 문의 + 내 후속 약속 + 조용히 닫을 2건",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N31",
          "title": "금요일 10:30 — 마감 임박 + 제안 + 광고 제안",
          "category": "mixed",
          "tp": 2,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "promo_offer",
              "threadId": "T3",
              "text": "인스타그램 협찬 제안 — 비타핏 신제품 헬스브랜드 비타핏 <collab@vitafit.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 사람이 정합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N32",
          "title": "토요일 11:00 — 직접 문의 + 제안 + 참조·정보",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        }
      ]
    },
    "agentLearned": {
      "name": "agent-learned",
      "runs": 7,
      "scenarios": 32,
      "mustReply": 26,
      "tp": 26,
      "fp": 1,
      "fn": 0,
      "precision": 0.963,
      "recall": 1,
      "f1": 0.981,
      "falseAlarmRate": 0.037,
      "falseAlarmPerScenario": 0.031,
      "scenariosWithFalseAlarm": 1,
      "latencyMs": {
        "n": 224,
        "mean": 0.06,
        "sd": 0.183,
        "min": 0.03,
        "median": 0.03,
        "p95": 0.07,
        "max": 1.58
      },
      "precisionRange": [
        0.963,
        0.963
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.981,
        0.981
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.089
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.03
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.08
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.037
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.037
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.111
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.037
        }
      ],
      "perScenario": [
        {
          "id": "N01",
          "title": "목요일 09:40 — 로고 시안 2차 일정 문의 + 부재중 자동 회신",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N02",
          "title": "금요일 10:15 — 홈페이지 유지보수 견적 문의 + 감사 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "N03",
          "title": "월요일 08:52 — 납품 파일 포맷 확인 부탁 + 반송 메일",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.07
        },
        {
          "id": "N04",
          "title": "목요일 14:20 — 촬영 일정 변경 가능 여부 + 거절 완료 스레드",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N05",
          "title": "화요일 11:05 — 세금계산서 발행 정보 확인 + 뉴스레터",
          "category": "inquiry",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N06",
          "title": "월요일 10:30 — 브랜드 가이드북 제작 협업 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N07",
          "title": "수요일 15:10 — 팝업스토어 키비주얼 견적 요청",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N08",
          "title": "금요일 09:20 — 웨비나 키노트 협업 제안 (예산 300만 원)",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N09",
          "title": "화요일 13:45 — 출판사 표지 디자인 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N10",
          "title": "목요일 16:05 — 스타트업 브랜딩 패키지 제안",
          "category": "proposal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N11",
          "title": "월요일 17:30 — 금요일까지 수정본 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N12",
          "title": "화요일 18:10 — 내일 오전까지 견적서 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N13",
          "title": "수요일 19:00 — 다음 주 월요일까지 일정표를 공유드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N14",
          "title": "목요일 20:15 — 파일 정리되는 대로 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N15",
          "title": "금요일 21:05 — 이번 주 수요일까지 포트폴리오 PDF 보내드리겠다고 한 약속",
          "category": "followup",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N16",
          "title": "월요일 09:05 — 계약서 서명본 회신 마감 D-1",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N17",
          "title": "화요일 10:40 — 전시 인쇄 발주 마감 D-2",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N18",
          "title": "수요일 11:20 — 원고 마감 D-3",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N19",
          "title": "목요일 09:50 — 청구서 발행 마감 D-1 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N20",
          "title": "금요일 12:00 — 계약 갱신 회신 기한 D-2 (물음표 없는 안내)",
          "category": "deadline",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.17
        },
        {
          "id": "N21",
          "title": "월요일 08:30 — 뉴스레터와 자동 회신만 온 아침",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "N22",
          "title": "화요일 09:10 — 참조 공지와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N23",
          "title": "수요일 07:55 — 자동 회신·반송·뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N24",
          "title": "목요일 11:30 — 이미 답장한 스레드와 뉴스레터",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N25",
          "title": "금요일 13:15 — 감사 인사와 거절 완료",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N26",
          "title": "토요일 10:00 — 반송·참조·이미 답장",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N27",
          "title": "월요일 14:30 — 광고·협찬 제안 2건",
          "category": "gray",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N28",
          "title": "화요일 15:40 — 여러 명에게 뿌린 공유 질문 2건",
          "category": "gray",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.04
        },
        {
          "id": "N29",
          "title": "수요일 16:10 — 공유 질문 1건 + 오래 묵은 문의 1건",
          "category": "gray",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "stale_inquiry",
              "threadId": "T2",
              "text": "인테리어 브랜드 로고 문의 미니멀리빙 박소민 <somin@minimalliving.kr> 오래 묵은 문의 — 받은 지 오래된 문의 — 지금 답장할지 사람이 정합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N30",
          "title": "목요일 09:00 — 직접 문의 + 내 후속 약속 + 조용히 닫을 2건",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N31",
          "title": "금요일 10:30 — 마감 임박 + 제안 + 광고 제안",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        },
        {
          "id": "N32",
          "title": "토요일 11:00 — 직접 문의 + 제안 + 참조·정보",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.03
        }
      ]
    }
  },
  "learning": {
    "episodes": [
      {
        "scenarioId": "N27",
        "threadId": "T1",
        "reasonCode": "promo_ok",
        "why": "유튜브 협찬 제안은 답장할 일이 아닙니다 — 거절 사유가 \"광고·협찬 제안\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 3건 감소 · 미탐 0건",
        "ruleId": "R-1",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 7,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 4,
          "fnAfter": 0,
          "fpReduced": 3,
          "fpFixed": [
            {
              "scenarioId": "N27",
              "type": "gray",
              "grayClass": "promo_offer",
              "text": "유튜브 협찬 제안 — 루미나 신제품 뷰티브랜드 루미나 마케팅 <collab@lumina.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 "
            },
            {
              "scenarioId": "N27",
              "type": "gray",
              "grayClass": "promo_offer",
              "text": "제휴 광고 제안 — 링크 삽입 앱테크 스타트업 포켓몬니 <partner@pocket.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 사람"
            },
            {
              "scenarioId": "N31",
              "type": "gray",
              "grayClass": "promo_offer",
              "text": "인스타그램 협찬 제안 — 비타핏 신제품 헬스브랜드 비타핏 <collab@vitafit.kr> 광고·협찬 제안 — 광고·협찬·제휴 문의 — 답장할 가치가 있는지 사"
            }
          ],
          "missList": [],
          "reason": "오탐 3건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "N28",
        "threadId": "T1",
        "reasonCode": "group_ok",
        "why": "여러 명에게 함께 뿌린 레퍼런스 질문은 내가 답할 차례가 아닙니다 — \"공유 질문\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 3건 감소 · 미탐 0건",
        "ruleId": "R-2",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 4,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 1,
          "fnAfter": 0,
          "fpReduced": 3,
          "fpFixed": [
            {
              "scenarioId": "N28",
              "type": "gray",
              "grayClass": "group_question",
              "text": "공유: 신규 프로젝트 레퍼런스 방향 질문 스튜디오온 강지수 <jisoo@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 "
            },
            {
              "scenarioId": "N28",
              "type": "gray",
              "grayClass": "group_question",
              "text": "공유: 워크숍 날짜 의견 질문 스튜디오온 운영팀 <ops@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 사람이 정합니다"
            },
            {
              "scenarioId": "N29",
              "type": "gray",
              "grayClass": "group_question",
              "text": "공유: 클라이언트 피드백 정리 방향 질문 스튜디오온 강지수 <jisoo@studioon.kr> 공유 질문 — 여러 명에게 함께 뿌린 질문 — 내가 답할 차례인지 "
            }
          ],
          "missList": [],
          "reason": "오탐 3건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "N16",
        "threadId": "T1",
        "reasonCode": "this_only",
        "why": "계약서 서명본 마감(D-1) 스레드를 넘기면 그 스레드를 놓치게 되어(미탐 1건) 규칙이 차단됩니다.",
        "accepted": false,
        "message": "미탐 1건 발생 — 규칙 차단",
        "ruleId": "R-3",
        "validation": {
          "passed": false,
          "misses": 1,
          "tpBefore": 26,
          "fpBefore": 1,
          "fnBefore": 0,
          "tpAfter": 25,
          "fpAfter": 1,
          "fnAfter": 1,
          "fpReduced": 0,
          "fpFixed": [],
          "missList": [
            {
              "scenarioId": "N16",
              "title": "월요일 09:05 — 계약서 서명본 회신 마감 D-1",
              "thread": "T1",
              "type": "deadline",
              "note": "마감 D-1 — 계약서 서명본",
              "match": ""
            }
          ],
          "reason": "미탐 1건 발생 — 규칙 차단",
          "cases": 32
        }
      }
    ],
    "activeRules": [
      {
        "id": "R-1",
        "reasonCode": "promo_ok",
        "reasonText": "광고·협찬 제안은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "promo_offer"
        }
      },
      {
        "id": "R-2",
        "reasonCode": "group_ok",
        "reasonText": "공유 질문은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "group_question"
        }
      }
    ]
  }
};
