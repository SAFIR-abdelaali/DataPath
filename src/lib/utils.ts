import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const LEVEL_NAMES = ["Absolute beginner", "Junior", "Mid", "Senior", "Staff / expert"] as const;
