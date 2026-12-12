package dev.deskpilot.panel

import android.security.NetworkSecurityPolicy
import android.view.ViewGroup
import android.webkit.WebView
import android.widget.Button
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.filters.SdkSuppress
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class StorePolicyTest {
    @Test @SdkSuppress(minSdkVersion = 29)
    fun panelRecoversAfterRendererLoss() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            fun awaitPanel(check: (MainActivity, android.view.View?) -> Boolean) {
                val deadline = android.os.SystemClock.elapsedRealtime() + 30000
                while (android.os.SystemClock.elapsedRealtime() < deadline) {
                    var ready = false
                    scenario.onActivity { activity ->
                        ready = check(activity, activity.findViewById<ViewGroup>(android.R.id.content).getChildAt(0))
                    }
                    if (ready) return
                    android.os.SystemClock.sleep(150)
                }
                throw AssertionError("Panel did not reach the expected recovery state")
            }
            var original: WebView? = null
            awaitPanel { _, view ->
                if (view !is WebView || view.progress != 100 || view.url?.endsWith("/index.html") != true) false
                else {
                    original = view
                    view.webViewRenderProcess?.terminate() == true
                }
            }
            awaitPanel { activity, view ->
                view is Button && view.text == activity.getString(R.string.webview_failed) && view.performClick()
            }
            awaitPanel { _, view ->
                view is WebView && view !== original && view.progress == 100 && view.url?.endsWith("/index.html") == true
            }
        }
    }

    @Test fun offlinePrivacyAndLicenseAreReadable() {
        val assets = InstrumentationRegistry.getInstrumentation().targetContext.assets
        fun read(path: String) = assets.open(path).bufferedReader().use { it.readText() }
        assertTrue(read("PRIVACY.md").startsWith("# DeskPilot privacy"))
        assertTrue(read("licenses/Upstream-MIT").contains("Permission is hereby granted"))
    }

    @Test @SdkSuppress(minSdkVersion = 24)
    fun rejectCleartextWidgetAndAssetNetworkRequests() {
        val policy = NetworkSecurityPolicy.getInstance()
        assertFalse(policy.isCleartextTrafficPermitted)
        for (host in listOf("192.0.2.1", "example.org", "appassets.androidplatform.net")) {
            assertFalse(host, policy.isCleartextTrafficPermitted(host))
        }
    }
}
