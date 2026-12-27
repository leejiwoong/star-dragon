package com.stardust.yongoreum;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.window.OnBackInvokedDispatcher;

/**
 * 별가루 용오름: 게임(assets/index.html) 한 장을 화면 가득 보여 주는 껍데기.
 * 1.4.0 설치 파일과 같은 주소(file:///android_asset/index.html)·같은 설정을 쓰고,
 * 1.5.0에서 뒤로 가기(열린 창 닫기, 없으면 앱을 뒤로 보냄)와 새 안드로이드의 전체 화면 처리를 더했어요.
 * 1.6.0에서 빌드를 두 갈래로 나눴어요. 광고는 Ads 가 맡아요(noads 갈래의 Ads 는 아무것도 하지 않아요).
 */
public class MainActivity extends Activity {
    private WebView web;
    private Ads ads;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(lp);
        }

        web = new WebView(this);
        web.setBackgroundColor(0xFF03080F);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHorizontalScrollBarEnabled(false);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);      // 게임 기록(localStorage)
        s.setSupportZoom(false);
        s.setTextZoom(100);                // 기기 글자 크기 설정에 화면이 깨지지 않게
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);      // 게임 화면은 인터넷을 쓰지 않아요(광고 갈래에 인터넷 권한이 생겨도 그대로)

        setContentView(web);
        fullScreen();

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }

        ads = new Ads(this, web);          // 게임을 열기 전에 다리를 놓아야 게임이 알아봐요(noads 갈래는 빈 껍데기)

        web.loadUrl("file:///android_asset/index.html");
    }

    /** 열린 창(첫 안내, 도감)이 있으면 게임이 닫고 true 를 돌려줘요. 없으면 앱을 뒤로 보내요(게임은 그대로 남음). */
    private void handleBack() {
        if (web == null) {
            moveTaskToBack(true);
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return !!(window.starDragonBack&&window.starDragonBack())}catch(e){return false}})()",
                v -> {
                    if (!"true".equals(v)) moveTaskToBack(true);
                });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    @SuppressWarnings("deprecation")
    private void fullScreen() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) fullScreen();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (ads != null) ads.onPause();
        if (web != null) web.onPause();    // 화면·소리 멈춤(게임 쪽 visibilitychange 가 소리를 재워요)
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        if (ads != null) ads.onResume();   // 광고를 보는 동안 모아 둔 결과를 게임에 알려요
    }

    @Override
    protected void onDestroy() {
        if (ads != null) {
            ads.onDestroy();
            ads = null;
        }
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
