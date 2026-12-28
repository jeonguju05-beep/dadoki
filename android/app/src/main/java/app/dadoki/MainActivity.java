package app.dadoki;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** 다독이 웹사이트를 여는 앱. 인터넷이 없으면 앱에 담아 둔 화면(assets/www)을 엽니다. */
public class MainActivity extends Activity {
    private static final String SITE = "https://dadoki-ashen.vercel.app/";
    private static final String OFFLINE = "file:///android_asset/www/index.html";
    private static final int PICK = 1;
    private WebView web;
    private ValueCallback<Uri[]> picked;
    private Uri photo;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(248, 248, 243));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith(SITE) || u.startsWith("file:///android_asset/")) return false;
                if (u.startsWith("https://")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadUrl(OFFLINE);
            }

            @Override
            public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
                if (r.isForMainFrame()) v.loadUrl(OFFLINE);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picked != null) picked.onReceiveValue(null);
                picked = cb;
                try { startActivityForResult(withCamera(p), PICK); } catch (ActivityNotFoundException e) { picked = null; dropPhoto(); return false; }
                return true;
            }
        });
        // 상태 표시줄, 내비게이션 바, 키보드에 화면이 가려지지 않게
        web.setOnApplyWindowInsetsListener((View v, WindowInsets in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                ((View) v.getParent()).setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(in);
        });
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            int light = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(light, light);
            getOnBackInvoked();
        }
        if (saved == null) web.loadUrl(SITE); else web.restoreState(saved);
    }

    /** 사진 고르기 창에 카메라를 함께 넣어, 책을 바로 찍을 수 있게 합니다. */
    private Intent withCamera(WebChromeClient.FileChooserParams p) {
        Intent pick = p.createIntent();
        String type = p.getAcceptTypes().length > 0 ? p.getAcceptTypes()[0] : "";
        if (Build.VERSION.SDK_INT < 29 || !type.startsWith("image")) return pick;
        ContentValues v = new ContentValues();
        v.put(MediaStore.Images.Media.DISPLAY_NAME, "dadoki_" + System.currentTimeMillis() + ".jpg");
        v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Dadoki");
        try { photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); } catch (RuntimeException e) { photo = null; }
        if (photo == null) return pick;
        Intent shoot = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo)
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        shoot.setClipData(android.content.ClipData.newRawUri("", photo));
        return Intent.createChooser(pick, "책 사진 가져오기").putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { shoot });
    }

    /** 찍지 않고 닫았을 때 남은 빈 사진을 지웁니다. */
    private void dropPhoto() {
        if (photo != null) try { getContentResolver().delete(photo, null, null); } catch (RuntimeException ignored) { }
        photo = null;
    }

    private boolean shot() {
        if (photo == null) return false;
        try (java.io.InputStream in = getContentResolver().openInputStream(photo)) { return in != null && in.read() >= 0; } catch (java.io.IOException | RuntimeException e) { return false; }
    }

    private void getOnBackInvoked() {
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::goBack);
    }

    /** 뒤로: 화면 안의 이전 단계로. 첫 화면이면 앱을 닫습니다. */
    private void goBack() {
        web.evaluateJavascript("(function(){var v=document.body.dataset.view;if(v==='book'&&!document.querySelector('.found')||v==='hello'&&!document.querySelector('[data-do=meback]'))return false;document.getElementById('back').click();return true})()", r -> { if (!"true".equals(r)) finish(); });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { goBack(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == PICK && picked != null) {
            Uri[] got = WebChromeClient.FileChooserParams.parseResult(result, data);
            if (got == null && result == RESULT_OK && shot()) { got = new Uri[] { photo }; photo = null; } else dropPhoto();
            picked.onReceiveValue(got);
            picked = null;
        }
    }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
