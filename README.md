# 🗳️ Pollify – Real-Time Polling & Survey Platform

**Your Voice. Your Vote. Your Results.**

Pollify is a full-stack real-time polling and survey platform that allows users to create polls, participate in voting, and view dynamic voting results through interactive charts and analytics.

Built as part of the **CodeNova Full Stack Development Internship – Batch 02 (Task 3)**.

## 🚀 Features

- **Create Polls:** Create polls with custom questions and multiple answer options.
- **Explore Polls:** Browse, search, and filter available polls.
- **Interactive Voting:** Participate in polls through a simple voting interface.
- **Duplicate Vote Prevention:** Prevent users from voting multiple times in the same poll.
- **Live Results:** View dynamically updated vote counts and percentages.
- **Analytics Dashboard:** Visualize polling statistics through interactive charts.
- **Poll Management:** View, edit, close, and manage created polls.
- **Responsive Design:** Access the platform across desktop, tablet, and mobile devices.
- **Database Persistence:** Store polls, options, and votes in SQLite.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- React Router DOM
- Recharts
- Lucide React
- CSS3

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- SQLite
- better-sqlite3

### Deployment
- Vercel – Frontend
- Render – Backend

## 📁 Project Structure

```text
pollify-polling-platform/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── styles/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shreyabhandari530-byte/pollify-polling-platform.git
```

### 2. Navigate to Project

```bash
cd pollify-polling-platform
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Configure your backend `.env` file using the provided `.env.example`.

Example:

```env
PORT=5000
```

Start the backend:

```bash
npm run dev
```

### 4. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The application will be available at the local URL displayed by Vite.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server health |
| POST | `/api/polls` | Create a poll |
| GET | `/api/polls` | Retrieve all polls |
| GET | `/api/polls/:id` | Get poll details |
| PUT | `/api/polls/:id` | Update a poll |
| DELETE | `/api/polls/:id` | Delete a poll |
| POST | `/api/polls/:id/vote` | Submit a vote |
| GET | `/api/polls/:id/results` | Get poll results |
| GET | `/api/dashboard/stats` | Dashboard statistics |

*Ensure this endpoint list matches the final backend implementation.*

## 📊 Analytics & Visualization

Pollify provides interactive data visualization to make voting results easier to understand.

- Bar charts for voting activity.
- Pie and doughnut charts for vote distribution.
- Dynamic percentage calculations.
- Poll category statistics.
- Voting activity trends.

## 🗄️ Database Structure

The application uses SQLite with the following main tables:

**Polls**
- Poll ID
- Question
- Description
- Category
- Creation Date
- Status

**Options**
- Option ID
- Poll ID
- Option Text

**Votes**
- Vote ID
- Poll ID
- Option ID
- Voter ID
- Creation Date

## 🔒 Security & Validation

- Server-side input validation.
- Duplicate voting prevention.
- Database foreign key constraints.
- Environment variable configuration.
- Proper error handling.
- No sensitive credentials committed to GitHub.

## 🎯 Project Objective

The objective of Pollify is to demonstrate full-stack development concepts, including frontend and backend integration, REST API communication, database management, data validation, and real-time result visualization.

## 👩‍💻 Developer

**Shreya Bhandari**

Full Stack Development Intern – CodeNova Batch 02

GitHub: [@shreyabhandari530-byte](https://github.com/shreyabhandari530-byte)

---

⭐ If you find this project interesting, consider giving it a star!

**Pollify – Your Voice. Your Vote. Your Results.**
