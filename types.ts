export interface ImageData {
  base64: string;
  mimeType: string;
}

export interface ProcessingState {
  isLoading: boolean;
  error: string | null;
  statusMessage: string;
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

export interface GenerationConfig {
  prompt: string;
  originalImage: ImageData | null;
}
