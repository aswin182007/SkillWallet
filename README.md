# [ ResolvX — Complaint Management System ]

ResolvX is a unified full-stack Complaint Management & Transparency application designed and implemented with clean MERN Stack architecture (MongoDB, Express, React, Node.js) and modern Glassmorphism UI visual design aesthetics.

## DEMO AND GITHUB REPOSITORY LINKS

> [!IMPORTANT]
> - ⚡ **Live Render Backend API:** https://skillwallet-c2x1.onrender.com
> - ⚡ **Live Frontend Vercel:** https://skill-wallet-1gl1bp2ua-vap2.vercel.app/
> - 📦 **GitHub Repository:** https://github.com/aswin182007/SkillWallet
> - 📝 **Project Documentation:** https://drive.google.com/drive/folders/1xCdaMTh69nbAIYvcKWOqSTf83awqt-cU?usp=sharing

> - 🔑 **Pre-configured Admin Account:**
>   - **Account Email:** `admin@resolvx.com`
>   - **Password:** `admin123`

## 1. PROJECT ARCHITECTURE

### TECHNICAL ARCHITECTURE

The application follows a decoupled client-server architecture:

```text
+-------------------------------------------------------------+
|                        FRONTEND LAYER                       |
| - React 18                                                  |
| - Glassmorphism Design Tokens & Vanilla CSS System          |
| - Context API (AuthContext)                                 |
| - React Router DOM Navigation                               |
| - Pages: Home, Login, Dashboard, Complaint Detail, Admin    |
+-------------------------------------------------------------+
                            | REST API (HTTP / JSON / JWT)
                            V
+-------------------------------------------------------------+
|                        BACKEND LAYER                        |
| - Node.js & Express.js REST API Server                      |
| - JWT Authentication & Bcrypt Hashing Middleware            |
| - Controllers: AuthController, ComplaintController, Chat... |
+-------------------------------------------------------------+
                            | Mongoose ORM
                            V
+-------------------------------------------------------------+
|                        DATABASE LAYER                       |
| - MongoDB (Users, Complaints, ChatMessages, Feedback)       |
+-------------------------------------------------------------+
```

## ER DIAGRAM

```mermaid
erDiagram
    USER ||--o{ COMPLAINT : "files"
    USER ||--o{ CHAT_MESSAGE : "sends"
    USER ||--o{ FEEDBACK : "provides"
    COMPLAINT ||--o{ CHAT_MESSAGE : "contains"
    COMPLAINT ||--o| FEEDBACK : "receives"

    USER {
        ObjectId _id PK
        string name
        string email
        string password
        string role "user|agent|admin"
        date createdAt
    }

    COMPLAINT {
        ObjectId _id PK
        string title
        string description
        string category
        string status "Open|In Progress|Resolved"
        ObjectId user_id FK
        ObjectId assigned_agent_id FK
        date createdAt
    }

    CHAT_MESSAGE {
        ObjectId _id PK
        ObjectId complaint_id FK
        ObjectId sender_id FK
        string message
        date timestamp
    }

    FEEDBACK {
        ObjectId _id PK
        ObjectId complaint_id FK
        ObjectId user_id FK
        number rating
        string comments
        date createdAt
    }
```

## FEATURES

1. **Role-Based Authentication (JWT + bcrypt.js)**: Distinguishes between User (lodging complaints), Agent (resolving complaints), and Admin (system analytics).
2. **Real-Time Communication & Timeline**: Live chat messages per complaint ticket with automated audit logs tracking status transitions.
3. **Admin Performance Analytics**: Live KPIs showing Total Tickets, Resolution Rate, Average Rating, Agent Workload, alongside category and status distribution charts.
4. **User Tracking**: User dashboard showing live status updates on lodged complaints.

## USER FLOW

```text
[ Visitor / Customer ]
       |
       V
[ Browse Home / Login ]
       |
       +---> "Dashboard" ---> View Complaints ---> Click "File New" ---> Submit
       |
       +---> Click "Complaint Details" --------------------------------------+
                                                                             |
                                                         [ View Timeline / Status ]
                                                                             |
                                                         [ Send Live Chat Message ]
                                                                             |
                                                         [ Leave Feedback on Resolve ]
```

## MVC PATTERN EXPLANATION

- **Model Layer** (`backend/src/models/`): Mongoose models defining schemas for `User.js`, `Complaint.js`, `ChatMessage.js`, and `Feedback.js`.
- **View Layer** (`frontend/src/`): Dynamic React components rendered with glassmorphism CSS backdrop filters, responsive grid structures, and interactive states.
- **Controller Layer** (`backend/src/routes/`): Business logic processing requests, performing database CRUD operations, and returning structured JSON API payloads.

## 2. PROJECT SETUP AND CONFIGURATION

### Folder Structure

```text
Skillwallet/
├── frontend/        # React Frontend
├── backend/         # Node.js + Express Backend REST API
└── README.md
```

### Installation Steps

1. **Server Setup**:
```bash
cd backend
npm install
```

2. **Client Setup**:
```bash
cd frontend
npm install
```

## 3. BACKEND DEVELOPMENT

### Backend Server Configuration (`backend/src/server.js`)
- Express app mounting routes: `/api/auth`, `/api/complaint`, `/api/chat`, `/api/feedback`, `/api/admin`.
- Middleware: CORS enabled, JSON parsing, JWT validation, role validation.

### Database Seeding:
Populates default admin account `admin@resolvx.com` / `admin123` and sample data:
```bash
cd backend
npm run seed
```

## 4. DATABASE DEVELOPMENT (MongoDB)
- **MongoDB URI**: `mongodb://127.0.0.1:27017/complaint_system`
- **Database connector**: `backend/src/config/db.js` using Mongoose ORM.

## 5. FRONTEND DEVELOPMENT
Built with React 18, React Router v6, Axios, Lucide Icons, and Vanilla CSS styled with **Glassmorphism Design System** (`glass-panel`, `glass-card`, `glass-nav`, backdrop blurs, glow borders, and responsive flex/grid layouts).

## 6. PROJECT EXECUTION

### Step 1: Start Backend API Server
```bash
cd backend
npm run seed
npm run dev
# Running on http://localhost:5000
```

### Step 2: Start Frontend React Server
```bash
cd frontend
npm start
# Running on http://localhost:3000
```