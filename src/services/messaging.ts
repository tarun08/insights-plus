import { Message, MessageType } from '../types';

/**
 * Sends a message to the extension background or side panel.
 */
export const sendMessage = <T>(type: MessageType, payload?: T): Promise<any> => {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type, payload }, (response) => {
      resolve(response);
    });
  });
};

/**
 * Listens for messages from other parts of the extension.
 */
export const addMessageListener = (
  callback: (message: Message, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => any
) => {
  const wrapper = (message: any, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    return callback(message, sender, sendResponse);
  };

  chrome.runtime.onMessage.addListener(wrapper);
  return () => chrome.runtime.onMessage.removeListener(wrapper);
};
