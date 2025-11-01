// background.js
chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension installed, checking API key...");
  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    console.log("API key retrieved:", {
      geminiApiKey: result.geminiApiKey ? `${result.geminiApiKey.substring(0, 4)}...${result.geminiApiKey.slice(-4)}` : "null",
      length: result.geminiApiKey ? result.geminiApiKey.length : 0
    });
    if (!result.geminiApiKey) {
      console.log("No API key found, opening options page.");
      chrome.tabs.create({ url: "options.html" });
    }
  });

  chrome.contextMenus.create({
    id: "explainCode",
    title: "Explain Code with AI",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "summarizeDocs",
    title: "Summarize Docs",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "rewriteELI5",
    title: "Rewrite ELI5",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "translate",
    title: "Translate",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: "generateExample",
    title: "Generate Usage Example",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) {
    console.error("No valid tab found for context menu action.");
    return;
  }
  console.log("Context menu clicked:", info.menuItemId, "Tab ID:", tab.id);
  chrome.tabs.sendMessage(tab.id, { type: "GET_SELECTED_TEXT" }, (response) => {
    if (chrome.runtime.lastError) {
      console.error("Error sending message:", chrome.runtime.lastError);
      return;
    }
    if (response && response.text) {
      console.log("Selected text received:", response.text);
      processAI(info.menuItemId, response.text, tab.id, false);
    } else {
      console.error("No valid response or text from content script.");
    }
  });
});

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  console.log("Background received message:", req);
  try {
    if (req.type === "PROCESS_AI") {
      if (!req.tabId) {
        console.error("No tabId provided in PROCESS_AI message.");
        sendResponse({ type: "AI_ERROR", error: "No valid tab ID provided in message." });
        return true;
      }
      console.log("Processing AI for tab ID:", req.tabId, "Mode:", req.mode, "Custom Prompt:", req.customPrompt || "none");
      processAI(req.mode, req.text, req.tabId, req.isPopup || false, sendResponse, req.customPrompt);
      return true;
    } else if (req.type === "GET_PAGE_CONTENT") {
      chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
        if (tab && tab.id) {
          console.log("Sending GET_PAGE_CONTENT to tab:", tab.id);
          chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_CONTENT", mode: req.mode }, (response) => {
            if (chrome.runtime.lastError) {
              console.error("Failed to get page content:", chrome.runtime.lastError);
              sendResponse({ error: "Failed to get page content: " + chrome.runtime.lastError.message });
            } else {
              console.log("Background got page content length:", response.text ? response.text.length : 0);
              sendResponse({ text: response.text || "" });
            }
          });
        } else {
          console.error("No active tab found.");
          sendResponse({ error: "No active tab found." });
        }
      });
      return true;
    } else if (req.type === "OPEN_OPTIONS") {
      console.log("Opening options page.");
      chrome.tabs.create({ url: "options.html" });
      sendResponse({});
      return true;
    }
  } catch (error) {
    console.error("Background message error:", error);
    sendResponse({ type: "AI_ERROR", error: "Background processing failed: " + error.message });
  }
  return true;
});

// Function to clean markdown and special characters from API response
function cleanResponse(text) {
  if (!text) return "";
  let cleaned = text
    .replace(/(\*\*|__)(.*?)\1/g, "$2") // Remove bold (** or __)
    .replace(/(\*|_)(.*?)\1/g, "$2")   // Remove italic (* or _)
    .replace(/#{1,6}\s/g, "")          // Remove headers (#, ##, etc.)
    .replace(/`{1,3}[^`]*`{1,3}/g, (match) => match.replace(/`/g, "")) // Remove code block markers
    .replace(/\[([^\]]*)\]\([^\)]*\)/g, "$1") // Remove links, keep text
    .replace(/>\s/g, "")               // Remove blockquotes
    .replace(/[-+*]\s/g, "• ")        // Replace list markers with bullet
    .replace(/^\s+|\s+$/g, "")        // Trim whitespace
    .replace(/\n+/g, "\n");            // Normalize newlines
  return cleaned;
}

