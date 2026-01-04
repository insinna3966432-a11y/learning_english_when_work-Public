// Setup context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "lingolens-translate",
    title: "Translate with LingoLens",
    contexts: ["selection"]
  });
});

// Handle Context Menu Click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "lingolens-translate" && info.selectionText) {
    // 1. Store the selected text so the React App can read it when it opens
    chrome.storage.local.set({ pendingText: info.selectionText });

    // 2. Open the Side Panel in the current window
    chrome.sidePanel.open({ windowId: tab.windowId });
  }
});

// Optional: Allow clicking the toolbar icon to open the side panel
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});