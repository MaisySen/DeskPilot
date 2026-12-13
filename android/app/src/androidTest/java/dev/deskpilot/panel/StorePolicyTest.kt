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
    @Test fun samplePanelWorksWithoutPairingAndHasNoNativeControls() {
        ActivityScenario.launch(SampleActivity::class.java).use { scenario ->
            val ready = java.util.concurrent.CountDownLatch(1)
            val deadline = android.os.SystemClock.elapsedRealtime() + 30000
            while (android.os.SystemClock.elapsedRealtime() < deadline) {
                scenario.onActivity { activity ->
                    val root = activity.findViewById<ViewGroup>(android.R.id.content).getChildAt(0) as ViewGroup
                    val panel = root.getChildAt(1) as WebView
                    assertTrue(panel.settings.blockNetworkLoads)
                    assertFalse(panel.settings.allowFileAccess)
                    assertFalse(panel.settings.allowContentAccess)
                    panel.evaluateJavascript("""
                        location.origin === 'https://demo.deskpilot.invalid' &&
                        !window.__deskpilotKey && !window.Android?.scanPairing &&
                        !window.Android?.openBridge && !window.Android?.openSample &&
                        typeof window.onAndroidKey === 'function' &&
                        document.body.innerText.includes('DESK-PC') &&
                        !document.body.classList.contains('offline')
                    """.trimIndent()) { if (it == "true") ready.countDown() }
                }
                if (ready.await(250, java.util.concurrent.TimeUnit.MILLISECONDS)) break
            }
            assertTrue("Offline sample did not render", ready.count == 0L)
            for (scope in listOf("desktop", "vscode", "github")) {
                val visible = java.util.concurrent.CountDownLatch(1)
                scenario.onActivity { activity ->
                    val root = activity.findViewById<ViewGroup>(android.R.id.content).getChildAt(0) as ViewGroup
                    (root.getChildAt(1) as WebView).evaluateJavascript("""
                        (() => {
                          document.getElementById('viewerOpen').click();
                          const select = document.getElementById('viewerScope');
                          select.value = '$scope';
                          select.dispatchEvent(new Event('change'));
                          document.querySelector('#viewerForm button').click();
                        })()
                    """.trimIndent(), null)
                }
                val until = android.os.SystemClock.elapsedRealtime() + 12000
                while (android.os.SystemClock.elapsedRealtime() < until) {
                    scenario.onActivity { activity ->
                        val root = activity.findViewById<ViewGroup>(android.R.id.content).getChildAt(0) as ViewGroup
                        (root.getChildAt(1) as WebView).evaluateJavascript("""
                            (() => {
                              const img = document.getElementById('viewerImage');
                              const accounts = document.getElementById('viewerAccounts');
                              return document.getElementById('viewerCode').type === 'hidden' &&
                                ('$scope' === 'github' ? !accounts.hidden && accounts.innerText.includes('octocat')
                                  : !img.hidden && img.complete && img.naturalWidth > 0);
                            })()
                        """.trimIndent()) { if (it == "true") visible.countDown() }
                    }
                    if (visible.await(200, java.util.concurrent.TimeUnit.MILLISECONDS)) break
                }
                assertTrue("Sample viewer failed: $scope", visible.count == 0L)
            }
        }
    }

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
