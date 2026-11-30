# 📊 Smart Attendance Planner & Danger Radar

> **Course:** `2026CSAE100` — Computational Thinking and Programming  
> **Institution:** Bennett University  

A student-friendly web tool that turns plain attendance numbers into actionable decisions—telling students how many classes they can safely skip, how many consecutive classes they need to recover, which individual subjects are at risk, and how a planned holiday affects their overall standing.

![Smart Attendance Planner Dashboard](dashboard.png)

---

## ✨ Key Features

- **Safe Leave Buffer & Recovery Calculator:** Uses step-by-step iterative loops to calculate either how many classes you can safely skip above your target threshold (e.g., `75%`) or how many consecutive classes you must attend to recover.
- **Subject-Wise Danger Radar:** Tracks individual lectures and labs separately with color-coded alerts so one low-attendance subject doesn't stay hidden behind a safe overall percentage.
- **Timetable-Aware Holiday Simulator:** Calculates exact periods missed across a `From Date → To Date` range based on your daily class schedule (e.g., missing a 6-period Monday vs. a 4-period Thursday) and projects your post-holiday percentage.
- **One-Click Daily Check-In:** Quick **+1 Attended** and **+1 Missed** buttons for instant updates after class.
- **Automatic LocalStorage Persistence:** Saves your profile, timetable, and subject records automatically in your browser.
- **Built-In Project Report (`report.html`):** Includes a full academic report page detailing the problem statement, computational thinking concepts, worked examples, and test cases.

---

## 🛠️ Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend Structure** | HTML5 | Semantic dashboard layout and academic report page |
| **Styling & UI** | CSS3 | Dark-themed responsive dashboard, progress bars, and color-coded status alerts |
| **Core Logic & Storage** | JavaScript (ES6) + `LocalStorage` | Input validation, buffer/recovery loops, weekday date iteration, and browser persistence |

---

## 📂 Project Structure

```text
├── index.html      # Main interactive attendance dashboard
├── report.html     # Academic project report & team documentation
├── style.css       # Dark theme styling and responsive layout
├── script.js       # Validation, attendance math, holiday simulator, and LocalStorage
└── dashboard.png   # Dashboard preview screenshot
```

---

## 🚀 How to Run Locally

1. Clone or download this repository.
2. Open the project folder and double-click **`index.html`** to launch it in any web browser (or open with **Live Server** in VS Code).

---

## 👥 Team & Responsibilities

| Name | Roll No. | Role |
| :--- | :--- | :--- |
| **Ankit Kumar(TEAM LEADER)** | `S26CSEU2767` | Full-stack developer |
| **Ayaan Ojha** | `S26CSEU2790` | Backend developer |
| **Prabhas Singh** | `S26CSEU2791` | Frontend and UI developer |
| **Neel Raj** | `S26CSEU2793` | Testing, debugging, and backend logic |
