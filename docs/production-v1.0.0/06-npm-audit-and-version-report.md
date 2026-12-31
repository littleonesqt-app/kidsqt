# npm 보안 경고 검토·수정, 빌드 버전 표시 (alpha.4와 함께)

## 1. npm audit 분석
| | 수정 전 (`firebase@12.19.0`) | 수정 후 (`firebase@13.5.1`) |
|---|---|---|
| `npm audit` 전체 | 8건 (moderate 3 · high 5) | **3건 (moderate 3)** |
| `npm audit --omit=dev` (배포용 의존성) | high 4건 | **0건** |

**원인(high 5건)**: `@grpc/grpc-js` 1.9.16(권고 GHSA-m9gg-hp2v-232j, GHSA-f596-whhp-79r4). 이 버전은 `@firebase/firestore` 4.17.2가 고정해서 가져오고(`firebase` → `@firebase/firestore-compat` 포함 연쇄 경고 4건), 테스트 도구 `@firebase/rules-unit-testing` 5.x도 같은 `firebase`를 쓰므로 함께 경고되었습니다.

**실제 브라우저 번들 영향**: 없음. `@grpc/grpc-js`는 Node.js용 연결 모듈이고, 브라우저용 Firestore는 WebChannel/REST를 씁니다. 빌드한 `qt-auth.js`에 `@grpc/grpc-js`·`proto-loader` 문자열이 **0건**(설정 이름 `grpcFlowControlWindow`만 있음)임을 확인했습니다. 즉 배포된 앱이 취약 코드를 실행하지는 않았지만, 의존성 목록에는 경고가 남아 있었습니다.

**수정 방법 (강제 아님)**: 패키지 제작사가 정식으로 고친 조합으로 올림.
- `firebase` `^12.19.0` → `^13.5.1` (→ `@firebase/firestore` 4.21.0 → `@grpc/grpc-js` 1.14.7로 해결)
- `@firebase/rules-unit-testing` `^5.0.2` → `^6.0.0` (firebase 13을 요구하는 짝)
- `npm audit fix --force`는 실행하지 않았고, 버전 덮어쓰기(`overrides`)도 쓰지 않았습니다.
- **호환성**: firebase 13.0.0의 breaking change는 AI Logic(생성형 AI) 패키지에만 있고(Template API·VertexAIBackend·Part 타입), 이 앱이 쓰는 Auth·Firestore·App에는 없습니다(공식 릴리스 노트 확인). 우리는 AI 기능을 쓰지 않습니다.
- `package.json`·`package-lock.json` 일치, `rm -rf node_modules && npm ci` 후 감사·빌드·전체 테스트 통과.

**남은 3건(moderate)**: `glob`·`minimatch` (경로 패턴 처리의 서비스 거부·이스케이프 문제). 모두 **`firebase-tools`(배포용 명령줄 도구) 안에 고정된 하위 의존성**이며 `devDependencies`입니다.
- 브라우저 번들·Hosting에 포함되지 않음(`--omit=dev` 0건). 배포 PC에서 개발자가 직접 실행할 때만 쓰임.
- 공격하려면 악의적인 glob 패턴이나 디렉터리 이름이 필요한데, 우리는 신뢰하는 저장소 폴더에서만 실행합니다.
- 최신 `firebase-tools`는 16.0.1(이미 사용 중)이고 고쳐진 하위 버전이 아직 없습니다. npm이 제안하는 수정은 `firebase-tools@13.11.2`로 **내리는 것**(3개 메이저 이전 버전, 이후 배포 기능·Node 요구사항이 달라짐)이라 적용하지 않았습니다. firebase-tools가 업데이트되면 `npm update firebase-tools` 후 다시 감사하겠습니다.

**최종 의존성**: firebase 13.5.1 · @firebase/firestore 4.21.0 · @grpc/grpc-js 1.14.7 · @firebase/rules-unit-testing 6.0.0 · firebase-tools 16.0.1 · esbuild 0.25.x

## 2. 빌드 버전 표시
- **단일 버전 관리**: 버전은 `firebase/package.json`의 `"version"` 한 곳(현재 `1.0.0-alpha.4`)에만 씁니다. `scripts/build.mjs`가 읽어서 `qt-env.js`(`QT_BUILD.version`)에 넣고, 빌드 시점의 git 짧은 커밋(예: `8be87bf`)도 함께 넣습니다(git이 없으면 생략). 이전의 `1.0.0-alpha.2` 하드코딩은 제거했습니다.
- **화면 표시**: 부모 관리 화면 맨 아래와 프로필 화면의 부모 계정 카드에 작은 글씨로 `Littleones QT v1.0.0-alpha.4 · 테스트판 (Staging) · 커밋` 을 표시합니다. production 빌드에서는 "테스트판" 표시 없이 버전만 나옵니다. (테스트로 emulator 표시 확인; staging 빌드 값도 확인)
- 버전을 올리는 방법: `firebase/package.json` 의 `version` 만 바꾸면 됩니다.
