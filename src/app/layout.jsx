import '../styles/globals.css';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export const metadata = {
  title: 'Kairos | Adversarial Intellectual Mentorship',
  description: 'The greatest minds in history. Now they answer back. A Behavioral Dialogue System for Adversarial Intellectual Mentorship.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
