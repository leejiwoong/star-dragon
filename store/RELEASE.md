# 출시 순서와 지금 상태 (별가루 용오름)

> 낱말을 나눠 써요. **준비됨** = 파일이 있고 확인함 · **제출됨** = Play Console 에 올림 · **승인됨** = 구글 검토 통과.
> 2026-12-27 기준 제출된 것도 승인된 것도 없어요.

## 1. 상태표

| 항목 | 상태 | 누가 |
|-|-|-|
| 게임 소스(1.5.0) | 준비됨 | |
| 안드로이드 프로젝트(대상 SDK 36, 권한 없음) | 준비됨 (CI 빌드 결과는 Actions 에서 확인) | |
| 자동 스모크 | 준비됨 | |
| 시험 설치용 APK | 준비됨 (이 저장소 프리릴리스, 로그인 없이 받음) · 실제 폰 설치는 확인 안 됨 | 지웅님 폰 확인 |
| 스토어용 AAB | **서명 없음.** 업로드 키가 들어오면 서명본이 나와요 | 지웅님: 키 만들기 · Secrets 4개 |
| 개인정보처리방침 글과 공개 주소 | 준비됨(PRIVACY.md → https://leejiwoong.github.io/star-dragon/privacy/) | 운영자 이름·문의 이메일 결정 |
| 등록 글 | 초안 | 지웅님 확인 |
| 아이콘 512 | 임시본 | 원본 그림 필요 |
| 대표 이미지 · 스크린샷 | 없음 | 폰 화면 필요 |
| Play Console 앱 만들기 · 설문 · 비공개 테스트 | 시작 안 함 | 지웅님 (본인 확인이 끝난 뒤) |

## 2. 업로드 키 (지웅님이 직접)

이 앱만의 키를 따로 만드는 것을 권해요. Secrets 는 이 저장소(leejiwoong/star-dragon)의 Settings → Secrets and variables → Actions 에 넣어요. 저장소를 나눈 뒤라 이름 앞의 `SD_` 는 뺐어요(옛 이름 `SD_ANDROID_…` 은 더 이상 쓰지 않아요).

| Secret 이름 | 내용 |
|-|-|
| `ANDROID_KEYSTORE_B64` | 키 파일(.jks)을 Base64 로 바꾼 글 |
| `ANDROID_KEYSTORE_PASSWORD` | 키 저장소 비밀번호 |
| `ANDROID_KEY_ALIAS` | 키 이름 |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 |

- 네 개가 들어오면 다음 빌드부터 `star-dragon-<버전>-signed.aab` 가 나와요. 없으면 `…-UNSIGNED.aab` 가 나오고, 그 파일은 Play Console 에 올릴 수 없어요.
- 키 파일과 비밀번호는 저장소·문서·대화에 적지 않아요. 키를 잃어버리면 Play 앱 서명에 등록한 뒤라면 구글에 업로드 키 재설정을 요청할 수 있어요.

## 3. 개인정보처리방침 주소

스토어에 넣을 공개 주소는 **https://leejiwoong.github.io/star-dragon/privacy/** 예요.

- 저장소를 나누면서 이 저장소의 GitHub Pages 를 켰어요(Source: GitHub Actions).
- `PRIVACY.md` 를 고쳐 main 에 올리면 `.github/workflows/pages.yml` 이 웹 페이지를 다시 만들어 올려요. 웹 페이지를 따로 고치지 않아요.
- 저장소를 비공개로 바꾸면 이 주소가 끊길 수 있어요(무료 요금제 기준, 확인 필요).

## 4. 남은 순서

1. 폰에 시험 APK 를 깔아 확인(첫 안내, 소리, 뒤로 가기, 전체 화면, 화면 돌리기). 1.4.0 이 깔려 있으면 먼저 지워야 해요(기록이 사라져요).
2. 결제 방식·대상 연령·패키지 이름 결정(store/IAP.md, store/LISTING.md 7장).
3. 업로드 키 만들기 → Secrets 4개.
4. 폰 스크린샷과 대표 이미지 만들기, 아이콘 원본 교체.
5. Play Console: 앱 만들기 → 등록 글 → 설문(등급·데이터 보안·대상 연령) → 비공개 테스트(테스터 12명, 14일) → 프로덕션 신청.
