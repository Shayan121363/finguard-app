"""
Generates FinGuard_Test_Cases.xlsx with 65 comprehensive SQE test cases
covering all 16 required testing techniques.
Unexecuted test cases are explicitly marked 'Not Run'.
"""
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HEADERS = [
    "Unique Test ID",
    "Testing Category",
    "Test Type",
    "Test Scenario",
    "Preconditions",
    "Step-by-Step Instructions",
    "Input Data",
    "Expected Result",
    "Actual Result",
    "Status",
    "Defect Type",
    "Severity",
    "Remarks",
]

# 65 comprehensive test cases across Auth, Dashboard, Transactions, Fraud, Budgets,
# Goals, Insights, Reports, Notifications, Settings, Security, Performance, Load, Stress, Cross-device
TEST_CASES = [
    # --- AUTHENTICATION (TC-AUTH-001 to TC-AUTH-010) ---
    ("TC-AUTH-001", "Authentication", "Smoke Testing", "App launches to Splash and routes to Onboarding/Login for unauthenticated user",
     "App installed, no active session", "1. Launch FinGuard app.\n2. Observe splash screen.\n3. Wait for initial route resolution.",
     "N/A", "Splash screen displays briefly and transitions to Onboarding/Login screen without crash.", "Not executed on device yet", "Not Run", "N/A", "High", "Requires Android emulator/device"),
    ("TC-AUTH-002", "Authentication", "Functional Testing", "User registration with valid details",
     "User is on Register screen", "1. Enter full name.\n2. Enter valid email.\n3. Enter strong password.\n4. Confirm password.\n5. Tap Create Account.",
     "Name: Ali Khan; Email: ali@finguard.dev; Pass: FinGuard#2026", "Account is created, profile row initialized, and user is navigated to Home Dashboard.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Core onboarding path"),
    ("TC-AUTH-003", "Authentication", "Black Box Testing", "Registration fails with mismatched passwords",
     "User is on Register screen", "1. Enter valid name and email.\n2. Enter different strings in Password and Confirm Password.\n3. Tap Create Account.",
     "Pass: FinGuard#2026; Confirm: FinGuard#9999", "Inline validation error 'Passwords do not match' appears; submission is blocked.", "Zod schema validated in unit check", "Not Run", "N/A", "Medium", "Negative scenario"),
    ("TC-AUTH-004", "Authentication", "Boundary Value Analysis", "Password length boundary validation (7 chars vs 8 chars)",
     "User is on Register screen", "1. Enter 7-character password and tap submit.\n2. Enter 8-character password with complexity.",
     "7 chars: Abc123!; 8 chars: Abc123!@", "7 chars rejected with min-length error; 8 chars accepted.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Boundary: min=8"),
    ("TC-AUTH-005", "Authentication", "Functional Testing", "Login with valid credentials",
     "Registered user exists", "1. Open Login screen.\n2. Enter valid email & password.\n3. Tap Sign In.",
     "Email: demo@finguard.app; Pass: Demo#2026", "User authenticates and navigates to Home Dashboard.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Appium automated"),
    ("TC-AUTH-006", "Authentication", "Black Box Testing", "Login fails with incorrect password",
     "Registered user exists", "1. Open Login screen.\n2. Enter valid email and wrong password.\n3. Tap Sign In.",
     "Email: demo@finguard.app; Pass: WrongPass1!", "Error banner displays 'Invalid email or password'; user remains on Login screen.", "Not executed on device yet", "Not Run", "N/A", "High", "Appium automated"),
    ("TC-AUTH-007", "Authentication", "Equivalence Partitioning", "Email format validation across invalid partitions",
     "User is on Login screen", "1. Enter malformed email without '@'.\n2. Enter email without domain.\n3. Tap Sign In.",
     "Inputs: 'userdomain.com', 'user@'", "Inline error 'Enter a valid email address' shown for both invalid partitions.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Input validation"),
    ("TC-AUTH-008", "Authentication", "UI Testing", "Password visibility toggle reveals and hides password",
     "User is on Login screen with password entered", "1. Type password.\n2. Tap eye icon.\n3. Tap eye icon again.",
     "Pass: Secret123!", "Password text toggles between masked dots and plain text.", "Not executed on device yet", "Not Run", "N/A", "Low", "Usability & UI"),
    ("TC-AUTH-009", "Authentication", "Functional Testing", "Forgot password sends reset instructions",
     "User is on Forgot Password screen", "1. Enter registered email.\n2. Tap Send Reset Link.",
     "Email: demo@finguard.app", "Success confirmation state displayed instructing user to check email.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Auth recovery"),
    ("TC-AUTH-010", "Authentication", "Integration Testing", "Session persistence across app restart and clean Logout",
     "User is logged in", "1. Force-close and reopen app.\n2. Verify user lands on Home.\n3. Go to Profile -> Settings -> Logout.",
     "N/A", "Session persists across restart; Logout clears session and returns to Login.", "Not executed on device yet", "Not Run", "N/A", "High", "AsyncStorage + Auth"),

    # --- DASHBOARD (TC-DASH-001 to TC-DASH-006) ---
    ("TC-DASH-001", "Dashboard", "Smoke Testing", "Dashboard displays total balance, income, expenses, and savings",
     "User logged in with seeded data", "1. Navigate to Home tab.\n2. Inspect summary cards.",
     "Seeded transactions", "Total balance equals total income minus total expenses; monthly cards match current month.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Appium automated"),
    ("TC-DASH-002", "Dashboard", "UI Testing", "Income vs Expenses chart renders cleanly without label overlap",
     "User logged in with multi-month data", "1. Scroll to Income vs Expenses chart on Home.\n2. Inspect bars and axis labels.",
     "N/A", "Chart renders within card bounds with legible labels and legend.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Visual verification"),
    ("TC-DASH-003", "Dashboard", "White Box Testing", "Financial Health Score calculation matches weighted formula",
     "Known income, expenses, budget, and savings", "1. Inspect calculated score on Home.\n2. Compare against savings rate + budget adherence + alert penalty.",
     "Income: 5850, Expense: 2200", "Score is clamped between 0 and 100 and matches unit-tested formula.", "Verified in TypeScript unit test", "Not Run", "N/A", "Medium", "White-box logic"),
    ("TC-DASH-004", "Dashboard", "Functional Testing", "Suspicious transaction alert banner navigates to Fraud Alert Detail",
     "At least 1 open fraud alert exists", "1. Tap suspicious transaction banner on Home.",
     "Open alert for LuxElectro Online", "Navigates to Fraud Alert Detail screen showing risk level and explanation.", "Not executed on device yet", "Not Run", "N/A", "High", "Navigation"),
    ("TC-DASH-005", "Dashboard", "UI Testing", "Empty state displayed when new user has zero transactions",
     "Freshly registered user with 0 transactions", "1. Log in as new user.\n2. View Recent Transactions section.",
     "0 transactions", "Clean empty state with CTA button 'Add First Transaction' is displayed.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Empty state check"),
    ("TC-DASH-006", "Dashboard", "Regression Testing", "Dashboard totals update immediately after adding a new transaction",
     "User is on Home tab", "1. Note Total Balance.\n2. Add $100 expense.\n3. Return to Home.",
     "Expense: $100.00", "Total Balance decreases by $100.00 and Monthly Expenses increases by $100.00.", "Not executed on device yet", "Not Run", "N/A", "High", "State sync"),

    # --- TRANSACTIONS (TC-TRANS-001 to TC-TRANS-012) ---
    ("TC-TRANS-001", "Transactions", "Functional Testing", "Add valid expense transaction",
     "User is logged in", "1. Tap '+' Add Transaction.\n2. Select Expense.\n3. Enter amount, merchant, category.\n4. Tap Save.",
     "Type: expense; Amount: 45.50; Merchant: Starbucks; Category: Food & Dining", "Transaction saved, appears at top of Transactions list.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Appium automated"),
    ("TC-TRANS-002", "Transactions", "Functional Testing", "Add valid income transaction",
     "User is logged in", "1. Tap '+' Add Transaction.\n2. Select Income.\n3. Enter amount, source, category.\n4. Tap Save.",
     "Type: income; Amount: 1200.00; Merchant: Freelance Client; Category: Freelance", "Income saved and reflected in balance & income totals.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Core CRUD"),
    ("TC-TRANS-003", "Transactions", "Boundary Value Analysis", "Reject zero or negative transaction amount",
     "User on Add Transaction screen", "1. Enter '0' in amount.\n2. Tap Save.\n3. Enter '-25' and tap Save.",
     "Amounts: 0, -25", "Validation error 'Amount must be greater than 0' blocks save.", "Not executed on device yet", "Not Run", "N/A", "High", "Appium automated"),
    ("TC-TRANS-004", "Transactions", "Boundary Value Analysis", "Reject empty merchant name and excessive amount (> 10,000,000)",
     "User on Add Transaction screen", "1. Leave merchant blank.\n2. Enter amount 10000001.\n3. Tap Save.",
     "Merchant: ''; Amount: 10000001", "Validation errors shown for both fields; DB constraint also protects.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Boundary check"),
    ("TC-TRANS-005", "Transactions", "Functional Testing", "Edit existing transaction amount and category",
     "At least 1 transaction exists", "1. Open Transaction Detail.\n2. Tap Edit.\n3. Change amount and category.\n4. Tap Update.",
     "New Amount: 62.00; Category: Shopping", "Transaction updates in list and dashboard totals recalculate.", "Not executed on device yet", "Not Run", "N/A", "High", "Core CRUD"),
    ("TC-TRANS-006", "Transactions", "Functional Testing", "Delete transaction with confirmation prompt",
     "At least 1 transaction exists", "1. Open Transaction Detail.\n2. Tap Delete.\n3. Confirm deletion.",
     "Selected transaction ID", "Transaction removed from list and totals updated.", "Not executed on device yet", "Not Run", "N/A", "High", "Core CRUD"),
    ("TC-TRANS-007", "Transactions", "Functional Testing", "Search transactions by merchant or note keyword",
     "Multiple transactions exist", "1. Go to Transactions tab.\n2. Type 'Whole Foods' in search bar.",
     "Query: 'Whole Foods'", "Only matching transactions are displayed.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Search filter"),
    ("TC-TRANS-008", "Transactions", "Functional Testing", "Filter transactions by category and date range",
     "Transactions across categories and dates", "1. Select 'Food & Dining' chip.\n2. Select 'This Month' date filter.",
     "Category: Food & Dining; Range: This Month", "List narrows to matching category and date range.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Filter logic"),
    ("TC-TRANS-009", "Transactions", "UI Testing", "Search with no matching results shows empty state",
     "User on Transactions tab", "1. Enter 'ZZZZNONEXISTENT' in search bar.",
     "Query: 'ZZZZNONEXISTENT'", "Empty state 'No transactions match your filters' with Reset button.", "Not executed on device yet", "Not Run", "N/A", "Low", "Empty state"),
    ("TC-TRANS-010", "Transactions", "Integration Testing", "Network failure during transaction save shows error banner & preserves form",
     "Device offline or API unreachable", "1. Disable network.\n2. Fill Add Transaction form.\n3. Tap Save.",
     "Valid transaction data", "Non-crashing error alert displayed; user input is not lost.", "Not executed on device yet", "Not Run", "N/A", "High", "Error handling"),
    ("TC-TRANS-011", "Transactions", "Equivalence Partitioning", "Decimal precision handling (2 decimal places vs >2 decimals)",
     "User on Add Transaction screen", "1. Enter 19.999 in amount.\n2. Save and inspect detail.",
     "Amount: 19.999", "Value is validated or rounded cleanly to 2 decimal places.", "Not executed on device yet", "Not Run", "N/A", "Low", "Currency format"),
    ("TC-TRANS-012", "Transactions", "End-to-End Testing", "Full transaction lifecycle: Create -> Search -> Edit -> Delete",
     "User logged in", "1. Create transaction.\n2. Search for it.\n3. Edit amount.\n4. Delete it.",
     "Merchant: E2E Coffee; Amount: 5.50 -> 7.00", "Each step succeeds and dashboard returns to original balance.", "Not executed on device yet", "Not Run", "N/A", "High", "E2E flow"),

    # --- SMART FRAUD DETECTION (TC-FRAUD-001 to TC-FRAUD-008) ---
    ("TC-FRAUD-001", "Fraud Detection", "Functional Testing", "Flag unusually large transaction (> 3x user average)",
     "User has baseline expenses averaging ~$100", "1. Add expense of $1,500 at Electronics store.\n2. Save transaction.",
     "Amount: 1500.00; Category: Electronics", "Transaction flagged; High/Medium Fraud Alert created with explanation.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Appium automated"),
    ("TC-FRAUD-002", "Fraud Detection", "Functional Testing", "Detect duplicate transaction within short time window",
     "Recent $45.00 expense at Starbucks within 10 mins", "1. Add identical $45.00 expense at Starbucks.",
     "Merchant: Starbucks; Amount: 45.00", "Duplicate transaction rule triggers alert with recommended action.", "Not executed on device yet", "Not Run", "N/A", "High", "Anomaly rule"),
    ("TC-FRAUD-003", "Fraud Detection", "White Box Testing", "Detect unusual spending frequency (>= 4 transactions in 1 hour)",
     "3 transactions logged in last 30 minutes", "1. Add 4th transaction within the same hour.",
     "4th rapid expense", "Velocity/frequency rule triggers alert.", "Verified in unit test", "Not Run", "N/A", "Medium", "White-box rule"),
    ("TC-FRAUD-004", "Fraud Detection", "Functional Testing", "Detect unexpected category spending spike",
     "User has 0 prior history in 'Luxury' or 'Crypto' category", "1. Add high-value expense in unseen category.",
     "Category: Travel; Amount: 950.00", "Unexpected category rule flags transaction with clear reason.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Pattern rule"),
    ("TC-FRAUD-005", "Fraud Detection", "UI Testing", "Fraud Alert Detail displays risk level, reason, transaction info, and disclaimer",
     "Open fraud alert exists", "1. Open Insights -> Fraud Alerts.\n2. Tap alert.",
     "N/A", "Shows Risk Level badge, rule explanation, recommended action, and simulated-system disclaimer.", "Not executed on device yet", "Not Run", "N/A", "High", "Compliance & UI"),
    ("TC-FRAUD-006", "Fraud Detection", "Functional Testing", "User marks flagged transaction as Safe (Dismiss Alert)",
     "Open fraud alert exists", "1. Open Fraud Alert Detail.\n2. Tap 'Mark as Safe'.",
     "Alert ID", "Alert status changes to 'dismissed' and transaction flag clears.", "Not executed on device yet", "Not Run", "N/A", "High", "User feedback loop"),
    ("TC-FRAUD-007", "Fraud Detection", "Functional Testing", "User confirms suspicious transaction",
     "Open fraud alert exists", "1. Open Fraud Alert Detail.\n2. Tap 'Confirm Suspicious'.",
     "Alert ID", "Alert status updates to 'confirmed' and remains logged for audit.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Audit trail"),
    ("TC-FRAUD-008", "Fraud Detection", "Black Box Testing", "Normal routine transaction does NOT trigger false-positive alert",
     "User has regular $20-$80 Food expenses", "1. Add $32.00 Food & Dining expense.",
     "Amount: 32.00; Category: Food & Dining", "No fraud alert is generated.", "Not executed on device yet", "Not Run", "N/A", "Medium", "False positive check"),

    # --- BUDGETS & GOALS (TC-BUDG-001 to TC-GOAL-005) ---
    ("TC-BUDG-001", "Budgets", "Functional Testing", "Create monthly budget with category limits",
     "User on Budgets tab", "1. Tap Configure Budget.\n2. Set total limit $3,000 and Food $500.\n3. Save.",
     "Total: 3000; Food & Dining: 500", "Budget saved and utilization progress bars render accurately.", "Not executed on device yet", "Not Run", "N/A", "High", "Appium automated"),
    ("TC-BUDG-002", "Budgets", "Boundary Value Analysis", "Budget warning notification triggers at >= 80% utilization",
     "Food budget is $500, spent $350", "1. Add $75 Food & Dining expense (total $425 = 85%).",
     "Expense: 75.00", "Warning badge appears on Food budget and notification is created.", "Not executed on device yet", "Not Run", "N/A", "High", "Threshold 80%"),
    ("TC-BUDG-003", "Budgets", "Boundary Value Analysis", "Over-budget state (> 100%) displays red alert and negative remaining amount",
     "Food budget is $500, spent $480", "1. Add $50 Food & Dining expense.",
     "Expense: 50.00", "Utilization shows 106%, remaining shows -$30, bar turns crimson.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Over-limit check"),
    ("TC-BUDG-004", "Budgets", "Black Box Testing", "Reject budget limit <= 0",
     "User on Edit Budget modal", "1. Enter 0 for monthly limit.\n2. Tap Save.",
     "Limit: 0", "Validation error prevents saving zero/negative budget.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Negative test"),
    ("TC-GOAL-001", "Financial Goals", "Functional Testing", "Create new savings goal",
     "User on Budgets/Goals screen", "1. Tap New Goal.\n2. Enter title, target $2,000, date.\n3. Save.",
     "Title: Vacation; Target: 2000", "Goal card appears with 0% progress and $2,000 remaining.", "Not executed on device yet", "Not Run", "N/A", "High", "Core feature"),
    ("TC-GOAL-002", "Financial Goals", "Functional Testing", "Add contribution to savings goal updates progress",
     "Active goal with $500 / $2,000", "1. Open Goal Detail.\n2. Tap Contribute.\n3. Enter $500 and confirm.",
     "Contribution: 500", "Current amount becomes $1,000 (50%), remaining $1,000.", "Not executed on device yet", "Not Run", "N/A", "High", "Progress calc"),
    ("TC-GOAL-003", "Financial Goals", "Boundary Value Analysis", "Completing 100% of goal marks status completed and creates notification",
     "Active goal with $1,800 / $2,000", "1. Contribute $200.",
     "Contribution: 200", "Goal status changes to 'completed' and milestone notification is added.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Boundary 100%"),
    ("TC-GOAL-004", "Financial Goals", "Black Box Testing", "Reject negative or zero goal contribution",
     "User on Contribute modal", "1. Enter -50.\n2. Tap Confirm.",
     "Contribution: -50", "Validation error blocks submission.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Negative test"),

    # --- INSIGHTS, REPORTS, NOTIFICATIONS, SETTINGS (TC-INS-001 to TC-SET-005) ---
    ("TC-INS-001", "AI Insights", "White Box Testing", "Local insights engine detects month-over-month category increase",
     "Current month Food spending > previous month by >= 15%", "1. Open Insights tab.\n2. Inspect generated insight cards.",
     "Prev: $200; Curr: $250 (+25%)", "Insight card displays 'Food & Dining expenses increased by 25%'.", "Verified in unit test", "Not Run", "N/A", "Medium", "No paid AI API"),
    ("TC-INS-002", "AI Insights", "Functional Testing", "Insights screen works offline without external AI API",
     "Network disabled", "1. Disable internet.\n2. Open Insights tab.",
     "Offline mode", "Local analytical insights render without error.", "Not executed on device yet", "Not Run", "N/A", "High", "Offline resilience"),
    ("TC-REP-001", "Reports & Export", "Functional Testing", "Export transaction history to CSV",
     "Transactions exist", "1. Open Reports screen.\n2. Tap Export CSV.",
     "N/A", "Valid CSV file generated with headers and transaction rows and share sheet opens.", "Not executed on device yet", "Not Run", "N/A", "High", "File export"),
    ("TC-REP-002", "Reports & Export", "Functional Testing", "Export financial summary report to PDF",
     "Transactions and budgets exist", "1. Open Reports screen.\n2. Tap Export PDF.",
     "N/A", "Formatted PDF generated via expo-print and shareable.", "Not executed on device yet", "Not Run", "N/A", "High", "PDF export"),
    ("TC-NOTIF-001", "Notifications", "Functional Testing", "Mark notification as read updates unread badge count",
     "Unread notifications exist", "1. Open Notifications.\n2. Tap unread item.",
     "N/A", "Item styled as read and unread count decrements.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Notification state"),
    ("TC-SET-001", "Settings", "UI Testing", "Toggle Dark Navy and Light Mode theme across all screens",
     "User on Settings screen", "1. Toggle Theme switch.\n2. Navigate across all 5 tabs.",
     "Dark -> Light -> Dark", "All screens, cards, and text update contrast cleanly.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Theme consistency"),
    ("TC-SET-002", "Settings", "Functional Testing", "Change display currency updates formatted amounts",
     "User on Settings screen", "1. Select EUR or PKR currency.\n2. Return to Home.",
     "Currency: EUR", "Monetary values format with selected currency symbol.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Localization"),
    ("TC-SET-003", "Settings", "Functional Testing", "Privacy toggle hides/masks balances on Dashboard",
     "User on Settings screen", "1. Enable 'Hide Balances'.\n2. Navigate to Home.",
     "Privacy: true", "Balance amounts display as '••••••' until toggled back.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Privacy feature"),
    ("TC-SET-004", "Navigation", "Smoke Testing", "Bottom-tab navigation switches cleanly between all 5 tabs",
     "User logged in", "1. Tap Home, Transactions, Insights, Budgets, Profile sequentially.",
     "N/A", "Each tab renders its screen without lag or state loss.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Appium automated"),
    ("TC-SET-005", "Usability", "Usability Testing", "Touch targets, contrast, and error messages are clear and accessible",
     "App running on mobile screen", "1. Inspect interactive buttons and form errors across screens.",
     "N/A", "Buttons >= 44px touch target; errors explain how to fix.", "Not executed on device yet", "Not Run", "N/A", "Medium", "UX review"),

    # --- SECURITY, PERFORMANCE, LOAD, STRESS, CROSS-DEVICE (TC-SEC-001 to TC-DEV-003) ---
    ("TC-SEC-001", "Security", "Security Testing", "Unauthenticated API request cannot read user transactions (RLS)",
     "Supabase RLS enabled", "1. Send GET /rest/v1/transactions without JWT.",
     "No Authorization header", "Returns empty array or 401/403; zero rows leaked.", "Postman test ready", "Not Run", "N/A", "Critical", "RLS isolation"),
    ("TC-SEC-002", "Security", "Security Testing", "User A cannot access or modify User B's financial records",
     "Two distinct users A and B", "1. Authenticate as User A.\n2. Attempt GET/PATCH/DELETE on User B's transaction ID.",
     "User B transaction UUID", "0 rows affected / 403 denied by RLS policy.", "Not executed on live DB", "Not Run", "N/A", "Critical", "Data isolation"),
    ("TC-SEC-003", "Security", "Security Testing", "SQL injection payload in search/category filter is safely neutralized",
     "User authenticated", "1. Enter \"' OR '1'='1\" in transaction search and API filter.",
     "Payload: ' OR '1'='1", "Treated as literal string; no 500 error and no unauthorized data.", "Postman test ready", "Not Run", "N/A", "Critical", "Injection defense"),
    ("TC-SEC-004", "Security", "Security Testing", "No hardcoded secrets or service_role keys in client bundle",
     "Project source code", "1. Audit src/constants and .env usage.",
     "N/A", "Only EXPO_PUBLIC_SUPABASE_URL and anon key referenced via env vars.", "Static audit passed", "Not Run", "N/A", "High", "Code security"),
    ("TC-SEC-005", "Security", "Security Testing", "Invalid/expired JWT is rejected cleanly",
     "Tampered JWT token", "1. Send API request with malformed Bearer token.",
     "Bearer invalid.jwt.token", "401 Unauthorized returned.", "Not executed on live DB", "Not Run", "N/A", "High", "Session security"),
    ("TC-PERF-001", "Performance", "Performance Testing", "Dashboard cold render completes within 1.5 seconds",
     "Seeded dataset loaded", "1. Measure time from Login success to Dashboard interactive.",
     "N/A", "Dashboard renders in < 1500 ms.", "Not executed on device yet", "Not Run", "N/A", "Medium", "App performance"),
    ("TC-PERF-002", "Performance", "Performance Testing", "Transaction FlatList scrolls smoothly with 200+ items",
     "200+ transactions loaded", "1. Scroll rapidly up and down Transactions list.",
     "200 items", "No frame drops/freeze; list virtualization remains responsive.", "Not executed on device yet", "Not Run", "N/A", "Medium", "List virtualization"),
    ("TC-PERF-003", "Performance", "Performance Testing", "API response time p95 < 600ms for transaction fetch",
     "Supabase project live", "1. Run k6 load-test.js.",
     "25 VUs", "p95 http_req_duration < 600ms.", "Not executed on live DB", "Not Run", "N/A", "Medium", "k6 threshold"),
    ("TC-LOAD-001", "Load Testing", "Load Testing", "Sustain 25 concurrent virtual users querying transactions & budgets",
     "k6 installed + live Supabase", "1. Run k6 run tests/k6/load-test.js.",
     "10 -> 25 -> 0 VUs (60s)", "Error rate < 5% and all endpoints return HTTP 200.", "Not executed on live DB", "Not Run", "N/A", "High", "k6 load test"),
    ("TC-LOAD-002", "Load Testing", "Load Testing", "Concurrent read/write mix under 20 virtual users",
     "k6 installed + live Supabase", "1. Run concurrent GET + POST workload.",
     "20 VUs", "Database maintains integrity with zero deadlocks.", "Not executed on live DB", "Not Run", "N/A", "High", "Concurrency"),
    ("TC-STRESS-001", "Stress Testing", "Stress Testing", "Ramp up to 150 VUs to identify rate-limit/breaking point and recovery",
     "k6 installed + live Supabase", "1. Run k6 run tests/k6/stress-test.js.",
     "20 -> 50 -> 100 -> 150 -> 0 VUs", "Record max throughput, 429/5xx onset, and recovery to 200 OK.", "Not executed on live DB", "Not Run", "N/A", "High", "k6 stress test"),
    ("TC-DEV-001", "Cross-Device", "Cross-device testing", "Verify layout responsiveness on compact Android screen (5.5\" 720p)",
     "Emulator configured at 720x1280", "1. Open all 5 tabs and modals.\n2. Check for clipped text or overflow.",
     "720x1280", "All elements wrap/scroll cleanly without horizontal overflow.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Small viewport"),
    ("TC-DEV-002", "Cross-Device", "Cross-device testing", "Verify layout on large Android screen (6.7\" 1440p / Pixel 7 Pro)",
     "Emulator configured at 1440x3120", "1. Open all 5 tabs and charts.",
     "1440x3120", "Cards, charts, and tab bar scale proportionally.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Large viewport"),
    ("TC-E2E-001", "End-to-End", "End-to-End Testing", "Complete user journey: Register -> Add Expense -> Trigger Fraud Alert -> Set Budget -> Export Report",
     "Fresh user account", "1. Register.\n2. Add $1,800 expense.\n3. Review Fraud Alert.\n4. Create Budget.\n5. Export CSV.",
     "Full flow data", "Every module integrates seamlessly and persists state.", "Not executed on device yet", "Not Run", "N/A", "Critical", "Full SQE E2E"),
]

