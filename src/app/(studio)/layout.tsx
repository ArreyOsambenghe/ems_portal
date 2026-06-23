export const metadata = {
  title: 'Sanity Studio',
  description: 'EMS Portal Sanity Studio',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
    </>
  )
}
