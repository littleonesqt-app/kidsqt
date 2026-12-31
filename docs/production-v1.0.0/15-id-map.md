# 실제 옷장 ↔ 새 디자인 ID 대응표 (alpha.7)

실제 앱의 옷장(`ITEMS`/`SHIRTS`)은 자체 ID 체계(`p_jeans`, `s_boots` …)이고, 새 캐릭터 카탈로그는 `base_*`, `winter27_*`, 후보 ID를 씁니다. **이 표는 검토용이며 어떤 코드도 이 표로 ID를 바꾸거나 지급하지 않습니다.** 기존 보유 ID와 보상 기록은 그대로입니다.

- 실제 옷장 항목(없음/기본 제외): **109개** → 이름·종류가 같은 것 **9개**, 비슷하지만 색·길이·모양이 달라 사람이 확인해야 하는 것 **25개**, 대응 그림 없음 **75개**
- 펫 5종(`pet_puppy` 등)과 배경 4종(`bg_sunrise` 등)은 실제 앱의 새해 선물이 이미 카탈로그와 **같은 ID**를 씁니다(1:1).
- 얼굴(`f_*`)은 새 몸 그림에 얼굴이 포함되어 있어 대응 항목이 없습니다. 판초·스키·크리스마스 소품 등은 새 그림이 없습니다.

