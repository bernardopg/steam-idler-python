import { type FormEvent, useEffect, useRef, useState } from 'react'
import { ApiError, api, errorMessage } from '../api'
import type { AuthRequest } from '../types'

interface AuthDialogProps {
  request: AuthRequest
  onDone: (request: AuthRequest) => void
}

export function AuthDialog({ request, onDone }: AuthDialogProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    setCode('')
    setError(null)
    inputRef.current?.focus()
  }, [request])

  async function deliver(value: string) {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await api.sendAuthCode(value)
      onDone(request)
    } catch (exc) {
      if (exc instanceof ApiError && exc.status === 409) {
        // The backend has no pending request, for example after another tab answered.
        onDone(request)
      } else {
        setError(errorMessage(exc))
      }
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const value = code.trim()
    if (value) void deliver(value)
  }

  function cancel() {
    // An empty code aborts the backend login instead of leaving it waiting.
    void deliver('')
  }

  const prompt = request.is_2fa ? 'Digite o código do app Steam Mobile.' : 'Digite o código enviado por e-mail.'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-title"
      aria-describedby="auth-desc"
      onCancel={(event) => {
        event.preventDefault()
        cancel()
      }}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-edge bg-raised p-6 text-ink shadow-2xl backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit}>
        <h2 id="auth-title" className="text-lg font-semibold text-em-soft">
          Steam Guard
        </h2>
        <p id="auth-desc" className="mt-1 text-sm text-mut">
          {request.code_mismatch ? <span className="text-warn">Código incorreto — tente novamente. </span> : null}
          {prompt}
        </p>
        <label htmlFor="auth-code" className="sr-only">
          Código Steam Guard
        </label>
        <input
          id="auth-code"
          ref={inputRef}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
          placeholder="XXXXX"
          maxLength={8}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          className="tnum mt-4 w-full rounded-lg border border-edge bg-surface px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-em-bright outline-none focus:border-em"
        />
        {error && (
          <p className="mt-2 text-sm text-err" role="alert">
            {error}
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={cancel}
            disabled={busy}
            className="flex-1 rounded-lg border border-edge px-4 py-2.5 font-semibold text-mut transition hover:border-err hover:text-err disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="flex-1 rounded-lg bg-em px-4 py-2.5 font-semibold text-bg transition hover:bg-em-bright disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? 'Enviando…' : 'Confirmar'}
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-dim">Cancelar interrompe o bot, já que o login ficará pendente.</p>
      </form>
    </dialog>
  )
}
