package com.finguard.pages;

import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;

public class DashboardPage {
    private final AndroidDriver driver;

    public DashboardPage(AndroidDriver driver) {
        this.driver = driver;
    }

    public boolean isBalanceDisplayed() {
        return !driver.findElements(AppiumBy.accessibilityId("home-total-balance")).isEmpty();
    }

    public String getTotalBalanceText() {
        return driver.findElement(AppiumBy.accessibilityId("home-total-balance")).getText();
    }

    public void tapAddTransaction() {
        driver.findElement(AppiumBy.accessibilityId("home-add-tx-btn")).click();
    }

    public boolean isFraudBannerVisible() {
        return !driver.findElements(AppiumBy.accessibilityId("home-fraud-banner")).isEmpty();
    }

    public void openTab(String tabTestId) {
        driver.findElement(AppiumBy.accessibilityId(tabTestId)).click();
    }
}
