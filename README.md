# 🍽️ Twiggy Genie

> **AI-powered food ordering assistant built using the Model Context Protocol (MCP), Google Gemini AI, React, Node.js, and Express.**

Twiggy Genie enables users to discover restaurants, explore menus, manage carts, and place food orders using natural language. The application leverages Google's Gemini AI together with an authenticated MCP server to provide an intelligent conversational ordering experience.

---

# 🌐 Live Demo

**Frontend:** https://twiggy-genie-six-ebon.vercel.app/

---

# 📂 GitHub Repository

https://github.com/varshini919/twiggy-genie

---

# ✨ Features

- 🤖 AI-powered conversational food assistant
- 🍽️ Restaurant discovery using natural language
- 📋 Browse restaurant menus
- 🛒 Add and manage cart items
- 📦 Place food orders
- 📍 Search using city, cuisine and budget
- ⚡ Real-time responses powered by Google Gemini
- 🔗 Model Context Protocol (MCP) integration
- 🔒 Authenticated remote MCP server
- 📱 Responsive user interface

---

# 🛠️ Tech Stack

## Frontend
- React
- Vite
- HTML5
- CSS3
- JavaScript

## Backend
- Node.js
- Express.js

## AI
- Google Gemini API

## MCP
- Model Context Protocol (Streamable HTTP)

## Deployment
- Vercel (Frontend)
- Render (Backend)
- Render (MCP Server)

---

# 📁 Project Structure

```
twiggy-genie
│
├── frontend/          # React web application
├── backend/           # Commerce API
├── mcpserver/         # MCP Server
├── README.md
└── ARCHITECTURE.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/varshini919/twiggy-genie.git
```

```
cd twiggy-genie
```

---

## Install Dependencies

### Frontend

```
cd frontend
npm install
npm run dev
```

### Backend

```
cd backend
npm install
npm start
```

### MCP Server

```
cd mcpserver
npm install
npm start
```

---

# 🔑 Environment Variables

Create a `.env` file.

```
GEMINI_API_KEY=your_gemini_api_key

MCP_SERVER_URL=your_mcp_server_url

SUPABASE_URL=your_supabase_url

SUPABASE_SECRET_KEY=your_supabase_secret

SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

---

# 💬 Example Prompt

```
I'm in Hyderabad.

I want vegetarian biryani under ₹300.

No peanuts.

Delivery within 30 minutes.
```

Twiggy Genie understands the request, identifies suitable restaurants, manages the cart, and assists throughout the ordering process.

---

# 🔧 MCP Tools

The MCP server exposes authenticated tools for:

- Restaurant Search
- Menu Retrieval
- Cart Management
- Order Placement
- Order Status Tracking

---

# 📊 Feature Status

| Feature | Status |
|----------|--------|
| Commerce Backend | ✅ |
| MCP Server | ✅ |
| Gemini Integration | ✅ |
| AI Chat Interface | ✅ |
| Restaurant Search | ✅ |
| Menu Browsing | ✅ |
| Cart Management | ✅ |
| Order Placement | ✅ |
| Responsive UI | ✅ |
| Deployment | ✅ |

---

# 🤖 AI Usage Log

AI was used to:

- Brainstorm application architecture
- Improve prompt engineering
- Debug deployment issues
- Assist with MCP integration
- Improve documentation
- Generate and refine code where appropriate

All generated code was reviewed, tested, modified, and integrated manually.

---

# 🧪 Testing

The application was tested for:

- Backend API communication
- MCP Server connectivity
- Gemini AI responses
- Cart operations
- Restaurant discovery
- Order flow
- Deployment verification
- End-to-end conversational interactions

---

# 👩‍💻 Author

**Varshini Bandi**

GitHub: https://github.com/varshini919

---

# 📄 License

This project was developed for the **AccioJob India AI Open – Round 2 Build Challenge** and is intended for educational and evaluation purposes.