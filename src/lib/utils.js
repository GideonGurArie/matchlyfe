import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
} 


export const isIframe = window.self !== window.top;

/** @param {any} prompts */
export function normalizeProfilePrompts(prompts) {
  if (Array.isArray(prompts)) {
    return prompts.map((item) => ({
      question: item.question ?? item.title ?? item.label ?? '',
      answer:   item.answer  ?? item.value ?? item.text  ?? '',
    }));
  }
  if (prompts && typeof prompts === 'object') {
    return Object.entries(prompts).map(([question, answer]) => ({ question, answer }));
  }
  return [];
}
