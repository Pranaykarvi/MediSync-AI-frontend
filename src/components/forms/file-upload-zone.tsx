'use client'

import { useCallback, useState } from 'react'
import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
const ACCEPTED_EXT = '.pdf,.jpg,.jpeg,.png'

export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  previewUrl?: string
  /** Browser File retained for upload to the API */
  file?: File
}

interface FileUploadZoneProps {
  files?: UploadedFile[]
  onChange?: (files: UploadedFile[]) => void
  maxFiles?: number
  className?: string
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileUploadZone({
  files: controlledFiles,
  onChange,
  maxFiles = 10,
  className,
}: FileUploadZoneProps) {
  const [internalFiles, setInternalFiles] = useState<UploadedFile[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const files = controlledFiles ?? internalFiles

  const update = useCallback(
    (next: UploadedFile[]) => {
      setInternalFiles(next)
      onChange?.(next)
    },
    [onChange]
  )

  function processFiles(fileList: FileList | null) {
    if (!fileList) return
    setError(null)
    const incoming = Array.from(fileList)
    const valid: UploadedFile[] = []

    for (const file of incoming) {
      if (!ACCEPTED.includes(file.type)) {
        setError('Only PDF, JPG, and PNG files are accepted')
        continue
      }
      valid.push({
        id: `${file.name}-${file.size}-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        previewUrl: file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : undefined,
      })
    }

    const next = [...files, ...valid].slice(0, maxFiles)
    update(next)
  }

  function removeFile(id: string) {
    update(files.filter((f) => f.id !== id))
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload documents — drag and drop or click to browse"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            document.getElementById('file-upload-input')?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          processFiles(e.dataTransfer.files)
        }}
        onClick={() => document.getElementById('file-upload-input')?.click()}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer transition-colors',
          dragOver
            ? 'border-primary bg-surface-secondary'
            : 'border-border-primary bg-surface-secondary hover:border-foreground/40'
        )}
      >
        <Upload className="h-8 w-8 text-tertiary" aria-hidden />
        <p className="text-sm text-foreground">
          Drop lab reports, prescriptions, or imaging here
        </p>
        <p className="text-xs text-tertiary">PDF, JPG, PNG — max {maxFiles} files</p>
        <input
          id="file-upload-input"
          type="file"
          accept={ACCEPTED_EXT}
          multiple
          className="sr-only"
          aria-hidden
          onChange={(e) => processFiles(e.target.files)}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="space-y-2" aria-label="Uploaded files">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center gap-3 rounded-md border border-border-primary bg-surface-secondary p-2.5"
            >
              {file.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={file.previewUrl}
                  alt=""
                  className="h-10 w-10 rounded object-cover"
                />
              ) : file.type.startsWith('image/') ? (
                <ImageIcon className="h-5 w-5 text-accent shrink-0" aria-hidden />
              ) : (
                <FileText className="h-5 w-5 text-primary shrink-0" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground truncate">{file.name}</p>
                <p className="text-xs text-tertiary">{formatSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(file.id)}
                aria-label={`Remove ${file.name}`}
                className="text-tertiary hover:text-danger transition-colors"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
