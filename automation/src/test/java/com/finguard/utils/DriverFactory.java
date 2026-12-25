package com.finguard.utils;

import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.android.options.UiAutomator2Options;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;

import java.io.File;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Duration;

public final class DriverFactory {

    private DriverFactory() {}

    public static AndroidDriver createAndroidDriver() throws Exception {
        String appiumUrl = System.getProperty("appium.url", "http://127.0.0.1:4723");
        String deviceName = System.getProperty("device.name", "Android Emulator");
        String appPackage = System.getProperty("app.package", "com.finguard.app");
        String appActivity = System.getProperty("app.activity", ".MainActivity");
        String apkPath = System.getProperty("apk.path", "");

        UiAutomator2Options options = new UiAutomator2Options()
                .setDeviceName(deviceName)
                .setAutomationName("UiAutomator2")
                .setNoReset(false)
                .setNewCommandTimeout(Duration.ofSeconds(120));

        if (!apkPath.isBlank()) {
            options.setApp(apkPath);
        } else {
            options.setAppPackage(appPackage).setAppActivity(appActivity);
        }

        AndroidDriver driver = new AndroidDriver(URI.create(appiumUrl).toURL(), options);
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
        return driver;
    }

    public static void captureScreenshot(AndroidDriver driver, String testName) {
        if (driver == null) return;
        try {
            File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
            Path outDir = Path.of("target", "screenshots");
            Files.createDirectories(outDir);
            Path dest = outDir.resolve(testName + "_" + System.currentTimeMillis() + ".png");
            Files.copy(src.toPath(), dest, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ignored) {
        }
    }
}
