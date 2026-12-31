# alpha.5 보고서 (Littleones QT 정식판 · 1.0.0-alpha.5)

> 구분: 아래 모든 "통과"는 **Firebase 에뮬레이터(Auth+Firestore) + 가짜 마이크가 있는 Chromium**에서 얻은 결과입니다. **실제 Firebase Staging과 실제 스마트폰(iPhone/Android/iPad/PWA)에서는 아직 확인하지 않았습니다.**

## 1. alpha.4 배포 기준점
- 커밋 **`a61d6c2`** (브랜치 `alpha4-baseline`에 고정해 두었습니다. 태그 푸시는 이 환경에서 거부되어 브랜치로 보존).
- alpha.5가 계속 진행돼도 `git checkout alpha4-baseline`로 alpha.4를 따로 배포·검증할 수 있습니다. 이 브랜치는 더 이상 앞으로 움직이지 않습니다(관리자가 실수로 push하지 않도록 GitHub에서 보호 설정 권장).

## 2. alpha.5 최신 커밋
- 브랜치 `production-v1.0.0`, 최신은 채팅에 적은 SHA(이 보고서를 담은 커밋). 단계별 독립 커밋: Pretendard 폰트 `ed6e251` → alpha.5 기능 `919449f` → 테스트 보정 `273bea4` → 디자인 분석·카탈로그·문서 `78923b5`.
- **Firestore Rules는 alpha.4와 동일**합니다(alpha.5에서 규칙 변경 없음). alpha.4를 아직 배포하지 않았다면 Rules → Hosting 순서(가이드 05), 이미 배포했다면 Hosting만 하면 됩니다.

## 3. 변경 파일 (주요)
- 신규: `firebase/src/rec-store.js`(기기 내 녹음 저장), `firebase/web/fonts/pretendard/*`(폰트 94개 + OFL 라이선스), `firebase/web/qt-font.css.tpl`, `firebase/test/rec.e2e.js`, `loss.e2e.js`, `fontshots.e2e.js`, `firebase/catalog/*`, `tools/design-verify/compose.py`, 문서 07~10.
- 수정: `public/app.js`(금요일 암송·녹음, 삭제 시 녹음 정리, 문구), `firebase/scripts/build.mjs`(폰트 포함, 외부 폰트 링크 제거), `firebase/web/privacy.html`(개인정보 처리방침 draft4), `firebase/src/entry.js`, `firebase/package.json`(버전 1.0.0-alpha.5), 테스트 러너.
- **변경하지 않음**: `main`, GitHub Pages 시연판(`demo/`, 루트 `index.html`), `server/`, 콘텐츠·이미지, Firestore Rules.

## 4. 기존 실패 테스트 8개
`09-alpha4-failing-tests.md` 참고. 이전 커밋(25c74af)과 alpha.4에서 **결과가 같았고**, 신규 변경 때문에 생긴 실패는 없습니다. 2개(readalong, mem-sound)는 시연판 주소용 테스트이며 시연판 주소로는 통과, 나머지 6개는 단독 실행에서 통과. 테스트를 지우거나 완화하지 않았습니다.

## 5. 동기화·데이터 유실 방지 테스트 (에뮬레이터)
요청한 9가지 항목과 결과입니다(`sync.e2e.js` + 새 `loss.e2e.js`).
| 항목 | 결과 |
|---|---|
| 저장 직후(2.5초 안) 앱 종료 | 서버에 아직 없는 것을 확인한 뒤 재실행 → 기기에 남아 있고 자동 업로드됨 |
| 저장 직후 자녀 프로필 변경 | 바로 나가도 그 자녀 기록이 업로드되고 다른 자녀에 섞이지 않음 |
| 연결이 끊긴 상태에서 묵상 → 재연결 | 기기에 보관, 재연결 후 자동 저장 |
| 두 기기에서 같은 자녀 변경 | 다른 문제는 모두 보존, 같은 문제는 최신 값 |
| 서로 다른 자녀 기록 분리 | 문서 경로가 자녀 ID별로 분리, 화면에도 섞이지 않음 |
| 로그아웃 후 다른 부모 로그인 | 두 번째 부모 화면은 비어 있고 서버에도 첫 부모 데이터가 가지 않음. 첫 부모의 기기 사본은 지우지 않고 따로 보관 |
| 저장 실패 시 보존·재시도 | 쓰기를 막은 동안 상태 표시는 "저장 완료"가 아님, 앱을 다시 열어도 기록 유지, 복구 후 재시도로 업로드 |
| 큰 손글씨/그림 | 약 467KB 그림이 문서 1개로 저장되고 다른 기기에서 점 단위로 복원 |
| 2.5초 지연 중 종료·전환 | 위 첫 두 항목으로 확인 |
- 전체 통합 실행(규칙 17개, 가족/계정 e2e, 동기화 e2e, 녹음 e2e, 유실 방지 e2e) 결과: Rules 17/17, 가족/계정 e2e, 동기화 e2e, 녹음 e2e, 유실 방지 e2e 모두 통과(실패 0). 서버판 회귀(`npm test` 12/12 + e2e 11종)도 통과.

