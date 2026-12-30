
# RAG Chatbot with AI – Knowledge AI

An AI-powered chatbot that answers questions using information from uploaded documents. It combines Retrieval-Augmented Generation (RAG) with the OpenRouter API to provide intelligent, context-aware responses through a modern web interface.

## 1. Project Overview

### What is this project?

Knowledge AI is a document-based AI chatbot. Users can upload documents such as PDF, TXT, and DOCX files and ask questions about their contents.

Instead of relying only on the AI model's general knowledge, the chatbot searches uploaded documents, retrieves relevant information, and sends that information to an AI model to generate an answer.

### Main Objective

The main objective is to build an AI chatbot that can:

- Understand questions asked by users.
- Read and process uploaded documents.
- Find information relevant to a user's question.
- Generate answers using retrieved document content.
- Display answers through a user-friendly chat interface.
- Store chat conversations in browser local storage.

---

## 2. What is RAG?

RAG stands for **Retrieval-Augmented Generation**.

It is a technique that combines two important processes:

1. **Retrieval:** Finds relevant information from a knowledge source, such as uploaded documents.
2. **Generation:** Uses an AI language model to generate an answer based on the retrieved information.

### How RAG Works

For example:

A user uploads a PDF containing information about Python programming.

The user asks:

"What is a Python function?"

The chatbot performs these steps:

1. Receives the user's question.
2. Searches the uploaded document for relevant text.
3. Finds sections that discuss Python functions.
4. Sends the retrieved text and question to the AI model through OpenRouter.
5. The AI generates an understandable answer.
6. Displays the answer in the chat interface.

### RAG Workflow

```text
User Question
     |
     v
Document Retrieval
     |
     v
Relevant Context
     |
     v
OpenRouter AI Model
     |
     v
Generated Answer
     |
     v
Chat Interface
```

---

## 3. Technologies Used

### Frontend

- **HTML5:** Creates the structure of the chatbot interface.
- **CSS3:** Provides styling, layouts, responsive design, and themes.
- **JavaScript:** Handles user interactions, API requests, document uploads, and conversation history.
- **Local Storage:** Saves conversations and interface preferences in the browser.

### Backend

- **Python:** Main backend programming language.
- **FastAPI:** Creates API endpoints and handles communication between frontend and backend.
- **Uvicorn:** Runs the FastAPI application as a local web server.
- **HTTPX:** Sends requests to the OpenRouter API.
- **PyPDF:** Extracts text from PDF documents.
- **Python-docx:** Extracts text from Word documents.
- **Python-dotenv:** Loads API credentials from the `.env` file.

### AI Integration

- **OpenRouter API:** Connects the application to an AI language model.
- **AI Model:** Generates natural-language answers using retrieved document context.

### Retrieval Method

- **TF-IDF:** Represents text using word importance scores.
- **Cosine Similarity:** Compares the user's question with document chunks to find relevant content.

**Note:** This project uses a lightweight TF-IDF retrieval method. It is a basic RAG implementation based on keyword similarity rather than semantic embeddings.

---

## 4. Project Architecture

The project contains two main parts:

1. Frontend – User interface.
2. Backend – Document processing, retrieval, and AI integration.

### Folder Structure

```text
rag-chatbot/
│
├── backend/
│   ├── main.py
│   ├── rag.py
│   ├── config.py
│   ├── requirements.txt
│   ├── .env
│   └── uploads/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
└── README.md
```

### Explanation of Files

#### Backend

- `main.py`: Creates the FastAPI application and API endpoints for uploading documents, retrieving documents, and chatting.
- `rag.py`: Extracts document text, divides text into chunks, calculates TF-IDF scores, and retrieves relevant content.
- `config.py`: Loads and manages OpenRouter API configuration.
- `requirements.txt`: Contains the Python libraries required for the project.
- `.env`: Stores the OpenRouter API key and selected AI model.
- `uploads/`: Stores uploaded documents.

#### Frontend

- `index.html`: Defines the chatbot page structure.
- `style.css`: Controls the chatbot's appearance and responsive layout.
- `app.js`: Handles chat messages, API communication, uploads, themes, and local conversation history.

---

## 5. How the Chatbot Works – Step by Step

### Step 1: User Opens the Chatbot

The user opens the web application in a browser.

The frontend displays the chatbot interface, including:

- Sidebar.
- New conversation option.
- Chat message area.
- Message input field.
- Document upload option.
- Theme controls.

### Step 2: User Uploads a Document

The user selects a PDF, TXT, or DOCX document.

JavaScript sends the selected file to the FastAPI backend through the `/upload` endpoint.

### Step 3: Document Text Extraction

The backend receives the uploaded file.

Depending on the file type:

- PyPDF extracts text from PDF files.
- Python-docx extracts text from DOCX files.
- Python file handling reads TXT files.

### Step 4: Text Chunking

The extracted document text is divided into smaller sections called chunks.

For example, a document containing 5,000 words is divided into smaller text sections.

Chunking helps the retrieval system search relevant information without sending the entire document to the AI model.

### Step 5: Text Processing and Indexing

The retrieval system processes the chunks using TF-IDF.

TF-IDF calculates how important words are within each chunk relative to the document collection.

The system uses these scores to compare the user's question with available document chunks.

### Step 6: User Asks a Question

The user enters a question in the chat interface.

JavaScript sends the question to the backend through the `/chat` endpoint.

### Step 7: Relevant Information Retrieval

The backend processes the question and compares it with the stored document chunks using cosine similarity.

The most relevant chunks are selected.

### Step 8: AI Answer Generation

The backend creates a prompt containing:

