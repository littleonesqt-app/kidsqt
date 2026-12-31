# 캐릭터 렌더러 구조 (alpha.5.1 · 실제 앱에는 아직 연결하지 않음)

> 새 캐릭터 그림(공통 맨몸 + 착용용 레이어)이 도착하기 전까지 **앱 화면은 지금 방식 그대로**입니다. 이 문서의 코드는 `firebase/src/char-layers.js`
> (순수 함수, 아무 곳에서도 import하지 않음)와 `firebase/test/char-layers.test.js`(가짜 항목 8건 단위 테스트)뿐입니다. 몸을 다시 그리거나 캐릭터 디자인을 바꾸지 않았습니다.
> `tryon-check` 이미지는 제작 참고용 점검 그림이며 앱에는 사용하지 않습니다.

## 1. 공통 캔버스
- 모든 캐릭터 레이어는 **1024×2048 투명 PNG**, 같은 좌표계. 앱은 좌표를 계산하지 않고 **같은 크기로 순서대로 겹치기만** 합니다.
- 기준선(목 860 · 허리 1230~1250 · 발목 1600 · 바닥 1830 · 가운데 x 520)은 `08-design-layer-spec.md` 의 표와 같습니다.

## 2. 겹치는 순서 (뒤 → 앞)
`shadow → hairBack → body → shoe → bottom → shoeOver → shirt → handsFront → hairFront → hat → accessory`

| 규칙 | 구현 |
|---|---|
| 겉옷과 맨몸 분리 | `body`(이너웨어 입은 맨몸 ×피부 3)와 `shirt`/`bottom`은 별도 파일 |
| 앞머리·뒷머리 분리 | `hairBack`(몸 뒤) / `hairFront`(얼굴 위) 파일이 따로 있고, 머리색은 `tint` 값으로 넘김(그림에 굽지 않음) |
| 상의·하의 | 각각 별도 슬롯. **원피스**는 슬롯 정보에 shirt와 bottom이 함께 들어 있는 항목(예: `winter27_43_03`)이며, 입으면 따로 고른 상·하의는 그리지 않음 |
| 신발·양말 | 양말 포함 신발 한 장. 긴 바지 **아래로 들어가는** 신발은 `shoe`(바지보다 뒤), 바지 **위를 덮는** 부츠는 `drawOver:"bottom"` → `shoeOver`(바지보다 앞) |
| 소매·손 겹침 | 소매 끝에서 손이 보여야 하면 상의 파일에 `handsFront` 레이어를 함께 제공 → 항상 상의 위 |
| 모자와 머리 | 모자를 쓰면 `hairFrontUnderHat`(정수리 볼륨 없는 앞머리)을 사용. 스타일에 없으면 `missing` 으로 보고하고 일반 앞머리로 대체하지 않음 |
| 소품 | 목도리·귀마개·가방은 맨 앞 `accessory` |

## 3. 카탈로그: 썸네일과 착용 이미지는 따로 관리
각 항목에 두 개의 독립 필드가 있습니다(`firebase/catalog/releases/*.json`, `check.mjs` 가 검사).
- `thumbnail` — 옷장·선택 화면 그림. 지금 있는 시트 한 칸(`sheet`+`xywh`)을 그대로 넣어 두었습니다(기존 그림 유지).
- `wearable` — 캐릭터 위에 겹치는 레이어. 지금은 전부 `{"status":"pending","layers":[]}`. 그림이 오면 `status:"ready"` 와 `layers:[{layer, file}]` 를 채웁니다.
- `wearable.status` 가 `pending` 인 옷은 **썸네일을 몸 위에 올리지 않습니다**(`plan()` 이 `thumbsOnly` 로 분류). 그래서 제품 사진을 덧댄 것 같은 모습이 다시 나올 수 없습니다.
- 이미 쓰인 ID·보유 기록은 바꾸지 않습니다(`ids.lock.json`, 48개). 신규 항목만 새 릴리스 파일로 추가.
- `ready` 인 신발은 `drawOver` 가 `"bottom"` 또는 `"none"` 이 아니면 검사 실패(부츠 순서를 빠뜨리지 않게).

## 4. 그림이 도착하면 할 일(순서)
1. PNG를 `firebase/web/character/{슬롯}_{ID}.png` 로 넣고 카탈로그의 `wearable` 을 `ready` 로 바꿈 → `npm run catalog:check`.
2. `plan()` 결과를 이미지 레이어로 그리는 렌더러(`<img>` 겹치기 또는 canvas)를 앱의 `avatarBody()` 옆에 추가. 처음에는 **Firebase 빌드의 관리자 미리보기에서만** 켜고, 기존 아바타 그림은 대체 표시로 남김.
3. 맨몸·머리 레이어까지 모두 도착한 뒤에 기본 켜기. 그 전에는 지금 캐릭터 유지.
4. 조합 시험(반바지+부츠, 긴바지+부츠, 원피스, 모자+머리 6종, 소매+손)을 화면에서 확인한 뒤 스크린샷 승인.

## 5. 아직 필요한 그림 (`08-design-layer-spec.md` 와 동일)
맨몸 ×3 피부 · hair_back/front ×6 스타일(+모자용 앞머리) · 착용용 상의·하의·신발 33종 · 개별 투명 반려동물 5종.
