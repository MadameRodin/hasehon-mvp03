// components/ui/EmptyState.tsx
// データがない時の表示コンポーネント
// メッセージと簡単な案内のみ表示する
// components/ui/EmptyState.tsx

type Props = {
  title: string
  description?: string
}

export default function EmptyState({ title, description }: Props) {
  return (
    <div className="text-center py-12 text-gray-500">
      <p className="text-sm font-semibold">{title}</p>
      {description && (
        <p className="text-xs mt-2">{description}</p>
      )}
    </div>
  )
}