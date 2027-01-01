# 출시 점검표와 지금 상태 (별가루 용오름 1.6.1 · `noads`)

> 2027-01-01 기준. **제출됨 0개, 승인됨 0개.** Play Console 에 앱이 아직 없어요. 아래에서 가장 앞선 상태가 '준비됨'이에요.
> 개발자 계정(개인, 이름 smartbear)은 2026-12-31에 본인 확인을 통과했고, 2027-01-01에 전화번호 확인도 끝났어요(전달받은 내용. 이 저장소에서 확인한 것은 아니에요). 계정 쪽에서 막힌 것은 없고 '앱 만들기'가 열려 있어요.
> 2027-01-01 확정: 개발자 이름 **smartbear**, 문의 이메일 **ljw1235@gmail.com**. 사업자 등록 없음, 무료, 광고 없음, 결제 없음.
> 2027-01-01 확정: 처음 올릴 빌드는 **1.6.1 `noads`**, 무료, 대한민국 먼저, 대표 이미지 1안. 대상 연령 13세 미만 포함은 2026-12-27 확정.
> 이지웅이 누를 순서만 보려면 **store/OWNER-STEPS.md**, 이름 · 이메일을 넣은 곳과 Console 에 남은 칸은 **store/BLANKS.md**, Console 에 붙일 글은 **store/CONSOLE.md** 예요.

상태는 네 가지로만 적어요: 준비 안 됨 · 준비됨 · 제출됨 · 승인됨.

## 1. 점검표

| 항목 | 상태 | 근거 | 남은 일 · 누가 |
|-|-|-|-|
| 게임 소스 1.6.1 (versionCode 8) | 준비됨 | `www/index.html`, 태그 v1.6.1(b5a5a76), 스모크 84개 통과(CI) | |
| 대상 API 레벨 | 준비됨 | `android/app/build.gradle`: compileSdk 36, targetSdk 36, minSdk 24. 새 앱 요건은 API 36 이상(6장) | |
| AAB 를 만드는 길(CI · 서명 절차) | 준비됨 | `.github/workflows/star-dragon.yml` 의 build 작업. 업로드 키가 없을 때는 러너 안 임시 키로 `bundleNoadsRelease` 서명 연습까지 통과해야 끝나요 | |
| 서명된 `noads` AAB 파일 | 준비 안 됨 | 업로드 키와 Secrets 4개가 아직 없어요. 지금 나오는 것은 `star-dragon-1.6.1-noads-UNSIGNED.aab`(올릴 수 없음) | 이지웅: 키 도우미 `setup-upload-keys.cmd` 더블클릭(2장) |
| 시험 설치용 APK | 준비됨 | 프리릴리스 v1.6.1 의 `star-dragon-1.6.1-noads-debug.apk`. 실제 폰 설치는 확인 못 함 | 이지웅: 폰에서 확인 |
| 스토어 그림 | 준비됨 | `store/graphics/`: 아이콘 512, 대표 이미지 1안, 폰 8장, 태블릿 16:9 4장. `node tools/check-store-graphics.mjs` 전부 '맞음'(store/GRAPHICS.md 6장) | 이지웅: 올리기 |
| 등록 글(이름, 짧은 설명, 자세한 설명) | 준비됨 | store/LISTING.md, store/CONSOLE.md. `node tools/check-listing.mjs` 전부 '맞음' | 이지웅: 붙여 넣기 |
| 개인정보처리방침 | 준비됨 | https://leejiwoong.github.io/star-dragon/privacy/ (HTTP 200), 원본 `PRIVACY.md`, 앱 안은 도감 → 개인정보 안내. 문의 칸에 smartbear · ljw1235@gmail.com (2027-01-01) | 이지웅: 주소 입력 |
| 데이터 보안 답 | 준비됨 | store/SURVEY.md 5장: 수집 없음, 공유 없음. 근거는 권한 0개(CI 가 매번 확인) | 이지웅: 입력 |
| 콘텐츠 등급 설문 답 | 준비됨 | store/SURVEY.md 3장 | 이지웅: 입력 |
| 대상 연령 · 가족 정책 | 준비됨 | store/SURVEY.md 2장, store/FAMILY.md | 이지웅: 연령대 고르기(추천 6~8세, 9~12세) |
| 광고 선언 | 준비됨 | '광고 없음'. `noads` 에 광고 코드가 없는 것을 CI 가 확인 | 이지웅: 입력 |
| 인앱결제 · 광고 설정 | 준비됨(할 일 없음) | `noads` 에는 결제 코드도 광고 코드도 없어요. Console 에서 상품이나 광고 단위를 만들 일이 없어요 | |
| 앱 접근(로그인) 안내 | 준비됨 | 로그인 없음. store/SURVEY.md 6장 | 이지웅: 입력 |
| 테스터 준비(12명 · 14일) | 준비됨(양식만) | `store/testers/`: 모집 글, 테스터 안내, 14일 관리표. 모집한 사람은 0명 | 이지웅: 모집 |
| 개발자 계정 | 준비됨 | 본인 확인 통과(2026-12-31), 전화번호 확인됨(2027-01-01). 둘 다 전달받은 내용이에요 | |
| Play Console 앱 만들기 · 내부 테스트 · 비공개 테스트 · 프로덕션 신청 | 준비 안 됨 | 앱이 없어요 | 이지웅(store/OWNER-STEPS.md) |
| 실제 폰 확인 | 준비 안 됨 | 에뮬레이터에서만 봤어요(2026-12-27, 2027-01-01). 에뮬레이터 결과는 실제 폰 결과가 아니에요 | 이지웅: 폰에 시험 APK 설치 |
| 광고(`ads` 갈래) | 이번 출시와 상관없음 | 테스트 광고 ID 그대로. `ads` AAB 는 올리면 안 돼요 | 나중에(store/ADS.md) |

