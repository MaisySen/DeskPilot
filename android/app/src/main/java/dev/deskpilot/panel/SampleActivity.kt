package dev.deskpilot.panel

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import androidx.webkit.WebViewAssetLoader

/** A separate origin, with no native bridge, agent proxy, network or external navigation. */
class SampleActivity : Activity() {
    private lateinit var panel: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        val host = "demo.deskpilot.invalid"
        val loader = WebViewAssetLoader.Builder().setDomain(host)
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        panel = WebView(this).apply {
            settings.apply {
                blockNetworkLoads = true
                allowFileAccess = false
                allowContentAccess = false
                domStorageEnabled = true
                javaScriptEnabled = true
            }
            webViewClient = object : WebViewClient() {
                override fun onRenderProcessGone(view: WebView, detail: android.webkit.RenderProcessGoneDetail): Boolean {
                    // Leave the failed demo and let the user reopen it from the panel.
                    (view.parent as? LinearLayout)?.removeView(view)
                    finish()
                    return true
                }

                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
                    val url = request.url
                    val path = url.encodedPath.orEmpty()
                    if (request.method == "GET" && url.scheme == "https" && url.encodedAuthority == host &&
                        path.startsWith("/") && '%' !in path && '\\' !in path && ".." !in path &&
                        (path.startsWith("/www/") || path.startsWith("/sample/"))) {
                        val resource = if (path == "/www/index.html") url.buildUpon().path("/sample/index.html").build() else url
                        loader.shouldInterceptRequest(resource)?.let { response ->
                            if (path.endsWith(".js")) response.mimeType = "text/javascript"
                            if (path == "/www/index.html") {
                                response.responseHeaders = mapOf("Content-Security-Policy" to
                                    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
                                    "connect-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; " +
                                    "base-uri 'none'; form-action 'none'")
                            }
                            return response
                        }
                    }
                    return WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", emptyMap(), null)
                }
            }
        }
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            fitsSystemWindows = true
            addView(Button(context).apply {
                setText(R.string.sample_close)
                setOnClickListener { finish() }
            }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT))
            addView(panel, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))
        }
        setContentView(layout)
        panel.loadUrl("https://$host/www/index.html")
    }

    override fun onDestroy() {
        (panel.parent as? LinearLayout)?.removeView(panel)
        panel.destroy()
        super.onDestroy()
    }
}
