# Client Deliverable Review Tracker

## Project Overview

Client Deliverable Review Tracker is a web application that helps developers submit project deliverables and allows reviewers to review them.

Developers can submit a project title, GitHub repository URL, and project summary. Reviewers can approve submissions or request changes with feedback.

## Features

- Submit project deliverables.
- Validate input fields and GitHub repository URLs on the server.
- View all submitted projects.
- Approve project submissions.
- Request changes with mandatory feedback.
- Display submission status and reviewer feedback.
- Store records using SQLite.
- Preserve records after server restart.

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- SQLite
- Git and GitHub

## Project Setup

### 1. Clone the repository

```bash
git clone https://github.com/darshanajamage/Client-Deliverable-Review-Tracker.git
cd Client-Deliverable-Review-Tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the application

```bash
node server.js
```

### 4. Open in browser

Visit:

http://localhost:3000

The SQLite database and submissions table are created automatically when the server starts.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/submissions | Create a submission |
| GET | /api/submissions | Get all submissions |
| PATCH | /api/submissions/:id/review | Review a submission |

## Validation

- All submission fields are required.
- GitHub repository URLs must be valid HTTPS GitHub repository URLs.
- Feedback is mandatory when requesting changes.
- Invalid review statuses are rejected.

## Testing

The application was tested for:

1. Successful project submission.
2. Invalid GitHub URL rejection.
3. Feedback-required validation.
4. Successful Changes Requested review.
5. Successful approval.
6. Data persistence after server restart.

See `test-log.md` for the test results.

## Note

This is a local demonstration application developed as part of an internship assessment.