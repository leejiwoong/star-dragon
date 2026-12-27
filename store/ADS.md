# 광고 수익 모델 설계 (별가루 용오름 1.6.1)

> 상태: **준비됨(초안).** 2026-12-27 결정(인앱결제 대신 광고)에 따라 만들었어요.
> 광고는 Google 이 공개한 **테스트용 ID** 로만 들어 있어요. AdMob 계정도, 실제 광고 ID도, 수익도 없어요. Play Console 에 제출하거나 승인받은 것은 없어요.
> 정책 내용은 2026-12-27에 공식 문서를 읽은 것이에요. 문장마다 출처 주소를 붙였어요. [판단]은 정책 문장이 아니라 해석이에요.

## 1. 결론

| 항목 | 고른 것 |
|-|-|
| 대상 | 13세 미만 포함(확정). 광고에서는 모든 사용자를 아동으로 다뤄요 |
| 광고 방식 | **보상형 광고 하나만.** 아이가 도감에서 광고 단추를 직접 누르고, 한 번 더 '볼래요'를 눌렀을 때만 떠요 |
| 넣지 않는 것 | 배너, 전면 광고, 앱을 켤 때 뜨는 광고, 놀이 화면의 광고, 저절로 뜨는 광고 |
| 보상 | 끝까지 봤을 때만 별가루 10개. 하루 3번, 앱을 한 번 켠 동안 2번까지 |
| SDK | Google AdMob (`com.google.android.gms:play-services-ads` 25.6.0). Google Play 가족 자체 인증 광고 SDK 목록에 있어요 |
| 꼭 켜는 설정 | 아동 대상 처리(CHILD), 광고 등급 G, 맞춤 광고 끔, 광고 ID 권한 제거 |
| 빌드 | 두 갈래. `noads`(광고 코드 없음, 권한 0개)와 `ads`(광고 SDK). 게임 파일은 같아요 |
| 보호자 확인(보호자 게이트) | 넣지 않았어요. Google Play 가족 정책의 광고 요건에 없어요(7장) |
| 출시 순서 추천 | 1단계 `noads` 로 출시 → 2단계 `ads` 는 실제 폰에서 '5초 뒤 닫을 수 있는지'를 확인한 뒤(11장) |

## 2. 왜 보상형 하나만인가

정책이 방식의 순위를 정해 주지는 않아요. 아래는 정책 문장에 이 게임을 대 본 판단이에요.

