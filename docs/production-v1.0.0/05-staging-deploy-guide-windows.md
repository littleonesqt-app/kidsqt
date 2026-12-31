# Littleones QT — Staging 배포 가이드 (Windows PowerShell)

대상: 관리자가 직접 `littleones-qt-staging` 에 배포할 때. **모든 명령은 한 줄씩 복사해서 실행하세요.**
이 가이드는 `littleones-qt-staging` 에만 배포합니다. Production(`littleones-qt`), 기존 성경 앱 프로젝트(`iamc-bible`, `imachurch-bible-staging`)에는 아무것도 하지 않습니다.
모든 Firebase 배포 명령에는 `--project littleones-qt-staging` 을 반드시 붙이고, `--only` 로 대상을 하나만 지정합니다(Storage 등 다른 항목은 건드리지 않음).

## 0. 준비 확인

| 항목 | 값 |
|---|---|
| Node.js | 20 이상 (확인된 버전: v24.23.0) |
| npm | 10 이상 (확인된 버전: 11.21.3) |
| Git | 확인된 버전: 2.56.1 |
| Firebase CLI | 프로젝트 안에 설치됨 (`npx firebase`, 16.x). 전역 설치 불필요 |
| 저장소 | https://github.com/littleonesqt-app/kidsqt.git |
| 브랜치 | `production-v1.0.0` |
| 최신 커밋 | 아래 4번에서 `git log -1` 로 확인하고, 개발 보고서에 적힌 SHA와 비교하세요 |

```powershell
node --version
```
```powershell
npm --version
```
```powershell
git --version
```

## 1. 처음 받을 때 (Clone)

```powershell
cd $HOME\Documents
```
```powershell
git clone https://github.com/littleonesqt-app/kidsqt.git
```
```powershell
cd kidsqt
```
```powershell
git checkout production-v1.0.0
```

## 2. 이미 폴더가 있을 때 (업데이트)

```powershell
cd $HOME\Documents\kidsqt
```
```powershell
git status
```
(수정한 파일이 없어야 합니다. 있으면 멈추고 알려 주세요.)
```powershell
git fetch origin
```
```powershell
git checkout production-v1.0.0
```
```powershell
git pull origin production-v1.0.0
```

## 3. 현재 커밋 확인

```powershell
git log -1 --format="%H %s"
```
보고서의 커밋 SHA와 앞 7자리가 같은지 확인합니다. 다르면 배포하지 말고 알려 주세요.

## 4. 의존성 설치 (firebase 폴더에서)

```powershell
cd firebase
```
```powershell
npm ci
```
`npm ci` 는 `package-lock.json` 에 적힌 버전 그대로 설치합니다. **`npm audit fix --force` 는 실행하지 마세요.**
```powershell
npm audit --omit=dev
```
(배포용 의존성에 알려진 취약점이 없어야 합니다: `found 0 vulnerabilities`)

## 5. Firebase CLI 로그인과 계정·프로젝트 확인

```powershell
npx firebase login:list
```
`littleonesqt@gmail.com` 이 보여야 합니다. 없으면:
```powershell
npx firebase login
```
```powershell
npx firebase projects:list
```
목록에 `littleones-qt-staging` 이 있는지 확인합니다.
```powershell
npx firebase use littleones-qt-staging
```
(이후 모든 배포 명령에도 `--project littleones-qt-staging` 을 직접 적습니다. 그래야 실수로 다른 프로젝트에 배포되지 않습니다.)

## 6. Staging 빌드

```powershell
npm run build:staging
```
`built staging -> ...dist\web` 이 나와야 합니다.

## 7. 빌드 결과 검증

버전·환경:
```powershell
Get-Content dist\web\qt-env.js
```
`"env":"staging"` 과 기대한 버전(`1.0.0-alpha.x`)이 보여야 합니다.

프로젝트 설정이 staging 인지:
```powershell
Select-String -Path dist\web\qt-config.js -Pattern "littleones-qt-staging"
```
에뮬레이터 주소가 섞이지 않았는지 (아무것도 나오지 않아야 정상):
```powershell
Select-String -Path dist\web\qt-config.js -Pattern "127.0.0.1","localhost","emulator: {"
```
Analytics 설정이 없는지 (아무것도 나오지 않아야 정상):
```powershell
Select-String -Path dist\web\qt-config.js -Pattern "measurementId"
```
개인정보 처리방침이 Firebase 정식판 것인지 (`Argon2`, `복구 코드` 가 나오지 않아야 정상):
```powershell
Select-String -Path dist\web\privacy.html -Pattern "Argon2","복구 코드"
```

