export const metadata = {
  title: "Mango Window Cleaning — Service Agreement",
  description: "Professional window cleaning service agreement from Mango Window Cleaning",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/logo.png" />
      </head>
      <body style={{ margin: 0, padding: 0, background: "#fff8e7" }}>
        {children}
      </body>
    </html>
  );
}
