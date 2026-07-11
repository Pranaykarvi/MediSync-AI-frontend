'use client'

import { useEffect, useState } from 'react'
import { Eye, FileText, Loader2, X } from 'lucide-react'
import type { UploadedDocument } from '@/types/case'
import { getCaseDocumentFile } from '@/lib/api/cases'

interface DocumentPreviewModalProps {
  caseId: string
  document: UploadedDocument | null
  open: boolean
  onClose: () => void
}

export function DocumentPreviewModal({
  caseId,
  document: doc,
  open,
  onClose,
}: DocumentPreviewModalProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !doc) {
      setObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev)
        return null
      })
      setError(null)
      setLoading(false)
      return
    }

    let cancelled = false
    let createdUrl: string | null = null

    setLoading(true)
    setError(null)
    setObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })

    void getCaseDocumentFile(caseId, doc.id)
      .then((blob) => {
        if (cancelled) return
        createdUrl = URL.createObjectURL(blob)
        setObjectUrl(createdUrl)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Unable to load document preview')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [open, caseId, doc])

  if (!open || !doc) return null

  const isPdf = doc.fileType === 'pdf' || doc.fileName.toLowerCase().endsWith('.pdf')
  const isImage =
    doc.fileType === 'image' ||
    /\.(jpe?g|png|webp|gif)$/i.test(doc.fileName)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-preview-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border-primary bg-background shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-secondary px-5 py-3">
          <div className="min-w-0">
            <h2
              id="document-preview-title"
              className="truncate font-display text-sm font-semibold text-foreground"
            >
              {doc.fileName}
            </h2>
            <p className="mt-0.5 text-xs text-tertiary">
              {doc.uploadedBy} · {new Date(doc.uploadedAt).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary btn-sm shrink-0"
            onClick={onClose}
            aria-label="Close preview"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="relative flex min-h-[280px] flex-1 items-center justify-center bg-surface-secondary p-4">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-secondary">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
              <p className="text-sm">Loading preview…</p>
            </div>
          )}

          {!loading && error && (
            <div className="max-w-sm text-center">
              <FileText className="mx-auto mb-2 h-8 w-8 text-tertiary" aria-hidden />
              <p className="text-sm text-secondary">{error}</p>
              <p className="mt-2 text-xs text-tertiary">
                Re-upload so the file is stored in Supabase and available for preview.
              </p>
            </div>
          )}

          {!loading && !error && objectUrl && isPdf && (
            <iframe
              title={doc.fileName}
              src={objectUrl}
              className="h-[70vh] w-full rounded-md border border-border-secondary bg-white"
            />
          )}

          {!loading && !error && objectUrl && isImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={objectUrl}
              alt={doc.fileName}
              className="max-h-[70vh] max-w-full rounded-md object-contain"
            />
          )}

          {!loading && !error && objectUrl && !isPdf && !isImage && (
            <div className="text-center">
              <Eye className="mx-auto mb-2 h-8 w-8 text-tertiary" aria-hidden />
              <p className="text-sm text-secondary">Preview is not available for this file type.</p>
              <a
                href={objectUrl}
                download={doc.fileName}
                className="btn-primary btn-sm mt-3 inline-flex"
              >
                Download file
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
