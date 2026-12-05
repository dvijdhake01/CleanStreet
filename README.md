
# 🌱 CleanStreet

### Report Waste. Build a Cleaner Pune.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Gmail](https://img.shields.io/badge/Gmail_SMTP-EA4335?style=for-the-badge&logo=gmail&logoColor=white)
![Google AI Studio](https://img.shields.io/badge/Google_AI_Studio-4285F4?style=for-the-badge&logo=google&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_CleanStreet-00C853?style=for-the-badge&logo=render&logoColor=white)](https://cleanstreet-z6t6.onrender.com/)
> **Demo Mode:** This deployment is for educational and portfolio purposes. Complaints are not forwarded to Pune Municipal Corporation. The free hosting instance may take longer to start after inactivity, and stored data is temporary.

[![Live Website](https://img.shields.io/badge/Live_Website-Visit_CleanStreet-00875A?style=for-the-badge)](https://cleanstreet.ai.studio)

---

## 📖 About the Project

CleanStreet is a full-stack civic waste reporting and automated municipal notification platform developed as a college **Community Engagement Project (CEP)** focused on **Waste Management and Cleanliness** in Pune, Maharashtra, India.

Citizens can capture or upload photographs of roadside garbage, overflowing dustbins, plastic waste, illegal dumping and other cleanliness-related issues.

The platform allows users to automatically detect GPS coordinates, confirm the waste location on an interactive map and submit a complaint without creating an account.

CleanStreet stores complaint information in SQLite, generates a unique complaint ID and automatically sends a professional email containing the waste photograph, description, address, GPS coordinates and clickable Google Maps link.

The system is designed to notify **Pune Municipal Corporation (PMC)** through a configured municipal email address when Live Mode is enabled.

Our mission is to bridge the communication gap between citizens and municipal authorities while encouraging environmental responsibility and community participation.

---

## 🌐 Live Website

**Visit CleanStreet:** https://cleanstreet.ai.studio

**GitHub Repository:** https://github.com/dvijdhake01/CleanStreet

---

## 🎯 Project Objectives

- Simplify waste complaint reporting.
- Promote waste management and public cleanliness.
- Provide accurate geographical information about waste locations.
- Automate communication with municipal authorities.
- Reduce manual complaint forwarding.
- Encourage active community participation.
- Improve environmental awareness.
- Contribute towards a cleaner, healthier and more sustainable Pune.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📸 Photograph Upload | Capture or upload photographs of waste. |
| 📍 GPS Detection | Automatically retrieve geographical coordinates with permission. |
| 🗺️ Interactive Maps | Identify and confirm waste locations using OpenStreetMap. |
| 🏠 Address Detection | Convert GPS coordinates into readable addresses. |
| 📧 Automated Emails | Generate and send professional complaint emails. |
| 🔍 Complaint Tracking | Track complaints using unique complaint IDs. |
| 📊 Admin Dashboard | Manage complaints, statistics and email delivery. |
| 🌍 Live Waste Map | Visualize reported waste locations. |
| 📈 Community Analytics | Monitor complaint statistics and waste categories. |
| 🌐 Multilingual Support | English, Marathi and Hindi. |
| 🌙 Theme Support | Light and dark mode. |
| 📱 Responsive Design | Mobile and desktop friendly interface. |
| 🔒 Security | Secure authentication and privacy safeguards. |
| 🧪 Demo Mode | Safely demonstrate email automation without contacting PMC. |
| 📁 CSV Export | Export complaint records for administrative purposes. |

---

## 🔄 How CleanStreet Works

```mermaid
flowchart TD
    A[Citizen Visits CleanStreet] --> B[Capture or Upload Waste Photo]
    B --> C[Detect GPS Location]
    C --> D[Confirm Waste Location]
    D --> E[Enter Complaint Details]
    E --> F[Submit Complaint]
    F --> G[Generate Unique Complaint ID]
    G --> H[Store Complaint in SQLite]
    H --> I[Generate Automated Email]
    I --> J{Operating Mode}
    J -->|Demo Mode| K[Send to Test Inbox or Demo Sandbox]
    J -->|Live Mode| L[Send to Configured Municipal Email]
    K --> M[Record Email Status]
    L --> M
    M --> N[Track Complaint]
```

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Citizen / User] --> B[React Frontend]
    B --> C[Node.js and Express Backend]
    B --> D[Browser Geolocation API]
    D --> E[Leaflet and OpenStreetMap]
    E --> B
    C --> F[SQLite Database]
    C --> G[Photograph Storage]
    C --> H[Nodemailer Email Service]
    H --> I[Gmail SMTP Server]
    I --> J[Configured Email Recipient]
    K[Administrator] --> L[Admin Dashboard]
    L --> C
```

---

## 🛠️ Technology Stack

### Frontend

- React 19
- TypeScript
- Tailwind CSS v4
- Lucide Icons
- Motion / Framer Motion
- Recharts

### Maps and Location Services

- Leaflet
- OpenStreetMap
- Browser Geolocation API
- Nominatim Reverse Geocoding
- Google Maps Location Links

### Backend

- Node.js
- Express.js
- TypeScript
- TSX

### Database

- SQLite
- better-sqlite3
- Write-Ahead Logging (WAL)
- Parameterized SQL Statements

### Email Automation

- Nodemailer
- Gmail SMTP
- Google App Password Authentication
- Automatic Email Retry
- Duplicate Email Prevention
- Email Audit Logs

### Development Platform

- Google AI Studio
- Google Gemini
- GitHub

---

## 📧 Automated Email System

The automated email complaint system is the primary feature of CleanStreet.

Whenever a citizen submits a valid complaint, the system automatically generates a professional email containing:

- Unique Complaint ID
- Waste Category
- Complaint Description
- Waste Photograph Attachment
- Geographical Address
- Latitude
- Longitude
- Clickable Google Maps Link
- Reported Date
- Reported Time in IST

### Municipal Configuration

- **Municipal Authority:** Pune Municipal Corporation
- **Configured Email:** feedback@punecorporation.org

The configured municipal recipient must be verified before enabling real public complaint forwarding.

### Email Workflow

```mermaid
flowchart LR
    A[Complaint Submitted] --> B[Backend Validation]
    B --> C[Database Storage]
    C --> D[Generate HTML Email]
    D --> E[Attach Waste Photograph]
    E --> F[Gmail SMTP]
    F --> G[Configured Recipient]
    G --> H[Record Email Status]
```

---

## 📂 Project Structure

```text
CleanStreet/
├── server.ts
├── server/
│   ├── db.ts
│   ├── mailer.ts
│   └── security.ts
├── src/
│   ├── App.tsx
│   ├── types.ts
│   ├── i18n/
│   │   └── translations.ts
│   ├── utils/
│   │   └── imageCompress.ts
│   ├── components/
│   └── pages/
├── data/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

### Directory Description

| File / Directory | Purpose |
|---|---|
| server.ts | Express backend, API routes and application serving |
| server/db.ts | SQLite database schema and queries |
| server/mailer.ts | SMTP configuration and automated email service |
| server/security.ts | Authentication, validation and security mechanisms |
| src/App.tsx | Main application interface and navigation |
| src/types.ts | Shared TypeScript interfaces |
| src/i18n/ | English, Marathi and Hindi translations |
| src/utils/ | Image compression and utility functions |
| src/components/ | Reusable interface components |
| src/pages/ | Website pages and administrator dashboard |
| data/ | Database and uploaded photographs, excluded from Git |
| .env.example | Environment variable configuration template |

---

## 🚀 Local Installation

### 1. Prerequisites

Make sure the following software is installed:

- Node.js 20 or newer (prefer a currently supported LTS version)
- Git
- Visual Studio Code or another code editor
- Internet connection

Download:

- Node.js: https://nodejs.org
- Git: https://git-scm.com
- VS Code: https://code.visualstudio.com

### 2. Clone the Repository

```bash
git clone https://github.com/dvijdhake01/CleanStreet.git
cd CleanStreet
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For Linux or macOS:

```bash
cp .env.example .env
```

Edit the `.env` file and configure the required variables.

### 5. Start the Development Server

```bash
npm run dev
```

Open the following URL in your browser:

```text
http://localhost:3000
```

### 6. Production Build

```bash
npm run build
npm start
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root directory.

```env
MUNICIPAL_EMAIL=feedback@punecorporation.org

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false

SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_google_app_password
SMTP_FROM=your_gmail@gmail.com

ADMIN_PASSWORD=replace_with_a_strong_password
SESSION_SECRET=replace_with_a_random_secret

DEMO_MODE=true
TEST_EMAIL=your_test_email@gmail.com

DB_PATH=./data/cleanstreet.db
UPLOADS_DIR=./data/uploads
```

All values shown above are configuration examples.

Never commit actual passwords, API keys, session secrets or SMTP credentials to GitHub.

---

## 🔑 Gmail SMTP Configuration

CleanStreet uses Gmail SMTP and Nodemailer for automatic email delivery.

Never use your regular Gmail account password for SMTP authentication.

### Generate a Google App Password

1. Open https://myaccount.google.com/security
2. Enable 2-Step Verification.
3. Open https://myaccount.google.com/apppasswords
4. Create an App Password named CleanStreet.
5. Copy the generated 16-character App Password.
6. Remove unnecessary spaces.
7. Enter it in the SMTP_PASS environment variable.
8. Configure SMTP_USER and SMTP_FROM using the same Gmail account.
9. Restart the application.
10. Open the Administrator Dashboard and test the SMTP connection.

App Passwords may not be available for every Google account.

---

## 🧪 Demo Mode vs. Live Mode

### Demo Mode

```env
DEMO_MODE=true
```

Recommended for college presentations, testing and development.

- Complaints are stored in the database.
- Automated emails are sent only to the configured test inbox when valid SMTP credentials and TEST_EMAIL are available.
- Emails can otherwise be recorded in the Demo Sandbox.
- No demonstration complaint is sent to Pune Municipal Corporation.
- Administrators can inspect complaint details and generated emails.

### Live Mode

```env
DEMO_MODE=false
```

Designed for genuine municipal complaint forwarding.

- Complaints are automatically forwarded to the configured municipal recipient.
- Email delivery status is recorded.
- Failed emails can be retried.
- Complaint photographs and location details are included.

A complaint is marked as forwarded after the SMTP server accepts the email.

SMTP acceptance does not guarantee that municipal authorities have received, read, registered or resolved the complaint.

Verify the official municipal complaint channel before enabling Live Mode.

---

## 🖥️ Administrator Dashboard

The CleanStreet Administrator Dashboard provides centralized complaint management.

### Dashboard Features

- Total complaint records
- Today's reports
- Pending and open complaints
- Resolved complaint records
- Forwarded complaints
- Failed email records
- Complaints queue
- Waste photographs
- Location information
- Complaint status updates
- Email delivery history
- Failed email retry
- SMTP connection testing
- Municipal email configuration
- Analytics and charts
- CSV export

Administrator access is protected using server-side authentication.

---

## 🔒 Security and Privacy

CleanStreet includes the following documented security mechanisms:

- scrypt password hashing.
- Server-verified Bearer sessions.
- Mathematical CAPTCHA.
- IP-based rate limiting.
- Parameterized SQL statements.
- Magic-byte image upload verification.
- EXIF metadata removal.
- Secure environment variables.
- Photograph moderation before public display.
- CSV formula-injection protection.
- Backend-controlled municipal email recipient.
- Duplicate email prevention.
- Input validation.

Citizens should report only genuine cleanliness-related issues.

Uploaded photographs should not unnecessarily expose private information or identifiable individuals.

### Important Security Note

Ensure the following files and directories remain excluded from Git:

```gitignore
.env
.env.*
!.env.example
node_modules/
data/
uploads/
*.db
*.sqlite
*.sqlite3
dist/
```

Do not expose citizen complaint information, uploaded photographs, passwords or administrator credentials in public repositories.

---

## ✅ Project Testing and Results

CleanStreet successfully demonstrated automated email delivery on **24 November 2026**.

### Successful Test Complaint

| Parameter | Result |
|---|---|
| Complaint ID | CS-PUNE-2026-0015 |
| Waste Category | Garbage on roads |
| Reported Location | Yewalewadi, Pune |
| Photograph Upload | Successful |
| GPS Location Detection | Successful |
| Address Detection | Successful |
| Complaint ID Generation | Successful |
| Database Storage | Successful |
| Google Maps Link | Successful |
| Email Generation | Successful |
| Email Receipt | Successfully received in Gmail |
| Testing Mode | Demo Mode |

The automated email was received successfully in the configured Gmail test inbox.

No demonstration complaint was sent to Pune Municipal Corporation.

### Technical Challenge

During development, the SMTP system initially encountered the following authentication error:

```text
535-5.7.8 Username and Password not accepted
BadCredentials
```

The issue was resolved by correcting the Gmail SMTP authentication credentials and configuring a valid Google App Password.

After troubleshooting, the automated email functionality worked successfully.

---

## 📊 Demonstration Results

The administrator dashboard used during the college project demonstration displayed:

| Parameter | Count |
|---|---:|
| Total Complaint Records | 15 |
| Marked Resolved | 6 |
| Pending / Open | 6 |
| Failed Email Records | 2 |
| Forwarded to PMC | 0 |

These figures represent a demonstration database containing sample and test complaint records.

They do not represent verified municipal complaint registrations or confirmed waste removal activities.

---

## 📸 CleanStreet Demo Walkthrough

CleanStreet is a college Community Engagement Project for photo-based waste reporting in Pune. These screenshots show the actual app running locally in Demo Mode with sample data. No complaint was submitted and no email was sent to Pune Municipal Corporation (PMC) for this walkthrough.

### 1. Start a waste report

From the homepage, select **Report Waste Now**. Residents can open the reporting form without creating an account.

![CleanStreet homepage showing the Report Waste Now and Explore Waste Map buttons](docs/screenshots/01-home.png)

### 2. Add a photo and confirm the location

Upload a waste photo or use the phone camera. Use GPS or adjust the map pin to identify where the waste is located before submitting.

![CleanStreet reporting form showing the photo upload and GPS location controls](docs/screenshots/02-report.png)

### 3. Track the report by ID

Enter the complaint ID to see the report details and status timeline. This example uses a preloaded demo record and does not represent a PMC case.

![CleanStreet tracking page showing a sample complaint ID, its details, and status timeline](docs/screenshots/03-track.png)

---

## ☁️ Online Deployment

CleanStreet requires a Node.js-compatible hosting environment.

Because the application uses SQLite and stores uploaded photographs on disk, persistent storage is recommended to prevent data loss during server restarts.

### Option 1: Render

Website: https://render.com

1. Connect the CleanStreet GitHub repository.
2. Create a Web Service.
3. Configure the build command:

```bash
npm install && npm run build
```

4. Configure the start command:

```bash
npm start
```

5. Attach a persistent disk mounted at:

```text
/var/data
```

6. Configure the environment variables:

```env
DB_PATH=/var/data/cleanstreet.db
UPLOADS_DIR=/var/data/uploads
```

7. Add SMTP credentials and administrator configuration through the hosting dashboard.

### Option 2: Railway

Website: https://railway.app

1. Connect the GitHub repository.
2. Create a Node.js service.
3. Attach a persistent volume.
4. Mount the volume at `/app/data`.
5. Configure:

```env
DB_PATH=/app/data/cleanstreet.db
UPLOADS_DIR=/app/data/uploads
```

6. Add the remaining environment variables.
7. Generate a public HTTPS domain.

### Option 3: Fly.io

Website: https://fly.io

Initialize the application:

```bash
fly launch
```

Create a persistent volume:

```bash
fly volumes create cleanstreet_data --size 1
```

Mount the volume at `/data` in the Fly.io configuration.

Configure database paths and application secrets securely.

Hosting plans, pricing, SMTP connectivity and persistent storage availability may vary by provider. Verify these requirements before deploying.

---

## 🔄 Updating the GitHub Repository

After making local changes:

```bash
git add .
git commit -m "Update CleanStreet features"
git push origin main
```

Alternatively, use the GitHub synchronization feature in Google AI Studio.

Always review changed files before pushing to ensure that sensitive information is not included.

---

## 🌍 Community Engagement and Social Impact

CleanStreet encourages citizens to actively participate in maintaining public cleanliness.

The platform aims to:

- Increase awareness of waste management.
- Promote responsible waste disposal.
- Encourage citizen participation.
- Simplify reporting of public cleanliness problems.
- Support communication with municipal authorities.
- Reduce manual reporting efforts.
- Promote environmental sustainability.
- Improve community awareness about public hygiene.

CleanStreet demonstrates how computer engineering and digital technology can contribute towards solving real-world community problems.

---

## 🌱 Sustainable Development Goals

CleanStreet is conceptually aligned with the following United Nations Sustainable Development Goals:

| SDG | Goal |
|---|---|
| SDG 3 | Good Health and Well-being |
| SDG 11 | Sustainable Cities and Communities |
| SDG 12 | Responsible Consumption and Production |
| SDG 13 | Climate Action |

The project aims to support these goals through improved cleanliness awareness, responsible waste reporting and community participation.

---

## ⚠️ Project Limitations

- Internet connectivity is required.
- GPS accuracy depends on the user's device and environment.
- Email delivery depends on the configured SMTP provider.
- Municipal action depends on the concerned authorities.
- The official municipal recipient requires verification.
- Persistent hosting storage is necessary for reliable long-term data storage.
- False or inappropriate complaints require moderation.
- Direct integration with the official PMC complaint system has not been established.
- CleanStreet is currently a college-level academic prototype.

---

## 🔮 Future Scope

- AI-based waste classification.
- Automatic waste severity detection.
- Android and iOS mobile applications.
- Municipal ward identification.
- Official municipal complaint system integration.
- Automatic complaint status notifications.
- Advanced waste hotspot analysis.
- Community volunteer participation.
- Citizen rewards and recognition.
- Improved multilingual accessibility.
- Expansion to other cities across India.

---

## 👥 Development Team

| Name | Roll Number |
|---|---|
| Mandar Deshpande | CO2024 |
| Gaurav Devkatte | CO2027 |
| Dvij Dhake | CO2028 |
| Varad Gondge | CO2043 |

### 👨‍🏫 Project Guide

**Prof. Santosh Shinde**

---

## 🏫 Academic Information

**Institution:** Trinity College of Engineering and Research, Pune

**Educational Institute:** KJ's Educational Institutes

**Department:** Computer Engineering

**Class:** Second Year Computer Engineering

**Academic Year:** 2026–27

**Subject:** Community Engagement Project (CEP)

**Project Topic:** Waste Management and Cleanliness

**Project Name:** CleanStreet

**Project Location:** Pune, Maharashtra, India

---

## 📚 References

- Pune Municipal Corporation
- Swachh Bharat Mission
- United Nations Sustainable Development Goals
- Google AI Studio — https://aistudio.google.com
- React — https://react.dev
- Node.js — https://nodejs.org
- Express.js — https://expressjs.com
- SQLite — https://sqlite.org
- Nodemailer — https://nodemailer.com
- Leaflet — https://leafletjs.com
- OpenStreetMap — https://www.openstreetmap.org
- MDN Web Docs — https://developer.mozilla.org

---

## 🙏 Acknowledgement

We would like to express our sincere gratitude to our project guide, Prof. Santosh Shinde, and the Department of Computer Engineering at Trinity College of Engineering and Research, Pune, for their guidance and support throughout the development of CleanStreet.

We also thank our faculty members, teammates and everyone who supported our Community Engagement Project.

---

## © Copyright

Copyright © 2026 CleanStreet Project Team.

All rights reserved.

CleanStreet was developed for academic, educational and community engagement purposes.

Unauthorized reproduction, distribution or commercial use of original project materials is prohibited without permission from the respective copyright holders.

Third-party libraries and dependencies remain subject to their respective licenses.

---

<p align="center">
  <b>🌱 CleanStreet 🌱</b>
</p>

<p align="center">
  <b>Report Waste. Build a Cleaner Pune.</b>
</p>

<p align="center">
  Developed with dedication by Computer Engineering students.
</p>

<p align="center">
  <a href="https://cleanstreet.ai.studio">Live Website</a>
  |
  <a href="https://github.com/dvijdhake01/CleanStreet">GitHub Repository</a>
</p>