## 6. Pretendard 적용
- **자체 호스팅**: Pretendard Variable(동적 서브셋 woff2 92개, 약 3MB, 화면에 필요한 글자 묶음만 받음) + `LICENSE-OFL-1.1.txt`와 저작권 고지(`README.txt`). Hosting 빌드에서 Google Fonts 링크를 **제거**했고 빌드가 외부 폰트 참조가 남으면 실패합니다(검증 완료).
- **공통 변수**: `qt-font.css` 한 곳에서 글꼴(`--qt-font`, `--display`, `--body`)과 크기·굵기(`--fs-*`, `--fw-*`, `--lh-*`)를 관리합니다. 요청하신 기준을 적용: 페이지 제목 26/700, 섹션 22/700, 자녀 이름 19/600, 성경 본문 19/500(줄 간격 1.75), 질문 19/600, 본문 17/400, 버튼 17/600, 보조 안내 15/500. 입력창·버튼·선택창과 SVG 안 글자도 같은 글꼴을 씁니다.
- **서버판·시연판은 바뀌지 않았습니다**: 폰트 변경은 Firebase 빌드에서만 들어갑니다(`public/index.html`은 그대로).
- 화면 점검에서 발견·수정: 질문 번호 "03"이 줄바꿈되던 문제(칩 줄바꿈 규칙을 프로필 카드·버튼으로 한정).
- 긴 이름 시험: `Mary-Jane O'Neil-Washington`, `Alexandria Montgomery-Smith`, `김하늘` 모두 프로필 카드에서 잘리지 않고 줄바꿈.
- 전후 비교: `screenshots/a5/*.png`(왼쪽 적용 전 Jua+Noto Sans KR, 오른쪽 Pretendard). "적용 전"은 같은 앱 코드에 **예전 글꼴 파일을 로컬로 붙여** 만든 것이라 폰트 외 차이는 없습니다.
- 한계: 실제 iPhone/Android에서 글자 두께와 줄바꿈, 폰트 로딩 속도는 확인하지 못했습니다.

## 7. 프로필 선택 / 성경 본문 / 묵상 질문 화면
`screenshots/a5/after-07-picker-ko.png`, `after-07-picker-en.png`(한/영), `after-11-bible.png`, `after-13-question.png`, 전후 비교 `07-picker-ko.png`, `11-bible.png`, `13-question.png`.

## 8. 암송·녹음 기능
- 흐름: **말씀 읽기 → 말씀 가리기 → 스스로 암송 → (선택) 녹음하기 → 녹음 끝내기 → 내 목소리 듣기 → 말씀 다시 확인하기 → 다시 녹음하기 / 녹음 삭제하기 → 암송 완료하기**.
- 화면: `after-15-recite-read` ~ `after-19-recite-done`, 저장 실패 `a5-save-failed`, 녹음 불가 기기 `a5-unsupported`, 마이크 거부 `a5-denied`.
- 정책 준수: MediaRecorder, IndexedDB, 부모 계정·자녀별 분리(키 `부모UID|자녀ID|말씀ID`, 이름 없음), 말씀별 최근 1개, 최대 120초(상수 하나), 서버 전송·Firestore·Storage·음성 인식·자동 채점·선생님 제출·부모 승인 **없음**, 마이크 권한은 녹음 버튼을 눌렀을 때만, 녹음이 끝나면 마이크 즉시 해제, "녹음은 이 기기에만 저장돼요." / "Your recording is saved only on this device." 안내.
- **새 녹음이 저장되기 전에는 기존 녹음을 지우지 않습니다**(한 번의 트랜잭션으로 교체). 저장 실패 시 이전 녹음 유지 + "다시 저장".
- 중단 처리: 앱이 백그라운드로 가거나 전화·마이크 끊김 → 거기까지 녹음을 멈추고 저장. 프로필 전환·로그아웃·삭제 → 진행 중 녹음은 **버리고** 마이크 해제.
- 녹음을 못 하는 기기·마이크 거부·저장소 오류에서도 **"암송 완료하기"는 항상 가능**.
- 삭제 연동: 자녀 프로필 삭제, 계정 삭제, 다른 기기에서 지워진 프로필 정리 시 이 기기의 녹음도 삭제.
- 완료 기록·스티커는 기존 Firestore 구조(`memory/{날짜}`)에만 저장되고 오디오 필드는 없음을 확인.
- **"축복의 말 전달" 활동**: 코드에 그런 이름의 별도 활동은 없었습니다(찾은 것은 주간 콘텐츠 본문 속 '축복' 단어와 예전 금요일 "녹음해서 올리기"·"주일에 선생님께 외워 보여 드려요" 문구). Firebase 판에서 업로드형 금요일 활동과 선생님 제출 문구를 위 흐름으로 **교체**했고 서버판은 그대로 둡니다. 다른 화면에 있는 활동을 가리키셨다면 위치를 알려 주세요.
- 개인정보 처리방침·동의 화면 문구를 구현 상태에 맞게 수정하고 버전을 `2027-01-draft4`로 올렸습니다. **기존 계정도 동의 화면을 한 번 더 봅니다(프로필·기록은 그대로).**

