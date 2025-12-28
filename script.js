const chatContainer = document.getElementById("chat-container");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");

function addMessage(text, sender) {
    const msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.textContent = text;
    chatContainer.appendChild(msg);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

async function sendToBackend(message) {
    const response = await fetch("/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
    });

    if (!response.ok) {
        throw new Error("Server error");
    }

    const data = await response.json();
    return data.reply;
}

chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    // Show user message
    addMessage(text, "user");
    userInput.value = "";
    userInput.focus();

    // Temporary loading message
    const loadingId = "loading-" + Date.now();
    addMessage("Thinking...", "bot");
    const loadingElem = chatContainer.lastChild;
    loadingElem.dataset.id = loadingId;

    // Disable send button while waiting
    const button = chatForm.querySelector("button");
    button.disabled = true;

    try {
        const reply = await sendToBackend(text);
        // Replace loading text with actual reply
        loadingElem.textContent = reply;
    } catch (error) {
        loadingElem.textContent = "There was a problem talking to the server.";
        console.error(error);
    } finally {
        button.disabled = false;
    }
});

// Initial greeting
addMessage("Hello, I am your financial advisor chatbot. Ask me about budgeting, saving, debt, or basic investing concepts.", "bot");