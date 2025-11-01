// options.js
document.addEventListener("DOMContentLoaded", () => {
  console.log("Options page loaded, retrieving stored settings...");
  chrome.storage.sync.get(["geminiApiKey", "preferredLanguage"], (result) => {
    console.log("Retrieved settings:", {
      geminiApiKey: result.geminiApiKey ? `${result.geminiApiKey.substring(0, 4)}...${result.geminiApiKey.slice(-4)}` : "null",
      preferredLanguage: result.preferredLanguage || "none"
    });
    if (result.geminiApiKey) {
      document.getElementById("api-key").value = result.geminiApiKey;
    }
    if (result.preferredLanguage) {
      document.getElementById("language").value = result.preferredLanguage;
    }
  });

  document.getElementById("save-button").addEventListener("click", () => {
    const apiKey = document.getElementById("api-key").value.trim();
    const lang = document.getElementById("language").value;
    const successMessage = document.getElementById("success-message");
    const errorMessage = document.getElementById("error-message");

    console.log("Save button clicked, API key:", apiKey ? `${apiKey.substring(0, 4)}...${apiKey.slice(-4)}` : "empty", "Language:", lang);

    if (!apiKey) {
      console.error("No API key provided.");
      errorMessage.style.display = "block";
      successMessage.style.display = "none";
      return;
    }

    chrome.storage.sync.set({ geminiApiKey: apiKey, preferredLanguage: lang }, () => {
      if (chrome.runtime.lastError) {
        console.error("Failed to save settings:", chrome.runtime.lastError);
        errorMessage.innerText = "Failed to save settings: " + chrome.runtime.lastError.message;
        errorMessage.style.display = "block";
        successMessage.style.display = "none";
        return;
      }
      console.log("Settings saved successfully:", {
        geminiApiKey: `${apiKey.substring(0, 4)}...${apiKey.slice(-4)}`,
        preferredLanguage: lang
      });
      successMessage.style.display = "block";
      errorMessage.style.display = "none";
      setTimeout(() => {
        console.log("Closing options page...");
        window.close();
        chrome.tabs.getCurrent((tab) => {
          if (tab) {
            console.log("Removing options page tab:", tab.id);
            chrome.tabs.remove(tab.id);
          }
        });
      }, 2000);
    });
  });
});