## 9. 녹음 데이터 기기 내부 저장 검증 (에뮬레이터, 가짜 마이크)
`rec.e2e.js` (모든 항목 통과): IndexedDB에 1개 저장(약 9KB, audio/webm), 키에 이름 없음, 길이 기록, 말씀당 1개 유지(다시 녹음하면 교체), 저장 실패 시 이전 녹음 유지, 최대 길이 자동 정지, 백그라운드 전환 시 정지·보존, 프로필 전환 시 폐기·마이크 해제, 같은 부모의 다른 자녀에게 보이지 않음, 삭제는 해당 자녀만, 새로고침 후 유지, `/api/recordings`·Storage·음성 관련 요청 0건, Firestore에 오디오 없음, 자녀·계정 삭제 시 기기 녹음 삭제.
- **실제 기기 미확인**: iOS Safari의 MediaRecorder 형식(mp4/aac)·저장 용량 제한·백그라운드 전환 동작, 안드로이드 전화 수신 중 마이크 끊김, 설치형 PWA에서의 권한 동작.

## 10. 공식 캐릭터 디자인 분석 / 착용 검증 / 추가 제작 목록
`07-design-analysis-alpha6.md`(분석 10항목), `08-design-layer-spec.md`(이미지 규격·레이어 가이드), 검증 이미지 `design/tryon-check.png`. 핵심: 시트는 선택용이라 **착용용 레이어(같은 캔버스·같은 위치)와 맨몸 원본(피부 3종), 헤어 앞/뒤 레이어, 투명 PNG 재제작**이 필요하다는 것을 실제 합성으로 확인했습니다. 원본 품질을 낮춰 단순화하지 않았습니다.

## 11. 매달 새 아이템 구조 준비
`firebase/catalog/`: 릴리스 파일(추가만) + `ids.lock.json`(한 번 쓴 ID 목록) + `npm run catalog:check`(ID 중복·삭제·이름 변경·시트 범위 검사). 현재 공식 48개 ID 잠금. 반려동물 ID는 기존 앱 ID와 같아 별칭이 필요 없습니다. 참고: 규칙상 보유 아이템 목록 상한은 400개입니다(월 12개 기준 충분, 늘릴 때 규칙 수정 필요).

## 12. 아직 확인하지 못한 것
- 실제 Firebase Staging의 동기화·사용량, 실제 스마트폰/PWA(녹음, 폰트, 줄바꿈), 장시간 오프라인, 개인정보 처리방침의 법적 문구
- 시트 이미지의 앱 반영은 alpha.6 몫(이번에는 분석과 검증 이미지만)

## 13. 다음 단계
- **alpha.6**: 착용용 이미지 수령 → 공식 캐릭터 렌더러(레이어 쌓기)와 기본 옷장, 아이템 ID 구조에 맞춘 보유·착용 기록.
- **alpha.7** 반려동물·1월 특별 컬렉션(1/8·15·22·29, 주 1회 3택1 지급, 중복 지급 방지), **alpha.8** 사진 촬영·앨범, **RC.1**, **v1.0.0**.
- 가입 선물 조건은 미정이므로 자동 지급하지 않습니다.

## 14. Windows PowerShell 배포 안내
가이드 `05-staging-deploy-guide-windows.md`를 그대로 쓰되, 아래만 바뀝니다(`firebase/` 폴더에서 실행, 모든 배포 명령에 `--project littleones-qt-staging` 유지).
```powershell
git fetch origin
git checkout production-v1.0.0
git pull
git log -1 --format=%h        # 채팅으로 알려 드린 SHA와 같아야 합니다
cd firebase
npm ci
npm run build:staging
npm run catalog:check
# Rules는 alpha.4와 같습니다. alpha.4를 아직 배포하지 않았다면 먼저:
firebase deploy --only firestore:rules --project littleones-qt-staging
firebase deploy --only hosting --project littleones-qt-staging
```
확인: 부모 관리 화면 맨 아래 "v1.0.0-alpha.5 · 테스트판 (Staging)", 금요일 암송에서 녹음. alpha.4만 따로 배포하려면 `git checkout alpha4-baseline` 후 같은 절차(버전 표시 alpha.4).
