/** Mirrors backend `MessageResponse` */
export interface ChatMessage {
  id: number;
  chat_id: number;
  sender: "user" | "bot";
  content: string;
  timestamp: string;
  intent?: string | null;
  intent_confidence?: number | null;
  sentiment?: string | null;
  sentiment_confidence?: number | null;
  emotion?: string | null;
  emotion_confidence?: number | null;
  matched_faq_id?: number | null;
  is_crisis: boolean;
  response_source?: string | null;
  citation?: string | null;
}

/** Client-only state for optimistic messages */
export interface UiMessage extends ChatMessage {
  pending?: boolean;
  failed?: boolean;
}
