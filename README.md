# 🔍 RIVE: Research Integrity Verification Engine

> **A Metascience Tool for Automated Reproducibility & Feasibility Auditing**

![Status](https://img.shields.io/badge/Status-Experimental%20Prototype-orange)
![Stack](https://img.shields.io/badge/Tech-FastAPI%20%7C%20Next.js%20%7C%20Docker-blue)

## 🚨 The Problem
The academic community is facing a massive "Reproducibility Crisis."
* **Paper Mills:** Thousands of fake papers are generated annually using AI tools, often containing "tortured phrases" to evade plagiarism detection.
* **Unrunnable Code:** Over 80% of research code fails to execute due to missing dependencies, hardcoded paths, or hallucinated libraries.

## 🛡️ What is RIVE?
**RIVE** is an automated pipeline designed to "stress test" academic papers and their code repositories. It assigns a **Reproducibility Score (0-100)** based on three layers of verification:

### 1. The "Smell Test" (Tortured Phrases) 🕵️
Scans the PDF for known bizarre synonyms used by spinning software (e.g., "Counterfeit Neural Networks" instead of "Adversarial Neural Networks"). Uses the `flashtext` algorithm for high-speed scanning against a database of known offenders.

### 2. Static Code Hygiene (AST Analysis) 🧠
Parses the Python Abstract Syntax Tree (AST) without running the code to detect red flags:
* **Hallucinated Imports:** Checks if libraries actually exist.
* **Hardcoded Metrics:** Detects if variables like `accuracy = 0.99` are hardcoded rather than calculated.
* **Dependency Check:** Verifies presence of `requirements.txt` or `environment.yml`.

### 3. The Sandbox (Feasibility Check) 📦
Builds an isolated Docker container to verify:
* Can the environment be built?
* Does the code compile?
* *(Future)* Does the model training actually start?

---

## 🏗️ Tech Stack

* **Backend:** Python (FastAPI)
* **Frontend:** React (Next.js) + Tailwind CSS
* **Infrastructure:** Docker & Docker Compose
* **Database:** PostgreSQL
* **Async Tasks:** Celery + Redis (for handling long-running code analysis)

---

## 🚀 Getting Started

### Prerequisites
* Docker & Docker Compose
* Git

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/rive-app.git](https://github.com/YOUR_USERNAME/rive-app.git)
    cd rive-app
    ```

2.  **Environment Setup**
    Create a `.env` file in the root directory:
    ```ini
    POSTGRES_USER=rive_admin
    POSTGRES_PASSWORD=password
    POSTGRES_DB=rive_db
    DB_PASS=password
    ```

3.  **Launch the Engine**
    ```bash
    docker-compose up --build
    ```

4.  **Access the Dashboard**
    * Frontend: `http://localhost:3000`
    * Backend API Docs: `http://localhost:8000/docs`

---

## 🛠️ Usage Workflow

1.  Upload a research paper (PDF).
2.  Provide the link to the GitHub repository mentioned in the paper.
3.  RIVE will:
    * Scan the text for suspicious phrases.
    * Clone the repo into a temp directory.
    * Analyze the AST.
    * Attempt a Docker build.
4.  View the generated **Feasibility Report** on the dashboard.

---

## ⚠️ Disclaimer
**RIVE is an experimental research tool.**
It is designed to assist peer reviewers and researchers in flagging *potential* issues. A low score does not definitively prove scientific misconduct, and a high score does not guarantee scientific validity—only computational reproducibility.

---

## 🤝 Contributing
This is an open-source initiative to clean up scientific literature. Pull requests are welcome!

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request
