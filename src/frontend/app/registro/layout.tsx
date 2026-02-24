import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: 'RotoSmart - Registro',
  description: 'Registro de datos - RotoSmart',
};

export default function RegistroLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
