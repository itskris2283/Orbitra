# 🌍 Orbitra — AI Travel Planner

> Upload your travel documents → AI extracts the details → Get a beautiful, personalized itinerary in seconds.

![Orbitra Banner](https://via.placeholder.com/1200x400/0f172a/818cf8?text=Orbitra+AI+Travel+Planner)

---

## ✨ Features

- **🔐 Authentication** — Secure JWT-based login & registration with bcrypt password hashing
- **📤 Smart Document Upload** — Drag-and-drop PDF, PNG, JPG uploads up to 10MB
- **🔍 OCR Text Extraction** — `pdf-parse` for PDFs, `tesseract.js` for images (100% self-hosted)
- **🧠 AI-Powered Analysis** — Google Gemini / OpenAI converts raw text into structured travel JSON
- **✈️ Itinerary Generation** — Day-by-day plans with meals, attractions, transport, and local tips
- **📋 Trip Dashboard** — View all your past and current trip itineraries in a beautiful grid
- **💰 Budget Estimator** — AI-generated travel cost breakdowns per category
- **🧳 Packing List** — Smart, destination-aware packing suggestions
- **🌤️ Weather Tips** — General climate advice for your travel period
- **🔗 Public Sharing** — Share any itinerary via a unique public link
- **🔄 Regenerate** — Re-run AI generation on any existing itinerary
- **📱 Responsive** — Fully mobile-friendly design

---

## 🏗️ Architecture

```
intern_assign/
├── server/                    # Node.js + Express Backend
│   ├── config/db.js           # MongoDB connection
│   ├── controllers/           # Route handlers
│   │   ├── authController.js
│   │   ├── itineraryController.js
│   │   └── shareController.js
│   ├── middleware/            # JWT auth + error handling
│   ├── models/                # Mongoose schemas (User, Itinerary)
│   ├── routes/                # Express routers
│   ├── services/
│   │   ├── ocrService.js      # PDF + Image OCR pipeline
│   │   └── aiService.js       # Gemini/OpenAI + fallbacks
│   └── server.js              # Entry point
│
└── client/                    # React + Vite Frontend
    └── src/
        ├── context/           # Auth context
        ├── services/api.js    # Axios with JWT interceptors
        ├── components/        # Reusable UI components
        └── pages/             # Route-level page components
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (Atlas or local)
- Gemini API key or OpenAI API key

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/orbitra.git
cd orbitra
npm install
npm run install-all
```

### 2. Configure Backend Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/orbitra
JWT_SECRET=your_super_secret_key
GEMINI_API_KEY=your_gemini_api_key        # Get free at aistudio.google.com
OPENAI_API_KEY=your_openai_key            # Optional fallback
CLIENT_URL=http://localhost:5173
```

### 3. Configure Frontend Environment (optional)

```bash
cd client
cp .env.example .env
```

```env
VITE_API_URL=/api    # Uses Vite proxy by default (no changes needed for dev)
```

### 4. Run Development Servers

```bash
# From root — runs both frontend and backend concurrently
npm run dev

# Or run separately:
npm run server    # Backend on port 5000
npm run client    # Frontend on port 5173
```

---

## 🔧 Environment Variables

### Backend (`server/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret key for JWT signing |
| `JWT_EXPIRE` | ❌ | Token expiry (default: `7d`) |
| `GEMINI_API_KEY` | ⚠️ | Google Gemini API key (preferred) |
| `OPENAI_API_KEY` | ⚠️ | OpenAI API key (fallback) |
| `PORT` | ❌ | Server port (default: `5000`) |
| `MAX_FILE_SIZE` | ❌ | Max upload size in bytes (default: `10485760`) |
| `UPLOAD_PATH` | ❌ | Upload directory (default: `./uploads`) |
| `NODE_ENV` | ❌ | `development` or `production` |
| `CLIENT_URL` | ❌ | Frontend URL for CORS |

> ⚠️ At least one of `GEMINI_API_KEY` or `OPENAI_API_KEY` is required for AI features. Without them, the app returns mock data.

### Frontend (`client/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | ❌ | Backend API base URL (default: `/api`) |

---

## 📡 API Documentation

### Auth Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Register new user |
| `POST` | `/api/auth/login` | ❌ | Login and get JWT token |
| `GET` | `/api/auth/me` | ✅ | Get current user profile |

### Itinerary Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/upload` | ✅ | Upload file + OCR extraction |
| `POST` | `/api/itinerary/generate` | ✅ | Generate AI itinerary |
| `GET` | `/api/itinerary` | ✅ | Get all user itineraries |
| `GET` | `/api/itinerary/:id` | ✅ | Get single itinerary |
| `DELETE` | `/api/itinerary/:id` | ✅ | Delete itinerary |
| `POST` | `/api/itinerary/:id/regenerate` | ✅ | Regenerate itinerary |

### Share Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/share/:shareId` | ❌ | Get public itinerary by shareId |

---

## 🎨 Tech Stack

### Frontend
- **React 18** + **Vite** — Fast development build
- **TailwindCSS v4** — Utility-first styling with glassmorphism utilities
- **Framer Motion** — Smooth page and component animations
- **React Router v6** — Client-side routing
- **Axios** — HTTP client with JWT interceptors
- **React Dropzone** — Drag-and-drop file upload
- **React Hot Toast** — Beautiful toast notifications

### Backend
- **Node.js + Express** — REST API server
- **MongoDB + Mongoose** — Database with structured schemas
- **JWT + bcryptjs** — Authentication and password security
- **Multer** — Multipart file upload handling
- **pdf-parse** — Server-side PDF text extraction
- **tesseract.js** — Server-side image OCR (no external API needed)
- **@google/generative-ai** — Google Gemini API integration
- **openai** — OpenAI API integration (fallback)
- **express-rate-limit** — API rate limiting
- **uuid** — Unique share ID generation

---

## 🚢 Deployment

### Frontend (Vercel)

1. Push `client/` to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env var: `VITE_API_URL=https://your-backend.onrender.com/api`

### Backend (Render)

1. Push `server/` to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all env variables from `.env.example`

### Database (MongoDB Atlas)

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add your Render server IP to the IP allowlist (or use `0.0.0.0/0`)
3. Copy the connection string to `MONGO_URI`

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| ![Landing](screenshots/landing.png) | Hero landing page |
| ![Dashboard](screenshots/dashboard.png) | Trip dashboard |
| ![Upload](screenshots/upload.png) | Document upload wizard |
| ![Itinerary](screenshots/itinerary.png) | Generated itinerary view |
| ![Shared](screenshots/shared.png) | Public share page |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first.

---

## 📄 License

MIT License — feel free to use this project for personal or commercial purposes.

---

<div align="center">
  Built with ❤️ using MERN Stack + Google Gemini AI
  <br/>
  <strong>Orbitra</strong> — Travel smarter with AI
</div>
