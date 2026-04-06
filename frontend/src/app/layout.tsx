import './globals.css'

export const metadata = {
  title: 'Hidden Word Duel',
  description: 'A real-time multiplayer word guessing game. Challenge opponents in fast-paced rounds — guess the hidden word before they do!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#0c0f1a" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  )
}
