import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoadingScreen } from './components/LoadingScreen';
import { EnhancedAuthPage } from './components/EnhancedAuthPage';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { HomeworkView } from './components/HomeworkView';
import { NoticesView } from './components/NoticesView';
import { AttendanceView } from './components/AttendanceView';
import { TimetableView } from './components/TimetableView';
import { PerformanceView } from './components/PerformanceView';

function AppContent() {
  const { user, loading, school } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setShowLoading(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  if (loading || showLoading) {
    return (
      <LoadingScreen
        schoolName={school?.name}
        logoUrl={school?.logo_url}
        primaryColor={school?.primary_color}
      />
    );
  }

  if (!user) {
    return <EnhancedAuthPage />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'homework':
        return <HomeworkView />;
      case 'notices':
        return <NoticesView />;
      case 'attendance':
        return <AttendanceView />;
      case 'timetable':
        return <TimetableView />;
      case 'performance':
        return <PerformanceView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
