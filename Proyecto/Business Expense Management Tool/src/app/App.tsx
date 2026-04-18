import { useState } from 'react';
import { Login } from './components/Login';
import { DashboardLayout } from './components/DashboardLayout';
import { DashboardHome } from './components/DashboardHome';
import { AuditsModule } from './components/AuditsModule';
import { ControlsModule } from './components/ControlsModule';
import { EvidenceModule } from './components/EvidenceModule';
import { RisksModule } from './components/RisksModule';
import { ReportsModule } from './components/ReportsModule';
import { UsersModule } from './components/UsersModule';
import { AppProvider } from './AppContext';
import { authApi } from '../api';

export type UserRole = 'admin' | 'auditor' | 'company';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  avatar?: string;
}

const SESSION_KEY = 'audit_iso_session';

function getStoredUser(): User | null {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed.user ?? parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [currentView, setCurrentView] = useState<string>('dashboard');

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    try {
      const { token, user: apiUser } = await authApi.login(email, password);
      const newUser: User = {
        id: apiUser.id,
        name: apiUser.name,
        email: apiUser.email,
        role: apiUser.role as UserRole,
        companyName: apiUser.companyName,
      };
      // Guardamos el token PRIMERO para que AppProvider lo encuentre al montarse
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token, user: newUser }));
      setUser(newUser);
      return null;
    } catch (err: any) {
      return err.message || 'Error al iniciar sesión';
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
    setCurrentView('dashboard');
  };

  if (!user) return <Login onLogin={handleLogin} />;

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardHome user={user} />;
      case 'audits':    return <AuditsModule user={user} />;
      case 'controls':  return <ControlsModule user={user} />;
      case 'evidence':  return <EvidenceModule user={user} />;
      case 'risks':     return <RisksModule user={user} />;
      case 'reports':   return <ReportsModule user={user} />;
      case 'users':     return <UsersModule />;
      default:          return <DashboardHome user={user} />;
    }
  };

  return (
    <AppProvider>
      <DashboardLayout user={user} currentView={currentView} onNavigate={setCurrentView} onLogout={handleLogout}>
        {renderView()}
      </DashboardLayout>
    </AppProvider>
  );
}
