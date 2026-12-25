package com.finguard.pages;

import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.WebElement;

public class TransactionFormPage {
    private final AndroidDriver driver;

    public TransactionFormPage(AndroidDriver driver) {
        this.driver = driver;
    }

    public void selectExpenseType() {
        driver.findElement(AppiumBy.accessibilityId("tx-type-expense")).click();
    }

    public void enterAmount(String amount) {
        WebElement el = driver.findElement(AppiumBy.accessibilityId("tx-amount-input"));
        el.clear();
        el.sendKeys(amount);
    }

    public void enterMerchant(String merchant) {
        WebElement el = driver.findElement(AppiumBy.accessibilityId("tx-merchant-input"));
        el.clear();
        el.sendKeys(merchant);
    }

    public void tapSave() {
        driver.findElement(AppiumBy.accessibilityId("tx-save-btn")).click();
    }

    public boolean isAmountErrorVisible() {
        return !driver.findElements(AppiumBy.accessibilityId("tx-amount-input-error")).isEmpty();
    }
}
