'use client'

import { cn } from '@/lib/utils/cn'

export const INDIAN_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'or', label: 'Odia (ଓଡ଼ିଆ)' },
  { code: 'as', label: 'Assamese (অসমীয়া)' },
] as const

export type LanguageCode = (typeof INDIAN_LANGUAGES)[number]['code']

interface LanguageSelectorProps {
  value: string
  onChange: (code: string) => void
  className?: string
  id?: string
}

export function LanguageSelector({
  value,
  onChange,
  className,
  id = 'language-selector',
}: LanguageSelectorProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-xs text-tertiary">
        Language
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Select clinical language"
        className="h-10 rounded-compact border border-border-primary bg-surface-secondary px-3 text-sm text-foreground focus:outline-none focus:border-foreground"
      >
        {INDIAN_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  )
}
