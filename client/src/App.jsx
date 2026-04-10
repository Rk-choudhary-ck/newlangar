import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar      from './components/Navbar';
import Home        from './pages/Home';
import Register    from './pages/Register';
import Login       from './pages/Login';
import LangarList  from './pages/LangarList';
import MapView     from './pages/MapView';
import AddLangar   from './pages/AddLangar';
import MyLangars   from './pages/MyLangars';
import Verify      from './pages/Verify';
import LangarDetail from './pages/LangarDetail';
import Volunteer   from './pages/Volunteer';
import AdminPanel  from './pages/AdminPanel';
import Profile     from './pages/Profile';
import Donate      from './pages/Donate';
import About       from './pages/About';
import Contact     from './pages/Contact';
import Terms       from './pages/Terms';
import './index.css';

const Guard = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <Loader />;
  return isLoggedIn ? children : <Navigate to="/login" />;
};

const Loader = () => (
  <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'70vh' }}>
    <div className="spinner" />
  </div>
);

const AppInner = () => {
  const { loading } = useAuth();
  if (loading) return <Loader />;
  return (
    <>
      <Navbar />
      <div style={{ minHeight: 'calc(100vh - 60px)' }}>
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/register"      element={<Register />} />
          <Route path="/login"         element={<Login />} />
          <Route path="/langars"       element={<LangarList />} />
          <Route path="/map"           element={<MapView />} />
          <Route path="/langar/:id"    element={<LangarDetail />} />
          <Route path="/add"           element={<Guard><AddLangar /></Guard>} />
          <Route path="/my-langars"    element={<Guard><MyLangars /></Guard>} />
          <Route path="/verify"        element={<Guard><Verify /></Guard>} />
          <Route path="/volunteer"     element={<Guard><Volunteer /></Guard>} />
          <Route path="/profile"       element={<Guard><Profile /></Guard>} />
          <Route path="/donate"        element={<Donate />} />
          <Route path="/about"         element={<About />} />
          <Route path="/contact"       element={<Contact />} />
          <Route path="/terms"         element={<Terms />} />
          <Route path="/admin"         element={<AdminPanel />} />
          <Route path="*"              element={<Navigate to="/" />} />
        </Routes>
      </div>
      <div className="bottom-spacer" />
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppInner />
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: '#1A1A2E', color: '#fff', borderRadius: 12, fontFamily: 'Poppins, sans-serif', fontSize: 14 },
            success: { iconTheme: { primary: '#FF6B00', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
