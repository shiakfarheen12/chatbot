
const API_URL = "http://127.0.0.1:8000";

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const historyList = document.getElementById("historyList");
const fileInput = document.getElementById("fileInput");

let conversations = JSON.parse(
    localStorage.getItem("rag_conversations") || "[]"
);

let activeChatId = null;
let isSending = false;


// SAVE DATA

function saveConversations() {
    localStorage.setItem(
        "rag_conversations",
        JSON.stringify(conversations)
    );
}


// CREATE CHAT

function createChat() {

    const chat = {
        id: Date.now().toString(),
        title: "New conversation",
        messages: [],
        createdAt: new Date().toISOString()
    };

    conversations.unshift(chat);

    activeChatId = chat.id;

    saveConversations();

    renderHistory();
    renderMessages();

    messageInput.focus();
}


// GET ACTIVE CHAT

function getActiveChat() {

    return conversations.find(
        chat => chat.id === activeChatId
    );
}


// RENDER HISTORY

function renderHistory() {

    historyList.innerHTML = "";

    conversations.forEach(chat => {

        const item = document.createElement("div");

        item.className =
            "history-item" +
            (chat.id === activeChatId ? " selected" : "");

        item.textContent = chat.title;

        item.addEventListener("click", () => {

            activeChatId = chat.id;

            renderHistory();
            renderMessages();

        });

        historyList.appendChild(item);

    });

}


// RENDER MESSAGES

function renderMessages() {

    messages.innerHTML = "";

    const chat = getActiveChat();

    welcome.style.display =
        chat && chat.messages.length
            ? "none"
            : "block";

    if (!chat) return;

    chat.messages.forEach(message => {

        addMessageToUI(
            message.role,
            message.content,
            message.sources || []
        );

    });

}


// CREATE MESSAGE ELEMENT

function addMessageToUI(role, content, sources = []) {

    const wrapper = document.createElement("div");

    wrapper.className = "message";

    const label = document.createElement("div");

    label.className = "message-role";

    label.textContent =
        role === "user" ? "YOU" : "KNOWLEDGE AI";

    const text = document.createElement("div");

    text.className = "message-content";

    // textContent avoids injecting HTML from AI responses.
    text.textContent = content;

    wrapper.appendChild(label);
    wrapper.appendChild(text);

    if (role === "assistant" && sources.length) {

        const sourceBox = document.createElement("div");

        sourceBox.className = "source-box";

        const heading = document.createElement("strong");

        heading.textContent = "Referenced documents";

        sourceBox.appendChild(heading);

        sources.forEach(source => {

            const item = document.createElement("div");

            item.className = "source-item";

            item.textContent =
                source.filename +
                " · similarity " +
                source.score;

            sourceBox.appendChild(item);

        });

        wrapper.appendChild(sourceBox);

    }

    if (role === "user") {
        wrapper.classList.add("user-message");
    } else {
        wrapper.classList.add("ai-message");
    }

    messages.appendChild(wrapper);

    return wrapper;
}


// SEND MESSAGE

async function sendMessage() {

    const question = messageInput.value.trim();

    if (!question || isSending) return;

    if (!activeChatId) createChat();

    const chat = getActiveChat();

    if (!chat) return;

    isSending = true;

    sendButton.disabled = true;

    chat.messages.push({
        role: "user",
        content: question
    });

    if (chat.messages.filter(m => m.role === "user").length === 1) {

        chat.title = question.slice(0, 35);

    }

    messageInput.value = "";

    welcome.style.display = "none";

    addMessageToUI("user", question);

    const loading = document.createElement("div");

    loading.className = "typing";

    loading.textContent = "Thinking...";

    messages.appendChild(loading);

    messages.scrollTop = messages.scrollHeight;

    saveConversations();
    renderHistory();

    try {

        const response = await fetch(
            `${API_URL}/chat`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: question
                })
            }
        );

        if (!response.ok) {

            const error = await response.json();

            throw new Error(
                error.detail || "Request failed"
            );

        }

        const data = await response.json();

        loading.remove();

        const answer = data.answer || "No response received.";

        chat.messages.push({
            role: "assistant",
            content: answer,
            sources: data.sources || []
        });

        addMessageToUI(
            "assistant",
            answer,
            data.sources || []
        );

    } catch (error) {

        loading.remove();

        const errorMessage =
            "Something went wrong: " + error.message;

        chat.messages.push({
            role: "assistant",
            content: errorMessage
        });

        addMessageToUI(
            "assistant",
            errorMessage
        );

    } finally {

        isSending = false;

        sendButton.disabled = false;

        saveConversations();

        renderHistory();

        messages.scrollTop = messages.scrollHeight;

    }

}


// UPLOAD DOCUMENT

fileInput.addEventListener("change", async () => {

    const file = fileInput.files[0];

    if (!file) return;

    const allowedExtensions = [
        ".pdf",
        ".txt",
        ".docx"
    ];

    const extension = file.name
        .slice(file.name.lastIndexOf("."))
        .toLowerCase();

    if (!allowedExtensions.includes(extension)) {

        alert("Unsupported file format");

        fileInput.value = "";

        return;
    }

    const formData = new FormData();

    formData.append("file", file);

    const uploadLabel = document.querySelector(".tool-button");

    uploadLabel.textContent = "Uploading document...";

    try {

        const response = await fetch(
            `${API_URL}/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Upload failed");
        }

        alert(
            `${data.filename} indexed successfully. ` +
            `${data.chunks} chunks created.`
        );

    } catch (error) {

        alert(error.message);

    } finally {

        uploadLabel.textContent = "＋ Attach document";

        fileInput.value = "";

    }

});


// NEW CHAT

document.getElementById("newChat")
    .addEventListener("click", createChat);


// SEND BUTTON

sendButton.addEventListener(
    "click",
    sendMessage
);


// ENTER TO SEND

messageInput.addEventListener("keydown", event => {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {

        event.preventDefault();

        sendMessage();

    }

});


// AUTO RESIZE

messageInput.addEventListener("input", () => {

    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 150) + "px";

});


// SUGGESTED PROMPTS

document.querySelectorAll(".suggestion")
    .forEach(button => {

        button.addEventListener("click", () => {

            messageInput.value =
                button.dataset.prompt;

            sendMessage();

        });

    });


// DARK MODE

document.getElementById("themeToggle")
    .addEventListener("click", () => {

        document.body.classList.toggle("dark");

        localStorage.setItem(
            "rag_theme",
            document.body.classList.contains("dark")
                ? "dark"
                : "light"
        );

    });


// RESTORE THEME

if (localStorage.getItem("rag_theme") === "dark") {

    document.body.classList.add("dark");

}


// CLEAR CHATS

document.getElementById("clearChats")
    .addEventListener("click", () => {

        if (!confirm("Delete all conversations?")) return;

        conversations = [];

        activeChatId = null;

        saveConversations();

        renderHistory();
        renderMessages();

    });


// MOBILE MENU

document.getElementById("menuToggle")
    .addEventListener("click", () => {

        document.getElementById("sidebar")
            .classList.toggle("open");

    });


// INITIALIZE

if (conversations.length) {

    activeChatId = conversations[0].id;

} else {

    createChat();

}

renderHistory();
renderMessages();
