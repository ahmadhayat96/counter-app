export interface Checkpoint {
  id: string;
  value: number;
  label?: string;
  active: boolean;
}

export interface AiSuggestionResponse {
  numbers: number[];
  theme: string;
}
