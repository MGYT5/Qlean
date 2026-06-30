/// <reference types="vite/client" />

interface QleanAPI {
  platform: string;
  versions: {
    node: string;
    chrome: string;
    electron: string;
  };
}

declare global {
  interface Window {
    qlean: QleanAPI;
  }
}

export {};
