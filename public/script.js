
const developerTab = document.getElementById("developerTab");
const reviewerTab = document.getElementById("reviewerTab");

const developerSection = document.getElementById("developerSection");
const reviewerSection = document.getElementById("reviewerSection");

const submissionForm = document.getElementById("submissionForm");
const submissionList = document.getElementById("submissionList");
const reviewList = document.getElementById("reviewList");
const formMessage = document.getElementById("formMessage");

const API_URL = "/api/submissions";

// Switch between Developer and Reviewer

developerTab.addEventListener("click", () => {
    developerSection.classList.remove("hidden");
    reviewerSection.classList.add("hidden");

    developerTab.classList.add("active");
    reviewerTab.classList.remove("active");
});

reviewerTab.addEventListener("click", () => {
    reviewerSection.classList.remove("hidden");
    developerSection.classList.add("hidden");

    reviewerTab.classList.add("active");
    developerTab.classList.remove("active");

    loadSubmissions();
});

// Display messages

function showMessage(message, color) {
    formMessage.textContent = message;
    formMessage.style.color = color;
}

// Load submissions from backend

async function loadSubmissions() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load submissions");
        }

        const submissions = await response.json();

        displaySubmissions(submissions);
        displayReviews(submissions);
        updateStatistics(submissions);

    } catch (error) {
        console.error("Loading error:", error);

        submissionList.textContent =
            "Unable to load submissions. Please try again.";

        reviewList.textContent =
            "Unable to load submissions. Please try again.";
    }
}

// Display submission history

function displaySubmissions(submissions) {
    submissionList.innerHTML = "";

    if (submissions.length === 0) {
        submissionList.textContent = "No submissions available.";
        return;
    }

    submissions.forEach((item) => {
        const card = document.createElement("div");
        card.className = "submission-card";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const summary = document.createElement("p");
        summary.textContent = item.summary;

        const link = document.createElement("a");
        link.textContent = "View GitHub Repository";
        link.href = item.github_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const status = document.createElement("span");
        status.className = "status " + getStatusClass(item.status);
        status.textContent = item.status;

        card.append(title, summary, link, document.createElement("br"), status);

        if (item.feedback) {
            const feedback = document.createElement("p");
            feedback.textContent = "Feedback: " + item.feedback;
            card.appendChild(feedback);
        }

        submissionList.appendChild(card);
    });
}

// Display reviewer submissions

function displayReviews(submissions) {
    reviewList.innerHTML = "";

    if (submissions.length === 0) {
        reviewList.textContent = "No submissions available for review.";
        return;
    }

    submissions.forEach((item) => {
        const card = document.createElement("div");
        card.className = "submission-card";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const summary = document.createElement("p");
        summary.textContent = item.summary;

        const link = document.createElement("a");
        link.textContent = "Open GitHub Repository";
        link.href = item.github_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const status = document.createElement("span");
        status.className = "status " + getStatusClass(item.status);
        status.textContent = item.status;

        card.append(title, summary, link, document.createElement("br"), status);

        if (item.feedback) {
            const feedback = document.createElement("p");
            feedback.textContent = "Feedback: " + item.feedback;
            card.appendChild(feedback);
        }

        if (item.status === "Pending") {
            const feedbackInput = document.createElement("textarea");
            feedbackInput.placeholder = "Enter feedback if changes are required...";
            feedbackInput.rows = 3;
            feedbackInput.style.width = "100%";
            feedbackInput.style.marginTop = "15px";
            feedbackInput.style.padding = "10px";

            const buttonGroup = document.createElement("div");
            buttonGroup.style.display = "flex";
            buttonGroup.style.gap = "10px";
            buttonGroup.style.marginTop = "12px";
            buttonGroup.style.flexWrap = "wrap";

            const approveButton = document.createElement("button");
            approveButton.className = "primary-btn";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", () => {
                reviewSubmission(item.id, "Approved", "");
            });

            const changesButton = document.createElement("button");
            changesButton.className = "primary-btn";
            changesButton.textContent = "Request Changes";
            changesButton.style.background = "#d9534f";

            changesButton.addEventListener("click", () => {
                const feedback = feedbackInput.value.trim();

                if (!feedback) {
                    alert("Please enter feedback before requesting changes.");
                    feedbackInput.focus();
                    return;
                }

                reviewSubmission(item.id, "Changes Requested", feedback);
            });

            buttonGroup.append(approveButton, changesButton);
            card.append(feedbackInput, buttonGroup);
        }

        reviewList.appendChild(card);
    });
}

// Get CSS status class

function getStatusClass(status) {
    if (status === "Approved") return "approved";
    if (status === "Changes Requested") return "changes";
    return "pending";
}

// Update dashboard statistics

function updateStatistics(submissions) {
    document.getElementById("totalCount").textContent =
        submissions.length;

    document.getElementById("pendingCount").textContent =
        submissions.filter(item => item.status === "Pending").length;

    document.getElementById("approvedCount").textContent =
        submissions.filter(item => item.status === "Approved").length;

    document.getElementById("changesCount").textContent =
        submissions.filter(item => item.status === "Changes Requested").length;
}

// Submit new deliverable

submissionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("projectTitle").value.trim();
    const github_url = document.getElementById("githubUrl").value.trim();
    const summary = document.getElementById("summary").value.trim();

    const githubPattern =
        /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/;

    if (!githubPattern.test(github_url)) {
        showMessage("Please enter a valid GitHub repository URL.", "red");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                github_url,
                summary
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Submission failed");
        }

        showMessage("Deliverable submitted successfully!", "green");

        submissionForm.reset();

        await loadSubmissions();

    } catch (error) {
        showMessage(error.message, "red");
    }
});

// Review submission

async function reviewSubmission(id, status, feedback) {
    try {
        const response = await fetch(`${API_URL}/${id}/review`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status,
                feedback
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Review failed");
        }

        alert("Review updated successfully!");

        await loadSubmissions();

    } catch (error) {
        alert(error.message);
    }
}

// Load data when page opens

loadSubmissions();
