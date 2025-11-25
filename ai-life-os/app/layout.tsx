import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'AI Life OS',
  description: 'AI-driven life management system for tasks, routines and productivity',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}