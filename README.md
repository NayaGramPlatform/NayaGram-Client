<div align="center">

# PayaGram Messenger (`org.payagram.platform`)
### Official Open-Source Android & Web PWA Client (`rabbinfo/PayaGramAndroid`)

**Maintained by MD RABBI MIA (`@rabbinfo`)**

</div>

[**PayaGram**](https://github.com/rabbinfo/PayaGramAndroid) is an independent, fast, and privacy-focused messaging client for Android and Web PWA built on Telegram's open-source MTProto architecture, featuring **Voice Studio Pro** and **PayaGram Guard 2FA**.

| Property | Value |
| :--- | :--- |
| **Application ID (Android)** | `org.payagram.platform` |
| **Web / PWA Package** | `payagram-web` (`PayaGram Messenger`) |
| **Repository** | [**rabbinfo/PayaGramAndroid**](https://github.com/rabbinfo/PayaGramAndroid) |
| **Current Version** | `v4.26.93 PG` (**Build `4115`**) |
| **License** | [**GNU General Public License v2.0 or later**](LICENSE) |

---

## Disclosure & Compliance
- **Unofficial Client Notice:** PayaGram is an independent third-party client powered by the Telegram API. It is not affiliated with Telegram FZ-LLC / Telegram Messenger Inc.
- **Open-Source Security Hygiene:** Private API credentials (`TELEGRAM_API_ID`, `TELEGRAM_API_HASH`), production `google-services.json`, Google Maps API keys, and signing keystores/passwords are excluded or parameterized via CI secrets.

---

## Building & Downloading via GitHub Actions

1. Open the **Actions** tab in [**rabbinfo/PayaGramAndroid**](https://github.com/rabbinfo/PayaGramAndroid/actions).
2. Run **Build PayaGram AAB & APK** to produce `PayaGram-Release-APK` (`PayaGram-Release.apk`) and `PayaGram-Release-AAB` (`PayaGram-Release.aab`).
3. Run **Build PayaGram Web & PWA** to produce `PayaGram-Web-PWA` (`dist/`).

---

## Android Compilation Guide

### Prerequisites
- **JDK 17** (Temurin / OpenJDK 17)
- **Android Studio** 2025.1+
- **Android SDK 36**, **Build-Tools `36.0.0`**, **CMake `3.22.1`**, and **Android NDK `27.2.12479018`**

### Step-by-Step Setup

1. **Clone the repository with all native submodules:**
   ```bash
   git clone --recursive --shallow-submodules https://github.com/rabbinfo/PayaGramAndroid.git PayaGramAndroid
   cd PayaGramAndroid
   ```

2. **Configure your Telegram API credentials:**
   Register at [**https://my.telegram.org**](https://my.telegram.org) and export `TELEGRAM_API_ID` and `TELEGRAM_API_HASH`:
   ```bash
   export TELEGRAM_API_ID=YOUR_API_ID
   export TELEGRAM_API_HASH=YOUR_API_HASH
   ```

3. **Configure Firebase & Signing:**
   - Replace `google-services.json` with your Firebase configuration for `org.payagram.platform` and `org.payagram.platform.beta`.
   - Supply your signing keystore via environment variables or `-P` flags:
     ```bash
     export RELEASE_KEYSTORE_PATH=/path/to/payagrampro.jks
     export RELEASE_STORE_PASSWORD=your_store_password
     export RELEASE_KEY_PASSWORD=your_key_password
     export RELEASE_KEY_ALIAS=payagrampro_key
     ```

### Terminal Build Commands

| Build Target | Command |
| :--- | :--- |
| **Debug APK** | `./gradlew :TMessagesProj_App:assembleAfatDebug` |
| **Universal Release APK** | `./gradlew :TMessagesProj_App:assembleAfatRelease` |
| **Google Play AAB (SDK 24+)** | `./gradlew :TMessagesProj_App:bundleBundleAfat_SDK23Release` |
| **Web & PWA Bundle** | `npm install && npm run build` |

---

## Credits & License
- **Maintainer:** MD RABBI MIA (`@rabbinfo`)
- **Upstream Attribution:** Built with credits to [**NayaGram Platform**](https://github.com/NayaGramPlatform/NayaGram-Client) and **Telegram Open-Source** (`README_TELEGRAM.md`).
- Licensed under the [**GNU General Public License v2.0 or later**](LICENSE).
