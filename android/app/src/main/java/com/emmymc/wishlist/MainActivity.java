package com.emmymc.wishlist;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.util.Locale;

/**
 * M Wishlist for Android: opens the published web app in its own window.
 * Every change uploaded to the website arrives on its own; no need to reinstall.
 */
public class MainActivity extends Activity {
  private static final String URL_APP = "https://emmymc.github.io/WishList/";
  private static final int PICK_PHOTO = 1;

  private WebView web;
  private ValueCallback<Uri[]> pendingFiles;

  @SuppressLint("SetJavaScriptEnabled")
  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    web.setBackgroundColor(night ? 0xFF10150D : 0xFFF4F7EE);
    setContentView(web);

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(true);
    s.setUserAgentString(s.getUserAgentString() + " MWishlistAndroid");

    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (u.startsWith(URL_APP)) return false;
        openOutside(u); // store links open in the browser
        return true;
      }

      @Override
      public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(null, offlinePage(), "text/html", "utf-8", null);
      }
    });

    // Lets "Add a photo" open the phone's gallery / camera picker.
    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pendingFiles != null) pendingFiles.onReceiveValue(null);
        pendingFiles = cb;
        try {
          startActivityForResult(p.createIntent(), PICK_PHOTO);
        } catch (ActivityNotFoundException e) {
          pendingFiles = null;
          return false;
        }
        return true;
      }
    });

    if (state != null) web.restoreState(state);
    else web.loadUrl(URL_APP);
  }

  @Override
  protected void onSaveInstanceState(Bundle state) {
    super.onSaveInstanceState(state);
    web.saveState(state);
  }

  @Override
  protected void onActivityResult(int code, int result, Intent data) {
    if (code == PICK_PHOTO && pendingFiles != null) {
      pendingFiles.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
      pendingFiles = null;
      return;
    }
    super.onActivityResult(code, result, data);
  }

  /** Back button: closes an open panel first (like Esc), otherwise leaves the app. */
  @Override
  public void onBackPressed() {
    web.evaluateJavascript(
        "(function(){var s=document.getElementById('sheet');if(s&&!s.hidden){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1}return 0})()",
        r -> { if (!"1".equals(r)) { if (web.canGoBack()) web.goBack(); else finish(); } });
  }

  private boolean spanish() { return Locale.getDefault().getLanguage().equals("es"); }

  private void openOutside(String u) {
    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); }
    catch (ActivityNotFoundException e) { Toast.makeText(this, u, Toast.LENGTH_LONG).show(); }
  }

  private String offlinePage() {
    boolean es = spanish();
    return "<!DOCTYPE html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'><style>" +
        ":root{color-scheme:light dark}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:light-dark(#F4F7EE,#10150D);color:light-dark(#1E2919,#E7EFDB);font:16px/1.5 sans-serif;text-align:center;padding:24px;box-sizing:border-box}" +
        "h1{font-weight:300;font-size:28px;margin:0 0 8px}p{opacity:.7;margin:0 0 24px}" +
        "a{display:inline-block;border-radius:999px;background:#33452A;color:#F4F7EE;padding:12px 26px;text-decoration:none;font-weight:600}</style></head><body><div>" +
        "<h1>" + (es ? "Sin conexión" : "No connection") + "</h1>" +
        "<p>" + (es ? "La primera vez, M Wishlist necesita internet para abrir. Revisa tu conexión y vuelve a intentarlo."
                    : "The first time, M Wishlist needs internet to open. Check your connection and try again.") + "</p>" +
        "<a href='" + URL_APP + "'>" + (es ? "Reintentar" : "Try again") + "</a></div></body></html>";
  }
}
