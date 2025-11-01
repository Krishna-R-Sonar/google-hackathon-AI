// popup.js
let speech = null;
let isPaused = false;

document.getElementById("process").addEventListener("click", () => {
  console.log("Process button clicked on date:", new Date().toISOString());
  const resultDiv = document.getElementById("result");
  const statusMessage = document.getElementById("status-message");
  resultDiv.innerHTML = '<div class="loading"><div class="loader"></div></div>';
  statusMessage.style.display = "none";

  if (speech) {
    window.speechSynthesis.cancel();
    speech = null;
    isPaused = false;
  }

  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    console.log("API key retrieved:", {
      geminiApiKey: result.geminiApiKey ? `${result.geminiApiKey.substring(0, 4)}...${result.geminiApiKey.slice(-4)}` : "null",
      length: result.geminiApiKey ? result.geminiApiKey.length : 0,
      isEmpty: !result.geminiApiKey || result.geminiApiKey.trim() === ""
    });
    if (!result.geminiApiKey || result.geminiApiKey.trim() === "") {
      resultDiv.innerHTML = "";
      statusMessage.innerText = "Gemini API key not set. Please configure in Settings.";
      statusMessage.classList.remove("success");
      statusMessage.style.display = "block";
      console.warn("Opening options page due to missing or empty API key.");
      chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" });
      return;
    }

    const mode = document.getElementById("ai-mode").value;
    console.log("Selected mode for Process button:", mode);

    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab || !tab.id) {
        resultDiv.innerHTML = "";
        statusMessage.innerText = "No active tab found.";
        statusMessage.classList.remove("success");
        statusMessage.style.display = "block";
        console.error("No active tab found.");
        return;
      }
      console.log("Active tab ID:", tab.id);
      chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_CONTENT", mode }, (res) => {
        if (chrome.runtime.lastError) {
          resultDiv.innerHTML = "";
          statusMessage.innerText = "Failed to communicate with page. Try reloading.";
          statusMessage.classList.remove("success");
          statusMessage.style.display = "block";
          console.error("Send message error:", chrome.runtime.lastError);
          return;
        }
        if (!res || !res.text) {
          resultDiv.innerHTML = "";
          statusMessage.innerText = "No content found on this page.";
          statusMessage.classList.remove("success");
          statusMessage.style.display = "block";
          console.error("No content found on page.");
          return;
        }
        console.log("Received content length from page:", res.text.length);
        chrome.runtime.sendMessage({ type: "PROCESS_AI", mode, text: res.text, tabId: tab.id, isPopup: true, customPrompt: "" }, (response) => {
          if (chrome.runtime.lastError) {
            resultDiv.innerHTML = "";
            statusMessage.innerText = "Failed to process content: " + chrome.runtime.lastError.message;
            statusMessage.classList.remove("success");
            statusMessage.style.display = "block";
            console.error("Process AI error:", chrome.runtime.lastError);
          } else if (!response) {
            resultDiv.innerHTML = "";
            statusMessage.innerText = "No response from background script.";
            statusMessage.classList.remove("success");
            statusMessage.style.display = "block";
            console.error("No response from background script.");
          } else {
            console.log("Response from background:", response);
            if (response.type === "AI_RESULT") {
              resultDiv.innerText = response.result;
              statusMessage.innerText = "Result generated successfully!";
              statusMessage.classList.add("success");
              statusMessage.style.display = "block";
              console.log("Displaying result:", response.result);
            } else if (response.type === "AI_ERROR") {
              resultDiv.innerHTML = "";
              statusMessage.innerText = `Error: ${response.error}`;
              statusMessage.classList.remove("success");
              statusMessage.style.display = "block";
              console.error("AI error received:", response.error);
            }
          }
        });
      });
    });
  });
});

document.getElementById("settings-btn").addEventListener("click", () => {
  console.log("Settings button clicked.");
  chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" });
});

