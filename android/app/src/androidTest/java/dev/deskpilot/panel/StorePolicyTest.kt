package dev.deskpilot.panel

import android.security.NetworkSecurityPolicy
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.filters.SdkSuppress
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class StorePolicyTest {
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
