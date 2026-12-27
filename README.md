# 별가루 용오름

달밤 바다의 이무기를 키워 서른일곱 가지 용으로 만드는 안드로이드 게임이에요. 물고기를 먹으면 자라고, 많이 먹은 물고기에 따라 다른 용으로 변해요.

- 패키지 `com.stardust.yongoreum` · 지금 버전 **1.5.0** (versionCode 6) · 최소 안드로이드 7.0(SDK 24) · 대상 SDK 36
- 권한 없음. 인터넷을 쓰지 않고, 기록은 기기 안(localStorage `star-dragon`)에만 저장돼요.
- 스토어에는 아직 올리지 않았어요. 지금 상태는 `store/RELEASE.md` 에 있어요.

## 받는 곳

| 무엇 | 주소 |
|-|-|
| 시험 설치용 APK (로그인 없이 받아요) | https://github.com/leejiwoong/star-dragon/releases |
| 1.5.0 APK 바로 받기 | https://github.com/leejiwoong/star-dragon/releases/download/v1.5.0/star-dragon-1.5.0-debug.apk |
| 개인정보처리방침 | https://leejiwoong.github.io/star-dragon/privacy/ |

- 시험 APK는 저장소에 든 공개 디버그 키로 서명해요. 스토어에 올리는 파일이 아니에요.
- **1.4.0 위에 덮어 설치되지 않아요.** 1.4.0을 서명한 키가 이 저장소에 없어요. 1.4.0을 지운 뒤에 깔아야 하고, 지우면 그 폰의 기록(레벨, 도감)은 사라져요.

## 폴더 구조

| 경로 | 내용 |
|-|-|
| `www/index.html` | 게임 전체(한 파일, 순수 WebGL) |
| `android/` | 게임 한 장을 화면 가득 보여 주는 안드로이드 프로젝트(WebView 껍데기) |
| `test/smoke.mjs` | 자동 스모크 테스트(크롬으로 게임을 켜서 확인) |
| `store/` | 스토어 자료 초안: 등록 글(LISTING), 출시 순서와 상태(RELEASE), 결제 판단(IAP), 소스 내력(SOURCE), 아이콘 |
| `PRIVACY.md` | 개인정보처리방침. 웹 페이지는 이 파일에서 만들어요 |
| `tools/privacy-html.cjs` | PRIVACY.md 를 웹 페이지로 바꾸는 도구 |
| `.github/workflows/star-dragon.yml` | main 에 올릴 때: 스모크 → 시험 APK · 스토어용 AAB → 점검 → 시험 APK 프리릴리스 |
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
2. 시험 설치용 APK(고정 디버그 키)와 스토어용 AAB
3. 결과물 점검: 패키지 이름, 버전, 대상 SDK 36, 권한 없음, APK 안의 게임 파일이 `www/index.html` 과 같은지
4. AAB 서명: 업로드 키 Secrets 가 있으면 서명하고, 없으면 버리는 임시 키로 서명 절차만 확인해요(올라가는 AAB 는 서명 없는 원본)
5. 그 버전의 프리릴리스가 아직 없으면 시험 APK 를 프리릴리스로 올려요

직접 빌드하려면 JDK 21과 안드로이드 SDK(플랫폼 36)가 필요해요.

```
cd android
./gradlew assembleDebug     # 시험 설치용 APK
./gradlew bundleRelease     # 스토어용 AAB (업로드 키가 없으면 서명 없음)
```

업로드 키와 Secrets 이름은 `store/RELEASE.md` 2장에 있어요. 키와 비밀번호는 저장소에 넣지 않아요.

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
- 글꼴(East Sea Dokdo, Gowun Batang)은 SIL Open Font License 1.1이고, 쓰는 글자만 남겨 파일 안에 들어 있어요. 1.5.0에서 새로 넣은 글은 기기 기본 글꼴로 보여요.
- 실제 폰 설치는 아직 확인하지 못했어요.
