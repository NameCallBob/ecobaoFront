import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** 合併 Tailwind class,後者覆蓋前者的衝突樣式 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
