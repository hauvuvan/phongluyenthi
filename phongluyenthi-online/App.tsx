
import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ContactPage from './components/ContactPage';
import { useData } from './hooks/useFirebaseData';
import { AppUser } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [appState, setAppState] = useState<'landing' | 'auth' | 'app' | 'contact'>('landing');
  const [authInitialLogin, setAuthInitialLogin] = useState(true);
  
  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('phongluyenthi_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply Dark Mode Class
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('phongluyenthi_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('phongluyenthi_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  const { exams, appUsers, results, loading, addExam, updateExam, deleteExam, addAppUser, updateAppUser, deleteAppUser, addResult } = useData();

  // Persist User Session
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) { 
      try {
        setCurrentUser(JSON.parse(savedUser)); 
        setAppState('app');
      } catch (e) {
        console.error("Failed to parse saved user", e);
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleLogin = (user: AppUser) => { 
    setCurrentUser(user); 
    localStorage.setItem('currentUser', JSON.stringify(user)); 
    setAppState('app'); 
  };
  
  const handleLogout = () => { 
    setCurrentUser(null); 
    localStorage.removeItem('currentUser'); 
    setAppState('landing'); 
  };

  if (loading && appState === 'app' && !currentUser) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors">
        <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" size={40}/>
      </div>
    );
  }

  if (appState === 'contact') {
    return <ContactPage onBack={() => setAppState('landing')} isDarkMode={isDarkMode} />;
  }

  if (appState === 'auth') {
    return (
      <AuthScreen 
        onLogin={handleLogin} 
        onBack={() => setAppState('landing')} 
        appUsers={appUsers} 
        registerUser={addAppUser} 
        initialIsLogin={authInitialLogin} 
        loadingData={loading}
        toggleTheme={toggleTheme}
        isDarkMode={isDarkMode}
      />
    );
  }
  
  if (appState === 'app' && currentUser) {
    const dataActions = { addExam, updateExam, deleteExam, addAppUser, updateAppUser, deleteAppUser, addResult };
    
    return currentUser.role === 'teacher' 
      ? <TeacherDashboard 
          currentUser={currentUser} 
          handleLogout={handleLogout} 
          exams={exams} 
          users={appUsers} 
          dataActions={dataActions} 
          results={results} 
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
        />
      : <StudentDashboard 
          currentUser={currentUser} 
          handleLogout={handleLogout} 
          exams={exams} 
          results={results} 
          dataActions={dataActions} 
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
        />;
  }

  return (
    <LandingPage 
      onLoginClick={() => { setAuthInitialLogin(true); setAppState('auth'); }} 
      onRegisterClick={() => { setAuthInitialLogin(false); setAppState('auth'); }} 
      onContactClick={() => setAppState('contact')}
      toggleTheme={toggleTheme}
      isDarkMode={isDarkMode}
    />
  );
}
