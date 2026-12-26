import './globals.css';
import './phase3.css';
import './phase4.css';
import './phase5.css';

export const metadata = {
  title: 'FitZone Gym — Membership Manager',
  description: 'FitZone Gym membership, fees and attendance manager.'
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#121518'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23121518'/%3E%3Cg fill='none' stroke='%23c6f527' stroke-width='5' stroke-linecap='round'%3E%3Cpath d='M22 18v28M14 24v16M42 18v28M50 24v16M22 32h20'/%3E%3C/g%3E%3C/svg%3E"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