document.getElementById("send-btn").addEventListener("click", () => {
  console.log("Send button clicked on date:", new Date().toISOString());
  const resultDiv = document.getElementById("result");
  const statusMessage = document.getElementById("status-message");
  resultDiv.innerHTML = '<div class="loading"><div class="loader"></div></div>';
  statusMessage.style.display = "none";

  const customPrompt = document.getElementById("custom-prompt").value.trim();
  if (!customPrompt) {
    resultDiv.innerHTML = "";
    statusMessage.innerText = "Please enter a custom prompt.";
    statusMessage.classList.remove("success");
    statusMessage.style.display = "block";
    console.error("No custom prompt entered.");
    return;
  }

  console.log("Sending custom prompt:", customPrompt);

  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    console.log("API key retrieved for custom prompt:", {
      geminiApiKey: result.geminiApiKey ? `${result.geminiApiKey.substring(0, 4)}...${result.geminiApiKey.slice(-4)}` : "null",
      length: result.geminiApiKey ? result.geminiApiKey.length : 0,
      isEmpty: !result.geminiApiKey || result.geminiApiKey.trim() === ""
    });
    if (!result.geminiApiKey || result.geminiApiKey.trim() === "") {
      resultDiv.innerHTML = "";
      statusMessage.innerText = "Gemini API key not set. Please configure in Settings.";
      statusMessage.classList.remove("success");
      statusMessage.style.display = "block";
      console.warn("Opening options page due to missing or empty API key.");
      chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" });
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab || !tab.id) {
        resultDiv.innerHTML = "";
        statusMessage.innerText = "No active tab found.";
        statusMessage.classList.remove("success");
        statusMessage.style.display = "block";
        console.error("No active tab found.");
        return;
      }
      console.log("Active tab ID for custom prompt:", tab.id);
      chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_CONTENT", mode: "custom" }, (res) => {
        if (chrome.runtime.lastError) {
          resultDiv.innerHTML = "";
          statusMessage.innerText = "Failed to communicate with page. Try reloading.";
          statusMessage.classList.remove("success");
          statusMessage.style.display = "block";
          console.error("Send message error:", chrome.runtime.lastError);
          return;
        }
        if (!res || !res.text) {
          resultDiv.innerHTML = "";
          statusMessage.innerText = "No content found on this page.";
          statusMessage.classList.remove("success");
          statusMessage.style.display = "block";
          console.error("No content found on page.");
          return;
        }
        console.log("Received content length for custom prompt:", res.text.length);
        chrome.runtime.sendMessage({ 
          type: "PROCESS_AI", 
          mode: "custom", 
          text: res.text, 
          tabId: tab.id, 
          isPopup: true, 
          customPrompt 
        }, (response) => {
          if (chrome.runtime.lastError) {
            resultDiv.innerHTML = "";
            statusMessage.innerText = "Failed to process content: " + chrome.runtime.lastError.message;
            statusMessage.classList.remove("success");
            statusMessage.style.display = "block";
            console.error("Process AI error for custom prompt:", chrome.runtime.lastError);
          } else if (!response) {
            resultDiv.innerHTML = "";
            statusMessage.innerText = "No response from background script.";
            statusMessage.classList.remove("success");
            statusMessage.style.display = "block";
            console.error("No response from background script for custom prompt.");
          } else {
            console.log("Response from background for custom prompt:", response);
            if (response.type === "AI_RESULT") {
              resultDiv.innerText = response.result;
              statusMessage.innerText = "Result generated successfully!";
              statusMessage.classList.add("success");
              statusMessage.style.display = "block";
              console.log("Displaying custom prompt result:", response.result);
            } else if (response.type === "AI_ERROR") {
              resultDiv.innerHTML = "";
              statusMessage.innerText = `Error: ${response.error}`;
              statusMessage.classList.remove("success");
              statusMessage.style.display = "block";
              console.error("AI error received for custom prompt:", response.error);
            }
          }
        });
      });
    });
  });
});

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  console.log("Popup received message:", req);
  try {
    const resultDiv = document.getElementById("result");
    const statusMessage = document.getElementById("status-message");

    if (req.type === "AI_RESULT") {
      resultDiv.innerText = req.result;
      statusMessage.innerText = "Result generated successfully!";
      statusMessage.classList.add("success");
      statusMessage.style.display = "block";
      console.log("Displaying result from onMessage:", req.result);
    } else if (req.type === "AI_ERROR") {
      resultDiv.innerHTML = "";
      statusMessage.innerText = `Error: ${req.error}`;
      statusMessage.classList.remove("success");
      statusMessage.style.display = "block";
      console.error("AI error received from onMessage:", req.error);
    }
    sendResponse({});
  } catch (error) {
    console.error("Popup message error:", error);
    const statusMessage = document.getElementById("status-message");
    statusMessage.innerText = "Popup processing error: " + error.message;
    statusMessage.classList.remove("success");
    statusMessage.style.display = "block";
  }
  return true;
});

