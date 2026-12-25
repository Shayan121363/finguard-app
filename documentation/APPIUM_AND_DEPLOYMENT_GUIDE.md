# FinGuard Appium, Supabase & Android APK Deployment Guide

## 1. Prerequisites
- **IntelliJ IDEA** (Community or Ultimate) with **JDK 25** configured (`Project Structure -> SDK`).
- **Node.js 20+** and **Appium 2.x**:
  ```powershell
  npm install -g appium
  appium driver install uiautomator2
  ```
- **Android Studio / Android SDK** with an Android Emulator (API 33+) or physical Android device with **USB Debugging** enabled. Verify with:
  ```powershell
  adb devices
  ```

---

## 2. Running the Appium + JUnit 5 Automation Suite
1. Start Appium server in a terminal:
   ```powershell
   appium
   ```
2. Open the `automation/` folder in **IntelliJ IDEA** as a Maven project (`automation/pom.xml`).
3. Ensure **Project SDK** is set to **JDK 25**.
4. Install the FinGuard APK on your emulator/device (or pass `-Dapk.path=C:\path\to\finguard.apk`).
5. Run `FinGuardMobileTest.java` via IntelliJ's JUnit 5 runner or Maven:
   ```powershell
   cd automation
   mvn test -Ddevice.name="emulator-5554" -Dapk.path="..\finguard-app\finguard-preview.apk"
   ```
6. Failure/test screenshots are saved to `automation/target/screenshots/` and Surefire XML/HTML reports to `automation/target/surefire-reports/`.

---

## 3. Deploying Supabase Backend (Free Tier)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase Dashboard and run in order:
   - `database/migrations/001_schema.sql`
   - `database/migrations/002_rls.sql`
   - *(Optional)* `database/seed.sql` (replace `:USER_ID` with a test user's UUID from `Authentication -> Users`).
3. Copy your **Project URL** and **anon public key** from `Project Settings -> API`.
4. Create `finguard-app/.env` from `finguard-app/.env.example`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 4. Building an Installable Android APK (Expo EAS)
> **Important Distinction:** Building an **installable Android APK** (`preview` profile in `eas.json`) produces a standalone `.apk` file you can sideload directly onto any Android phone or emulator for testing and viva demonstration. Publishing to **Google Play Store** requires a paid Google Play Developer account (\$25 one-time fee) and a signed `.aab` (`production` profile) submitted through Play Console.

1. Install EAS CLI and log in to a free Expo account:
   ```powershell
   npm install -g eas-cli
   eas login
   ```
2. Configure EAS environment variables for your production/preview build:
   ```powershell
   cd finguard-app
   eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://your-project-id.supabase.co" --environment preview
   eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-anon-key" --environment preview
   ```
3. Build the installable Android APK:
   ```powershell
   eas build -p android --profile preview
   ```
4. Download the `.apk` from the EAS build link and install it on your Android device or emulator (`adb install finguard.apk`).
