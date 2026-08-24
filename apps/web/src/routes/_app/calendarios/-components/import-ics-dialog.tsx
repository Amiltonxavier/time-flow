import { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/button'
import * as Dialog from '@/shared/components/app-dialog'
import { useImportIcs } from '@/routes/_app/-events/queries'
import { EVENT_TYPES } from '@timeflow/types'
import { EVENT_TYPE_LABELS } from '@/shared/constants/enums'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/shared/components/select'

interface ImportIcsDialogProps {
  calendarId: string
  calendarName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ImportStep = 'select' | 'uploading' | 'processing' | 'result'

interface ImportResult {
  imported: number
  skipped: number
  errors: Array<{ uid: string | null; summary: string; reason: string }>
}

export function ImportIcsDialog({ calendarId, calendarName, open, onOpenChange }: ImportIcsDialogProps) {
  const [step, setStep] = useState<ImportStep>('select')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [defaultType, setDefaultType] = useState<string>('APPOINTMENT')
  const [result, setResult] = useState<ImportResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importMutation = useImportIcs()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleImport = async () => {
    if (!selectedFile) return
    setStep('uploading')
    try {
      const response = await importMutation.mutateAsync({
        calendarId,
        file: selectedFile,
        options: { defaultType, skipDuplicates: true }
      })
      setResult(response.data)
      setStep('result')
    } catch {
      setStep('select')
    }
  }

  const handleClose = () => {
    setSelectedFile(null)
    setResult(null)
    setStep('select')
    onOpenChange(false)
  }

  const isIcsFile = selectedFile?.name.endsWith('.ics') ?? false
  const canImport = selectedFile && isIcsFile && !importMutation.isPending

  return (
    <Dialog.Root open={open} onOpenChange={handleClose}>
      <Dialog.Popup>
        <Dialog.Header
          title={`Importar ICS – ${calendarName}`}
          subtitle="Selecione um ficheiro .ics para importar eventos."
          onClose={handleClose}
        />
        <Dialog.Body>
          {step === 'select' && (
            <div className="flex flex-col gap-4">
              <div
                className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-hairline p-8 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
              >
                {selectedFile ? (
                  <>
                    <FileText className="size-8 text-primary" aria-hidden />
                    <div>
                      <p className="text-sm font-medium">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    {!isIcsFile && (
                      <p className="text-xs text-destructive">
                        Apenas ficheiros .ics são aceites.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <Upload className="size-8 text-muted-foreground" aria-hidden />
                    <div>
                      <p className="text-sm font-medium">Clique para selecionar ficheiro</p>
                      <p className="text-xs text-muted-foreground">Formato aceite: .ics (iCalendar)</p>
                    </div>
                  </>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".ics"
                className="hidden"
                onChange={handleFileSelect}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium" htmlFor="import-default-type">
                  Tipo de evento padrão
                </label>
                <Select value={defaultType} onValueChange={setDefaultType}>
                  <SelectTrigger id="import-default-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {EVENT_TYPE_LABELS[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {(step === 'uploading' || step === 'processing') && (
            <div className="flex flex-col items-center justify-center gap-3 py-8">
              <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
              <p className="text-sm text-muted-foreground">
                {step === 'uploading' ? 'A enviar ficheiro...' : 'A processar eventos...'}
              </p>
            </div>
          )}

          {step === 'result' && result && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-lg bg-success/10 p-3">
                <CheckCircle2 className="size-5 text-success" aria-hidden />
                <p className="text-sm font-medium">
                  {result.imported} evento(s) importado(s) com sucesso.
                </p>
              </div>

              {result.skipped > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-warning/10 p-3">
                  <AlertCircle className="size-5 text-warning" aria-hidden />
                  <p className="text-sm">
                    {result.skipped} evento(s) ignorado(s) (duplicados).
                  </p>
                </div>
              )}

              {result.errors.length > 0 && (
                <div className="flex flex-col gap-2 rounded-lg bg-destructive/10 p-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="size-5 text-destructive" aria-hidden />
                    <p className="text-sm font-medium">
                      {result.errors.length} erro(s) durante a importação:
                    </p>
                  </div>
                  <ul className="list-inside list-disc text-xs text-muted-foreground">
                    {result.errors.map((err, i) => (
                      <li key={i}>
                        {err.summary}: {err.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="outline" onClick={handleClose}>
            {step === 'result' ? 'Fechar' : 'Cancelar'}
          </Button>
          {step === 'select' && (
            <Button onClick={handleImport} disabled={!canImport}>
              <Upload className="size-4" aria-hidden />
              Importar
            </Button>
          )}
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog.Root>
  )
}
