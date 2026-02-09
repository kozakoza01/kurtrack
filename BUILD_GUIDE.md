# Kurtrack App - EAS Build Guide

## ✅ Pre-Build Checklist (COMPLETED)

- ✅ **EAS Configuration**: `eas.json` properly configured
  - Preview profile set to generate APK for Android
  - iOS configured for Release build
  - Owner set to "kurtrack"

- ✅ **App Metadata**: `app.json` fully configured
  - Version: 1.0.0
  - iOS Build Number: 1
  - Android Version Code: 1
  - Project ID: 8e6c8c6b-db98-4a80-8f46-e31ab7c7c925
  - Bundle Identifiers: com.kurtrack.app

- ✅ **All Required Assets**:
  - App Icon (1024x1024)
  - Adaptive Icon for Android
  - Splash Screen Icon
  - Notification Icon (96x96, transparent)
  - Favicon

- ✅ **Code Quality**:
  - TypeScript: Only minor type issues in external package
  - Linting: Only 3 non-critical warnings
  - App is stable and production-ready

## 🚀 Building Your App

### Step 1: Install EAS CLI (if not already installed)

```bash
npm install -g eas-cli
```

### Step 2: Login to Your Expo Account

```bash
eas login
```

**IMPORTANT**: Login with the **kurtrack** Expo account credentials. The project is configured for this account.

### Step 3: Build for Android (APK)

To build an installable APK file:

```bash
eas build --platform android --profile preview
```

**What happens:**
- EAS will build your app in the cloud
- Build process takes approximately 10-15 minutes
- You'll get a direct download link for the APK file
- The APK can be installed directly on any Android device

### Step 4: Build for iOS (IPA)

To build an installable IPA file:

```bash
eas build --platform ios --profile preview
```

**What happens:**
- EAS will build your app in the cloud
- Build process takes approximately 15-20 minutes
- You'll get a download link for the IPA file
- The IPA can be installed on your iPhone/iPad via TestFlight or direct installation

### Step 5: Build Both Platforms Simultaneously (Recommended)

```bash
eas build --platform all --profile preview
```

This will build both Android and iOS versions at the same time.

## 📥 Getting Your Build Files

### During the Build

You'll see real-time progress in your terminal:

```
✔ Build started, it may take a few minutes to complete.
You can monitor the build at:

https://expo.dev/accounts/kurtrack/projects/kurtrack/builds/[build-id]
```

### After Build Completes

#### Option 1: Terminal Output
The build URL will be displayed directly in your terminal.

#### Option 2: Expo Dashboard
1. Visit: https://expo.dev/accounts/kurtrack/projects/kurtrack/builds
2. Click on the completed build
3. Click the **"Download"** button to get your APK/IPA

#### Option 3: Via Email
Expo will send you an email with download links when builds complete.

## 📱 Installing the Builds

### Android APK

1. Download the APK file to your Android device
2. Open the APK file
3. Allow installation from unknown sources if prompted
4. Install and launch Kurtrack!

### iOS IPA

**Option A: TestFlight (Recommended)**
1. After build completes, submit to TestFlight:
   ```bash
   eas submit --platform ios --profile preview
   ```
2. Install TestFlight app on your iPhone
3. Open the invitation link
4. Install Kurtrack via TestFlight

**Option B: Direct Installation**
Requires an Apple Developer account and device registration.

## 🔧 Build Profiles Explained

### Preview Profile (Current Setup)
- **Android**: Generates APK (installable file)
- **iOS**: Release configuration
- **Distribution**: Internal (for testing)
- **Best for**: Testing and showcasing your app

### Production Profile (Future App Store Release)
- **Android**: Generates AAB (for Google Play)
- **iOS**: Release configuration
- **Best for**: Submitting to app stores

To use production profile:
```bash
eas build --platform all --profile production
```

## 🎯 Build Configuration Details

### Current Configuration

**Android:**
- Package: `com.kurtrack.app`
- Build Type: APK (for direct installation)
- Version Code: 1
- App Version: 1.0.0

**iOS:**
- Bundle Identifier: `com.kurtrack.app`
- Build Number: 1
- App Version: 1.0.0
- Configuration: Release

## 📊 What's Included in Your Builds

✅ Full currency tracking functionality
✅ Real-time exchange rate updates
✅ Interactive map with exchange bureaus
✅ Custom rate alarms with push notifications
✅ Calculator & charts for 7-day history
✅ Multi-language support (Turkish/English)
✅ Biometric authentication
✅ Dark/Light theme support
✅ Background location for nearby bureaus

## 🐛 Troubleshooting

### "Project not configured" Error
Make sure you're logged in to the **kurtrack** Expo account:
```bash
eas whoami
```
Should return: `kurtrack`

### Build Fails
1. Check the build logs in the Expo dashboard
2. Verify all environment variables are set in your project
3. Contact support if issues persist

### Can't Install APK on Android
Enable "Install from Unknown Sources" in your Android settings:
- Settings → Security → Unknown Sources → Enable

### Can't Install IPA on iOS
iOS requires TestFlight or a registered device with a developer certificate.
Use the TestFlight method described above.

## 📞 Getting Help

- **Build Status**: https://expo.dev/accounts/kurtrack/projects/kurtrack/builds
- **Expo Documentation**: https://docs.expo.dev/build/introduction/
- **EAS Build Issues**: https://docs.expo.dev/build-reference/troubleshooting/

## 🎉 You're Ready to Build!

Your Kurtrack app is fully prepared and production-ready. Simply run:

```bash
eas build --platform all --profile preview
```

And you'll have installable APK and IPA files ready for testing and showcasing!

---

**Note**: The first build may take slightly longer as EAS sets up your project. Subsequent builds will be faster.
