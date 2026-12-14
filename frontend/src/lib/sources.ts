/** Human-readable names for the backend's `response_source` values. */
const SOURCE_LABELS: Record<string, string> = {
  crisis: "Crisis safety response",
  faq: "Knowledge base match",
  faq_dataset: "Knowledge base match",
  semantic_search: "Semantic retrieval",
  rag_retrieval: "Semantic retrieval",
  emotion_aware_response: "Emotion-aware response",
  template: "Guided response",
  fallback: "Conversational fallback",
};

export const sourceLabel = (source?: string | null): string | null => {
  if (!source) return null;
  if (SOURCE_LABELS[source]) return SOURCE_LABELS[source];
  const words = source.replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
