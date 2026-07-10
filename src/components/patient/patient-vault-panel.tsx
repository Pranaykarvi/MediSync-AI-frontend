'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Archive, Brain, RefreshCw } from 'lucide-react'
import { getPatientVault, indexPatientVault } from '@/lib/api/vault'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonoValue } from '@/components/ui/MonoValue'
import { formatDate } from '@/lib/utils'

function embeddingVariant(status: 'pending' | 'indexed' | 'failed') {
  if (status === 'indexed') return 'success' as const
  if (status === 'failed') return 'danger' as const
  return 'muted' as const
}

export function PatientVaultPanel({ patientId }: { patientId: string }) {
  const queryClient = useQueryClient()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['patient-vault', patientId],
    queryFn: () => getPatientVault(patientId),
  })

  const reindex = useMutation({
    mutationFn: () => indexPatientVault(patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-vault', patientId] })
    },
  })

  if (isLoading) {
    return <LoadingSkeleton variant="card" />
  }

  if (isError || !data) {
    return (
      <EmptyState
        icon={Archive}
        title="Vault unavailable"
        description="Could not load document vault or conversation memory for this patient."
      />
    )
  }

  const hasContent = data.documents.length > 0 || data.conversationMemories.length > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-secondary max-w-xl">
          What the voice agents can retrieve — indexed documents and summarized prior conversations.
        </p>
        <button
          type="button"
          onClick={() => reindex.mutate()}
          disabled={reindex.isPending}
          className="inline-flex items-center gap-2 rounded-md border border-border-secondary bg-surface-secondary px-3 py-1.5 text-xs text-secondary hover:text-foreground transition-colors duration-fast disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${reindex.isPending ? 'animate-spin' : ''}`} />
          Re-index documents
        </button>
      </div>

      {!hasContent ? (
        <EmptyState
          icon={Archive}
          title="Vault is empty"
          description="Upload documents to a case or complete a voice session to populate patient context."
        />
      ) : (
        <>
          <section>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Archive className="h-4 w-4 text-tertiary" aria-hidden />
              Documents
            </h3>
            {data.documents.length === 0 ? (
              <p className="text-sm text-tertiary">No documents indexed yet.</p>
            ) : (
              <div className="card divide-y divide-border-secondary">
                {data.documents.map((doc) => (
                  <div key={doc.documentId} className="px-4 py-3 flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{doc.fileName}</p>
                      {doc.ocrTextPreview && (
                        <p className="text-xs text-tertiary mt-1 line-clamp-2">{doc.ocrTextPreview}</p>
                      )}
                      <MonoValue size="xs" className="text-tertiary mt-1 block">
                        {doc.documentId}
                        {doc.caseId ? ` · ${doc.caseId}` : ''}
                      </MonoValue>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge
                        label={doc.embeddingStatus}
                        variant={embeddingVariant(doc.embeddingStatus)}
                        size="sm"
                      />
                      <MonoValue size="xs" className="text-tertiary">
                        {doc.chunkCount} chunks
                      </MonoValue>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Brain className="h-4 w-4 text-tertiary" aria-hidden />
              Conversation memory
            </h3>
            {data.conversationMemories.length === 0 ? (
              <p className="text-sm text-tertiary">No prior voice session summaries stored.</p>
            ) : (
              <div className="card divide-y divide-border-secondary">
                {data.conversationMemories.map((mem) => (
                  <div key={mem.id} className="px-4 py-3">
                    <p className="text-sm text-foreground">{mem.summaryText}</p>
                    <MonoValue size="xs" className="text-tertiary mt-2 block">
                      {formatDate(mem.createdAt)}
                      {mem.sourceSessionId ? ` · session ${mem.sourceSessionId}` : ''}
                    </MonoValue>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
