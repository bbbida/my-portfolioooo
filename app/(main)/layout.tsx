export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen">
      <main className="min-h-screen">
        {children}
      </main>
    </div>
  )
}