| 방식 | 정책 | 이 게임에 대 보면 | 판단 |
|-|-|-|-|
| 결과 화면 배너 | 전체 화면이 아니고 놀이를 방해하지 않는 광고는 5초 넘게 있어도 돼요. 한 화면에 광고는 하나만, 평소 누르던 자리에 갑자기 나타나면 안 돼요 (https://support.google.com/googleplay/android-developer/answer/9893335) | **이 게임에는 결과 화면이 없어요.** 쓰러지거나 판이 끝나는 일이 없어요. 놀이 화면은 화면 전체를 쓰고 손가락이 계속 움직여서 잘못 누르기 쉬워요. 도감 창에 두면 탭·닫기 단추 옆에 저절로 나타나요 | 넣지 않음 |
| 보상형 | 금지가 아니에요. 다만 놀이를 방해하는 광고는 보상형·선택형도 5초 뒤에 닫을 수 있어야 해요 (같은 문서). 매번 보상을 분명히 알리고, 사용자가 고른 뒤에만 띄우고, 약속한 보상을 꼭 줘야 해요 (https://support.google.com/admob/answer/7313578) | 아이가 직접 누를 때만 떠요. 안 봐도 게임에 손해가 없어요. 놀이 화면이 아니라 도감 안에 있어요 | **고름(조건부, 11장)** |
| 전면 광고 | 앱을 켠 직후, 레벨 시작 때, 놀이 중에 예상 밖으로 뜨면 금지예요 (https://support.google.com/googleplay/android-developer/answer/9857753) | 판이 나뉘지 않는 게임이라 '사이'가 없어요. 어디에 넣어도 놀이를 끊어요 | 넣지 않음 |

- 조사 결과(2026-12-27)의 추천은 '결과 화면 배너 하나를 먼저, 보상형은 실제 폰 확인 뒤'였어요. 이 게임은 결과 화면이 없어서 배너를 둘 자리가 없어요. 그래서 **'광고 없는 빌드를 먼저, 보상형은 실제 폰 확인 뒤'** 로 바꿨어요. 보상형에 붙는 조건은 조사 결과를 그대로 따랐어요. [판단]
- 감정을 건드려 광고를 보게 하는 것은 가족 정책 위반이에요 (https://support.google.com/googleplay/android-developer/answer/9893335). 그래서 단추에는 보상만 적었고, 재촉하는 글·남은 시간 표시·우는 그림은 없어요.

## 3. SDK

| 항목 | 값 | 근거 |
|-|-|-|
| SDK | Google AdMob (Google Mobile Ads SDK) | |
| Maven | `com.google.android.gms:play-services-ads:25.6.0` | 2026-12-27 기준 최신 (https://dl.google.com/dl/android/maven2/com/google/android/gms/play-services-ads/maven-metadata.xml) |
| 가족 자체 인증 목록 | 있음. 19.0.0 이상이 자체 인증 버전 | https://support.google.com/googleplay/android-developer/answer/9283445 |
| 아동 처리 때 광고 ID 미전송 | 20.6.0 이상 권장 | https://support.google.com/admob/answer/11402075 |
| 다른 광고 SDK · 미디에이션 | 없음 | 아동에게는 자체 인증 SDK 만 써야 해요 (https://support.google.com/googleplay/android-developer/answer/9893335) |
| 들어가는 곳 | `ads` 갈래에만 (`android/app/build.gradle` 의 `adsImplementation`) | CI 가 `noads` APK 에 광고 코드가 없는지 확인해요 |

- 목록에서 버전이 빠질 수 있어요. 새로 올리거나 업데이트하기 전마다 목록과 SDK Index 를 다시 봐야 해요 (https://support.google.com/googleplay/android-developer/answer/9283445, https://play.google.com/sdks/details/com-google-android-gms-play-services-ads).

## 4. 반드시 켜는 설정

| 설정 | 어디에 | 근거 | 확인 |
|-|-|-|-|
| 아동 대상 처리 `setAgeRestrictedTreatment(AgeRestrictedTreatment.CHILD)` | `android/app/src/ads/java/com/stardust/yongoreum/Ads.java` (SDK 를 켜기 전) | https://developers.google.com/admob/android/targeting , https://support.google.com/admob/answer/6219315 | 코드에 있고 빌드됨. 실제 광고 요청에 실리는지는 확인 못 함 |
| 광고 등급 G `setMaxAdContentRating(MAX_AD_CONTENT_RATING_G)` | 같은 파일 | https://developers.google.com/admob/android/targeting | 같음 |
| 맞춤 광고 끔 `setPublisherPrivacyPersonalizationState(DISABLED)` | 같은 파일 | 같은 문서. 아동 처리만으로도 맞춤 광고·리마케팅이 꺼지지만 한 번 더 걸었어요 | 같음 |
| 설정을 SDK 초기화 전에 | 같은 파일. `MobileAds.initialize()` 앞에서 설정해요 | https://developers.google.com/admob/android/quick-start | 코드 순서로 확인 |
| 광고 ID 권한 제거 (`com.google.android.gms.permission.AD_ID`) | `android/app/src/ads/AndroidManifest.xml` (`tools:node="remove"`) | https://support.google.com/googleplay/android-developer/answer/11043825 , https://support.google.com/googleplay/android-developer/answer/6048248 | **CI 가 매번 확인**(APK 와 AAB 에 없음) |
| 광고 서비스 권한 3개 제거 (`ACCESS_ADSERVICES_AD_ID` · `_ATTRIBUTION` · `_TOPICS`) | 같은 파일 | 빼는 방법: https://privacysandbox.google.com/private-advertising/setup/android/setup-api-access . 아동 앱에서 꼭 빼야 한다는 문장은 못 찾았어요. 관심 기반 광고를 하지 않으니 뺐어요 [판단] | CI 가 매번 확인. 빼도 광고가 잘 나오는지는 실제 폰에서 확인 못 함 |
| 테스트 광고 ID 만 사용 | `android/gradle.properties` 두 줄 | https://developers.google.com/admob/android/test-ads | CI 가 테스트 ID 면 경고를 내고 파일 이름에 TESTADS 를 붙여요 |
| 모든 사용자를 아동으로 처리 | 나이를 묻지 않고 한 가지 설정만 써요 | 대상이 아동뿐이면 연령 확인 화면 요구가 없어요 (https://support.google.com/googleplay/android-developer/answer/9285070) | 설계. Play Console 대상 연령을 어떻게 고르느냐에 달려 있어요(SURVEY.md 2장) |
| 게임 화면은 인터넷 차단 | `MainActivity.java` 의 `setBlockNetworkLoads(true)` | 광고 갈래에 인터넷 권한이 생겨도 게임 파일은 바깥 주소를 부르지 않게 [판단] | 스모크가 '바깥 요청 없음'을 확인. 실제 폰에서는 확인 못 함 |
| 저절로 뜨는 광고 없음 | 광고를 띄우는 길은 `SDAds.show()` 하나뿐이고, 게임은 '볼래요' 단추에서만 불러요 | https://support.google.com/googleplay/android-developer/answer/9893335 | 스모크가 '단추를 누르기 전에는 한 번도 안 띄움'을 확인 |

## 5. 광고가 뜨는 자리와 흐름

1. 놀이 화면에는 광고도 광고 단추도 없어요.
2. 도감을 열면 레벨 글 바로 아래에 단추가 하나 있어요: **[광고] 광고 보고 별가루 10개 받기**. 그 아래에 남은 횟수가 적혀 있어요.
   - 광고가 준비됐을 때만 보여요. 준비가 안 됐거나, 인터넷이 없거나, 횟수를 다 썼으면 단추가 없어요.
   - 1.6.1부터: 도감이 열려 있는 동안 광고가 준비되면 그 자리에서 단추가 나와요(1.6.0은 닫았다 다시 열어야 나왔어요). 초점과 읽던 자리는 그대로 두고, 나타난 뒤 0.8초는 눌리지 않아요. 눌러도 3번의 묻는 칸이 먼저 열려요. 스모크가 확인해요.
   - `noads` 빌드에서는 이 단추가 아예 없어요.
3. 단추를 누르면 그 자리에 한 번 더 물어요: "짧은 광고를 끝까지 보면 별가루 10개를 받아요. 안 봐도 괜찮아요." 그리고 같은 크기의 단추 둘, **안 볼래요 / [광고] 볼래요**.
4. '볼래요'를 누르면 광고가 떠요(광고 SDK 의 전체 화면).
5. 끝난 뒤:

| 일어난 일 | 게임 |
|-|-|
| 끝까지 봄 | 별가루 10개, 도감이 닫히고 "별가루 10개를 받았어요" 알림 |
| 중간에 닫음 | 보상 없음. 알림 없이 도감 그대로. 횟수도 줄지 않아요 |
| 광고를 못 띄움, 인터넷 없음 | 보상 없음. 알림 없이 원래 화면 |

| 빈도 제한 | 값 | 적는 곳 |
|-|-|-|
| 하루 | 3번 | 기기 안 `star-dragon-ui` 의 `ad` (날짜와 횟수). 게임 기록에는 안 적어요 |
| 앱을 한 번 켠 동안 | 2번 | 적지 않아요(앱을 끄면 처음부터) |

- 이 게임에는 '한 판'이 없어서 '앱을 한 번 켠 동안'을 한 판으로 봤어요.
- 광고 갈래의 권한(1.6.0 빌드에서 확인한 값)은 SURVEY.md 4장에 있어요.

## 6. 보상을 별가루 10개로 한 까닭

| 따져 본 것 | 내용 |
|-|-|
| 게임에 있는 것 | 재화는 별가루(경험치) 하나예요. 쓰러짐, 목숨, 기다리는 시간, 잠긴 곳이 없어요. '이어 하기' 같은 보상은 줄 수 없어요 |
| 이미 있는 덤 | 상어 쫓아내기 +5, 6마리 연속 +4, 처음 만난 친구 +3, 높이 뛰기 +2 |
| 광고 보상 | +10. 상어를 두 번 쫓아낸 만큼이에요. 하루에 많아야 30 |
| 레벨에 드는 별가루 | 레벨 1→2에 10, 레벨 10쯤에 약 100, 그 뒤로 조금씩 늘어 한 레벨에 420까지 |
| 판단 | 처음 며칠은 눈에 띄고, 뒤로 갈수록 작아져요. 안 봐도 놀이로 금방 모을 수 있는 양이라 균형이 깨지지 않아요. 용의 모습을 정하는 '먹이 비중'은 건드리지 않아요 |
| 저장 | 게임 기록(`star-dragon`, v:1)의 모양은 그대로예요. 별가루 값만 늘어요. 스모크가 칸 이름이 같은지 확인해요 |
| AdMob 보상 조건 | 현금처럼 쓰이면 안 되고 앱 안에서만 쓰여야 해요. 별가루는 팔거나 넘길 수 없어요 (https://support.google.com/admob/answer/7313578) |

- 수익만 보면 보상이 작아서 보는 사람이 적을 수 있어요. 얼마나 보는지는 실제로 재 봐야 해요(10장).

## 7. 보호자 확인(보호자 게이트)이 필요한가

**결론: 넣지 않았어요.**

| 따져 본 것 | 내용 | 근거 |
|-|-|-|
| Google Play 가족 정책의 광고 요건 | 보호자 게이트라는 말이 없어요. 광고 앞에서 어른 확인을 하라는 문장도 없어요 | https://support.google.com/googleplay/android-developer/answer/9893335 |
| 같은 정책에서 어른의 조치를 요구하는 곳 | 소셜 기능에서 아이가 개인정보를 주고받을 때뿐이에요. 이 게임에는 없어요 | 같은 문서 |
| AdMob 보상형 정책 | 아이가 직접 눌러 보는 것을 막는 문장이 없어요 | https://support.google.com/admob/answer/7313578 |
| Apple | Kids Category 는 보호자 게이트를 요구해요. 이 앱은 안드로이드만이라 해당 없어요 | https://developer.apple.com/app-store/review/guidelines/ (1.3) |
| 결제 · 바깥 링크 · 개인정보 입력 | 없어요. 앱 안 개인정보 안내도 글만 있고 링크가 아니에요 | |

- 대신 넣은 것: 두 번 눌러야 광고가 떠요(잘못 누름 방지). 놀이 화면에는 단추가 없어요. 하루 3번까지예요.
- 다시 따져야 하는 때: 결제를 넣을 때, 앱 안에 바깥으로 나가는 링크나 문의 메일 단추를 넣을 때, iOS 로 낼 때, Google 정책이 바뀔 때.
- 확인 못 한 것: Google 이 광고 앞 보호자 게이트를 '권장'하는지는 확인하지 못했어요(Teacher Approved 기준 문서를 읽지 못했어요). 광고를 누르면 광고 SDK 가 스토어나 브라우저를 열 수 있는데, 이것은 인증 SDK 의 표준 동작이고 앱이 막을 수는 없어요.

## 8. 계정이 있어야 하는 단계 (지웅님이 직접)

여기부터는 제가 하지 않았고 할 수도 없어요. 가입, 약관 동의, 본인 확인, 결제·세금 정보가 들어가요.

| 차례 | 무엇 | 누가 | 근거 |
|-|-|-|-|
| 1 | AdMob 가입(Google 계정, 거주 국가 선택. 국가는 나중에 못 바꿔요), 약관 동의 | 지웅님 | https://support.google.com/admob/answer/7356219 |
| 2 | 결제 정보 입력(이름, 계정 유형, 주소). 승인까지 보통 24시간, 드물게 2주 | 지웅님 | 같은 문서 |
| 3 | AdMob 에 앱 등록 → **앱 ID** 받기 | 지웅님 | https://developers.google.com/admob/android/quick-start |
| 4 | 보상형 광고 단위 만들기 → **광고 단위 ID** 받기 | 지웅님 | https://developers.google.com/admob/android/rewarded |
| 5 | AdMob 에서 이 앱의 최대 광고 등급을 G 로 맞추기(코드에도 걸려 있지만 계정 쪽에서도) | 지웅님 | https://support.google.com/admob/answer/7562142 (이 문서는 주소만 확인했고 본문은 읽지 못했어요) |
| 6 | app-ads.txt: 스토어 등록정보의 개발자 웹사이트 맨 위 주소에 올리기 | 지웅님이 값 확인 → 제가 파일을 올릴 수 있어요 | https://support.google.com/admob/answer/9363762 |
| 7 | 세금 정보, 본인 확인(요청 뒤 45일 안), 주소 확인 PIN(우편, 4개월 안), 지급 수단 | 지웅님 | https://support.google.com/admob/answer/3001017 , https://support.google.com/admob/answer/13030080 , https://support.google.com/admob/answer/2772208 |
| 8 | Play Console: '광고 포함' 선언, 데이터 보안, 대상 연령 설문(SURVEY.md) | 지웅님 | https://support.google.com/googleplay/android-developer/answer/9859455 |

**3·4번에서 받은 값을 주시면 제가 바꿀 곳은 한 파일 두 줄이에요.**

| 파일 | 줄 | 지금 값(테스트용) | 바꿀 값 |
|-|-|-|-|
| `android/gradle.properties` | 9 | `sdAdmobAppId=ca-app-pub-3940256099942544~3347511713` | AdMob 앱 ID |
| `android/gradle.properties` | 10 | `sdRewardedUnitId=ca-app-pub-3940256099942544/5224354917` | 보상형 광고 단위 ID |

- 광고 ID 는 비밀이 아니에요(앱 안에 그대로 들어가요). 저장소에 적어도 돼요.
- 값을 바꾸면 CI 의 경고가 사라지고 파일 이름에서 TESTADS 가 빠져요.
- app-ads.txt 는 개발자 웹사이트의 맨 위 주소(`https://<사이트>/app-ads.txt`)에 있어야 해요. 지금 처리방침 주소는 `leejiwoong.github.io/star-dragon/` 아래라서 그대로는 맞지 않을 수 있어요. 개발자 웹사이트를 무엇으로 할지 정해야 해요(확인 필요).
- 개발 중에 실제 광고 ID 로 광고를 눌러 보면 계정이 정지될 수 있어요. 시험은 테스트 ID 빌드로만 해요 (https://developers.google.com/admob/android/rewarded).

## 9. Play Console 신고 항목

`noads` 와 `ads` 에서 답이 달라져요. 두 경우를 나란히 적은 표는 **store/SURVEY.md** 에 있어요.

| 항목 | `ads` 빌드를 올릴 때 | 근거 |
|-|-|-|
| 광고 | '예, 광고 포함'. 스토어에 '광고 포함' 표시가 붙어요 | https://support.google.com/googleplay/android-developer/answer/9859455 |
| 대상 연령 및 콘텐츠 | 13세 미만 포함. 광고 질문에는 '가족 자체 인증 광고 SDK 만 사용' | https://support.google.com/googleplay/android-developer/answer/9285070 |
| 데이터 보안 | 대략적인 위치(IP), 앱 상호작용, 비정상 종료 로그·진단, 기기 또는 기타 ID 를 수집·공유로 신고 | https://developers.google.com/admob/android/privacy/play-data-disclosure , https://support.google.com/googleplay/android-developer/answer/10787469 |
| 개인정보처리방침 | 광고 SDK, 받는 정보, 공유 상대(Google), 아동 설정을 적어요(PRIVACY.md 에 반영) | https://support.google.com/googleplay/android-developer/answer/9888076 |
| 새로운 기능 | 광고가 생겼다고 알리기 | https://support.google.com/googleplay/android-developer/answer/9893335 |

## 10. 예상 수익

**넣지 않았어요. 실측 필요.** 아동 대상·비맞춤 광고·보상형의 단가와 이 게임의 시청 비율에 대해 근거로 쓸 공개 수치를 확인하지 못했어요. 아동용 광고는 전체 광고의 일부라 광고가 덜 채워질 수 있다는 것만 문서에 있어요 (https://support.google.com/admob/answer/6223431).

## 11. `ads` 빌드를 스토어에 올리기 전에 실제 폰으로 확인할 것

시험 파일: 릴리스의 `star-dragon-1.6.1-ads-TESTADS-debug.apk` (테스트 광고, 수익 없음).

| 확인 | 왜 | 안 되면 |
|-|-|-|
| **보상형 광고를 5초 뒤에 닫을 수 있는가** | 가족 정책의 광고 형식 요건이에요. AdMob 보상형이 아동 처리에서 이 조건을 맞추는지 공식 문장을 확인하지 못했어요 | 보상형을 빼고 `noads` 로만 가요 |
| 광고 위에 "Test Ad" 표시가 보이는가 | 테스트 광고가 맞는지 (https://developers.google.com/admob/android/test-ads) | 실제 광고면 누르지 말고 알려 주세요 |
| 끝까지 보면 별가루 10개가 들어오는가, 중간에 닫으면 안 들어오는가 | 스모크는 가짜 다리로만 확인했어요 | 고쳐요 |
| 비행기 모드에서 광고 단추가 안 보이는가 | 광고가 없으면 단추를 숨겨요 | 고쳐요 |
| 광고가 끝난 뒤 전체 화면·소리·놀이가 그대로 돌아오는가 | 광고는 다른 화면으로 떴다가 돌아와요 | 고쳐요 |
| 광고 내용이 아이에게 맞는가 | 등급 G 를 걸었지만 실제 광고는 계정이 있어야 볼 수 있어요 | AdMob 에서 광고 종류를 막아요 |

## 12. 확인하지 못한 것

- 실제 폰에서 광고가 뜨는 것. 이 PC에는 안드로이드 SDK와 폰이 없어요. CI 빌드와 가짜 다리 스모크까지만 확인했어요.
- 한국법: 맞춤 광고를 끈 광고 SDK 가 받는 정보(IP, 앱 세트 ID, 본 기록)가 만 14세 미만 아동의 법정대리인 동의 대상인지에 대한 공식 판단은 확인하지 못했어요. 개인정보보호위원회는 아동이 주 이용자인 서비스에 맞춤형 광고 목적의 행태정보 수집 도구를 넣지 말라고 권고해요 (https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=C020010000&nttId=9888). 아동 처리 설정은 이 방향과 맞지만 [판단], `ads` 빌드를 내기 전에 개인정보위 문의나 전문가 확인을 권해요.
- 여러 연령대를 함께 고른 앱이 모든 사용자를 아동으로 처리하면 연령 확인 화면을 빼도 되는지에 대한 분명한 문장은 확인하지 못했어요. 그래서 대상 연령은 아동 연령대만 고르는 쪽을 추천해요(SURVEY.md 2장).
- 광고 서비스 권한 3개를 빼도 광고 채움에 영향이 없는지.
- AdMob 의 앱 검토 절차와 기간, 한국에서의 세금 정보 요구 여부.

## 13. 한눈에 보는 구현 파일

| 파일 | 내용 |
|-|-|
| `android/app/build.gradle` | 두 갈래(`noads`, `ads`), 광고 SDK 는 `ads` 에만 |
| `android/gradle.properties` | 광고 ID 두 줄(지금은 테스트용) |
| `android/app/src/ads/AndroidManifest.xml` | 광고 앱 ID, 광고 ID·광고 서비스 권한 제거 |
| `android/app/src/ads/java/com/stardust/yongoreum/Ads.java` | 아동 설정, 보상형 광고 받기·띄우기, 게임과의 다리 `SDAds` |
| `android/app/src/noads/java/com/stardust/yongoreum/Ads.java` | 빈 껍데기(다리 없음) |
| `android/app/src/main/java/com/stardust/yongoreum/MainActivity.java` | 다리 연결, 게임 화면 인터넷 차단 |
| `www/index.html` (`v160` 부분) | 광고 단추·묻는 칸·횟수 제한·보상, 개인정보 안내 창. 다리가 없으면 광고 표시가 전혀 없어요 |
| `test/smoke.mjs` | 다리 없을 때, 가짜 다리(성공·닫음·실패·횟수 제한), 화면 4종 자리, 1.4.0·1.5.0 기록 |
| `.github/workflows/star-dragon.yml` | 두 갈래 빌드, 권한 점검, 테스트 ID 경고 |