async function processAI(mode, text, tabId, isPopup, sendResponse, customPrompt = "") {
  console.log("Processing AI request for mode:", mode, "with text length:", text.length, "for tab ID:", tabId, "isPopup:", isPopup, "customPrompt:", customPrompt);
  if (!tabId) {
    console.error("No valid tab ID provided.");
    sendResponse({ type: "AI_ERROR", error: "No valid tab ID provided." });
    return;
  }

  const result = await new Promise((resolve) => chrome.storage.sync.get(["geminiApiKey"], resolve));
  const apiKey = result.geminiApiKey;
  console.log("API key for processing:", apiKey ? `${apiKey.substring(0, 4)}...${apiKey.slice(-4)}` : "null");

  if (!apiKey || apiKey.trim() === "") {
    console.error("Gemini API key not set or empty.");
    if (!isPopup) {
      chrome.tabs.sendMessage(tabId, { type: "AI_ERROR", error: "Gemini API key not set. Please configure in options." });
    }
    chrome.tabs.create({ url: "options.html" });
    sendResponse({ type: "AI_ERROR", error: "API key not set." });
    return;
  }

  const maxLength = 10000;
  const truncatedText = text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  console.log("Truncated text length:", truncatedText.length);

  let prompt;
  if (mode === "custom" && customPrompt) {
    // Ensure custom prompt is used for mode: custom
    if (!customPrompt.trim()) {
      console.error("Custom prompt is empty for custom mode.");
      sendResponse({ type: "AI_ERROR", error: "Custom prompt cannot be empty." });
      return;
    }
    prompt = `${customPrompt.trim()}\n\nAnalyze the following page content:\n${truncatedText}`;
  } else {
    switch (mode) {
      case "summarizeDocs":
        prompt = `Provide a concise summary of the following documentation in 3-5 sentences:\n\n${truncatedText}`;
        break;
      case "explainCode":
        prompt = `Explain the following code in simple English, using bullet points:\n\n${truncatedText}`;
        break;
      case "rewriteELI5":
        prompt = `Rewrite the following text in a simple, beginner-friendly way, as if explaining to a 5-year-old:\n\n${truncatedText}`;
        break;
      case "translate":
        const prefs = await new Promise((resolve) => chrome.storage.sync.get(["preferredLanguage"], resolve));
        const lang = prefs.preferredLanguage || "en";
        prompt = `Translate the following text to ${lang}:\n\n${truncatedText}`;
        break;
      case "generateExample":
        prompt = `Generate a simple usage example for this code/API:\n\n${truncatedText}`;
        break;
      default:
        console.warn("Unknown mode, falling back to default summary.");
        prompt = `Summarize the following text:\n\n${truncatedText}`;
    }
  }
  console.log("Generated prompt:", prompt.substring(0, 200) + (prompt.length > 200 ? "..." : ""));

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    console.log("Sending request to Gemini API...");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        }),
        signal: controller.signal
      }
    );

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorData = await res.json();
      const errorMessage = errorData.error?.message || `API request failed with status ${res.status}`;
      console.error("Gemini API error:", errorData);
      throw new Error(errorMessage);
    }

    const data = await res.json();
    const rawResult = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No result available.";
    const result = cleanResponse(rawResult);
    console.log("Raw API response:", rawResult.substring(0, 200) + (rawResult.length > 200 ? "..." : ""));
    console.log("Cleaned result:", result.substring(0, 200) + (result.length > 200 ? "..." : ""));
    if (!isPopup) {
      chrome.tabs.sendMessage(tabId, { type: "AI_RESULT", result, isContextMenu: true });
    }
    sendResponse({ type: "AI_RESULT", result });
  } catch (error) {
    console.error("Process AI error:", error);
    const errorMessage = error.name === "AbortError" ? "API request timed out after 30 seconds." : error.message || "Failed to generate result.";
    if (!isPopup) {
      chrome.tabs.sendMessage(tabId, { type: "AI_ERROR", error: errorMessage, isContextMenu: true });
    }
    sendResponse({ type: "AI_ERROR", error: errorMessage });
  }
}