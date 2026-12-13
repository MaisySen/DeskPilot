import java.io.File
import java.nio.file.Files

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Keep release signing separate from the upstream app and local debug builds.
fun signingValue(name: String): String? =
    ((project.findProperty(name) as String?) ?: System.getenv(name))?.takeIf { it.isNotBlank() }

val releaseStore = signingValue("DESKPILOT_STORE_FILE")?.let { file(it) }
val releaseStorePassword = signingValue("DESKPILOT_STORE_PASSWORD")
val releaseKeyAlias = signingValue("DESKPILOT_KEY_ALIAS")
val releaseKeyPassword = signingValue("DESKPILOT_KEY_PASSWORD")
val releaseSigningReady = releaseStore?.isFile == true && releaseStorePassword != null &&
    releaseKeyAlias != null && releaseKeyPassword != null

val verifyReleaseSigning = tasks.register("verifyDeskPilotReleaseSigning") {
    doLast {
        check(releaseSigningReady) {
            "DeskPilot release signing requires DESKPILOT_STORE_FILE, DESKPILOT_STORE_PASSWORD, " +
                "DESKPILOT_KEY_ALIAS and DESKPILOT_KEY_PASSWORD. Use assembleDebug for a local debug APK."
        }
    }
}

tasks.matching { it.name == "preReleaseBuild" }.configureEach {
    dependsOn(verifyReleaseSigning)
}

val tlsTestAssetDir = layout.buildDirectory.dir("generated/deskpilotTlsTest")
val tlsTestKey = tlsTestAssetDir.map { it.file("tls-test.p12") }
val generateTlsTestKey = tasks.register<Exec>("generateDeskPilotTlsTestKey") {
    outputs.file(tlsTestKey)
    outputs.upToDateWhen { false }
    val suffix = if (System.getProperty("os.name").startsWith("Windows")) ".exe" else ""
    val keytool = File(System.getProperty("java.home"), "bin/keytool$suffix")
    val store = tlsTestKey.get().asFile
    doFirst {
        Files.createDirectories(store.parentFile.toPath())
        Files.deleteIfExists(store.toPath())
    }
    commandLine(keytool, "-J-Dkeystore.pkcs12.legacy", "-genkeypair", "-alias", "test", "-keyalg", "RSA",
        "-keysize", "2048", "-validity", "7", "-dname", "CN=DeskPilot TLS Test", "-storetype", "PKCS12",
        "-keystore", store, "-storepass", "test-only")
}

tasks.matching { it.name == "preDebugAndroidTestBuild" }.configureEach {
    dependsOn(generateTlsTestKey)
}

val privacyDir = layout.buildDirectory.dir("generated/privacyAssets")
val privacyAssets = tasks.register<Sync>("preparePrivacyAssets") {
    from(rootProject.file("../PRIVACY.md"))
    into(privacyDir)
}
val demoDir = layout.buildDirectory.dir("generated/demoAssets")
val demoAssets = tasks.register<Sync>("prepareDemoAssets") {
    into(demoDir)
    into("sample") {
        from(rootProject.file("../tools/pages/demo.js"))
        from(rootProject.file("../agent/DeskPilot.Agent")) {
            include("widgets.json", "templates.json")
        }
        from("src/main/assets/www/index.html") {
            filteringCharset = "UTF-8"
            filter { line: String ->
                if (line.contains("src=\"main.js\"")) "<script src=\"/sample/demo.js\" data-panel></script>$line" else line
            }
        }
    }
}
tasks.named("preBuild").configure {
    dependsOn(privacyAssets, demoAssets)
}

android {
    sourceSets.getByName("main").assets.srcDir(privacyDir)
    sourceSets.getByName("main").assets.srcDir(demoDir)
    namespace = "dev.deskpilot.panel"
    compileSdk = 36
    sourceSets.getByName("androidTest").assets.srcDir(tlsTestAssetDir)

    defaultConfig {
        applicationId = "dev.deskpilot.panel"
        minSdk = 24 // Android 7.0; see CONTRIBUTING.md before changing it
        targetSdk = 36
        versionCode = 62
        versionName = "0.9.32"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    // The panel can switch languages independently of the system locale.
    bundle { language { enableSplit = false } }

    signingConfigs {
        if (releaseSigningReady) {
            create("release") {
                storeFile = releaseStore
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release")
        }
    }

    buildFeatures {
        buildConfig = true
    }

    lint {
        // Keep debug and production builds free of lint regressions.
        warningsAsErrors = true
        fatal += "NewApi"
    }

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")
    implementation("com.journeyapps:zxing-android-embedded:4.3.0")
    implementation("androidx.webkit:webkit:1.18.0")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
    testImplementation("junit:junit:4.13.2")
    // android.jar's org.json is a stub on the JVM; the real one lets the unit tests build and read JSON
    testImplementation("org.json:json:20240303")
}
