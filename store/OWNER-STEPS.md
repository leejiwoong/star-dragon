# 이지웅이 할 일, 차례대로 (별가루 용오름 1.6.1 · `noads`)

> 2027-01-01 기준. 여기부터는 계정 주인만 할 수 있는 일이에요. 아직 아무것도 제출하지 않았어요.
> 비밀번호 · 키 · 토큰 값은 이 문서에도, 대화에도 적지 않아요.
> Console 화면의 메뉴 이름은 직접 보지 못하고 공식 도움말 기준으로 적었어요.

| # | 할 일 | 어디서 | 무엇을 보고 |
|-|-|-|-|
| 0 | 스토어에 공개할 **개발자 이름과 문의 이메일** 정하기 | | store/BLANKS.md. 정해지면 `node tools/fill-blanks.mjs` 로 문서를 채워요(처리방침 웹 페이지는 저절로 다시 올라가요) |
| 1 | **전화번호 인증** 끝내기 | Play Console 계정(smartbear) | Console 안내대로. 본인 확인은 2026-12-31에 통과했어요 |
| 2 | **업로드 키 만들기**: 공통 도우미 실행 | 이 PC: `C:\Users\misop\play-release\setup-upload-keys.ps1` | 도우미가 묻는 대로. 키 파일과 비밀번호는 이지웅만 보관해요 |
| 3 | **Secrets 4개 확인**(이름만): `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | https://github.com/leejiwoong/star-dragon/settings/secrets/actions | 네 이름이 목록에 보이면 돼요. 값은 다시 볼 수 없어요 |
| 4 | **워크플로 돌리기**: '별가루 용오름 빌드' → Run workflow → Branch main → Run (`release_overwrite` 는 끈 채로) | https://github.com/leejiwoong/star-dragon/actions/workflows/star-dragon.yml | 초록 체크가 뜰 때까지(10분 안팎) |
| 5 | **서명된 AAB 받기**: 그 실행 맨 아래 Artifacts → `star-dragon-build` 내려받아 풀기 → `star-dragon-1.6.1-noads-signed.aab` | 4번에서 돌린 실행 화면 | 이름이 `noads-signed` 인 것만. `UNSIGNED`, `ads`, `TESTADS` 가 붙은 것은 올리지 않아요. 실행 요약에 'AAB 두 개: 업로드 키로 서명됨'이 보여요 |
| 6 | **앱 만들기**: 이름 별가루 용오름, 기본 언어 한국어(ko-KR), 게임, 무료. 정책 · 수출 법규 선언은 직접 읽고 체크 | Play Console → 앱 만들기 | store/CONSOLE.md 1장 |
| 7 | **글과 그림 넣기**: 짧은 설명, 자세한 설명, 아이콘, 대표 이미지(1안), 폰 8장, 태블릿 4장, 카테고리, 연락처 이메일 | 스토어 등록정보 · 스토어 설정 | store/CONSOLE.md 2~3장, 그림은 `store/graphics/` |
| 8 | **앱 콘텐츠 선언**: 처리방침 주소 → 앱 접근(로그인 없음) → 광고(없음) → 콘텐츠 등급 설문 → 대상 연령(6~8세, 9~12세 추천) → 데이터 보안(수집 · 공유 없음) | 앱 콘텐츠 | store/CONSOLE.md 4장, 답의 근거는 store/SURVEY.md |
| 9 | **내부 테스트**(선택, 권장): 5번의 AAB 올리기 → 본인 계정을 테스터로 → 폰에 깔아 확인 | 테스트 → 내부 테스트 | store/CONSOLE.md 6장. 첫 업로드 때 Play 앱 서명 안내를 읽고 동의는 직접 |
| 10 | **비공개 테스트**: 국가 대한민국, 테스터 12명 이상(15명 권장) 이메일 넣기 → 같은 AAB(또는 내부 테스트에서 승격) → 검토 제출 → 초대 링크 보내기 → **14일 연속** 유지 | 테스트 → 비공개 테스트 | `store/testers/` (모집 글, 안내 한 장, 관리표). 어린이 대상이라 검토가 7일 넘게 걸릴 수 있어요 |
| 11 | **프로덕션 신청**: 12명이 14일을 채운 뒤 대시보드 → 프로덕션 신청 → 질문 세 부분에 답 | 대시보드 | `store/testers/PRODUCTION-APPLICATION.md` |
| 12 | **마지막 제출**: 신청이 받아들여지면 프로덕션 트랙에 출시 만들기 → 국가 대한민국 → 검토로 보내기 | 프로덕션 | 이 단추는 이지웅만 눌러요 |

## 알아 둘 것

- 2번을 하기 전에는 5번 파일이 나오지 않아요(이름이 `…-UNSIGNED.aab` 로 나와요).
- 4번은 버전이 그대로(1.6.1)라서 새 프리릴리스를 만들지 않아요. 기존 릴리스는 그대로예요.
- 패키지 이름 `com.stardust.yongoreum` 은 9번에서 첫 AAB 를 올리는 순간 굳어요. 바꾸려면 그 전에 알려 주세요(store/LISTING.md 5장).
- 9번이나 10번에서 AAB 를 한 번 올린 뒤 게임을 고쳐 다시 올리려면 versionCode 를 9로 올린 새 빌드가 필요해요.
- 0번이 끝나기 전에도 1~6번과 9번은 할 수 있어요. 7번의 연락처 이메일과 처리방침 문의 칸은 0번이 있어야 채워져요.
- 실제 폰에서 게임이 잘 도는지는 아직 아무도 확인하지 못했어요. 9번에서 꼭 봐 주세요(첫 안내, 소리, 뒤로 가기, 전체 화면, 화면 돌리기, 도감의 개인정보 안내, 껐다 켜도 기록이 남는지).
