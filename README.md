# 별가루 용오름

달밤 바다의 이무기를 키워 서른일곱 가지 용으로 만드는 안드로이드 게임이에요. 물고기를 먹으면 자라고, 많이 먹은 물고기에 따라 다른 용으로 변해요.

- 패키지 `com.stardust.yongoreum` · 지금 버전 **1.6.1** (versionCode 8) · 최소 안드로이드 7.0(SDK 24) · 대상 SDK 36
- 대상 연령: 13세 미만 포함(2026-12-27 확정). 결제 없음.
- 빌드가 두 갈래예요. 게임 파일(`www/index.html`)은 같아요.

| 갈래 | 광고 | 권한 | 인터넷 |
|-|-|-|-|
| `noads` | 없음(광고 코드 없음) | 0개 | 쓰지 않음 |
| `ads` | 보상형 광고 하나(Google AdMob). 지금은 Google 공개 테스트용 ID 라 수익이 없어요 | 5개(인터넷 등, 모두 광고 SDK 가 넣어요). 광고 ID 권한 없음 | 광고를 받을 때만 |

- 게임 기록은 두 갈래 모두 기기 안(localStorage `star-dragon`)에만 저장돼요.
- 스토어에는 아직 올리지 않았어요. 제출한 것도 승인된 것도 없어요. 점검표는 `store/RELEASE.md` 에 있어요.
- 2027-01-01 확정: 처음 올릴 빌드는 1.6.1 `noads`, 무료, 대한민국 먼저, 대표 이미지 1안. 이지웅이 할 일은 `store/OWNER-STEPS.md` 에 차례대로 있어요.

## 받는 곳

| 무엇 | 주소 |
|-|-|
| 시험 설치용 APK (로그인 없이 받아요) | https://github.com/leejiwoong/star-dragon/releases |
| 1.6.1 광고 없음 | https://github.com/leejiwoong/star-dragon/releases/download/v1.6.1/star-dragon-1.6.1-noads-debug.apk |
| 1.6.1 테스트 광고 | https://github.com/leejiwoong/star-dragon/releases/download/v1.6.1/star-dragon-1.6.1-ads-TESTADS-debug.apk |
| 1.6.0 (두 파일) | https://github.com/leejiwoong/star-dragon/releases/tag/v1.6.0 |
| 1.5.0 | https://github.com/leejiwoong/star-dragon/releases/download/v1.5.0/star-dragon-1.5.0-debug.apk |
| 개인정보처리방침 | https://leejiwoong.github.io/star-dragon/privacy/ |

- 시험 APK는 저장소에 든 공개 디버그 키로 서명해요. 스토어에 올리는 파일이 아니에요.
- 1.6.1 두 파일은 패키지 이름과 서명 키가 같아서 한 폰에 하나만 깔려요. 1.5.0·1.6.0 시험 APK 위에는 덮어 설치돼요(서명이 같은 것은 CI 에서 확인했고, 실제 폰 설치는 확인하지 못했어요).
- **1.4.0 위에 덮어 설치되지 않아요.** 1.4.0을 서명한 키가 이 저장소에 없어요. 1.4.0을 지운 뒤에 깔아야 하고, 지우면 그 폰의 기록(레벨, 도감)은 사라져요.

## 폴더 구조

