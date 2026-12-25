package com.finguard.tests;

import com.finguard.pages.DashboardPage;
import com.finguard.pages.LoginPage;
import com.finguard.pages.TransactionFormPage;
import com.finguard.utils.DriverFactory;
import io.appium.java_client.android.AndroidDriver;
import org.junit.jupiter.api.*;

import static org.junit.jupiter.api.Assertions.*;

@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class FinGuardMobileTest {

    private AndroidDriver driver;
    private LoginPage loginPage;
    private DashboardPage dashboardPage;
    private TransactionFormPage txFormPage;

    @BeforeEach
    void setUp() throws Exception {
        driver = DriverFactory.createAndroidDriver();
        loginPage = new LoginPage(driver);
        dashboardPage = new DashboardPage(driver);
        txFormPage = new TransactionFormPage(driver);
    }

    @AfterEach
    void tearDown(TestInfo info) {
        if (driver != null) {
            DriverFactory.captureScreenshot(driver, info.getDisplayName().replaceAll("[^a-zA-Z0-9_-]", "_"));
            driver.quit();
        }
    }

    @Test
    @Order(1)
    @DisplayName("TC-AUTH-006: Invalid login displays error banner")
    void testInvalidLoginShowsError() {
        loginPage.skipOnboardingIfPresent();
        loginPage.enterEmail("demo@finguard.app");
        loginPage.enterPassword("WrongPass1!");
        loginPage.tapSignIn();
        assertTrue(loginPage.isErrorBannerVisible(), "Error banner should appear for wrong password");
    }

    @Test
    @Order(2)
    @DisplayName("TC-AUTH-005 & TC-DASH-001: Valid login / Demo Mode loads Dashboard")
    void testValidLoginAndDashboard() {
        loginPage.skipOnboardingIfPresent();
        loginPage.enterEmail("demo@finguard.app");
        loginPage.enterPassword("Demo#2026");
        loginPage.tapSignIn();
        assertTrue(dashboardPage.isBalanceDisplayed(), "Total balance should be visible on Home Dashboard");
    }

    @Test
    @Order(3)
    @DisplayName("TC-TRANS-003: Reject zero amount on Add Transaction")
    void testRejectZeroTransactionAmount() {
        loginPage.skipOnboardingIfPresent();
        loginPage.tapDemoMode();
        dashboardPage.tapAddTransaction();
        txFormPage.selectExpenseType();
        txFormPage.enterAmount("0");
        txFormPage.enterMerchant("Test Cafe");
        txFormPage.tapSave();
        assertTrue(txFormPage.isAmountErrorVisible(), "Amount <= 0 must trigger validation error");
    }

    @Test
    @Order(4)
    @DisplayName("TC-TRANS-001 & TC-FRAUD-001: Large expense triggers anomaly alert")
    void testAddLargeExpenseTriggersFraudBanner() {
        loginPage.skipOnboardingIfPresent();
        loginPage.tapDemoMode();
        dashboardPage.tapAddTransaction();
        txFormPage.selectExpenseType();
        txFormPage.enterAmount("2500");
        txFormPage.enterMerchant("MegaGadgets Store");
        txFormPage.tapSave();
        assertTrue(dashboardPage.isFraudBannerVisible(), "Fraud banner should be visible on Home");
    }

    @Test
    @Order(5)
    @DisplayName("TC-SET-004: Bottom-tab navigation switches across all 5 tabs")
    void testBottomTabNavigation() {
        loginPage.skipOnboardingIfPresent();
        loginPage.tapDemoMode();
        dashboardPage.openTab("tab-transactions");
        dashboardPage.openTab("tab-insights");
        dashboardPage.openTab("tab-budgets");
        dashboardPage.openTab("tab-profile");
        dashboardPage.openTab("tab-home");
        assertTrue(dashboardPage.isBalanceDisplayed(), "Returning to Home tab should show balance");
    }
}
