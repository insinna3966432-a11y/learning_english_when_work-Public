
/**
 * This file mocks the Chrome Extension API for local development (localhost).
 * It allows you to develop the UI with Hot Module Replacement (HMR) without
 * rebuilding the extension every time.
 */

export const setupDevMocks = () => {
  if (typeof window === 'undefined') return;
  
  // Only run if 'chrome' doesn't exist (i.e., we are in a normal browser tab)
  if ((window as any).chrome?.runtime?.id) return;

  console.log('🔧 LingoLens: Running in Dev Mode with Mocked Chrome API');

  const mockStorage: Record<string, any> = {
    // Pre-fill some text so the app starts analyzing immediately in dev mode
    pendingText: "The serendipity of finding a quiet coffee shop amidst the chaotic city streets was a welcome relief for the weary traveler."
  };

  (window as any).chrome = {
    // Mock chrome.storage
    storage: {
      local: {
        get: async (keys: string | string[]) => {
          if (typeof keys === 'string') return { [keys]: mockStorage[keys] };
          return mockStorage;
        },
        set: async (items: Record<string, any>) => {
          Object.assign(mockStorage, items);
          console.log('[Mock Storage Set]', items);
        },
        remove: async (key: string) => {
          delete mockStorage[key];
          console.log('[Mock Storage Remove]', key);
        }
      }
    },
    // Mock chrome.tabs (used for getting selection)
    tabs: {
      query: async () => [{ id: 1, url: 'http://localhost:5173' }]
    },
    // Mock chrome.scripting (used for reading page text)
    scripting: {
      executeScript: async () => {
        return [{ result: "" }]; // Return empty string to force usage of storage.pendingText
      }
    },
    // Mock sidePanel
    sidePanel: {
      open: () => console.log('[Mock SidePanel] Open triggered')
    },
    runtime: {
      onInstalled: { addListener: () => {} },
      id: 'mock-dev-id'
    },
    contextMenus: {
      create: () => {},
      onClicked: { addListener: () => {} }
    }
  };
};