| 종류 | 실제 옷장 ID | 이름 | 새 ID | 대응 | 메모 |
|---|---|---|---|---|---|
| shirt | `starter` | 기본 티셔츠 | — | 없음 |  |
| shirt | `mint` | 초록 무지개 | `base_shirt_03` | 비슷 | 색만 같음(민트) |
| shirt | `star` | 라벤더 별 | `base_shirt_05` | 비슷 | 색만 같음(라벤더) |
| shirt | `heart` | 핑크 하트 | `base_shirt_02` | 비슷 | 복숭아/핑크 계열 |
| shirt | `dots` | 하늘 물방울 | `base_shirt_01` | 비슷 | 하늘색 계열 |
| shirt | `cross` | 초코 십자가 | — | 없음 |  |
| bottom | `b_basic` | 기본 바지 | — | 없음 |  |
| bottom | `b_skirt_basic` | 기본 치마 | — | 없음 |  |
| bottom | `b_shorts_sky` | 하늘 반바지 | — | 없음 |  |
| bottom | `b_shorts_mint` | 초록 반바지 | — | 없음 |  |
| bottom | `b_shorts_denim` | 청반바지 | `base_bottom_01` | 일치 | 이름·종류 일치 |
| bottom | `b_pants_choco` | 초코 바지 | — | 없음 |  |
| bottom | `b_skirt_pink` | 핑크 주름치마 | `base_bottom_02` | 비슷 | 주름치마, 색 확인 필요 |
| bottom | `b_skirt_lav` | 라벤더 튤립치마 | — | 없음 |  |
| bottom | `b_skirt_plaid` | 체크 치마 | — | 없음 |  |
| bottom | `b_skirt_mint` | 민트 프릴치마 | — | 없음 |  |
| bottom | `p_jeans` | 청바지 | `pants_denim` | 일치 | 이름·종류 일치(긴바지) |
| bottom | `p_cargo` | 카고 바지 | `pants_cargo` | 비슷 | 카고, 새 것은 반바지 |
| bottom | `p_jogger` | 회색 조거팬츠 | `base_bottom_03` | 비슷 | 조거, 색이 다름(민트) |
| bottom | `p_cord` | 골덴 바지 | — | 없음 |  |
| bottom | `p_navy` | 네이비 슬랙스 | — | 없음 |  |
| bottom | `p_wide` | 크림 와이드팬츠 | — | 없음 |  |
| bottom | `p_flare` | 나팔 청바지 | — | 없음 |  |
| bottom | `p_legging` | 라벤더 레깅스 | — | 없음 |  |
| bottom | `p_pinkjog` | 핑크 조거팬츠 | `base_bottom_03` | 비슷 | 조거, 색이 다름(민트) |
| hair | `h_black` | 까만 머리 | `base_hairColor_01` | 비슷 | 머리색만(모양 아님) |
| hair | `h_caramel` | 캐러멜 머리 | `base_hairColor_03` | 비슷 | 머리색만 |
| hair | `h_honey` | 꿀색 머리 | `base_hairColor_04` | 비슷 | 머리색만 |
| hair | `h_berry` | 베리 머리 | — | 없음 |  |
| hair | `h_spiky` | 삐죽삐죽 머리 | — | 없음 |  |
| hair | `h_curly` | 곱슬 머리 | `base_hair_05` | 일치 | 곱슬 |
| hair | `h_quiff` | 올림 머리 | — | 없음 |  |
| hair | `h_bun` | 똥머리 | — | 없음 |  |
| hair | `h_buns` | 양갈래 똥머리 | `base_hair_03` | 비슷 | 양쪽 번 |
| hair | `h_pig` | 땋은 양갈래 | `base_hair_01` | 비슷 | 양갈래(땋은↔풀린) |
| hair | `h_pony` | 포니테일 | — | 없음 |  |
| hair | `h_long` | 긴 웨이브 머리 | — | 없음 |  |
| shoes | `s_basic` | 하얀 운동화 | `base_shoe_01` | 비슷 | 운동화, 하양↔하늘 |
| shoes | `s_pink` | 핑크 운동화 | — | 없음 |  |
| shoes | `s_yellow` | 노란 운동화 | — | 없음 |  |
| shoes | `s_lav` | 보라 운동화 | `base_shoe_05` | 비슷 | 보라 계열 하이탑 |
| shoes | `s_boots` | 초코 부츠 | `feet_hiker` | 비슷 | 갈색 털 부츠 |
| shoes | `s_rain` | 하늘 장화 | `winter27_45_02` | 비슷 | 파란 장화 계열 |
| shoes | `s_ugg` | 카라멜 어그부츠 | `winter27_45_01` | 비슷 | 카라멜 털 부츠 계열 |
| shoes | `s_ugg_pink` | 핑크 어그부츠 | — | 없음 |  |
| shoes | `s_ugg_gray` | 회색 어그부츠 | — | 없음 |  |
| shoes | `s_fur` | 하얀 털부츠 | — | 없음 |  |
| shoes | `s_snow` | 눈길 부츠 | — | 없음 |  |
| shoes | `s_hitop` | 빨강 농구화 | `feet_court` | 비슷 | 농구화, 빨강↔주황 |
| shoes | `s_mary` | 리본 구두 | `base_shoe_02` | 일치 | 이름 일치(리본 구두) |
| shoes | `s_ballet` | 발레 슈즈 | — | 없음 |  |
| head | `hd_cap` | 주황 모자 | `hat_ball` | 비슷 | 야구 모자, 색이 다름 |
| head | `hd_bow` | 핑크 리본 | — | 없음 |  |
| head | `hd_crown` | 반짝 왕관 | — | 없음 |  |
| head | `hd_flower` | 꽃 핀 | — | 없음 |  |
| head | `hd_beanie` | 보라 털모자 | `winter27_42_03` | 비슷 | 보라 비니 |
| head | `hd_pompom` | 빨강 방울모자 | — | 없음 |  |
| head | `hd_bear` | 곰돌이 모자 | `winter27_42_02` | 일치 | 이름 일치(곰돌이) |
| head | `hd_earflap` | 귀덮개 모자 | — | 없음 |  |
| head | `hd_dino` | 공룡 모자 | — | 없음 |  |
| head | `hd_bunny` | 토끼 모자 | `winter27_42_01` | 일치 | 이름 일치(토끼) |
| head | `hd_cat` | 고양이 모자 | — | 없음 |  |
| fa | `a_glasses` | 동그란 안경 | — | 없음 |  |
| fa | `fa_sq` | 네모 안경 | — | 없음 |  |
| fa | `a_hglasses` | 하트 안경 | — | 없음 |  |
| fa | `fa_sun` | 멋쟁이 선글라스 | — | 없음 |  |
| fa | `fa_ribbon` | 리본 머리띠 | — | 없음 |  |
| fa | `fa_cat` | 고양이 귀 머리띠 | — | 없음 |  |
| fa | `fa_bunny` | 토끼 귀 머리띠 | — | 없음 |  |
| fa | `fa_bear` | 곰돌이 귀 머리띠 | — | 없음 |  |
| fa | `fa_muff` | 폭신 귀마개 | `winter27_44_02` | 일치 | 귀마개 일치 |
| fa | `fa_phone` | 민트 헤드폰 | — | 없음 |  |
| face | `f_blush` | 발그레 볼 | — | 없음 |  |
| face | `f_wink` | 윙크 | — | 없음 |  |
| face | `f_freckles` | 주근깨 | — | 없음 |  |
| face | `f_hearts` | 하트 볼 | — | 없음 |  |
| face | `f_grin` | 활짝 웃음 | — | 없음 |  |
| acc | `a_bag` | 크로스백 | `bag_sling` | 일치 | 크로스백 일치 |
| acc | `a_scarf` | 목도리 | `winter27_44_01` | 비슷 | 목도리, 줄무늬 |
| acc | `a_backpack` | 책가방 | `bag_pack` | 비슷 | 책가방↔백팩 |
| glove | `gl_red` | 빨강 벙어리장갑 | `glove_mitten_01` | 비슷 | 벙어리장갑, 빨강↔분홍 |
| glove | `gl_bear` | 곰발 장갑 | — | 없음 |  |
| glove | `gl_snow` | 눈꽃 장갑 | — | 없음 |  |
| glove | `gl_blue` | 파랑 털장갑 | `glove_mitten_02` | 비슷 | 벙어리장갑, 파랑↔하늘 |
| glove | `gl_gray` | 줄무늬 장갑 | — | 없음 |  |
| glove | `gl_pink` | 핑크 털장갑 | — | 없음 |  |
| glove | `gl_mint` | 민트 하트장갑 | — | 없음 |  |
| glove | `gl_cream` | 폭신 크림장갑 | `glove_mitten_03` | 일치 | 크림 벙어리장갑 |
| outer | `o_cream` | 크림 판초 | — | 없음 |  |
| outer | `o_red` | 빨강 판초 | — | 없음 |  |
| outer | `o_snow` | 눈꽃 판초 | — | 없음 |  |
| outer | `o_bear` | 곰돌이 판초 | — | 없음 |  |
| outer | `o_plaid` | 체크 판초 | — | 없음 |  |
| outer | `o_pink` | 핑크 방울 판초 | — | 없음 |  |
| outer | `o_lav` | 라벤더 하트 판초 | — | 없음 |  |
| outer | `o_mint` | 민트 판초 | — | 없음 |  |
| prop | `x_tree` | 크리스마스 트리 | — | 없음 |  |
| prop | `x_sled` | 썰매 | — | 없음 |  |
| prop | `x_teddy` | 산타 곰돌이 | — | 없음 |  |
| prop | `x_snowman` | 눈사람 | — | 없음 |  |
| prop | `x_gift` | 선물 상자 | — | 없음 |  |
| prop | `x_santa` | 산타 모자 | — | 없음 |  |
| prop | `x_antler` | 루돌프 뿔 | — | 없음 |  |
| prop | `k_helmet_red` | 빨강 스키 헬멧 | — | 없음 |  |
| prop | `k_helmet_blue` | 파랑 스키 헬멧 | — | 없음 |  |
| prop | `k_helmet_pink` | 핑크 스키 헬멧 | — | 없음 |  |
| prop | `k_skis` | 스키와 스틱 | — | 없음 |  |
| prop | `k_board` | 스노보드 | — | 없음 |  |
| prop | `k_tube` | 눈썰매 튜브 | — | 없음 |  |

