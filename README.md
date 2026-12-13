# Factory Kiosk — 협력업체 납품 키오스크

> 협력업체 납품 담당자가 공장 입구의 키오스크에서 **발주(PO)를 조회하고 납품 라벨을 바로 출력**하는 터치스크린 앱
> Next.js(App Router) 웹앱을 Electron으로 감싸 Windows 키오스크 PC에 설치형으로 배포

| 항목 | 내용 |
|---|---|
| 기간 | 2024.10 ~ 2025 (이후 유지보수) |
| 역할 | 화면·인터랙션 개발, 모달·공통 컴포넌트, 애니메이션, 라벨 출력 흐름 (팀 개발) |
| 기술 | Next.js 15, React, TypeScript, Tailwind CSS, Electron, MariaDB, JWT(jose) |

> 실제 운영되던 프로젝트에서 고객사 로고·명칭, 배포 설정을 제거하고 현재 코드만 정리한 공개용 버전입니다.

---

<p align="center"><img src="docs/idle.png" width="320" alt="대기 화면"></p>

## 화면 흐름

```
대기 화면 (터치) ─▶ 로그인 ─▶ 발주(PO) 목록 ─▶ PO 상세(품목) ─▶ 라벨 미리보기 ─▶ 라벨 출력
      ▲                                                                        │
      └──────────── 일정 시간 입력이 없으면 자동 로그아웃 ◀────────────────────┘
```

- **QR 스캔으로 바로 진입**: 하단 스캐너로 QR을 찍으면 해당 납품 목록이 표시됩니다.
- **라벨 출력**: 품목별 라벨(QR 포함)을 HTML로 그려 Electron에서 라벨 프린터로 바로 인쇄합니다.
- **키오스크 전용 UX**: 자동 로그아웃 타이머, 스와이프 방지, 큰 터치 영역, 카드형 목록과 애니메이션

## 구조

```
electron/
├── main.ts                     # 메인 프로세스: 전체 화면 키오스크 창, IPC
├── preload.ts                  # 렌더러에 프린터 API만 노출
└── services/LabelPrinterService.ts   # 라벨 프린터 탐색 · HTML 인쇄
src/
├── middleware.ts               # JWT 쿠키 검증, 비로그인 시 대기 화면으로 이동
├── app/
│   ├── api/auth/               # 로그인 · 로그아웃 · 토큰 갱신
│   ├── api/protected/          # PO · PO 품목 조회 (인증 필요)
│   ├── services/               # MariaDB 조회 (발주, 소모품 발주, 협력사)
│   ├── po/, poline/, login/    # 화면
│   └── utils/                  # jwt, cookies, 로깅, QR 생성
├── components/                 # 모달(하단·홈·로그아웃), 라벨, 네비게이션
└── hooks/                      # useScanner, usePrinter, useIdleTimer, useInputControl
```

## 담당 작업

- **모달 컴포넌트화**: 하단 모달, 홈 모달, 로그아웃 모달, QR 모달을 공통 구조로 정리하고 바깥 영역 터치 시 닫기 처리
- **자동 로그아웃 흐름**: 대기 시간 경과 시 안내 모달 → 로그아웃
- **PO / PO 품목 화면**: 카드 목록 애니메이션, hover·선택 표시, 빈 칸 채우기(최대 10개), 수량 자릿수에 맞춘 레이아웃
- **키오스크 입력 제어**: 스와이프 방지, 버튼 클릭 처리 공통화
- **대기 화면**: 로고·QR 안내 애니메이션, 출력 완료 체크 표시

## 실행

```bash
cp .env-sample .env        # 서버 주소, JWT 비밀키, DB 접속 정보 입력
npm install
npm run dev                # 웹으로 실행 (http://localhost:3000)
npm run dev-electron       # Electron 창으로 실행
npm run deploy-exe         # Windows 설치 파일 빌드 (dist/release/local)
```

> 실제 동작에는 발주 데이터가 들어 있는 MariaDB와 라벨 프린터가 필요합니다.
