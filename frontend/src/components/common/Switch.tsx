import { clsx } from 'clsx'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
}

export default function Switch({
  checked,
  onChange,
  disabled = false,
  label,
}: SwitchProps) {
  return (
    <label className="inline-flex items-center cursor-pointer">
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={clsx(
            'w-11 h-6 rounded-full transition-colors duration-200',
            checked ? 'bg-primary-600' : 'bg-slate-300',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        />
        <div
          className={clsx(
            'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
            checked && 'translate-x-5'
          )}
        />
      </div>
      {label && (
        <span className={clsx('ml-3 text-sm text-slate-700', disabled && 'opacity-50')}>
          {label}
        </span>
      )}
    </label>
  )
}
