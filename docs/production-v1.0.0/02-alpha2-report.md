# v1.0.0-alpha.2 보고서 — 부모 로그인 (Firebase Auth)

기준: 브랜치 `production-v1.0.0` · 이전 커밋 `e7d868b` · 작업 일자 2026-12-30
`main`, GitHub Pages 시연판, Node/SQLite 서버 동작은 바꾸지 않았습니다. 배포·결제·Firebase 실제 프로젝트 작업은 하지 않았습니다.

## 1. 구현한 것
| 항목 | 상태 |
|---|---|
| Firebase SDK 연동 구조 (`firebase/src/auth-service.js`, Auth만 로드, Analytics·광고 SDK 없음) | 완료 |
| 환경별 설정 분리 (`config/emulator·staging·production.js`, 빌드 시 선택, 운영/스테이징 빌드에 에뮬레이터 주소가 섞이지 않는지 테스트) | 완료 |
| Google로 시작하기 (팝업, 홈 화면 앱·팝업 차단 시 리디렉트) | 에뮬레이터로 검증 |
| 이메일 가입/로그인 (이메일+비밀번호 한 칸, 비밀번호 확인 칸 없음, 눈 아이콘) | 완료 |
| 비밀번호 재설정 (없는 이메일도 같은 안내를 보여 계정 유무 노출 방지) | 에뮬레이터로 검증 |
| 로그인 유지, 앱 재시작 시 로그인 화면 깜빡임 방지(로고 로딩 화면 → 바로 홈) | 완료 |
| 로그아웃 | 완료 |
| 한국어·영어 로그인/가입/재설정/동의/자녀 화면 | 완료 |
| 가입 후 흐름: 부모 동의 → 자녀 별명 → 기존 온보딩(언어·캐릭터·옷) → 홈. 자녀 1명이면 자동 입장, 2명 이상이면 "오늘은 누가 묵상할까요?" 선택 | 화면 구조 완료 (저장은 이 기기, 아래 참고) |
| Auth 에뮬레이터 기반 테스트 환경 (`firebase/test/run-auth-test.sh`) | 완료 |
| Security Rules 초안(`firestore.rules`, `storage.rules`) + 테스트 코드(`rules.test.js`) | 작성만, **실행 못 함** |

## 2. 알아 둘 동작 (alpha.2의 한계, 숨기지 않음)
- 이 단계에서는 **부모 동의·자녀 프로필·진행 기록이 이 기기에만 저장**됩니다(클라우드 저장은 alpha.3~4). 화면 상태 칩에도 "이 기기에 저장됨"으로 표시하고, "저장 완료/클라우드 저장"으로 표시하지 않습니다.
- 그래서 같은 계정으로 **다른 기기에서 로그인하면 동의와 자녀 만들기를 다시** 합니다. 알파 단계 동작이며 alpha.3(Firestore)에서 해결됩니다.
- 로그아웃해도 기기 안의 가족별 기록은 지우지 않습니다(클라우드 사본이 생기기 전에 지우면 기록이 사라지기 때문). 클라우드가 준비되면 `FB_WIPE_ON_LOGOUT=true`로 바꿔 로그아웃 시 기기 기록을 지웁니다. 가족 계정이 바뀌면 이전 가족의 기록은 화면과 메모리에서 분리되고, 가족별 키로 저장됩니다.
- 이 빌드에서는 암송 녹음(서버 `/api/recordings`)은 아직 연결되지 않았습니다(Storage 준비 후 alpha.5).
- 개인정보 동의 문구는 초안입니다. 법률 검토 전 문구(`FB_PRIVACY_VERSION=2027-01-draft1`)입니다. 음성 녹음 동의는 별도 항목(`consent.voice`)으로 자리만 있고, 녹음 연결 때 사용합니다.

## 3. 변경된 파일
- 수정: `public/app.js` (Firebase 모드 블록 추가, `Cloud`에 기기 저장 모드·`detach` 추가, 계정 카드/로그아웃 분기). `window.QT_AUTH_MODE`가 없으면 기존 서버판은 그대로 동작합니다.
- 신규: `firebase/` 전체 (`package.json`·`package-lock.json`, `firebase.json`, `.firebaserc`, `firestore.rules`, `storage.rules`, `firestore.indexes.json`, `src/auth-service.js`, `config/*.js`, `scripts/build.mjs`, `test/*`, `README.md`)
- 신규 문서: 이 보고서, 스크린샷(`docs/production-v1.0.0/screenshots/`)
- 변경하지 않음: `demo/`, `index.html`, `server/`, `src/weeks.js`, 이미지, 콘텐츠

## 4. 테스트 결과
- **Auth 에뮬레이터 + 브라우저(Chromium) 테스트: 모두 통과** (`firebase/test/auth.e2e.js`, 38개 확인)
  - 첫 화면 한/영, 선택지 2개뿐(아이디/비밀번호 칸 없음), 가입 입력 검증, 동의 없이 진행 불가, 별명 필수, 가입→홈, 재시작 후 바로 홈(로그인 화면 깜빡임 없음 + 로딩 화면 표시), 틀린 비밀번호/없는 이메일 같은 메시지, 로그아웃 후 이메일 노출 없음, 다른 가족 로그인 시 이전 가족 데이터 미노출, 자녀 2명 선택 화면, 자녀별 별도 기록, 비밀번호 재설정 메일 요청, Google(에뮬레이터 팝업) 로그인·재시작 유지, 스테이징/운영 빌드에 에뮬레이터 설정 미포함, 미설정 빌드의 안내 화면