| 경로 | 내용 |
|-|-|
| `www/index.html` | 게임 전체(한 파일, 순수 WebGL) |
| `android/` | 게임 한 장을 화면 가득 보여 주는 안드로이드 프로젝트(WebView 껍데기). `app/src/main` 은 함께 쓰고, `app/src/noads` · `app/src/ads` 가 갈래별 코드예요 |
| `android/gradle.properties` | 광고 ID 두 줄(지금은 테스트용). 실제 값은 여기만 바꿔요 |
| `test/smoke.mjs` | 자동 스모크 테스트 84개(크롬으로 게임을 켜서 확인. 광고는 가짜 다리로 흐름만 봐요) |
| `store/` | 스토어 자료: 출시 점검표와 상태(RELEASE), 이지웅이 할 일(OWNER-STEPS), Console 에 붙일 글(CONSOLE), 이름·이메일 넣은 곳 기록(BLANKS), 등록 글 원본(LISTING), 설문 답(SURVEY), 가족 정책 점검표(FAMILY), 그림 자료 목록(GRAPHICS), 광고 설계(ADS), 소스 내력(SOURCE), 결정 전 결제 검토(IAP) |
| `store/testers/` | 비공개 테스트 준비물: 모집 글, 테스터 안내 한 장, 14일 관리표 양식, 프로덕션 신청 메모 양식. 테스터 이름·이메일이 든 파일은 저장소에 넣지 않아요 |
| `store/graphics/` | 스토어 그림 자료: 아이콘 512, 대표 이미지 2안, 폰 스크린샷 8장, 태블릿 스크린샷, 글 없는 원본(raw) |
| `PRIVACY.md` | 개인정보처리방침. 웹 페이지는 이 파일에서 만들어요 |
| `tools/privacy-html.cjs` | PRIVACY.md 를 웹 페이지로 바꾸는 도구 |
| `tools/store-shots.mjs` · `store-compose.mjs` | 스토어 그림을 찍고 만드는 도구(손으로 돌려요. CI 에서는 안 돌아요) |
| `tools/check-store-graphics.mjs` · `check-listing.mjs` | 스토어 그림 규격과 등록 글 점검(글자 수, 짧은 설명의 가격·홍보 낱말, CONSOLE.md 가 원본과 같은지) |
| `tools/fill-blanks.mjs` | 문서의 개발자 이름·문의 이메일 빈칸을 채우는 도구예요. 2027-01-01에 smartbear · ljw1235@gmail.com 으로 채웠고 지금 남은 빈칸은 0줄이에요. `--write` 를 붙이지 않으면 미리 보기만 해요 |
| `.github/workflows/star-dragon.yml` | main 에 올릴 때: 스모크 → 두 갈래 시험 APK · 스토어용 AAB → 점검 → 시험 APK 프리릴리스 |
| `.github/workflows/pages.yml` | PRIVACY.md 가 바뀌면 처리방침 웹 페이지를 다시 올려요 |
| `star-dragon.apk` | 1.4.0 설치 파일 원본(첫 커밋). 소스를 꺼낸 근거로 남겨 뒀어요 |

## 테스트

```
cd test
npm install
node smoke.mjs
```

크롬이 깔려 있어야 해요. 실패가 하나라도 있으면 종료 코드 1로 끝나요. 화면 그림과 결과는 `test/out` 에 남아요.

## 빌드

이 저장소는 GitHub Actions 에서 빌드해요. main 에 올리면 아래 차례로 돌아요.

1. 스모크 테스트
2. 두 갈래의 시험 설치용 APK(고정 디버그 키)와 스토어용 AAB
3. 결과물 점검: 패키지 이름, 버전, 대상 SDK 36, 게임 파일이 `www/index.html` 과 같은지. `noads` 는 권한 0개·광고 코드 없음, `ads` 는 허용한 권한만·광고 ID 권한 없음. 두 시험 APK 의 서명이 1.5.0 과 같은지
4. 광고 ID 가 테스트용이면 경고를 내고 파일 이름에 `TESTADS` 를 붙여요
5. AAB 서명: 업로드 키 Secrets 4개가 있으면 서명하고 서명한 인증서가 그 키인지 확인해요. 없으면 러너 안에서만 만들고 버리는 임시 키로 같은 길(Base64 → 키 파일 → `bundleNoadsRelease`)을 지나 서명 절차를 확인해요(올라가는 AAB 는 서명 없는 원본)
6. 그 버전의 프리릴리스가 아직 없으면 시험 APK 두 개를 프리릴리스로 올려요

직접 빌드하려면 JDK 21과 안드로이드 SDK(플랫폼 36)가 필요해요.

```
cd android
./gradlew assembleNoadsDebug assembleAdsDebug     # 시험 설치용 APK 두 개
./gradlew bundleNoadsRelease bundleAdsRelease     # 스토어용 AAB 두 개 (업로드 키가 없으면 서명 없음)
```

업로드 키와 Secrets 이름은 `store/RELEASE.md` 2장에 있어요. 키와 비밀번호는 저장소에 넣지 않아요. 서명된 AAB 는 Secrets 를 넣은 뒤 Actions 에서 직접 실행(Run workflow)하면 그 실행의 Artifacts `star-dragon-build` 에 `star-dragon-<버전>-noads-signed.aab` 로 나와요.

## 광고 (1.6.0부터)

- 2026-12-27에 인앱결제 대신 광고 수익 모델로 정했어요. 설계와 정책 근거는 `store/ADS.md` 에 있어요.
- 광고는 보상형 하나예요. 도감에서 광고 단추를 누르고 한 번 더 '볼래요'를 눌렀을 때만 떠요. 끝까지 보면 별가루 10개(하루 3번, 앱을 한 번 켠 동안 2번까지).
- 게임은 앱이 넣어 주는 다리 `window.SDAds` 가 있을 때만 광고 단추를 보여 줘요. 다리가 없으면(`noads`, 브라우저) 화면이 1.5.0과 같아요.
- 실제 광고 ID 는 없어요. AdMob 가입부터는 지웅님이 직접 해야 해요(`store/ADS.md` 8장).
- 광고 단추는 광고가 준비됐을 때만 보여요. 1.6.1부터는 도감이 열려 있는 동안 준비돼도 그 자리에서 보여요(초점과 읽던 자리는 그대로, 나타난 뒤 0.8초는 눌리지 않아요).
- 실제 폰에서 광고가 뜨는 것은 아직 확인하지 못했어요.

