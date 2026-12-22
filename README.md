# 🚀 SupplyMind AI V2
### AI-Powered Enterprise Supply Chain Intelligence Platform

**Transforming fragmented supply chain data into connected, contextual, and actionable intelligence.**

SupplyMind AI is an AI-powered enterprise supply chain intelligence platform designed to help organizations manage, analyze, and understand complex supply chain operations through intelligent document processing, Retrieval-Augmented Generation (RAG), GraphRAG, and knowledge graph technology.

The platform connects information across suppliers, products, warehouses, inventory, procurement, invoices, and shipments to provide a unified view of supply chain operations.

---

## 🌟 Overview

Traditional supply chain management systems often store operational information across disconnected modules and documents. This makes it difficult to identify relationships, retrieve relevant information, and make informed decisions.

SupplyMind AI addresses this challenge by combining enterprise resource management capabilities with AI-driven intelligence.

The platform enables users to:

- Manage core supply chain operations from a unified dashboard.
- Process and extract information from business documents.
- Explore relationships between supply chain entities through knowledge graphs.
- Retrieve contextual information using RAG and GraphRAG.
- Interact with supply chain data using an AI-powered Copilot.
- Monitor operational activities through analytics and reports.

---

## ✨ Key Features

### 📊 1. Enterprise Dashboard
- Centralized operational overview.
- Supply chain activity monitoring.
- Key performance indicators and analytics.
- Visual insights into business operations.

### 🤖 2. AI-Powered Copilot
- Conversational interface for supply chain queries.
- Context-aware information retrieval.
- AI-assisted understanding of enterprise information.
- Natural-language interaction with supply chain data.

### 🧠 3. GraphRAG Intelligence
- Combines retrieval-augmented generation with knowledge graph relationships.
- Connects entities across enterprise documents and operational records.
- Supports contextual retrieval using connected information.
- Helps uncover relationships that traditional keyword-based search may miss.

### 🔗 4. Knowledge Graph Explorer
- Visual exploration of connected supply chain entities.
- Relationship discovery across business records.
- Entity-level information inspection.
- Graph-based representation of enterprise knowledge.

### 📄 5. Intelligent Document Processing
- Document ingestion and processing.
- Support for formats such as PDF, DOCX, XLSX, CSV, images, and text.
- Information extraction from business documents.
- Structured data preparation for downstream intelligence workflows.

### 📦 6. Inventory Management
- Product and inventory management.
- Warehouse-related inventory organization.
- Stock visibility and operational tracking.

### 🏭 7. Supplier Management
- Centralized supplier information.
- Supplier relationship management.
- Supplier-related document and information handling.

### 🛒 8. Procurement Management
- Purchase order management.
- Invoice management.
- Shipment tracking.
- Procurement-related operational visibility.

### 🔍 9. Semantic Search
- Search across enterprise information.
- Context-aware retrieval.
- AI-assisted discovery of relevant business information.

### 📈 10. Reports and Analytics
- Operational reporting.
- Data visualization.
- Business information summaries.
- Exportable reports.

---

## 🏗️ System Architecture

SupplyMind AI follows a modular full-stack architecture with separate frontend and backend applications.

```text
                 SUPPLYMIND AI V2
                         |
          +--------------+--------------+
          |                             |
     FRONTEND                       BACKEND
     React.js                       Node.js
          |                         Express.js
          |                             |
          |                    +--------+--------+
          |                    |        |        |
          |                  APIs    Services  Middleware
          |                    |        |
          |                    +--------+
          |                         |
          |              INTELLIGENCE LAYER
          |                         |
          |             +-----------+-----------+
          |             |           |           |
          |            RAG       GraphRAG    Embeddings
          |             |           |           |
          |             +-----------+-----------+
          |                         |
          |                  DATA LAYER
          |                         |
          |              +----------+----------+
          |              |          |          |
          |            MongoDB    Neo4j      Qdrant
          |              |          |          |
          +--------------+----------+----------+
```