document.getElementById("copy-btn").addEventListener("click", () => {
  console.log("Copy button clicked.");
  const resultText = document.getElementById("result").innerText;
  const statusMessage = document.getElementById("status-message");

  if (resultText && resultText.trim() !== "" && !resultText.includes("Select a mode")) {
    navigator.clipboard.writeText(resultText).then(() => {
      const copyBtn = document.getElementById("copy-btn");
      const originalText = copyBtn.innerText;
      copyBtn.innerText = "Copied!";
      statusMessage.innerText = "Result copied to clipboard!";
      statusMessage.classList.add("success");
      statusMessage.style.display = "block";
      console.log("Result copied to clipboard.");
      setTimeout(() => {
        copyBtn.innerText = originalText;
        statusMessage.style.display = "none";
      }, 2000);
    }).catch((err) => {
      statusMessage.innerText = "Failed to copy result.";
      statusMessage.classList.remove("success");
      statusMessage.style.display = "block";
      console.error("Copy error:", err);
    });
  } else {
    statusMessage.innerText = "No result to copy.";
    statusMessage.classList.remove("success");
    statusMessage.style.display = "block";
    console.error("No result to copy.");
  }
});

document.getElementById("speech-start-btn").addEventListener("click", () => {
  console.log("Speech start button clicked.");
  const resultText = document.getElementById("result").innerText;
  const statusMessage = document.getElementById("status-message");

  if (!resultText || resultText.trim() === "" || resultText.includes("Select a mode")) {
    statusMessage.innerText = "No result available to read.";
    statusMessage.classList.remove("success");
    statusMessage.style.display = "block";
    console.error("No result available for speech.");
    return;
  }

  if (!speech) {
    speech = new SpeechSynthesisUtterance(resultText);
    speech.lang = "en-US";
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
    statusMessage.innerText = "Speech started.";
    statusMessage.classList.add("success");
    statusMessage.style.display = "block";
    console.log("Speech started.");

    speech.onend = () => {
      statusMessage.innerText = "Speech finished.";
      statusMessage.classList.add("success");
      statusMessage.style.display = "block";
      console.log("Speech finished.");
      speech = null;
      isPaused = false;
    };
  } else if (isPaused) {
    window.speechSynthesis.resume();
    isPaused = false;
    statusMessage.innerText = "Speech resumed.";
    statusMessage.classList.add("success");
    statusMessage.style.display = "block";
    console.log("Speech resumed.");
  }
});

document.getElementById("speech-pause-btn").addEventListener("click", () => {
  console.log("Speech pause button clicked.");
  const statusMessage = document.getElementById("status-message");

  if (speech && !isPaused) {
    window.speechSynthesis.pause();
    isPaused = true;
    statusMessage.innerText = "Speech paused.";
    statusMessage.classList.add("success");
    statusMessage.style.display = "block";
    console.log("Speech paused.");
  } else {
    statusMessage.innerText = "No active speech to pause.";
    statusMessage.classList.remove("success");
    statusMessage.style.display = "block";
    console.error("No active speech to pause.");
  }
});