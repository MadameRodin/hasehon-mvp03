// components/ui/SecondaryButton.tsx
// サブアクション用ボタンコンポーネント
// 見た目と基本UIのみ担当（処理は親から受け取る）
// components/ui/SecondaryButton.tsx

type Props = {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  className?: string
  disabled?: boolean
}

export default function SecondaryButton({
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
        border text-sm font-semibold
        rounded-lg
        bg-white text-gray-700
        hover:bg-gray-100
        disabled:bg-gray-100 disabled:text-gray-400
        ${className}
      `}
    >
      {children}
    </button>
  )
}