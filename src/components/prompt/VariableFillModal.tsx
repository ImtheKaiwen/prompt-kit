import React, { useState, useEffect } from 'react'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Prompt } from '../../types/prompt'
import { replaceVariables } from '../../lib/variables'
import { Copy } from 'lucide-react'

interface VariableFillModalProps {
  isOpen: boolean
  onClose: () => void
  prompt: Prompt | null
  variables: string[]
  onCopy: (finalContent: string) => void
}

export const VariableFillModal: React.FC<VariableFillModalProps> = ({
  isOpen,
  onClose,
  prompt,
  variables,
  onCopy,
}) => {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    const initial: Record<string, string> = {}
    for (const v of variables) {
      initial[v] = ''
    }
    setValues(initial)
  }, [variables, isOpen])

  if (!prompt) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const filledContent = replaceVariables(prompt.content, values)
    onCopy(filledContent)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Fill Variables — ${prompt.title}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-text-secondary leading-relaxed">
          This prompt contains dynamic placeholders. Fill in the values below or leave blank to keep default names.
        </p>

        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {variables.map((variable, idx) => (
            <div key={variable} className="space-y-1">
              <label className="text-xs font-mono font-medium text-text-primary flex items-center gap-1">
                <span className="text-text-muted">{`{{`}</span>
                <span>{variable}</span>
                <span className="text-text-muted">{`}}`}</span>
              </label>
              <Input
                value={values[variable] || ''}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [variable]: e.target.value }))
                }
                placeholder={`Value for ${variable}...`}
                autoFocus={idx === 0}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <Button type="button" size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary">
            <Copy className="w-3.5 h-3.5 mr-1" />
            Copy Processed Prompt
          </Button>
        </div>
      </form>
    </Modal>
  )
}
