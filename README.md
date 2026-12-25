
# CampusConnect 🎓

**A Student Collaboration & Campus Management Platform**

CampusConnect is a MERN Stack web application designed to help students access academic resources, manage study materials and stay connected with their campus community.

## 🚀 Features

### Currently Available
- Responsive student dashboard
- Sidebar navigation between application modules
- Notes Library with search functionality
- Filter notes by category
- Upload PDF, DOC, DOCX, PPT and PPTX files
- Download uploaded study materials
- MongoDB database integration
- Persistent notes information storage
- File upload using Multer

### Planned Features
- Student registration and login
- JWT-based authentication
- Assignments management
- Student discussion forum
- Campus events and registrations
- Student helpdesk
- Real-time notifications
- Admin dashboard

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- JWT
- bcryptjs

## 📁 Project Structure

```text
CampusConnect/
├── client/
│   └── src/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rashipathak18/CampusConnect.git
cd CampusConnect
```

### 2. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

http://localhost:5173/

### 3. Setup Backend

Open another terminal:

```bash
cd CampusConnect/server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

http://localhost:5000/

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | API health check |
| GET | /api/notes | Fetch all notes |
| POST | /api/notes | Upload a note |

## 🗄️ Database

MongoDB Atlas is used to store academic resource information, including titles, subjects, categories and uploaded file references.

Uploaded files are currently stored locally using Multer.

## 🔐 Security

- Environment variables are used for sensitive configuration.
- `.env`, `node_modules` and uploaded files are excluded from Git.
- Never expose database credentials publicly.

## 🌐 Live Demo

**Coming soon:** Deployment will be added after hosting the frontend and backend.

## 📸 Screenshots

Application screenshots will be added as development progresses.

## 🔮 Future Improvements

- Authentication and role-based access
- Assignment submission system
- Community discussions
- Cloud-based file storage
- Real-time notifications
- Admin management system

## 👩‍💻 Author

**Rashi Pathak**

GitHub: [@rashipathak18](https://github.com/rashipathak18)

---

*CampusConnect – Connecting students, resources and opportunities.*
