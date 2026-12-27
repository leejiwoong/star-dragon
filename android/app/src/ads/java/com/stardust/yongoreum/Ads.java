package com.stardust.yongoreum;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AgeRestrictedTreatment;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

import java.util.ArrayList;
import java.util.List;

/**
 * 광고 갈래(ads): 보상형 광고 하나만 다뤄요. 배너·전면 광고는 없어요.
 *
 * 꼭 지키는 것 (store/ADS.md 4장)
 *  - SDK 를 켜기 전에 아동 대상 처리(CHILD), 광고 등급 G, 맞춤 광고 끔을 걸어요.
 *  - 광고는 아이가 게임 안 단추를 눌렀을 때만 떠요. 저절로 띄우는 코드는 없어요.
 *  - 광고 ID 권한은 src/ads/AndroidManifest.xml 에서 빼요.
 *
 * 게임과의 약속 (www/index.html 의 v160 스크립트)
 *  - 게임 → 앱: SDAds.isReady(), SDAds.load(), SDAds.show()
 *  - 앱 → 게임: window.starDragonAd('ready' | 'earned' | 'closed' | 'failed')
 */
final class Ads {
    private static final int MAX_AUTO_RETRY = 3;

    private final Activity activity;
    private final WebView web;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<String> waiting = new ArrayList<>();

    private RewardedAd ad;
    private volatile boolean ready;
    private boolean started;
    private boolean loading;
    private boolean showing;
    private boolean resumed;
    private boolean dead;
    private int fails;

    Ads(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;

        // 1) SDK 를 켜기 전에: 모든 광고 요청을 아동 대상으로, 등급 G 로, 맞춤 광고 없이.
        RequestConfiguration config = MobileAds.getRequestConfiguration().toBuilder()
                .setAgeRestrictedTreatment(AgeRestrictedTreatment.CHILD)
                .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                .setPublisherPrivacyPersonalizationState(
                        RequestConfiguration.PublisherPrivacyPersonalizationState.DISABLED)
                .build();
        MobileAds.setRequestConfiguration(config);

        // 2) 게임에 다리를 놓아요. 이 다리가 있을 때만 게임이 광고 단추를 보여 줘요.
        web.addJavascriptInterface(new Bridge(), "SDAds");

        // 3) SDK 켜기(화면을 막지 않게 다른 줄에서). 켜지면 보상형 광고 하나를 미리 받아 둬요.
        new Thread(() -> MobileAds.initialize(activity.getApplicationContext(), status -> main.post(() -> {
            started = true;
            load();
        }))).start();
    }

    /** 게임이 부르는 다리. 자바스크립트 줄에서 불리므로 화면 줄로 넘겨서 처리해요. */
    final class Bridge {
        @JavascriptInterface
        public boolean isReady() {
            return ready;
        }

        @JavascriptInterface
        public void load() {
            main.post(() -> {
                fails = 0;
                Ads.this.load();
            });
        }

        @JavascriptInterface
        public void show() {
            main.post(Ads.this::show);
        }
    }

    private void load() {
        if (dead || !started || loading || showing || ad != null) return;
        loading = true;
        RewardedAd.load(activity, activity.getString(R.string.sd_rewarded_unit_id), new AdRequest.Builder().build(),
                new RewardedAdLoadCallback() {
                    @Override
                    public void onAdLoaded(RewardedAd loaded) {
                        loading = false;
                        fails = 0;
                        if (dead) return;
                        ad = loaded;
                        ready = true;
                        tell("ready");
                    }

                    @Override
                    public void onAdFailedToLoad(LoadAdError error) {
                        // 오프라인이거나 광고가 없을 때: 조용히 넘어가요. 몇 번만 천천히 다시 받아 봐요.
                        loading = false;
                        ad = null;
                        ready = false;
                        fails++;
                        if (!dead && fails <= MAX_AUTO_RETRY) main.postDelayed(Ads.this::load, 30000L * fails);
                    }
                });
    }

    private void show() {
        if (dead || showing) return;
        final RewardedAd now = ad;
        if (now == null) {
            tell("failed");
            load();
            return;
        }
        showing = true;
        ad = null;
        ready = false;
        now.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                showing = false;
                tell("closed");
                load();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(AdError error) {
                showing = false;
                tell("failed");
                load();
            }
        });
        // 끝까지 봤을 때만 'earned' 가 와요. 보상은 게임이 'earned' 뒤 'closed' 에서 줘요.
        now.show(activity, reward -> tell("earned"));
    }

    /** 게임에 알리기. 광고가 떠 있는 동안에는 게임 화면이 쉬고 있으므로 모아 뒀다가 돌아왔을 때 차례로 알려요. */
    private void tell(String what) {
        if (dead) return;
        if (!resumed) {
            waiting.add(what);
            return;
        }
        web.evaluateJavascript("window.starDragonAd&&window.starDragonAd('" + what + "')", null);
    }

    void onResume() {
        resumed = true;
        if (waiting.isEmpty()) return;
        final List<String> list = new ArrayList<>(waiting);
        waiting.clear();
        main.postDelayed(() -> {
            for (String what : list) tell(what);
        }, 250);
    }

    void onPause() {
        resumed = false;
    }

    void onDestroy() {
        dead = true;
        ad = null;
        ready = false;
        main.removeCallbacksAndMessages(null);
    }
}