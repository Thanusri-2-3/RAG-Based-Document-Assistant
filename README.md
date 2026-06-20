# RAG Document Assistant

An AI-powered Retrieval-Augmented Generation (RAG) Document Assistant that enables users to upload PDF documents, perform semantic search, and receive source-grounded answers using Large Language Models (LLMs).

## Features

* PDF document ingestion
* Automatic text chunking and preprocessing
* Semantic search using vector embeddings
* Retrieval-Augmented Generation (RAG)
* Multi-document querying
* Source attribution and citations
* Document management APIs
* RESTful FastAPI backend
* ChromaDB vector storage
* Groq LLM integration
* Metadata tracking and filename preservation

---

## Architecture

```text
User
 │
 ▼
FastAPI Backend
 │
 ├── Document APIs
 │      ├── Upload PDF
 │      ├── List Documents
 │      └── Delete Documents
 │
 └── Query API
         │
         ▼
      RAGChain
         │
         ▼
     VectorStore
         │
         ▼
      ChromaDB
         │
         ▼
 HuggingFace Embeddings
         │
         ▼
      Groq LLM
```

---

## Tech Stack

### Backend

* Python 3.13
* FastAPI
* Pydantic

### RAG Components

* LangChain
* ChromaDB
* HuggingFace Embeddings
* Groq LLM (Llama 3.3 70B Versatile)

### Embedding Model

* sentence-transformers/all-MiniLM-L6-v2

### Utilities

* PyPDFLoader
* RecursiveCharacterTextSplitter
* python-dotenv

---

## Project Structure

```text
rag-doc-assistant/
│
├── api/
│   ├── main.py
│   ├── schemas.py
│   ├── dependencies.py
│   └── routes/
│       ├── documents.py
│       └── query.py
│
├── ingestion/
│   ├── document_loader.py
│   └── vector_store.py
│
├── retrieval/
│   └── rag_chain.py
│
├── chroma_db/
│
├── requirements.txt
├── .env
└── README.md
```

---

## API Endpoints

### Health Check

```http
GET /
```

### System Status

```http
GET /status
```

Returns:

```json
{
  "status": "healthy",
  "documents": 12,
  "embedding_model": "sentence-transformers/all-MiniLM-L6-v2"
}
```

---

### Upload Document

```http
POST /documents/ingest
```

Accepts PDF files and stores embeddings in ChromaDB.

---

### List Documents

```http
GET /documents
```

Returns all ingested documents with chunk counts.

---

### Delete Document

```http
DELETE /documents/{filename}
```

Removes all chunks associated with a document.

---

### Query Documents

```http
POST /query
```

Request:

```json
{
  "question": "What is the refund policy?"
}
```

Response:

```json
{
  "answer": "...",
  "source_chunks": [...],
  "metadata": {...}
}
```

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd rag-doc-assistant
```

### Create Virtual Environment

```bash
python -m venv venv
```

### Activate Environment

Windows:

```bash
venv\Scripts\activate
```

Linux/Mac:

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

---

## Environment Variables

Create a `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
```

---

## Run the Application

Start FastAPI:

```bash
uvicorn api.main:app --reload
```

Swagger Documentation:

```text
http://127.0.0.1:8000/docs
```

---

## Current Status

### Completed

* PDF Ingestion
* Text Chunking
* Embedding Generation
* ChromaDB Integration
* Semantic Search
* Multi-Document Retrieval
* Groq LLM Integration
* Source Attribution
* Document Management APIs
* Structured FastAPI Architecture

### Upcoming

* React Frontend
* Docker Support
* Deployment
* Conversation Memory
* Streaming Responses

---

## Author

Thanu Sri Reddy

B.Tech CSE (AI & ML)

Passionate about AI, Machine Learning, Generative AI, and Full-Stack Development.
