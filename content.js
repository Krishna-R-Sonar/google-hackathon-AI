// content.js
function getSelectedOrCodeText() {
  const selection = window.getSelection().toString().trim();
  if (selection) {
    console.log("Selected text from window:", selection);
    return selection;
  }
  return "";
}

function getPageContent(mode) {
  const selectors = [
    'main', 'article', 'section',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'figcaption', 'ul', 'ol', 'li',
    'div[class*="docs"]', 'div[class*="Docs"]', 'section[class*="content"]',
    'pre'
  ];
  const elements = document.querySelectorAll(selectors.join(', '));
  let content = [];
  const maxLength = 10000;

  elements.forEach(el => {
    if (el.offsetWidth > 0 && el.offsetHeight > 0) {
      const tagName = el.tagName.toLowerCase();
      let text = el.innerText.trim();

      if (tagName === 'figcaption') {
        content.push(`[Caption]: ${text}`);
      } else if (tagName === 'pre' || el.querySelector('code')) {
        const parentFigure = el.closest('figure');
        const figcaption = parentFigure ? parentFigure.querySelector('figcaption') : null;
        if (figcaption) {
          content.push(`[Code Caption]: ${figcaption.innerText.trim()}`);
        }
        if (mode === "explainCode" || mode === "generateExample") {
          content.push(`[Code]: ${text.substring(0, 2000)}`); // Include full code for these modes, limit to 2000 chars
        } else {
          const codeText = text.split('\n')[0].substring(0, 100) + "...";
          content.push(`[Code Snippet]: ${codeText}`);
        }
      } else if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
        content.push(`[${tagName.toUpperCase()}]: ${text}`);
      } else if (['main', 'article', 'section', 'p'].includes(tagName)) {
        content.push(text);
      } else {
        content.push(`[${tagName}]: ${text}`);
      }
    }
  });

  let finalContent = content.join('\n\n').substring(0, maxLength);
  console.log("Extracted elements:", content.length, "Content length:", finalContent.length, "Mode:", mode);
  return finalContent || "";
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  console.log("Content script received message:", req);
  try {
    if (req.type === "GET_SELECTED_TEXT") {
      const text = getSelectedOrCodeText();
      sendResponse({ text });
      return true;
    } else if (req.type === "GET_PAGE_CONTENT") {
      const text = getPageContent(req.mode);
      sendResponse({ text });
      return true;
    } else if (req.type === "AI_RESULT" && req.isContextMenu) {
      showTooltip(req.result);
      sendResponse({});
      return true;
    } else if (req.type === "AI_ERROR" && req.isContextMenu) {
      showTooltip(`Error: ${req.error}`, true);
      sendResponse({});
      return true;
    }
  } catch (error) {
    console.error("Content script error:", error);
    sendResponse({ error: "Content script failed to process message." });
  }
  return true;
});

function showTooltip(content, isError = false) {
  try {
    const tooltip = document.createElement('div');
    tooltip.style.position = 'fixed';
    tooltip.style.bottom = '20px';
    tooltip.style.right = '20px';
    tooltip.style.background = isError ? '#dc2626' : '#fff';
    tooltip.style.color = isError ? '#fff' : '#374151';
    tooltip.style.border = '1px solid #e5e7eb';
    tooltip.style.padding = '15px';
    tooltip.style.borderRadius = '8px';
    tooltip.style.maxWidth = '400px';
    tooltip.style.zIndex = '10000';
    tooltip.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    tooltip.innerText = content;
    document.body.appendChild(tooltip);
    console.log("Showing tooltip:", content, "isError:", isError);
    setTimeout(() => {
      if (tooltip.parentNode) {
        tooltip.remove();
      }
    }, 15000);
  } catch (error) {
    console.error("Tooltip error:", error);
  }
}