# Test Log – Client Deliverable Review Tracker

## Test Environment
- Operating System: Windows
- Runtime: Node.js
- Database: SQLite
- Server: Express.js
- Application URL: http://localhost:3000

## Test Results

| No. | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| 1 | Submit a valid project | Submission saved with Pending status | Submission saved successfully | PASS |
| 2 | Submit an invalid GitHub URL | Server rejects the URL with HTTP 400 | HTTP 400 returned | PASS |
| 3 | Request changes without feedback | Application displays a required-feedback error | Required-feedback error displayed | PASS |
| 4 | Request changes with feedback | Status and feedback are saved | Changes Requested status and feedback displayed | PASS |
| 5 | Approve a submission | Status changes to Approved | Approved status displayed | PASS |
| 6 | Restart the server | Existing submissions remain saved | Records remained available after restart | PASS |

## Demo Submissions

1. Student Management System – Changes Requested
2. Online Book Store – Approved
3. Portfolio Website – Pending

## Bug Found and Fix

**Bug:** An invalid GitHub repository URL could be submitted if only basic form-field validation was used.

**Fix:** Added server-side GitHub URL validation using JavaScript's URL class. The backend checks the HTTPS protocol, GitHub hostname, and repository path before saving a submission.

**Verification:** Tested an invalid URL using the POST API. The server returned HTTP 400 and rejected the submission.

## Conclusion

The application was tested for submission creation, GitHub URL validation, reviewer feedback validation, approval, and database persistence. All listed tests passed.