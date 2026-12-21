import { Outlet } from 'react-router-dom';
import Navbar from '../navigation/Navbar';
import Footer from './Footer';
import WhatsAppFloat from '../common/WhatsAppFloat';

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