# Add 4 more targeted regression/edge cases to reach 65+ cleanly
TEST_CASES.extend([
    ("TC-REG-001", "Regression Testing", "Regression Testing", "Editing a flagged transaction re-evaluates fraud rules",
     "Flagged $1,800 transaction exists", "1. Edit amount down to $25.\n2. Save.",
     "Amount: 25.00", "Transaction updates cleanly without crashing alert references.", "Not executed on device yet", "Not Run", "N/A", "Medium", "Regression"),
    ("TC-REG-002", "Regression Testing", "Regression Testing", "Deleting a transaction cascades/cleans associated open fraud alert",
     "Transaction with linked fraud alert", "1. Delete the transaction.",
     "Transaction ID", "Linked fraud alert is removed via FK cascade; no orphan alert error.", "Not executed on device yet", "Not Run", "N/A", "High", "DB integrity"),
    ("TC-UI-001", "UI Testing", "UI Testing", "Loading skeleton/spinner displays while fetching data",
     "Simulated slow network", "1. Trigger refresh on Home/Transactions.",
     "Slow 3G", "Loading indicator appears smoothly and disappears once data loads.", "Not executed on device yet", "Not Run", "N/A", "Low", "Loading state"),
    ("TC-INT-001", "Integration Testing", "Integration Testing", "App falls back gracefully to simulated local dataset when Supabase env is unset",
     "No .env Supabase keys", "1. Launch app without Supabase keys.\n2. Sign in with Demo Mode.",
     "Demo Mode", "Simulated FinGuard dataset loads so all features remain testable.", "Not executed on device yet", "Not Run", "N/A", "High", "Offline/Demo mode"),
])

