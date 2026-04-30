// components/ui/SectionCard.tsx
// セクションを囲むカードUIコンポーネント
// components/ui/SectionCard.tsx

type Props = {
  children: React.ReactNode
  className?: string
}

export default function SectionCard({ children, className = '' }: Props) {
  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {children}
    </div>
  )
}