- 기존 서버판 회귀 테스트 통과: `npm test` 12/12, e2e `accounts`, `answers-persist`, `day-lock`, `ink-devices`, `en-lessons`, `wardrobe`, `sunday-opens-week`, `week41-full`, `gifts41`. (`regression` 등 이전부터 로그인 코드 타임아웃으로 실패하던 테스트는 이번에도 같은 상태이며 이번 변경과 무관합니다.)

## 5. 미검증 항목
- 실제 Firebase 프로젝트(Google 로그인 동의 화면, 재설정 메일 실제 발송·한국어 템플릿, 승인 도메인)
- 실제 iPhone Safari / 홈 화면 앱(PWA)에서의 Google 로그인과 로그인 유지 (홈 화면 앱은 리디렉트 방식이라 `authDomain`을 우리 도메인으로 맞춰야 안정적일 수 있음)
- Android Chrome, iPad, Windows 실기기
- Firestore/Storage Security Rules (에뮬레이터에 JDK 25 이상이 필요해 이 환경에서 실행 불가, 테스트 코드는 준비됨)
- 이메일 인증 메일(가입 시 확인 메일은 최소 절차를 위해 넣지 않았습니다. 필요 여부를 정해 주세요)
- 개인정보 동의 문구의 법적 적정성

## 6. 실제 Firebase 프로젝트 설정이 있어야 되는 부분
1. Google 로그인 실제 동작, 승인된 도메인
2. 비밀번호 재설정 메일 실제 발송 및 템플릿(한국어/영어)
3. Firestore/Storage 실제 규칙 배포와 테스트
4. 정식 주소(도메인)와 `authDomain`
5. 위 4가지를 제외한 나머지(화면, 흐름, 로그인 유지 코드, 에뮬레이터 테스트)는 이미 구현·검증

## 7. 관리자 작업 (순서대로)
1. Firebase 프로젝트 2개 생성: `littleones-qt-staging`, `littleones-qt` (전교인 성경 앱 프로젝트와 별개)
2. 각 프로젝트 Authentication → 로그인 방법에서 **이메일/비밀번호**와 **Google** 사용 설정, 지원 이메일 지정
3. 웹 앱 등록 후 설정값(apiKey, authDomain, appId 등)을 `firebase/config/staging.js`, `production.js`에 넣고 `configured: true` (공개 식별자이며 비밀키가 아님. 전달해 주시면 제가 반영)
4. Authentication → 설정 → 승인된 도메인에 정식 주소 추가
5. Firestore 데이터베이스 생성(위치는 한 번 정하면 변경 불가, Storage 무료 한도를 위해 `us-west1`/`us-central1`/`us-east1` 권장)
6. (alpha.3 이후, 별도 승인 시) Blaze 요금제 + 예산 알림 + Storage 활성화

## 8. 환경별 유료 서비스와 예상 비용 (2026-12 Firebase 공식 문서 기준, 결제 전 재확인 필요)
| 환경 | 필요한 서비스 | 유료 여부 | 예상 |
|---|---|---|---|
| 에뮬레이터(개발) | 없음 | 무료 | $0 |
| 스테이징 `littleones-qt-staging` | Auth, Firestore, Hosting | Spark(무료)로 가능. 녹음(Storage) 시험 때만 Blaze | 소량 시험은 $0에 가까움 |
| 정식 `littleones-qt` | Auth(이메일/Google 무료), Firestore, Hosting, **Storage(Blaze 필수)** | Blaze(종량제) 필요, 카드 등록 | 가족 수십~수백 규모면 무료 한도 안일 가능성이 큼. 보장은 아님 → 예산 알림 권장 |
이번 단계에서는 결제 계정 연결이나 유료 서비스를 켜지 않았습니다.

## 9. 아직 안 한 것 / 다음 단계
- **alpha.3**: 자녀 프로필을 Firestore로(부모 동의 기록, 자녀 목록, 기기별 기본 프로필, 프로필 추가/이름/캐릭터/삭제, 재인증), Rules 에뮬레이터 테스트 실행(JDK 25 필요), 계정 삭제
- **alpha.4**: 진행 기록 클라우드 저장·동기화(`state/main` + 날짜별 문서 분리, 스키마 버전, 병합 규칙 실제 테스트, 두 기기 동시 풀이 보존, 저장 상태 표시, 오프라인 큐)
- **beta**: 암송 녹음 Storage(크기·시간·개수 제한, 삭제, 비공개), 신규 가입 기념 선물 설정(기간·조건), #42 미등록 주차 안내 화면(현재는 가장 가까운 주차로 보일 수 있어 정식판 전에 반드시 처리), 정식 주소 배포
- 결정이 필요한 것: 가입 시 이메일 인증 메일을 요구할지, 정식 주소(도메인), 개인정보 문구 확정