def build_workbook(output_path: str):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Master Test Cases"

    header_fill = PatternFill(start_color="0F172A", end_color="0F172A", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="10B981")
    thin_border = Border(
        left=Side(style="thin", color="CBD5E1"),
        right=Side(style="thin", color="CBD5E1"),
        top=Side(style="thin", color="CBD5E1"),
        bottom=Side(style="thin", color="CBD5E1"),
    )

    ws.append(HEADERS)
    for col_idx in range(1, len(HEADERS) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = thin_border
    ws.row_dimensions[1].height = 28

    for row_idx, tc in enumerate(TEST_CASES, start=2):
        ws.append(list(tc))
        fill_color = "F8FAFC" if row_idx % 2 == 0 else "FFFFFF"
        row_fill = PatternFill(start_color=fill_color, end_color=fill_color, fill_type="solid")
        for col_idx in range(1, len(HEADERS) + 1):
            cell = ws.cell(row=row_idx, column=col_idx)
            cell.font = Font(name="Calibri", size=10, color="0F172A")
            cell.fill = row_fill
            cell.border = thin_border
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            if col_idx == 10:  # Status
                cell.fill = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
                cell.font = Font(name="Calibri", size=10, bold=True, color="92400E")
                cell.alignment = Alignment(horizontal="center", vertical="top")
        ws.row_dimensions[row_idx].height = 44

    widths = [16, 18, 24, 36, 26, 38, 24, 36, 24, 12, 14, 12, 24]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:M{len(TEST_CASES) + 1}"

    # Summary sheet
    summary = wb.create_sheet("Summary")
    summary.append(["FinGuard SQE Master Test Matrix Summary"])
    summary["A1"].font = Font(size=14, bold=True, color="0F172A")
    summary.append(["Total Test Cases", len(TEST_CASES)])
    summary.append(["Pass", f'=COUNTIF(\'Master Test Cases\'!J2:J{len(TEST_CASES)+1}, "Pass")'])
    summary.append(["Fail", f'=COUNTIF(\'Master Test Cases\'!J2:J{len(TEST_CASES)+1}, "Fail")'])
    summary.append(["Not Run", f'=COUNTIF(\'Master Test Cases\'!J2:J{len(TEST_CASES)+1}, "Not Run")'])
    summary.column_dimensions["A"].width = 28
    summary.column_dimensions["B"].width = 18

    wb.save(output_path)
    print(f"Generated {output_path} with {len(TEST_CASES)} test cases.")

if __name__ == "__main__":
    build_workbook("tests/FinGuard_Test_Cases.xlsx")