## 2. 업로드 키와 서명

키는 이지웅이 만들어요. 세 게임이 같이 쓰는 도우미 `C:\Users\misop\play-release\setup-upload-keys.cmd` 를 이지웅이 더블클릭하면 돼요. 키 파일과 비밀번호는 저장소 · 문서 · 대화에 적지 않아요.

도우미가 하는 일(도우미 설명을 전달받아 적었어요. 이 저장소 작업에서는 돌려 보지 않았어요):

- 업로드 키를 `C:\Users\misop\play-upload-keys` 에 만들어요(PKCS12, 키 이름 `upload`, 비밀번호는 이지웅이 한 번 입력).
- 이 저장소에 Secrets 4개를 넣어요. 2027-01-01 아침 기준으로는 0/4 예요.
- '별가루 용오름 빌드'를 main 에서 직접 실행(workflow_dispatch)할지 물어봐요.
- 끝난 실행의 아티팩트 `star-dragon-build` 를 `C:\Users\misop\play-release\aab\star-dragon\` 에 내려받을지 물어봐요.
- 비밀이 아닌 요약을 `upload-keys-result.txt` 에 적어요.
- 옵션: `-CheckOnly`(상태만 보기), `-FetchOnly`(내려받기만), `-Games star-dragon`(이 게임만).

도우미를 쓰지 않을 때는 아래를 손으로 해요.

Secrets 넣는 곳: https://github.com/leejiwoong/star-dragon/settings/secrets/actions

| Secret 이름 | 내용 | CI 가 넘겨 주는 곳 |
|-|-|-|
| `ANDROID_KEYSTORE_B64` | 키 저장소 파일을 Base64 로 바꾼 글 | 풀어서 러너 임시 폴더의 `upload.jks` → `UPLOAD_KEYSTORE_PATH` |
| `ANDROID_KEYSTORE_PASSWORD` | 키 저장소 비밀번호 | `UPLOAD_KEYSTORE_PASSWORD` |
| `ANDROID_KEY_ALIAS` | 키 이름(alias) | `UPLOAD_KEY_ALIAS` |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 | `UPLOAD_KEY_PASSWORD` |

워크플로와 Gradle 이 실제로 하는 일(2027-01-01에 파일을 읽고 정리):

| 물음 | 답 |
|-|-|
| 어느 워크플로 | `.github/workflows/star-dragon.yml` (이름 '별가루 용오름 빌드') |
| 언제 도나 | main 에 올릴 때, 그리고 직접 실행(workflow_dispatch). 직접 실행 단추는 Actions → 별가루 용오름 빌드 → Run workflow |
| 서명된 `noads` AAB 를 만드는 작업 | `build` 작업의 '스토어용 AAB 두 갈래' 단계(`./gradlew bundleNoadsRelease bundleAdsRelease`) |
| 서명하는 조건 | `ANDROID_KEYSTORE_B64` 가 있으면 서명해요. 나머지 세 개 중 하나라도 없으면 없는 이름을 알려 주고 멈춰요 |
| 키 이름(alias) | Secret `ANDROID_KEY_ALIAS` 값을 그대로 써요. 정해진 이름은 없어요. 키 저장소에 그 이름의 키가 없으면 빌드 전에 멈춰요 |
| 키 저장소 형식 | PKCS12 는 CI 서명 연습에서 통과를 확인해요. JKS 도 읽힐 것으로 보여요(추정: `storeType` 을 정하지 않아 JDK 21 기본 로더가 두 형식을 읽어요. JKS 로는 돌려 보지 않았어요) |
| Base64 | 줄바꿈 · 공백이 섞여 있어도 풀어요 |
| 서명 확인 | `jarsigner -verify` 통과 + AAB 를 서명한 인증서가 Secrets 의 키와 같은지 + 저장소의 공개 디버그 키가 아닌지 |
| 서명된 AAB 가 나오는 곳 | 그 실행의 Artifacts → `star-dragon-build`(zip, 30일 보관) 안의 `star-dragon-1.6.1-noads-signed.aab`. 릴리스에는 올리지 않아요 |
| 요약에 찍히는 것 | 업로드 인증서의 SHA-256 지문(공개 정보). Play Console 의 '업로드 키 인증서'와 맞춰 볼 수 있어요. 키 · 비밀번호는 찍지 않아요 |
| versionCode | `android/app/build.gradle` 의 `versionCode 8` 한 줄. CI 가 자동으로 올리지 않아요. Play 에 한 번 올린 번호는 다시 못 써서, 다시 올릴 때는 9로 올려야 해요 |
| 키가 없을 때 | AAB 는 서명 없이 나오고(`…-UNSIGNED.aab`), '서명 연습' 단계가 러너 안에서만 만든 임시 키로 같은 길(Base64 → 키 파일 → Gradle → `bundleNoadsRelease`)을 지나가 봐요. 임시 키와 서명된 연습 파일은 그 자리에서 지워요 |

- `ads` AAB 도 같은 키로 서명돼 나오지만 테스트 광고 ID 라서 이름에 `TESTADS` 가 붙어요. 올리면 안 돼요.
- 키를 잃어버리면 Play 앱 서명에 등록한 뒤라면 Google 에 업로드 키 재설정을 요청할 수 있어요.
- 서명된 AAB 를 받은 run 은 버전이 같아서 새 프리릴리스를 만들지 않아요(v1.6.1 이 이미 있어요).

## 3. 개인정보처리방침 주소

스토어에 넣을 공개 주소는 **https://leejiwoong.github.io/star-dragon/privacy/** 예요.

- `PRIVACY.md` 를 고쳐 main 에 올리면 `.github/workflows/pages.yml` 이 웹 페이지를 다시 만들어 올려요. 웹 페이지를 따로 고치지 않아요.
- 2027-01-01에 기준 버전 표기를 1.6.1로 고쳤어요. 내용은 2026-12-27과 같아요.
- 2027-01-01에 문의 칸을 채웠어요: 개발자 smartbear, 이메일 ljw1235@gmail.com. 넣은 곳의 기록은 store/BLANKS.md 에 있어요.
- 저장소를 비공개로 바꾸면 이 주소가 끊길 수 있어요(무료 요금제 기준, 확인 필요).

## 4. 빌드 결과물과 이름

| 파일 | 무엇 | 어디 |
|-|-|-|
| `star-dragon-<버전>-noads-debug.apk` | 시험 설치용. 광고 없음, 권한 없음 | 프리릴리스, Actions 아티팩트 |
| `star-dragon-<버전>-ads-TESTADS-debug.apk` | 시험 설치용. 테스트 광고(수익 없음) | 프리릴리스, Actions 아티팩트 |
| `star-dragon-<버전>-noads-UNSIGNED.aab` | 스토어용인데 서명 없음(지금). 올릴 수 없어요 | Actions 아티팩트 `star-dragon-build` |
| `star-dragon-<버전>-noads-signed.aab` | **스토어에 올릴 파일**(Secrets 를 넣은 뒤) | Actions 아티팩트 `star-dragon-build` |
| `star-dragon-<버전>-ads-TESTADS-….aab` | 테스트 광고 ID. **올리면 안 돼요** | Actions 아티팩트 `star-dragon-build` |
| `SHA256SUMS.txt` | 위 파일들의 SHA-256 | Actions 아티팩트 `star-dragon-build` |

- 두 시험 APK 는 패키지 이름과 서명 키가 같아서 한 폰에 하나만 깔려요. 1.5.0 시험 APK 와도 같은 키라 그 위에 덮어 설치돼요(서명이 같은 것은 CI 에서 확인. 실제 폰 설치는 확인 못 함).
- 1.4.0 이 깔려 있으면 먼저 지워야 해요(서명 키가 달라요). 지우면 그 폰의 기록이 사라져요.
- 스토어에서 받는 앱은 Google 의 앱 서명 키로 서명돼서 시험 APK 가 깔린 폰에는 덮어 설치되지 않을 거예요(추정: Play 앱 서명의 일반 동작. 이 앱으로 해 보지는 못했어요). 테스터는 시험 APK 를 먼저 지우는 것이 안전해요.

## 5. 남은 순서

이지웅이 할 일은 **store/OWNER-STEPS.md** 에 차례대로 적었어요. 줄이면 이래요.

1. 패키지 이름 최종 확인 → 2. 키 도우미 더블클릭(키 · Secrets · 서명 빌드 · AAB 내려받기) → 3. 서명된 AAB 확인 → 4. Console 앱 만들기 → 5. 글 · 그림 붙여 넣기 → 6. 앱 콘텐츠 선언 → 7. 내부 테스트 → 8. 비공개 테스트(12명 · 14일) → 9. 프로덕션 신청 → 10. 마지막 제출.

본인 확인, 전화번호 확인, 개발자 이름 · 문의 이메일 정하기는 끝났어요.

광고를 켤 때는 따로예요: AdMob 가입부터 store/ADS.md 8장 차례로. 실제 광고 ID 는 `android/gradle.properties` 두 줄.

## 6. 공식 요건 (2027-01-01에 직접 읽고 확인)

| 요건 | 공식 내용 | 이 프로젝트 | 출처 |
|-|-|-|-|
| 새 앱의 대상 API 레벨 | 2026-08-31부터 새 앱과 업데이트는 Android 16(API 36) 이상 | targetSdk 36, compileSdk 36. 맞아요. 올릴 것이 없어요 | https://support.google.com/googleplay/android-developer/answer/11926878 , https://developer.android.com/google/play/requirements/target-sdk |
| 새 개인 계정의 테스트 요건 | 2023-11-13 뒤에 만든 개인 계정은 비공개 테스트에 12명 이상이 14일 연속 참여한 뒤에 프로덕션을 신청할 수 있어요. 비공개 테스트는 앱 설정을 끝낸 뒤에 열 수 있고, 내부 테스트는 조건이 없어요 | `store/testers/` 준비 | https://support.google.com/googleplay/android-developer/answer/14151465 |
| 데이터 보안 양식 | 수집이 없는 앱도 양식을 내고 처리방침 주소를 넣어야 해요. 기기 안에서만 처리하고 밖으로 보내지 않는 데이터는 신고 대상이 아니에요. 비공개 테스트부터 필요하고 내부 테스트만 할 때는 안 내도 돼요 | 수집 없음 · 공유 없음(store/SURVEY.md 5장) | https://support.google.com/googleplay/android-developer/answer/10787469 |
| 가족 정책 | 대상에 어린이가 하나라도 있으면 전부 적용돼요: 아이에게 맞는 콘텐츠, 웹사이트를 그대로 싼 앱이 아닐 것, Console 답이 정확할 것, 아이 정보 수집을 공개할 것, 어린이만 대상인 앱은 광고 ID · 위치 권한을 쓰지 말 것 | store/FAMILY.md | https://support.google.com/googleplay/android-developer/answer/9893335 |
| 대상 연령 설문 | 이 설문 전에 광고 선언, 앱 접근 안내, 처리방침 주소를 먼저 넣어야 해요. 연령대는 5세 이하, 6~8, 9~12, 13~15, 16~17, 18세 이상. 어린이가 들어가면 검토가 7일 넘게 걸릴 수 있어요 | store/SURVEY.md 2장 | https://support.google.com/googleplay/android-developer/answer/9867159 |

- 그림 규격과 글자 수 한도는 2026-12-27에 읽은 것이에요(store/GRAPHICS.md 1장). 오늘 다시 읽지는 않았어요.
- 대상 API 요건은 지난 두 번 모두 8월 31일에 올라갔어요(API 35는 2025년, API 36은 2026년). 지금 요건(API 36)은 오늘 읽은 것이고, 다음 요건이 언제 무엇으로 바뀌는지는 그 문서에 아직 없었어요.

## 7. 에뮬레이터의 통신 기록 (2026-12-27의 '16:13 기록' 다시 보기, 2027-01-01)

에뮬레이터 결과예요. 실제 폰 결과가 아니에요.

| 물음 | 2027-01-01에 본 것 |
|-|-|
| `noads` 1.6.1 을 지우고 새로 깔면 | 권한 0개. 시스템의 네트워크 권한 표에 이 앱은 '권한 없음'(PERMISSION_NONE)으로 올라 있었어요 |
| 깔기만 했을 때(켜기 전) | 이 앱 앞으로 잡힌 통신 기록 0건(0바이트). `adb` 로 설치하는 것은 앱의 통신량에 잡히지 않았어요 |
| 5분 플레이 뒤 | 0건(0바이트) |
| 강제 종료 뒤 다시 켜고 나서 | 0건(0바이트) |
| 2026-12-27 기록(수신 약 2.87MB, 꼬리표 0x6001)은 | 그날 15:00~17:00 한 칸에 뭉쳐 있었어요. 그 칸에는 광고 없는 빌드를 쓴 시간과 테스트 광고 빌드를 쓴 시간(16:14~16:58)이 같이 들어 있어요. 두 빌드는 패키지 이름이 같아서 에뮬레이터 안에서 같은 번호(uid)를 써요 |
| 꼬리표 0x6001 은 누가 쓰나 | 같은 에뮬레이터에서 Google 앱 두 개(Gboard, 그리고 Google Play 서비스로 보이는 앱)의 기록에도 있었어요. Google 쪽 코드가 붙이는 꼬리표로 보여요. `noads` 에는 Google 코드가 없어요(CI 가 매번 확인) |

- 판단: **원인을 좁혔어요(추정).** 그 2.87MB 는 같은 번호를 쓰던 테스트 광고 빌드의 통신이었을 가능성이 커요. 통신 기록이 2시간 단위로만 남아서 '16:13'이라는 시각은 기록 자체로는 가릴 수 없고, 그날의 원본 출력이 남아 있지 않아 확정하지는 못했어요.
- 오늘 테스트 광고 빌드로 광고를 한 번 띄웠을 때는 0x6001 이 다시 나오지 않았어요(다른 꼬리표 0x1804 로 잡혔어요). 그래서 '확정'이 아니라 '추정'이에요.
- 출시하는 것은 `noads` 예요. 인터넷 권한이 없으면 앱이 직접 통신할 수 없고, 오늘 잰 값도 0이었어요.