- The user's question.
- The retrieved document context.
- Instructions for generating an accurate answer.

It sends this prompt to the OpenRouter API.

The selected AI model processes the prompt and generates a response.

### Step 9: Display the Answer

The backend returns the generated answer to the frontend.

JavaScript displays the answer in the chatbot conversation.

Relevant document sources can also be displayed with the answer.

### Step 10: Conversation Storage

The frontend stores conversation information in browser local storage.

This allows users to access previously saved conversations in the same browser.

---

## 6. API Endpoints

The backend uses FastAPI to provide the following endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Checks the backend root endpoint. |
| GET | `/health` | Checks whether the backend is running. |
| POST | `/upload` | Uploads and processes documents. |
| GET | `/documents` | Lists uploaded documents. |
| POST | `/chat` | Processes questions and generates AI answers. |

### Example API Request

The frontend sends a question to:

```text
POST http://127.0.0.1:8000/chat
```

The backend retrieves relevant document content, communicates with OpenRouter, and returns the generated answer.

---

## 7. Installation and Setup

### Requirements

Install the following:

- Python 3.11 or newer compatible with your installed packages.
- Visual Studio Code.
- A modern web browser.
- An OpenRouter account and API key.

### Step 1: Open the Project

Open the `rag-chatbot` folder in Visual Studio Code.

### Step 2: Create a Virtual Environment

Open the VS Code terminal and run:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\activate
```

### Step 3: Install Backend Dependencies

Move into the backend folder:

```bash
cd backend
```

Install the required libraries:

```bash
pip install -r requirements.txt
```

### Step 4: Configure OpenRouter

Create a `.env` file inside the backend folder.

Add:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4o-mini
```

Replace `your_openrouter_api_key` with your actual API key.

**Important:** Never upload your real API key to GitHub or share it publicly.

### Step 5: Start the Backend

From the backend folder, run:

```bash
uvicorn main:app --reload
```

The backend should start at:

```text
http://127.0.0.1:8000
```

Check the API documentation:

```text
http://127.0.0.1:8000/docs
```

Check backend health:

```text
http://127.0.0.1:8000/health
```

### Step 6: Start the Frontend

Open another terminal.

Move into the frontend folder:

```bash
cd frontend
```

Start the frontend server:

```bash
python -m http.server 5500
```

Open the application:

```text
http://127.0.0.1:5500
```

Your chatbot is now ready to use locally.

---

## 8. How to Use the Application

1. Open the Knowledge AI application in your browser.
2. Upload a PDF, TXT, or DOCX document.
3. Wait for the backend to process the document.
4. Enter a question related to the uploaded document.
5. Click the send button.
6. The backend retrieves relevant information.
7. OpenRouter generates the response.
8. Read the answer displayed in the chat interface.
9. Continue asking questions.
10. Start a new conversation when needed.

---

## 9. Key Features

- AI-powered question answering.
- Retrieval-Augmented Generation architecture.
- PDF, TXT, and DOCX document support.
- Automatic text extraction.
- Text chunking.
- TF-IDF-based document retrieval.
- Cosine similarity matching.
- OpenRouter API integration.
- FastAPI backend.
- Source-aware responses using retrieved document chunks.
- Browser-based conversation storage.
- Responsive chatbot interface.
- Light and dark themes.

---

## 10. Advantages of the Project

- Users can ask questions about their own documents.
- Reduces the need to manually search lengthy documents.
- Combines document retrieval with AI-generated explanations.
- Uses a modular frontend and backend architecture.
- Supports multiple document formats.
- Can be extended with more advanced retrieval techniques.

---

## 11. Current Limitations

- TF-IDF retrieval is based mainly on word overlap and may miss questions expressed using different words.
- Uploaded document indexing is currently stored in backend memory, so it is lost when the backend restarts.
- Browser local storage saves conversations only in the relevant browser.
- Scanned PDFs may require OCR because ordinary text extraction cannot reliably read images.
- The application currently requires an internet connection for OpenRouter requests.
- The current implementation is a local development project, not a production deployment.

---

## 12. Future Enhancements

The project can be improved by adding:

1. **Semantic Search:** Use embedding models to understand meaning instead of relying mainly on matching words.
2. **Vector Database:** Integrate FAISS, ChromaDB, or another vector database for efficient retrieval.
3. **Persistent Storage:** Store document indexes and metadata using SQLite or another database.
4. **Chat History Database:** Store conversations permanently.
5. **Streaming Responses:** Display AI responses as they are generated.
6. **OCR Support:** Extract text from scanned PDFs and images.
7. **User Authentication:** Add login and registration.
8. **Multiple AI Models:** Allow users to choose between supported OpenRouter models.
9. **Document Management:** Add document deletion and management.
10. **Cloud Deployment:** Deploy the application so users can access it online.

---

## 13. Conclusion

Knowledge AI demonstrates how Retrieval-Augmented Generation can be used to create an intelligent document-based chatbot.

The project combines frontend technologies, Python backend development, document processing, information retrieval, and an external AI API.

By retrieving relevant information from uploaded documents before generating answers, the chatbot provides a more document-focused question-answering experience.

This project provides a foundation for developing more advanced AI applications using RAG, semantic search, vector databases, and large language models.

---

## 14. Project Information

| Category | Technology |
|---|---|
| Project Name | RAG Chatbot with AI – Knowledge AI |
| Project Type | Artificial Intelligence / Full-Stack Development |
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| AI Integration | OpenRouter API |
| Retrieval Method | TF-IDF and Cosine Similarity |
| Document Formats | PDF, TXT, DOCX |
| Storage | Browser Local Storage and temporary backend document indexing |
