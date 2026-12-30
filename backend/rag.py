
import os
import re
import math
from collections import Counter


# ==========================================
# DOCUMENT STORAGE
# ==========================================

chunks = []
sources = []

document_names = set()


# ==========================================
# TEXT EXTRACTION
# ==========================================

def extract_text(file_path):

    extension = os.path.splitext(file_path)[1].lower()

    if extension == ".pdf":

        from pypdf import PdfReader

        reader = PdfReader(file_path)

        return "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    elif extension == ".txt":

        with open(
            file_path,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as file:

            return file.read()

    elif extension == ".docx":

        from docx import Document

        doc = Document(file_path)

        return "\n".join(
            paragraph.text
            for paragraph in doc.paragraphs
        )

    raise ValueError("Unsupported document format")


# ==========================================
# TEXT CHUNKING
# ==========================================

def split_text(text, chunk_size=800, overlap=150):

    words = text.split()

    result = []

    step = chunk_size - overlap

    if step <= 0:
        raise ValueError("Overlap must be smaller than chunk size")

    for start in range(0, len(words), step):

        chunk = " ".join(
            words[start:start + chunk_size]
        )

        if chunk.strip():

            result.append(chunk)

    return result


# ==========================================
# TOKENIZATION
# ==========================================

def tokenize(text):

    return re.findall(
        r"\b[a-zA-Z0-9]+\b",
        text.lower()
    )


# ==========================================
# TF-IDF VECTORS
# ==========================================

def build_vector(tokens, document_frequency, total_documents):

    counts = Counter(tokens)

    total_words = len(tokens) or 1

    vector = {}

    for word, count in counts.items():

        tf = count / total_words

        df = document_frequency.get(word, 0)

        idf = math.log(
            (total_documents + 1) / (df + 1)
        ) + 1

        vector[word] = tf * idf

    return vector


# ==========================================
# COSINE SIMILARITY
# ==========================================

def cosine_similarity(vector_a, vector_b):

    if not vector_a or not vector_b:
        return 0.0

    dot_product = sum(
        value * vector_b.get(word, 0)
        for word, value in vector_a.items()
    )

    norm_a = math.sqrt(
        sum(value * value for value in vector_a.values())
    )

    norm_b = math.sqrt(
        sum(value * value for value in vector_b.values())
    )

    if norm_a == 0 or norm_b == 0:
        return 0.0

    return dot_product / (norm_a * norm_b)


# ==========================================
# INDEX DOCUMENT
# ==========================================

def add_document(file_path, filename):

    global chunks, sources

    text = extract_text(file_path)

    if not text.strip():

        raise ValueError(
            "Document contains no readable text"
        )

    document_chunks = split_text(text)

    if not document_chunks:

        raise ValueError(
            "No document chunks could be created"
        )

    # Remove previous chunks from the same filename

    keep = [
        i for i, source in enumerate(sources)
        if source != filename
    ]

    chunks = [chunks[i] for i in keep]

    sources = [sources[i] for i in keep]

    # Add new chunks

    chunks.extend(document_chunks)

    sources.extend([
        filename for _ in document_chunks
    ])

    document_names.add(filename)

    return len(document_chunks)


# ==========================================
# DOCUMENT SEARCH
# ==========================================

def search_documents(question, top_k=4):

    if not chunks:
        return []

    question_tokens = tokenize(question)

    if not question_tokens:
        return []

    # Calculate document frequency

    tokenized_chunks = [
        tokenize(chunk)
        for chunk in chunks
    ]

    document_frequency = Counter()

    for tokens in tokenized_chunks:

        document_frequency.update(set(tokens))

    total_documents = len(tokenized_chunks)

    # Build query vector

    query_vector = build_vector(
        question_tokens,
        document_frequency,
        total_documents
    )

    # Rank chunks

    results = []

    for i, tokens in enumerate(tokenized_chunks):

        document_vector = build_vector(
            tokens,
            document_frequency,
            total_documents
        )

        score = cosine_similarity(
            query_vector,
            document_vector
        )

        results.append({
            "text": chunks[i],
            "source": sources[i],
            "score": score
        })

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    # Return relevant chunks

    return results[:top_k]


# ==========================================
# LIST DOCUMENTS
# ==========================================

def list_documents():

    return [
        {
            "filename": name,
            "chunks": sources.count(name)
        }
        for name in sorted(document_names)
    ]
