# 이지웅이 할 일, 차례대로 (별가루 용오름 1.6.1 · `noads`)

> 2027-01-01 기준. 여기부터는 계정 주인만 할 수 있는 일이에요. 아직 아무것도 제출하지 않았어요.
> 비밀번호 · 키 · 토큰 값은 이 문서에도, 대화에도 적지 않아요.
> '앱 만들기' 화면의 칸 이름은 2027-01-01에 실제 화면에서 본 것을 전달받아 적었어요(앱은 만들지 않았어요). 그 밖의 메뉴 이름은 공식 도움말 기준이에요.

## 끝난 것

| 무엇 | 언제 |
|-|-|
| 개발자 계정 본인 확인 (계정 이름 smartbear) | 2026-12-31 |
| 전화번호 확인 (연락처 · 개발자 전화번호 둘 다 '전화번호 확인됨') | 2027-01-01 |
| 개발자 이름 smartbear, 문의 이메일 ljw1235@gmail.com 정하기 | 2027-01-01 확정. 문서와 처리방침 웹 페이지에 넣었어요(store/BLANKS.md) |

## 남은 것

| # | 할 일 | 어디서 | 무엇을 보고 |
|-|-|-|-|
| 1 | **패키지 이름 최종 확인**: `com.stardust.yongoreum` | | store/LISTING.md 5장. 4번에서 앱을 만들면 굳어요. 바꾸려면 4번 전에 알려 주세요 |
| 2 | **키 도우미 더블클릭**: 묻는 대로 비밀번호 한 번 입력 → 서명 빌드 시작 '예' → AAB 내려받기 '예' | 이 PC: `C:\Users\misop\play-release\setup-upload-keys.cmd` | 한 번에 업로드 키 만들기, Secrets 4개 넣기, '별가루 용오름 빌드' 돌리기, AAB 내려받기까지 해요. 키 파일(`C:\Users\misop\play-upload-keys`)과 비밀번호는 이지웅만 보관해요 |
| 3 | **서명된 AAB 확인**: `star-dragon-1.6.1-noads-signed.aab` | `C:\Users\misop\play-release\aab\star-dragon\` | 이름이 `noads-signed` 인 것만 써요. `UNSIGNED`, `ads`, `TESTADS` 가 붙은 것은 올리지 않아요 |
| 4 | **앱 만들기**: 아래 '앱 만들기 화면' 표대로 | Play Console → 앱 만들기 | store/CONSOLE.md 1장 |
| 5 | **글과 그림 넣기**: 짧은 설명, 자세한 설명, 아이콘, 대표 이미지(1안), 폰 8장, 태블릿 4장, 카테고리, 연락처 이메일 ljw1235@gmail.com | 스토어 등록정보 · 스토어 설정 | store/CONSOLE.md 2~3장, 그림은 `store/graphics/` |
| 6 | **앱 콘텐츠 선언**: 처리방침 주소 → 앱 접근(로그인 없음) → 광고(없음) → 콘텐츠 등급 설문 → 대상 연령(6~8세, 9~12세 추천) → 데이터 보안(수집 · 공유 없음) | 앱 콘텐츠 | store/CONSOLE.md 4장, 답의 근거는 store/SURVEY.md |
| 7 | **내부 테스트**(선택, 권장): 3번의 AAB 올리기 → 본인 계정을 테스터로 → 폰에 깔아 확인 | 테스트 → 내부 테스트 | store/CONSOLE.md 6장 |
| 8 | **비공개 테스트**: 국가 대한민국, 테스터 12명 이상(15명 권장) 이메일 넣기 → 같은 AAB → 검토 제출 → 초대 링크 보내기 → **14일 연속** 유지 | 테스트 → 비공개 테스트 | `store/testers/` (모집 글, 안내 한 장, 관리표). 어린이 대상이라 검토가 7일 넘게 걸릴 수 있어요 |
| 9 | **프로덕션 신청**: 12명이 14일을 채운 뒤 질문 세 부분에 답. 예상 설치 수는 가장 낮은 구간(추천안, 변경 가능) | 대시보드 | `store/testers/PRODUCTION-APPLICATION.md` |
| 10 | **마지막 제출**: 신청이 받아들여지면 프로덕션 트랙에 출시 만들기 → 국가 대한민국 → 검토로 보내기 | 프로덕션 | 이 단추는 이지웅만 눌러요 |

## 앱 만들기 화면 (4번)

| 칸 | 넣을 값 |
|-|-|
| 앱 이름(30자) | 별가루 용오름 |
| 패키지 이름 | `com.stardust.yongoreum` → '사용 가능 여부 확인'. 2027-01-01에 '사용 가능한 패키지 이름'으로 나왔어요 |
| 기본 언어 | 한국어. 화면은 영어(미국)로 열리니 꼭 바꿔요 |
| 앱 또는 게임 | 게임 |
| 유료 또는 무료 | 무료. 무료로 게시한 앱은 나중에 유료로 못 바꿔요 |
| 선언 세 가지 | 개발자 프로그램 정책, Play 앱 서명 서비스 약관, 미국 수출법. 직접 읽고 체크해요 |

## 2번이 안 될 때 손으로 하는 길

1. Secrets 4개(이름만): `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. 넣는 곳: https://github.com/leejiwoong/star-dragon/settings/secrets/actions
2. '별가루 용오름 빌드' → Run workflow → Branch main → Run (`release_overwrite` 는 끈 채로): https://github.com/leejiwoong/star-dragon/actions/workflows/star-dragon.yml
3. 초록 체크가 뜨면(10분 안팎) 그 실행 맨 아래 Artifacts → `star-dragon-build` 를 내려받아 풀어요. 실행 요약에 'AAB 두 개: 업로드 키로 서명됨'이 보여요.

- 도우미만 다시 쓸 때: `-CheckOnly`(상태만 보기), `-FetchOnly`(내려받기만), `-Games star-dragon`(이 게임만).

## 알아 둘 것

- 2번을 하기 전에는 서명된 파일이 나오지 않아요(이름이 `…-UNSIGNED.aab` 로 나와요). 2027-01-01 아침 기준 Secrets 는 0/4 예요.
- 2번의 빌드는 버전이 그대로(1.6.1)라서 새 프리릴리스를 만들지 않아요. 기존 릴리스는 그대로예요.
- AAB 를 한 번 올린 뒤 게임을 고쳐 다시 올리려면 versionCode 를 9로 올린 새 빌드가 필요해요.
- 실제 폰에서 게임이 잘 도는지는 아직 아무도 확인하지 못했어요. 7번에서 꼭 봐 주세요(첫 안내, 소리, 뒤로 가기, 전체 화면, 화면 돌리기, 도감의 개인정보 안내, 껐다 켜도 기록이 남는지).
