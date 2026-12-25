package com.finguard.pages;

import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.WebElement;

public class LoginPage {
    private final AndroidDriver driver;

    public LoginPage(AndroidDriver driver) {
        this.driver = driver;
    }

    public void skipOnboardingIfPresent() {
        var skipButtons = driver.findElements(AppiumBy.accessibilityId("onboarding-skip-btn"));
        if (!skipButtons.isEmpty()) {
            skipButtons.getFirst().click();
        }
    }

    public void enterEmail(String email) {
        WebElement el = driver.findElement(AppiumBy.accessibilityId("login-email-input"));
        el.clear();
        el.sendKeys(email);
    }

    public void enterPassword(String password) {
        WebElement el = driver.findElement(AppiumBy.accessibilityId("login-password-input"));
        el.clear();
        el.sendKeys(password);
    }

    public void tapSignIn() {
        driver.findElement(AppiumBy.accessibilityId("login-submit-btn")).click();
    }

    public void tapDemoMode() {
        driver.findElement(AppiumBy.accessibilityId("login-demo-btn")).click();
    }

    public boolean isErrorBannerVisible() {
        return !driver.findElements(AppiumBy.accessibilityId("login-error-banner")).isEmpty();
    }
}
