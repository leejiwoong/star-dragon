package com.stardust.yongoreum;

import android.app.Activity;
import android.webkit.WebView;

/**
 * 광고 없는 갈래(noads): 아무것도 하지 않아요. 광고 SDK 도, 광고 다리(window.SDAds)도 없어요.
 * 게임은 다리가 없으면 광고 단추를 보여 주지 않아요.
 */
final class Ads {
    Ads(Activity activity, WebView web) {
    }

    void onResume() {
    }

    void onPause() {
    }

    void onDestroy() {
    }
}