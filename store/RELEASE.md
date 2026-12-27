# 출시 순서와 지금 상태 (별가루 용오름 1.6.0)

> 2026-12-27 기준. **지금은 전부 '준비됨(초안)'이에요.** Play Console 에 제출한 것도, Google 이 승인한 것도 없어요.
> 결정된 것: 저장소 분리(leejiwoong/star-dragon) · 인앱결제 대신 광고 수익 모델(store/ADS.md) · 대상 연령 13세 미만 포함.

## 1. 상태표

| 항목 | 지금 | 남은 일 · 누가 |
|-|-|-|
| 게임 소스(1.6.0) | 준비됨(초안) | |
| 안드로이드 프로젝트(대상 SDK 36, 두 갈래 `noads` · `ads`) | 준비됨(초안). CI 가 매번 빌드하고 권한을 점검해요 | |
| 자동 스모크 | 준비됨(초안). 72개 | |
| 시험 설치용 APK 두 개 | 준비됨(초안). 프리릴리스에서 로그인 없이 받아요. 실제 폰 설치는 확인 못 함 | 지웅님 폰 확인 |
| 스토어용 AAB 두 개 | 준비됨(초안). **서명 없음.** `ads` 는 테스트 광고 ID 라 올리면 안 돼요 | 지웅님: 업로드 키 · Secrets 4개 |
| 광고(보상형, 테스트 ID) | 준비됨(초안). 실제 폰에서 광고가 뜨는지 확인 못 함 | 지웅님: 폰 확인, AdMob 계정(store/ADS.md 8·11장) |
| 개인정보처리방침 글과 공개 주소 | 준비됨(초안). https://leejiwoong.github.io/star-dragon/privacy/ | 운영자 이름·문의 이메일 결정 |
| 등록 글 | 준비됨(초안). store/LISTING.md | 지웅님 확인 |
| 설문 답(광고, 대상 연령, 등급, 데이터 보안) | 준비됨(초안). store/SURVEY.md | 지웅님: 연령대 고르기 |
| 가족 정책 점검표 | 준비됨(초안). store/FAMILY.md | |
| 아이콘 512 | 준비됨(초안). `store/graphics/icon/icon-512.png`. 게임에서 다시 그린 선명한 것. 앱 안 아이콘과 조금 달라요(store/GRAPHICS.md 4장) | 지웅님 확인 |
| 대표 이미지 · 스크린샷 | 준비됨(초안). 대표 이미지 2안, 폰 8장, 태블릿 7인치 4장 · 10인치 4장 · 16:9 맞춤 4장. 목록과 규격은 store/GRAPHICS.md | 지웅님: 대표 이미지 1안·2안 고르기, 태블릿 묶음 고르기 |
| Play Console 앱 만들기 · 설문 입력 · 비공개 테스트 | 시작 안 함 | 지웅님(본인 확인이 끝난 뒤) |

## 2. 업로드 키 (지웅님이 직접)

이 앱만의 키를 따로 만드는 것을 권해요. Secrets 는 이 저장소(leejiwoong/star-dragon)의 Settings → Secrets and variables → Actions 에 넣어요. 저장소를 나눈 뒤라 이름 앞의 `SD_` 는 뺐어요(옛 이름 `SD_ANDROID_…` 은 더 이상 쓰지 않아요).

| Secret 이름 | 내용 |
|-|-|
| `ANDROID_KEYSTORE_B64` | 키 파일(.jks)을 Base64 로 바꾼 글 |
| `ANDROID_KEYSTORE_PASSWORD` | 키 저장소 비밀번호 |
| `ANDROID_KEY_ALIAS` | 키 이름 |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 |

- 네 개가 들어오면 다음 빌드부터 AAB 이름이 `…-signed.aab` 로 나와요. 없으면 `…-UNSIGNED.aab` 가 나오고, 그 파일은 Play Console 에 올릴 수 없어요.
- 키 파일과 비밀번호는 저장소·문서·대화에 적지 않아요. 키를 잃어버리면 Play 앱 서명에 등록한 뒤라면 Google 에 업로드 키 재설정을 요청할 수 있어요.

## 3. 개인정보처리방침 주소

스토어에 넣을 공개 주소는 **https://leejiwoong.github.io/star-dragon/privacy/** 예요.

- 저장소를 나누면서 이 저장소의 GitHub Pages 를 켰어요(Source: GitHub Actions).
- `PRIVACY.md` 를 고쳐 main 에 올리면 `.github/workflows/pages.yml` 이 웹 페이지를 다시 만들어 올려요. 웹 페이지를 따로 고치지 않아요.
- 저장소를 비공개로 바꾸면 이 주소가 끊길 수 있어요(무료 요금제 기준, 확인 필요).

## 4. 빌드 결과물과 이름

| 파일 | 무엇 | 어디 |
|-|-|-|
| `star-dragon-<버전>-noads-debug.apk` | 시험 설치용. 광고 없음, 권한 없음 | 프리릴리스, Actions 아티팩트 |
| `star-dragon-<버전>-ads-TESTADS-debug.apk` | 시험 설치용. 테스트 광고(수익 없음) | 프리릴리스, Actions 아티팩트 |
| `star-dragon-<버전>-noads-UNSIGNED.aab` | 스토어용(서명 없음) | Actions 아티팩트 |
| `star-dragon-<버전>-ads-TESTADS-UNSIGNED.aab` | 스토어용(서명 없음, 테스트 광고 ID). **올리면 안 돼요** | Actions 아티팩트 |

- 실제 광고 ID 를 넣으면 `TESTADS` 가 빠지고, 업로드 키가 들어오면 `UNSIGNED` 가 `signed` 로 바뀌어요.
- 두 시험 APK 는 패키지 이름과 서명 키가 같아서 한 폰에 하나만 깔려요. 1.5.0 시험 APK 와도 같은 키라 그 위에 덮어 설치돼요(서명이 같은 것은 CI 에서 확인. 실제 폰 설치는 확인 못 함).
- 1.4.0 이 깔려 있으면 먼저 지워야 해요(서명 키가 달라요). 지우면 그 폰의 기록이 사라져요.

## 5. 남은 순서

1. 폰에 `noads` 시험 APK 를 깔아 확인(첫 안내, 소리, 뒤로 가기, 전체 화면, 화면 돌리기, 도감의 개인정보 안내).
2. 폰에 `ads` 시험 APK 를 깔아 확인(store/ADS.md 11장. 특히 광고를 5초 뒤에 닫을 수 있는지).
3. 결정: 스토어에 처음 올릴 빌드(`noads` 추천), 운영자 이름·문의 이메일, 대상 연령대, 패키지 이름(store/LISTING.md 5장).
4. 업로드 키 만들기 → Secrets 4개.
5. 그림 자료 고르기: 대표 이미지 1안·2안, 폰 스크린샷(글 있는 판 · 글 없는 판), 태블릿 묶음(store/GRAPHICS.md). 그림은 PC 크롬에서 찍은 것이라, 1번에서 폰 화면과 다르게 보이면 다시 찍어요.
6. Play Console: 앱 만들기 → 등록 글 → 설문(store/SURVEY.md) → 비공개 테스트 → 프로덕션 신청. 13세 미만을 대상에 넣으면 검토가 길어질 수 있어요.
7. 광고를 켤 때: AdMob 가입부터 store/ADS.md 8장 차례로. 실제 광고 ID 는 `android/gradle.properties` 두 줄.