## 새 디자인에만 있는 항목 (실제 옷장에 연결되지 않음)

`feet_checks`(체크 슬립온), `feet_cleats`(하늘 운동화), `glove_navy`(남색 장갑), `hat_bucket`(버킷햇), `hat_polar`(곰 방한 모자), `hat_reverse`(거꾸로 모자), `pants_khaki`(카키 바지), `pants_track`(트랙 바지), `scarf_check`(체크 목도리), `set_overalls`(멜빵바지 세트), `top_baseball`(야구 티셔츠), `top_dino`(공룡 티셔츠), `top_dinohood`(공룡 후드), `top_hoodie`(주황 후드), `top_polo`(카라 티셔츠), `top_sailor`(줄무늬 티셔츠), `top_vest`(패딩 조끼), `watch_sky`(하늘 손목시계), `feb27_01_01`(하트 니트), `feb27_01_02`(눈꽃풀 티셔츠), `feb27_01_03`(잼 토스트 후드티), `feb27_02_01`(베리 주름치마), `feb27_02_02`(새싹 반바지), `feb27_02_03`(구름 포켓 반바지), `feb27_03_01`(날개 하트 가방), `feb27_03_02`(눈꽃풀 가방), `feb27_03_03`(어린양 가방), `feb27_04_01`(하트 구두), `feb27_04_02`(눈꽃풀 단화), `feb27_04_03`(어린양 운동화), `base_shirt_04`(노랑), `base_shirt_06`(아이보리), `base_bottom_04`(버터 반바지), `base_bottom_05`(꽃치마), `base_bottom_06`(긴 청바지), `base_shoe_03`(민트 운동화), `base_shoe_04`(햇살 슬립온), `base_shoe_06`(밤색 로퍼), `winter27_43_01`(눈꽃 니트), `winter27_43_02`(곰돌이 후드티), `winter27_43_03`(니트 원피스), `winter27_44_03`(구름 털가방), `winter27_45_03`(리본 운동화)

## 결정이 필요한 것
1. "비슷" 항목을 같은 아이템으로 볼지(보유 아이가 새 그림으로 바뀜) 별개로 둘지.
2. 새 후보 40개(1월 28 + 2월 12)의 지급 방식.
3. 실제 옷장을 새 캐릭터로 바꿀 때 기존 `ITEMS` 렌더러를 언제까지 남길지(기본값: 그대로 유지, 새 그림은 관리자 미리보기에서만).