## 8. Firestore Security Rules 배포 (먼저, 따로)

**Rules를 Hosting보다 먼저 배포합니다.** 새 앱이 새 컬렉션에 쓰기 전에 규칙이 준비되어 있어야 하기 때문입니다. 이전(alpha.3) 앱은 새 규칙에서도 그대로 동작합니다(계정·프로필 규칙은 호환됩니다).

```powershell
npx firebase deploy --only firestore:rules --project littleones-qt-staging
```
`Deploy complete!` 이 나오면 Firebase Console → Firestore → 규칙에서 방금 배포한 시각과 내용을 확인하세요.

## 9. Firebase Hosting 배포 (따로)

```powershell
npx firebase deploy --only hosting --project littleones-qt-staging
```
배포 후 접속 주소: **https://littleones-qt-staging.web.app**
(앱이 바로 새 버전으로 바뀌지 않으면 브라우저를 완전히 닫았다가 다시 열거나, 홈 화면 앱은 한 번 종료 후 다시 실행하세요.)

## 10. 배포 후 실제 계정 테스트 절차

1. 컴퓨터에서 주소를 열고 부모 관리 화면 맨 아래의 버전이 방금 배포한 버전·**테스트판(Staging)** 인지 확인합니다.
2. **기존 테스트 계정으로 로그인**합니다. 자녀 프로필이 그대로 보여야 합니다. (개인정보 방침 버전이 바뀌었다면 동의 화면이 한 번 나옵니다. 동의하면 이어집니다. 프로필은 지워지지 않습니다.)
3. 자녀를 선택해 묵상 문제 몇 개를 풀고 화면의 저장 표시가 **저장 완료** 가 될 때까지 기다립니다.
4. Firebase Console → Firestore에서 `families/{부모UID}/children/{자녀ID}` 아래에 `days`, `answers`, `notes`, `ink`, `memory`, `gifts`, `state` 문서가 생겼는지 확인합니다. (문서 이름에 자녀 이름이 없는 것도 확인)
5. 휴대폰(다른 기기)에서 같은 부모 계정으로 로그인해 같은 기록이 보이는지 확인합니다.
6. 비행기 모드로 문제를 하나 풀고(저장 표시가 **연결 대기 중**), 연결을 켜면 **저장 완료** 로 바뀌는지 확인합니다.
7. 부모 관리 → **기록 내보내기** 로 JSON 파일을 받아 이름·기록이 들어 있는지 확인합니다. (테스트 계정으로만)
8. 테스트 데이터는 가상의 자녀 이름으로만 만드세요.

## 11. 배포 중 오류가 났을 때 (복구)

| 증상 | 조치 |
|---|---|
| `npm ci` 실패 | Node 버전 확인(20 이상). `Remove-Item -Recurse -Force node_modules` 후 다시 `npm ci`. 그래도 안 되면 오류 전체를 알려 주세요. |
| 빌드 실패 | `git status` 로 수정 파일이 없는지 확인, `git pull origin production-v1.0.0` 로 다시 받은 뒤 빌드. |
| `Error: Failed to authenticate` / 권한 오류 | `npx firebase logout` → `npx firebase login` 후 5번부터 다시. |
| 규칙 배포 실패 | 규칙 문법 오류는 터미널에 줄 번호가 표시됩니다. 이미 배포된 규칙은 바뀌지 않습니다. 오류 전체를 알려 주세요. |
| Hosting 배포 후 이상 동작 | **Hosting 되돌리기**: Firebase Console → Hosting → 릴리스 기록 → 이전 버전 → ⋮ → **롤백**. |
| 규칙까지 되돌려야 할 때 | 앱과 규칙은 같은 버전끼리 써야 합니다. Hosting 롤백과 함께, 이전 버전 규칙을 다시 배포하세요: `git checkout <이전커밋> -- firestore.rules` → `npx firebase deploy --only firestore:rules --project littleones-qt-staging` → `git checkout production-v1.0.0 -- firestore.rules` (작업 폴더를 원래대로). |
| 잘못된 프로젝트에 배포한 것 같을 때 | 즉시 멈추고 알려 주세요. 명령어에 `--project` 가 있었는지 확인합니다. |

저장된 사용자 기록은 Hosting/Rules 롤백으로 지워지지 않습니다(데이터는 Firestore에 따로 있습니다). 단, Spark 요금제에서는 서버 자동 백업이 없습니다.

## 12. 업데이트 방법 (다음 버전)

2번(업데이트) → 4번(`npm ci`) → 6·7번(빌드·검증) → 8번(Rules) → 9번(Hosting) → 10번(테스트) 순서로 반복합니다.