*Architecture diagram is a conceptual overview. Adapt it if the actual deployment or data flow differs.*

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Knowledge Graph | Neo4j |
| Vector Database | Qdrant |
| AI / LLM | Google Gemini |
| AI Architecture | RAG, GraphRAG |
| Real-time Communication | Socket.IO |
| Document Processing | PDF, DOCX, XLSX, CSV and image processing |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
SupplyMind-AI-V2/
│
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── lib/
│       └── pages/
│
├── server/
│   ├── seeds/
│   └── src/
│       ├── common/
│       ├── config/
│       ├── middleware/
│       ├── modules/
│       └── routes/
│
├── docs/
│   ├── figures/
│   ├── screenshots/
│   └── SupplyMind_AI_Project_Report.pdf
│
├── test files/
│
├── package.json
├── README.md
└── .gitignore
```

---

## ⚙️ Getting Started

Follow these steps to run SupplyMind AI locally.

### Prerequisites

Install the following before starting:

- Node.js
- npm
- Git
- MongoDB
- Neo4j
- Qdrant
- Google Gemini API key

You will also need access to the database and AI services configured by the application.

### 1. Clone the Repository

```bash
git clone https://github.com/ADHITYAAA/SupplyMind-AI-V2.git

cd SupplyMind-AI-V2
```

### 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure Environment Variables

Create your environment files using the provided examples.

For the backend:

```bash
cd server
cp .env.example .env
```

For the frontend:

```bash
cd client
cp .env.example .env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables in each file, including database connections, AI credentials, and application settings.

**Important:** Never commit actual API keys, passwords, JWT secrets, or database credentials.

### 4. Start the Backend

From the server directory:

```bash
npm run dev
```

### 5. Start the Frontend

From the client directory:

```bash
npm run dev
```

Open the local frontend URL displayed by Vite in your terminal.

*Note: Verify the actual npm scripts and environment variable names in the respective package.json and .env.example files. Additional services may need to be started separately.*

---

## 📸 Application Screenshots

The application screenshots and architecture illustrations are maintained in the `docs/` directory.

### Dashboard
![SupplyMind AI Dashboard](docs/figures/ui_dashboard.png)

### AI Copilot
![SupplyMind AI Copilot](docs/figures/ui_copilot_chat.png)

### Knowledge Graph Explorer
![Knowledge Graph Explorer](docs/figures/ui_knowledge_graph.png)

### Document Processing
![Document Processing](docs/figures/ui_ingestion_cockpit.png)

---

## 🔐 Security Considerations

- Environment variables are used for sensitive configuration.
- API credentials should never be committed to version control.
- Database access should be restricted using appropriate credentials.
- Authentication and authorization should be configured for protected application routes.
- Uploaded business documents should be handled with appropriate access controls.

---

## 🎯 Project Goals

SupplyMind AI aims to demonstrate how modern full-stack development and AI technologies can be combined to build intelligent enterprise applications.

The project focuses on:

- Connecting fragmented enterprise information.
- Improving information retrieval through RAG and GraphRAG.
- Representing complex business relationships using knowledge graphs.
- Simplifying supply chain operations through centralized management.
- Making enterprise information more accessible through conversational AI.

---

## 🚀 Future Enhancements

- Advanced predictive supply chain analytics.
- Supplier risk assessment and intelligence.
- Demand forecasting.
- Automated anomaly detection.
- Advanced workflow automation.
- Expanded enterprise integrations.

---

## 👨‍💻 Author

**Adhitya S**

B.Tech Information Technology

- GitHub: [@ADHITYAAA](https://github.com/ADHITYAAA)
- LinkedIn: [Adhitya S](https://www.linkedin.com/in/adhityasivaraj/)
- Portfolio: [Visit Portfolio](https://adhitya-s-portfolioo-l2z4.vercel.app/)

---

## 📄 License

This project is currently maintained as a personal development project. Licensing and usage permissions should be confirmed before redistribution.

---

⭐ If you find this project interesting, consider giving the repository a star!
