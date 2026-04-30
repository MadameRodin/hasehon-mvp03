// components/ui/PrimaryButton.tsx
// メインアクション用ボタンコンポーネント
// components/ui/PrimaryButton.tsx

type Props = {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  className?: string
  disabled?: boolean
}

export default function PrimaryButton({
  children,
  onClick,
  type = 'button',
  className = '',
  disabled = false,
}: Props) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full h-11
        bg-blue-600 text-white text-sm font-semibold
        rounded-lg
        hover:bg-blue-700
        disabled:bg-gray-300 disabled:text-gray-500
        ${className}
      `}
    >
      {children}
    </button>
  )
}