export interface Message {
  id: string;
  from: string;
  body: string;
  timestamp: number;
  fromMe: boolean;
  hasMedia: boolean;
  event: string;
  ack?: number;
  _data?: any;
}

const globalForMessages = global as unknown as { messages: Message[] };

export const messages = globalForMessages.messages || [];

if (process.env.NODE_ENV !== 'production') globalForMessages.messages = messages;

export function addMessage(message: Message) {
  if (messages.find((m) => m.id === message.id)) return;
  messages.unshift(message);
  if (messages.length > 1000) messages.pop();
}

export function getMessages() {
  return messages;
}

export function clearMessages() {
  messages.length = 0;
}
