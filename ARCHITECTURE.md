# 🏗️ ARCHITECTURE

## Overview

Twiggy Genie is an AI-powered food ordering platform built around the **Model Context Protocol (MCP)**. The system consists of three independent components:

- **Genie Web App** – React-based conversational interface
- **Twiggy Commerce Backend** – Handles restaurants, menus, carts, and orders
- **Twiggy MCP Server** – Exposes authenticated tools that AI assistants can use to interact with the commerce backend

Google Gemini acts as the reasoning engine, while the MCP server provides a standardized interface for food-ordering operations.

---

# System Architecture

```text
                          User
                            │
                            ▼
                Genie Web App (React)
                            │
                            ▼
                 Express Backend API
                            │
          ┌─────────────────┴─────────────────┐
          │                                   │
          ▼                                   ▼
  Google Gemini API               Twiggy MCP Server
                                          │
                                          ▼
                               Commerce API Services
                                          │
            ┌───────────────┬──────────────┬──────────────┐
            ▼               ▼              ▼              ▼
      Restaurants         Menus          Cart          Orders
```

---

# Component Responsibilities

## 1. Genie Web Application

Responsibilities:

- Provides conversational chat interface
- Accepts natural language requests
- Displays AI responses
- Shows restaurant and order information
- Sends user requests to the backend

Technology:

- React
- Vite
- JavaScript
- HTML
- CSS

---

## 2. Commerce Backend

Responsibilities:

- Restaurant search
- Menu retrieval
- Cart management
- Order placement
- Business logic
- API endpoints

Technology:

- Node.js
- Express.js

---

## 3. MCP Server

Responsibilities:

- Authenticates users
- Exposes commerce functionality as MCP tools
- Connects AI agents with backend APIs
- Standardizes communication using Streamable HTTP

---

## 4. Google Gemini AI

Responsibilities:

- Understands user intent
- Generates conversational responses
- Determines which MCP tools to invoke
- Produces natural language recommendations

---

# Request Flow

1. User enters a food request in the Genie web app.
2. The frontend sends the request to the Express backend.
3. The backend forwards the request to Google Gemini.
4. Gemini invokes the appropriate MCP tool.
5. The MCP server communicates with the Commerce Backend.
6. Commerce services fetch restaurant, menu, cart, or order data.
7. Results are returned to Gemini.
8. Gemini generates a user-friendly response.
9. The backend returns the response to the frontend for display.

---

# Data Model

The system manages the following entities:

- User
- Restaurant
- Menu Item
- Cart
- Cart Item
- Order
- Order Status

Relationships:

- One restaurant contains many menu items.
- One user owns one active cart.
- One cart contains multiple cart items.
- One order is created from one cart.

---

# Deployment Architecture

| Component | Platform |
|-----------|----------|
| Frontend | Vercel |
| Backend | Render |
| MCP Server | Render |
| AI Model | Google Gemini API |

---

# Design Decisions & Trade-offs

### Modular Architecture

The frontend, backend, and MCP server are separated into independent services. This improves maintainability, scalability, and simplifies deployment.

### MCP-Based Integration

Using the Model Context Protocol allows AI assistants to interact with commerce operations through standardized tools instead of tightly coupled APIs.

### Cloud Deployment

Hosting the frontend on Vercel and backend services on Render enables independent scaling and simplified deployment.

### Conversational AI

Google Gemini is used to understand natural language, interpret user intent, and generate contextual responses, creating a more intuitive ordering experience.

---

# Future Improvements

- User authentication and profile management
- Payment gateway integration
- Real-time delivery tracking
- Personalized recommendations based on order history
- Voice-based ordering
- Multi-language conversational support
- Restaurant ratings and reviews
- Advanced search filters and dietary preferences

---

# Conclusion

Twiggy Genie demonstrates how modern AI systems can integrate conversational interfaces with commerce platforms using the Model Context Protocol. The architecture emphasizes modularity, scalability, and interoperability, enabling intelligent food ordering through natural language interactions.