import { useRef, useState, type ChangeEvent } from 'react'
import { readAllData, writeAllData } from '../../data/backupStorage'
import { createBackup, parseBackup } from '../../lib/backup'
import { downloadJsonFile } from '../../lib/download'
import { todayAsInputValue } from '../../lib/format'

type Message = { type: 'success' | 'error'; text: string }

export default function BackupSection() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<Message | null>(null)

  function handleExport() {
    const backup = createBackup(readAllData(), new Date())
    downloadJsonFile(
      `car-diary-backup-${todayAsInputValue()}.json`,
      JSON.stringify(backup, null, 2),
    )
    setMessage({ type: 'success', text: 'Záloha byla stažena jako soubor.' })
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Reset the field so choosing the same file again works too
    event.target.value = ''
    if (!file) return

    const result = parseBackup(await file.text())
    if (!result.ok) {
      setMessage({ type: 'error', text: result.error })
      return
    }

    const { data } = result
    const confirmed = window.confirm(
      `Import nahradí všechna data v této aplikaci daty ze souboru: ` +
        `${data.vehicles.length} aut, ${data.fuelRecords.length} tankování, ` +
        `${data.maintenanceRecords.length} servisních záznamů, ${data.expenseRecords.length} výdajů ` +
        `a ${data.deadlines.length} termínů. Současná data budou přepsána. Pokračovat?`,
    )
    if (!confirmed) return

    writeAllData(data)
    // The app reads its data when it starts, so load it again
    window.location.reload()
  }

  return (
    <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
      <h2 className="text-xl font-semibold">Záloha dat</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Data jsou uložená jen v tomto prohlížeči na tomto zařízení. Stáhněte si zálohu do souboru,
        abyste o ně nepřišli nebo je mohli přenést jinam. Před importem doporučuji stáhnout zálohu
        současných dat, import je totiž přepíše.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Exportovat data
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-xl border border-neutral-200 px-5 py-2.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Importovat data
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChosen}
        />
      </div>
      {message && (
        <p
          className={`mt-3 text-sm ${
            message.type === 'success' ? 'text-green-700 dark:text-green-400' : 'text-red-600'
          }`}
        >
          {message.text}
        </p>
      )}
    </section>
  )
}