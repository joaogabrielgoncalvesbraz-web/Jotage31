import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.jgedits.headbop"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.jgedits.headbop"
        minSdk = 29
        targetSdk = 35
        versionCode = 2
        versionName = "1.1"
        // so processadores de celular (tira x86 e deixa o APK bem menor)
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
    }

    packaging { jniLibs { useLegacyPackaging = true } }   // comprime as bibliotecas nativas

    // A chave de assinatura fica fora do Git: keystore.properties (na raiz do projeto) aponta para ela.
    val chave = rootProject.file("keystore.properties").takeIf { it.exists() }?.let { f ->
        Properties().apply { f.inputStream().use { load(it) } }
    }
    signingConfigs {
        if (chave != null) create("projeto") {
            storeFile = file(chave.getProperty("storeFile"))
            storePassword = chave.getProperty("storePassword")
            keyAlias = chave.getProperty("keyAlias")
            keyPassword = chave.getProperty("keyPassword")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (chave != null) signingConfigs.getByName("projeto") else signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("com.google.mlkit:face-detection:16.1.7")
    implementation("com.google.mlkit:segmentation-selfie:16.0.0-beta6")
}

dependencies {
    testImplementation("junit:junit:4.13.2")
}
