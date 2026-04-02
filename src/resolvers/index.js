import Resolver from '@forge/resolver';
import { fetch } from '@forge/api';

const resolver = new Resolver();

// Mock data for development — replace with real Tambora API call when ready
const MOCK_TEST_CASES = [
  {
    id: 'TC-001',
    title: 'Login with valid credentials',
    status: 'Passed',
    priority: 'High',
    updated_at: '2026-03-28T10:00:00Z',
    assigned_to: 'Maria García',
    description: 'Verify that a registered user can log in using correct credentials.',
    steps: [
      { order: 1, action: 'Navigate to the login page', expected: 'Login form is displayed' },
      { order: 2, action: 'Enter a valid registered email address', expected: 'Email field accepts input' },
      { order: 3, action: 'Enter the correct password', expected: 'Password field accepts input and masks characters' },
      { order: 4, action: 'Click the "Login" button', expected: 'User is redirected to the dashboard' },
      { order: 5, action: 'Verify the user name appears in the top navigation bar', expected: 'Correct user name is displayed' },
    ],
  },
  {
    id: 'TC-002',
    title: 'Login with invalid password returns 401',
    status: 'Failed',
    priority: 'High',
    updated_at: '2026-03-29T14:30:00Z',
    assigned_to: 'Carlos Ruiz',
    description: 'Ensure the system rejects login attempts with a wrong password and returns appropriate error.',
    steps: [
      { order: 1, action: 'Navigate to the login page', expected: 'Login form is displayed' },
      { order: 2, action: 'Enter a valid registered email address', expected: 'Email field accepts input' },
      { order: 3, action: 'Enter an incorrect password', expected: 'Password field accepts input' },
      { order: 4, action: 'Click the "Login" button', expected: 'An error message "Invalid credentials" is shown and login is denied' },
    ],
  },
  {
    id: 'TC-003',
    title: 'Session expires after inactivity timeout',
    status: 'Pending',
    priority: 'Medium',
    updated_at: '2026-03-30T09:15:00Z',
    assigned_to: 'Ana López',
    description: 'Validate that user sessions are automatically terminated after a period of inactivity.',
    steps: [
      { order: 1, action: 'Log in with valid credentials', expected: 'User is on the dashboard' },
      { order: 2, action: 'Leave the browser idle for 30 minutes without interaction', expected: 'No action taken' },
      { order: 3, action: 'Attempt to navigate to any protected page', expected: 'User is redirected to the login page with a session expired message' },
    ],
  },
  {
    id: 'TC-004',
    title: 'Password reset email is sent correctly',
    status: 'Passed',
    priority: 'Medium',
    updated_at: '2026-03-31T11:45:00Z',
    assigned_to: 'Luis Martínez',
    description: 'Confirm that users receive a password reset email when requested.',
    steps: [
      { order: 1, action: 'Navigate to the login page and click "Forgot password"', expected: 'Password reset form is displayed' },
      { order: 2, action: 'Enter a valid registered email address', expected: 'Email field accepts input' },
      { order: 3, action: 'Click the "Send reset link" button', expected: 'A success message is displayed: "Check your email"' },
      { order: 4, action: 'Open the email inbox for the registered address', expected: 'A password reset email is received within 2 minutes' },
      { order: 5, action: 'Click the reset link in the email', expected: 'Browser opens the password reset page with a valid token' },
    ],
  },
  {
    id: 'TC-005',
    title: 'Rate limiting blocks after 5 failed attempts',
    status: 'Blocked',
    priority: 'Critical',
    updated_at: '2026-04-01T08:00:00Z',
    assigned_to: 'Sofia Hernández',
    description: 'Ensure brute-force protection kicks in after repeated failed login attempts.',
    steps: [
      { order: 1, action: 'Navigate to the login page', expected: 'Login form is displayed' },
      { order: 2, action: 'Enter a valid email and wrong password, repeat 5 times', expected: 'Each attempt shows "Invalid credentials" error' },
      { order: 3, action: 'Attempt to login a 6th time with any credentials', expected: 'Account is temporarily locked with a message "Too many attempts, try again in 15 minutes"' },
      { order: 4, action: 'Wait 15 minutes and attempt login again with correct credentials', expected: 'Login succeeds and the lock is lifted' },
    ],
  },
  {
    id: 'TC-006',
    title: 'User registration with valid data',
    status: 'Passed',
    priority: 'Critical',
    updated_at: '2026-03-25T10:00:00Z',
    assigned_to: 'Maria García',
    description: 'Verify that a new user can register an account using valid information.',
    steps: [
      { order: 1, action: 'Navigate to the registration page', expected: 'Registration form is displayed with all required fields' },
      { order: 2, action: 'Fill in full name, email, and password (meeting complexity rules)', expected: 'All fields accept input without errors' },
      { order: 3, action: 'Click "Create account"', expected: 'Account is created and user is redirected to email verification page' },
      { order: 4, action: 'Open inbox and click the verification link', expected: 'Email is verified and user can log in' },
    ],
  },
  {
    id: 'TC-007',
    title: 'Registration rejects duplicate email',
    status: 'Passed',
    priority: 'High',
    updated_at: '2026-03-25T11:30:00Z',
    assigned_to: 'Carlos Ruiz',
    description: 'Ensure the system prevents creating two accounts with the same email address.',
    steps: [
      { order: 1, action: 'Navigate to the registration page', expected: 'Registration form is displayed' },
      { order: 2, action: 'Enter an email address that is already registered', expected: 'Email field accepts input' },
      { order: 3, action: 'Fill remaining fields and click "Create account"', expected: 'An error is shown: "An account with this email already exists"' },
    ],
  },
  {
    id: 'TC-008',
    title: 'User can update profile information',
    status: 'Passed',
    priority: 'Medium',
    updated_at: '2026-03-26T09:00:00Z',
    assigned_to: 'Ana López',
    description: 'Validate that a logged-in user can successfully update their profile details.',
    steps: [
      { order: 1, action: 'Log in and navigate to the profile settings page', expected: 'Profile settings form is pre-filled with current data' },
      { order: 2, action: 'Update the full name field with a new name', expected: 'Field updates successfully' },
      { order: 3, action: 'Click "Save changes"', expected: 'A success toast notification appears and the new name is reflected in the UI' },
    ],
  },
  {
    id: 'TC-009',
    title: 'Two-factor authentication setup',
    status: 'Pending',
    priority: 'High',
    updated_at: '2026-03-27T14:00:00Z',
    assigned_to: 'Luis Martínez',
    description: 'Confirm users can enable 2FA via authenticator app.',
    steps: [
      { order: 1, action: 'Navigate to Security settings', expected: '2FA section is visible' },
      { order: 2, action: 'Click "Enable Two-Factor Authentication"', expected: 'A QR code and setup key are displayed' },
      { order: 3, action: 'Scan the QR code with an authenticator app', expected: 'The app shows a 6-digit TOTP code' },
      { order: 4, action: 'Enter the TOTP code and click "Verify"', expected: '2FA is enabled and backup codes are shown' },
    ],
  },
  {
    id: 'TC-010',
    title: 'Search returns relevant results',
    status: 'Passed',
    priority: 'High',
    updated_at: '2026-03-27T16:30:00Z',
    assigned_to: 'Sofia Hernández',
    description: 'Verify the search feature returns accurate and relevant results.',
    steps: [
      { order: 1, action: 'Click the search bar and type a known keyword', expected: 'Search input accepts text' },
      { order: 2, action: 'Press Enter or click the search icon', expected: 'Results page loads with items matching the keyword' },
      { order: 3, action: 'Verify the first result is the most relevant item', expected: 'Results are ordered by relevance' },
    ],
  },
  {
    id: 'TC-011',
    title: 'Search with no results shows empty state',
    status: 'Passed',
    priority: 'Low',
    updated_at: '2026-03-28T08:00:00Z',
    assigned_to: 'Maria García',
    description: 'Ensure an appropriate empty state is shown when no results match the query.',
    steps: [
      { order: 1, action: 'Type a random string that matches no records in the search bar', expected: 'Search accepts input' },
      { order: 2, action: 'Submit the search', expected: 'Empty state message is shown: "No results found for \'<query>\'"' },
    ],
  },
  {
    id: 'TC-012',
    title: 'File upload accepts valid formats',
    status: 'Passed',
    priority: 'Medium',
    updated_at: '2026-03-28T13:00:00Z',
    assigned_to: 'Carlos Ruiz',
    description: 'Verify that the file upload component accepts supported file types.',
    steps: [
      { order: 1, action: 'Navigate to the file upload section', expected: 'Upload area is visible' },
      { order: 2, action: 'Select a valid PDF file (< 10 MB)', expected: 'File is accepted and upload begins' },
      { order: 3, action: 'Wait for the upload to complete', expected: 'Success message appears and file is listed in the uploaded files section' },
    ],
  },
  {
    id: 'TC-013',
    title: 'File upload rejects oversized files',
    status: 'Failed',
    priority: 'Medium',
    updated_at: '2026-03-29T10:00:00Z',
    assigned_to: 'Ana López',
    description: 'Ensure files exceeding the size limit are rejected with a clear error.',
    steps: [
      { order: 1, action: 'Navigate to the file upload section', expected: 'Upload area is visible' },
      { order: 2, action: 'Attempt to upload a file larger than 10 MB', expected: 'An error is shown: "File exceeds the maximum size of 10 MB"' },
      { order: 3, action: 'Confirm no file is uploaded', expected: 'The uploaded files list remains unchanged' },
    ],
  },
  {
    id: 'TC-014',
    title: 'Notification preferences are saved',
    status: 'Passed',
    priority: 'Low',
    updated_at: '2026-03-29T15:00:00Z',
    assigned_to: 'Luis Martínez',
    description: 'Validate that changes to notification settings persist after saving.',
    steps: [
      { order: 1, action: 'Navigate to Notification settings', expected: 'Notification preferences page is displayed with current settings' },
      { order: 2, action: 'Toggle off "Email notifications for comments"', expected: 'Toggle updates immediately in the UI' },
      { order: 3, action: 'Click "Save preferences"', expected: 'Success toast appears' },
      { order: 4, action: 'Reload the page and return to Notification settings', expected: '"Email notifications for comments" is still toggled off' },
    ],
  },
  {
    id: 'TC-015',
    title: 'API returns 403 for unauthorized access',
    status: 'Passed',
    priority: 'Critical',
    updated_at: '2026-03-30T11:00:00Z',
    assigned_to: 'Sofia Hernández',
    description: 'Verify that protected API endpoints return 403 when accessed without proper authorization.',
    steps: [
      { order: 1, action: 'Send a GET request to /api/v1/admin/users without an Authorization header', expected: 'Response status is 403 Forbidden' },
      { order: 2, action: 'Send the same request with an expired token', expected: 'Response status is 401 Unauthorized' },
      { order: 3, action: 'Send the request with a valid non-admin token', expected: 'Response status is 403 Forbidden with body "Insufficient permissions"' },
    ],
  },
  {
    id: 'TC-016',
    title: 'Dashboard loads within performance threshold',
    status: 'Failed',
    priority: 'High',
    updated_at: '2026-03-30T16:00:00Z',
    assigned_to: 'Maria García',
    description: 'Ensure the main dashboard renders within the defined performance SLA of 2 seconds.',
    steps: [
      { order: 1, action: 'Log in and start a performance timer', expected: 'Timer starts' },
      { order: 2, action: 'Navigate to the dashboard', expected: 'Dashboard begins loading' },
      { order: 3, action: 'Stop timer when all dashboard widgets are fully rendered', expected: 'Total load time is under 2000ms' },
    ],
  },
  {
    id: 'TC-017',
    title: 'Pagination works correctly on list views',
    status: 'Passed',
    priority: 'Medium',
    updated_at: '2026-03-31T09:00:00Z',
    assigned_to: 'Carlos Ruiz',
    description: 'Confirm pagination controls correctly navigate between pages of results.',
    steps: [
      { order: 1, action: 'Navigate to a list view with more than 20 items', expected: 'First page of results is displayed with a pagination control' },
      { order: 2, action: 'Click "Next page"', expected: 'Second page of results is displayed and the URL reflects page=2' },
      { order: 3, action: 'Click "Previous page"', expected: 'Returns to page 1 with the original results' },
      { order: 4, action: 'Jump directly to the last page', expected: 'Last page of results is displayed correctly' },
    ],
  },
  {
    id: 'TC-018',
    title: 'Logout clears session and redirects to login',
    status: 'Passed',
    priority: 'High',
    updated_at: '2026-03-31T14:00:00Z',
    assigned_to: 'Ana López',
    description: 'Verify that logging out fully clears the session and prevents access to protected pages.',
    steps: [
      { order: 1, action: 'Click the user menu and select "Logout"', expected: 'User is redirected to the login page' },
      { order: 2, action: 'Press the browser back button', expected: 'User is not returned to the protected page and remains on login' },
      { order: 3, action: 'Manually navigate to a protected URL', expected: 'User is redirected to login page' },
      { order: 4, action: 'Inspect browser storage (cookies, localStorage)', expected: 'All session tokens have been cleared' },
    ],
  },
  {
    id: 'TC-019',
    title: 'Dark mode toggle persists across sessions',
    status: 'Pending',
    priority: 'Low',
    updated_at: '2026-04-01T10:00:00Z',
    assigned_to: 'Luis Martínez',
    description: 'Ensure that the dark mode preference is saved and restored when the user logs back in.',
    steps: [
      { order: 1, action: 'Enable dark mode from the appearance settings', expected: 'The UI immediately switches to dark mode' },
      { order: 2, action: 'Log out and log back in', expected: 'Dark mode is still active after login' },
      { order: 3, action: 'Clear browser storage and log in again', expected: 'Dark mode preference is loaded from the server-side profile' },
    ],
  },
  {
    id: 'TC-020',
    title: 'Export data as CSV includes all records',
    status: 'Passed',
    priority: 'Medium',
    updated_at: '2026-04-01T15:00:00Z',
    assigned_to: 'Sofia Hernández',
    description: 'Validate that the CSV export contains all records with the correct columns and values.',
    steps: [
      { order: 1, action: 'Navigate to the data export section', expected: 'Export options are visible' },
      { order: 2, action: 'Select "CSV" as the export format and click "Export"', expected: 'A CSV file download is triggered' },
      { order: 3, action: 'Open the downloaded CSV file', expected: 'File contains headers and all data rows match what is shown in the UI' },
      { order: 4, action: 'Compare row count in CSV with the total displayed in the UI', expected: 'Row counts match exactly' },
    ],
  },
];

resolver.define('getTestCases', async ({ payload }) => {
  const { issueKey } = payload;

  if (!issueKey) {
    return { error: 'Missing issueKey', testCases: [] };
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  // To switch to real API, replace mock return with:
  //
  // const TAMBORA_BASE_URL = 'https://api.tambora.io';
  // const TAMBORA_API_TOKEN = process.env.TAMBORA_API_TOKEN;
  // try {
  //   const response = await fetch(
  //     `${TAMBORA_BASE_URL}/api/v1/testcases?linked_jira_issues=${issueKey}`,
  //     { method: 'GET', headers: { 'Authorization': `Bearer ${TAMBORA_API_TOKEN}`, 'Content-Type': 'application/json' } }
  //   );
  //   if (!response.ok) return { error: `API error: ${response.status}`, testCases: [] };
  //   const data = await response.json();
  //   return { testCases: data.results ?? data, error: null };
  // } catch (err) {
  //   return { error: `Connection error: ${err.message}`, testCases: [] };
  // }

  return { testCases: MOCK_TEST_CASES, error: null };
});

export const handler = resolver.getDefinitions();
