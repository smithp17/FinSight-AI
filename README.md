# 💰 FinSight AI - Financial Intelligence Platform

A comprehensive microservices-based financial application with AI-powered document analysis, real-time stock tracking, and intelligent portfolio management.


![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)
![React](https://img.shields.io/badge/React-18-61dafb.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

FinSight AI is a full-stack financial intelligence platform that combines real-time stock market data, AI-powered document analysis using RAG (Retrieval-Augmented Generation), and comprehensive portfolio management. Built with a microservices architecture, it demonstrates modern software engineering practices including JWT authentication, API gateway patterns, and vector database integration.

## ✨ Features

### User Features
- **🔐 Authentication & Authorization**
  - JWT-based secure authentication
  - Role-based access control (User/Admin)
  - Password change & account deletion

- **📈 Stock Tracking**
  - Real-time stock quotes via Finnhub API
  - Stock search by company name or symbol
  - Personal watchlist management

- **📄 Document Intelligence**
  - PDF/TXT document upload
  - AI-powered document Q&A using RAG
  - Vector embeddings with pgvector

- **🤖 AI Assistant**
  - Natural language financial queries
  - Context-aware responses
  - Powered by Perplexity AI

### Admin Features
- **👥 User Management**
  - View all registered users
  - Lock/unlock user accounts
  - Delete user accounts
  - View user statistics

- **📊 System Monitoring**
  - Real-time service health checks
  - System metrics dashboard
  - Active user monitoring

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
│  ┌─────────────────┐           ┌─────────────────────────────┐ │
│  │  User Frontend  │           │     Admin Dashboard         │ │
│  │  (React:5173)   │           │     (React:5174)            │ │
│  └────────┬────────┘           └─────────────┬───────────────┘ │
└───────────┼──────────────────────────────────┼─────────────────┘
            │                                  │
            └──────────────┬───────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API GATEWAY (:8080)                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐   │
│  │ JWT Filter  │ │   Routing   │ │   Load Balancing        │   │
│  └─────────────┘ └─────────────┘ └─────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐   ┌─────────────────┐   ┌─────────────────┐
│ Auth Service  │   │  Stock Service  │   │Document Service │
│   (:8081)     │   │    (:8082)      │   │    (:8084)      │
│               │   │                 │   │                 │
│ • Register    │   │ • Stock Quotes  │   │ • File Upload   │
│ • Login       │   │ • Search        │   │ • Processing    │
│ • JWT Issue   │   │ • Watchlists    │   │ • Text Extract  │
│ • User Mgmt   │   │ • Portfolios    │   │                 │
└───────┬───────┘   └────────┬────────┘   └────────┬────────┘
        │                    │                     │
        │           ┌────────┴────────┐            │
        │           ▼                 │            │
        │   ┌───────────────┐         │            │
        │   │  RAG Service  │         │            │
        │   │   (:8083)     │         │            │
        │   │               │         │            │
        │   │ • Embeddings  │         │            │
        │   │ • Vector Search│        │            │
        │   │ • AI Q&A      │         │            │
        │   └───────┬───────┘         │            │
        │           │                 │            │
        └───────────┼─────────────────┼────────────┘
                    ▼                 ▼
        ┌─────────────────────────────────────────┐
        │         PostgreSQL + pgvector           │
        │              (:5433)                    │
        │  ┌─────────┐ ┌─────────┐ ┌───────────┐ │
        │  │ auth_db │ │stock_db │ │document_db│ │
        │  └─────────┘ └─────────┘ └───────────┘ │
        └─────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Java 17 | Programming Language |
| Spring Boot 3.2.5 | Application Framework |
| Spring Cloud Gateway | API Gateway |
| Spring Security | Authentication & Authorization |
| Spring Data JPA | Database ORM |
| PostgreSQL 16 | Relational Database |
| pgvector | Vector Embeddings Storage |
| JWT | Token-based Authentication |
| Maven | Build Tool |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| Vite | Build Tool |
| React Router | Navigation |
| Axios | HTTP Client |
| Lucide React | Icons |
| Recharts | Charts & Visualizations |

### External APIs
| Service | Purpose |
|---------|---------|
| Finnhub | Real-time Stock Data |
| Perplexity AI | AI-powered Q&A |
| Jina AI | Text Embeddings |

### DevOps
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| pgAdmin | Database Management |

## 📦 Prerequisites

- **Java 17+** - [Download](https://adoptium.net/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Maven 3.8+** - [Download](https://maven.apache.org/)
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop)
- **Git** - [Download](https://git-scm.com/)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/financial-rag.git
cd financial-rag
```

### 2. Start PostgreSQL with pgvector

```bash
docker run -d \
  --name financialrag-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -p 5433:5432 \
  -v financialrag-pgdata:/var/lib/postgresql/data \
  pgvector/pgvector:pg16
```

### 3. Initialize Databases

```bash
docker exec -it financialrag-postgres psql -U postgres -f /docker-entrypoint-initdb.d/init-db.sql
```

Or manually create databases:

```sql
CREATE DATABASE auth_db;
CREATE DATABASE stock_db;
CREATE DATABASE document_db;

-- Enable pgvector extension
\c document_db
CREATE EXTENSION IF NOT EXISTS vector;
```

### 4. Configure Environment Variables

Create `.env` files or update `application.yml` in each service:

**Required API Keys:**
- `FINNHUB_API_KEY` - Get from [Finnhub](https://finnhub.io/)
- `PERPLEXITY_API_KEY` - Get from [Perplexity AI](https://www.perplexity.ai/)
- `VOYAGE_API_KEY` - Get from [Voyage AI](https://www.voyageai.com/)

### 5. Install Frontend Dependencies

```bash
# User Frontend
cd frontend
npm install

# Admin Dashboard
cd ../admin-dashboard
npm install
```

## ▶️ Running the Application

### Quick Start (Windows)

Double-click `start-all.bat` or run:

```powershell
.\start-all.bat
```

### Stop All Services

```powershell
.\stop-all.bat
```

### Manual Start

Start services in this order:

```bash
# 1. PostgreSQL (Docker)
docker start financialrag-postgres

# 2. Auth Service
cd auth-service && mvn spring-boot:run

# 3. Stock Service
cd stock-service && mvn spring-boot:run

# 4. RAG Service
cd rag-service && mvn spring-boot:run

# 5. Document Service
cd document-service && mvn spring-boot:run

# 6. API Gateway
cd api-gateway && mvn spring-boot:run

# 7. User Frontend
cd frontend && npm run dev

# 8. Admin Dashboard
cd admin-dashboard && npm run dev -- --port 5174
```

### Access URLs

| Service | URL |
|---------|-----|
| User App | http://localhost:5173 |
| Admin Dashboard | http://localhost:5174 |
| API Gateway | http://localhost:8080 |
| pgAdmin | http://localhost:5050 |

### Default Credentials

**Admin User:**
```
Email: admin@finsight.com
Password: password123
```

## 📚 API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |
| DELETE | `/api/auth/delete-account` | Delete account |

### Stocks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stocks/search?query={query}` | Search stocks |
| GET | `/api/stocks/quote/{symbol}` | Get stock quote |

### Watchlists

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/watchlists` | Get all watchlists |
| POST | `/api/watchlists` | Create watchlist |
| GET | `/api/watchlists/{id}` | Get watchlist |
| DELETE | `/api/watchlists/{id}` | Delete watchlist |
| POST | `/api/watchlists/{id}/items` | Add item to watchlist |
| DELETE | `/api/watchlists/{id}/items/{itemId}` | Remove item |

### Documents

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/documents` | Get all documents |
| POST | `/api/documents` | Upload document |
| DELETE | `/api/documents/{id}` | Delete document |
| POST | `/api/documents/ask` | Ask question about document |

### RAG

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/rag/ask` | Ask AI a question |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | Get all users |
| GET | `/api/admin/stats` | Get system stats |
| PUT | `/api/admin/users/{id}/lock` | Lock user |
| PUT | `/api/admin/users/{id}/unlock` | Unlock user |
| DELETE | `/api/admin/users/{id}` | Delete user |

## 📁 Project Structure

```
financial-rag/
├── admin-dashboard/          # React Admin Dashboard
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   └── context/          # React contexts
│   └── package.json
│
├── api-gateway/              # Spring Cloud Gateway
│   └── src/main/java/
│       └── config/           # Gateway configuration
│       └── filter/           # JWT & Logging filters
│
├── auth-service/             # Authentication Service
│   └── src/main/java/
│       ├── controller/       # REST controllers
│       ├── entity/           # JPA entities
│       ├── repository/       # Data repositories
│       ├── security/         # JWT & Security config
│       └── dto/              # Data transfer objects
│
├── document-service/         # Document Management Service
│   └── src/main/java/
│       ├── controller/
│       ├── entity/
│       ├── service/          # Document processing
│       └── repository/
│
├── frontend/                 # React User Frontend
│   ├── src/
│   │   ├── components/       # Navbar, Loading, etc.
│   │   ├── pages/            # Dashboard, Stocks, etc.
│   │   ├── services/         # API client
│   │   └── context/          # Auth context
│   └── package.json
│
├── rag-service/              # RAG & AI Service
│   └── src/main/java/
│       ├── controller/
│       ├── service/          # Embedding & AI logic
│       └── config/
│
├── stock-service/            # Stock & Portfolio Service
│   └── src/main/java/
│       ├── controller/       # Stock, Watchlist, Portfolio
│       ├── entity/           # JPA entities
│       ├── repository/
│       └── service/          # Finnhub integration
│
├── docker-compose.yml        # Docker services config
├── init-db.sql               # Database initialization
├── start-all.bat             # Start all services (Windows)
├── stop-all.bat              # Stop all services (Windows)
└── README.md
```

## 📸 Screenshots

### User Dashboard
*Modern dashboard with portfolio overview and quick actions*

### Stock Search
*Real-time stock search with live quotes*

### Watchlist
*Personal watchlist for tracking favorite stocks*

### Document Analysis
*AI-powered document Q&A interface*

### Admin Dashboard
*Administrative controls for user management*

## 🔧 Configuration

### Service Ports

| Service | Port |
|---------|------|
| PostgreSQL | 5433 |
| pgAdmin | 5050 |
| Auth Service | 8081 |
| Stock Service | 8082 |
| RAG Service | 8083 |
| Document Service | 8084 |
| API Gateway | 8080 |
| User Frontend | 5173 |
| Admin Dashboard | 5174 |

### Database Configuration

Each service connects to its own database:

- **auth-service** → `auth_db`
- **stock-service** → `stock_db`
- **document-service** → `document_db`
- **rag-service** → `document_db` (shared for vectors)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License 

## 👨‍💻 Author

**Smith**
- GitHub: [https://github.com/smithp17]
- LinkedIn: [https://www.linkedin.com/in/smit-patne/]
- Portfolio: [https://smitpatneportfolio.netlify.app/]

---

<p align="center">
  Made with ❤️ for learning and demonstration purposes
</p>
