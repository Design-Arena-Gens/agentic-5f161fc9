import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agentic Curator',
  description: 'Autonomous chatbot that discovers and curates content into shareable swipe cards.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="app-header">
            <h1>Agentic Curator</h1>
            <p>Discover. Curate. Share.</p>
          </header>
          <main>{children}</main>
          <footer className="app-footer">Built for instant sharing on cards</footer>
        </div>
      </body>
    </html>
  );
}