## 1.6.1에서 고친 것 (2026-12-27)

1.6.0을 에뮬레이터에서 돌려 보고 찾은 두 가지예요. 게임 규칙, 보상 수, 광고 횟수, 저장 형식(v:1)은 그대로예요.

| 무엇 | 전 | 후 |
|-|-|-|
| 광고 단추 | 앱을 켜고 곧바로 도감을 열면 광고가 준비돼도 단추가 안 나왔어요. 닫았다 다시 열어야 했어요 | 도감이 열려 있는 동안 준비되면 그 자리에서 나와요. 초점과 읽던 자리는 그대로 두고, 묻는 칸이 열려 있으면 건드리지 않고, 광고를 보는 중에는 안 나와요. 자리가 밀려 잘못 누르지 않게 나타난 뒤 0.8초는 눌리지 않아요 |
| 저장 안전망 | 별가루가 바뀔 때만 저장했어요 | 화면이 가려지거나(홈, 다른 앱, 광고) 페이지를 떠날 때, 마지막 저장 뒤로 달라진 것이 있으면 한 번 더 저장해요. 저장 기록을 읽기 전에는 쓰지 않고, 달라진 것이 없으면 쓰지 않아요 |

- 저장 쪽은 코드를 읽어 보니 별가루가 바뀌는 길(먹기, 연속 보너스, 첫 만남, 상어, 높이 뛰기, 광고 보상)은 모두 그 자리에서 저장하고 있었어요. 에뮬레이터에서 본 '4 차이'의 원인은 코드만으로는 확정하지 못했어요. 안전망은 저장이 한 번 실패했을 때를 받쳐 줘요.
- 릴리스 글은 CI 가 빌드 때 만들어요(파일 이름, SHA-256, 설치 안내). 바뀐 내용은 이 장에 적어요.

## 저장소 이력

이 게임은 처음에 여름방학 채집왕 저장소(`leejiwoong/summer-catch`)의 다른 가지에 들어 있었어요. 2026-12-27에 이 저장소로 나눴어요.

| 무엇 | 분리 전 | 분리 후 |
|-|-|-|
| 저장소 | https://github.com/leejiwoong/summer-catch | https://github.com/leejiwoong/star-dragon |
| 가지 | `star-dragon-store` (소스), `star-dragon-app` (1.4.0 설치 파일만) | `main` |
| CI | `star-dragon-store` 에 올릴 때만 | `main` 에 올릴 때와 직접 돌릴 때 |
| 시험 APK | 릴리스 `star-dragon-v1.5.0` (summer-catch) | 릴리스 `v1.5.0` 부터 (이 저장소) |
| 개인정보처리방침 주소 | github.com/leejiwoong/summer-catch/blob/star-dragon-store/PRIVACY.md | https://leejiwoong.github.io/star-dragon/privacy/ |
| 업로드 키 Secrets 이름 | `SD_ANDROID_…` (채집왕 키와 구분하려고 앞에 SD_) | `ANDROID_…` (이 저장소 전용이라 접두 없음) |

- 옮긴 것: 가지 `star-dragon-store` 의 커밋 3개(71ca2e5 → a13dec2 → 26b458d)를 해시 그대로. 소스, 안드로이드 프로젝트, 테스트, CI, 스토어 문서가 모두 들어 있어요. 1.5.0 시험 APK 는 같은 파일을 이 저장소 릴리스에 다시 올렸어요.
- 안 옮긴 것: 옛 저장소의 가지 `star-dragon-app`, `star-dragon-store` 와 릴리스 `star-dragon-v1.5.0` 은 그대로 남아 있어요. 지우지 않았어요. 채집왕 쪽 소스와 릴리스는 이 저장소와 상관없어요.
- 앞으로 별가루 용오름은 이 저장소에서만 고쳐요.

## 알아 둘 것

- 소스는 1.4.0 설치 파일에서 꺼낸 것이에요. 게임을 처음 만든 Claude 아티팩트와 비교한 결과는 `store/SOURCE.md` 에 있어요(1.4.0보다 새 내용 없음).
- 글꼴(East Sea Dokdo, Gowun Batang)은 SIL Open Font License 1.1이고, 쓰는 글자만 남겨 파일 안에 들어 있어요. 1.5.0부터 새로 넣은 글은 기기 기본 글꼴로 보여요.
- 게임 규칙, 성장, 도감, 저장 형식(v:1)은 1.4.0부터 그대로예요. 1.4.0·1.5.0 기록이 그대로 읽혀요(스모크 확인).
- 실제 폰 설치는 아직 확인하지 못했어요.
