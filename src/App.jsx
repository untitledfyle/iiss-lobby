import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/toaster';
import { toast } from '@/components/ui/use-toast';
import LoginPage from '@/components/LoginPage';
import TeacherDashboard from '@/components/TeacherDashboard';
import StudentDashboard from '@/components/StudentDashboard/index.jsx';
import StudentCouncilDashboard from '@/components/StudentCouncilDashboard.jsx';
import AdminDashboard from '@/components/AdminDashboard.jsx';
import { LogOut, User, AlertTriangle, ShieldCheck, Settings, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import teacherEmails from '@/config/teacherEmails';
import studentCouncilEmails from '@/config/studentCouncilEmails';
import adminEmails from '@/config/adminEmails';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Notifications from './components/Notifications';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const determineUserRole = (email) => {
    const lowerEmail = email.toLowerCase();
    if (adminEmails.includes(lowerEmail)) {
      return 'admin';
    }
    if (teacherEmails.includes(lowerEmail)) {
      return 'teacher';
    }
    if (studentCouncilEmails.includes(lowerEmail)) {
      return 'student-council';
    }
    return 'student';
  };

  useEffect(() => {
    const handleOAuthError = () => {
      const hash = window.location.hash;
      if (hash.includes('error=')) { 
        const params = new URLSearchParams(hash.substring(1));
        const error = params.get('error');
        const errorDescription = params.get('error_description') || 'An unexpected error occurred during authentication.';
        let title = "Authentication Error";
        if (error === 'access_denied') {
          title = "Access Denied";
        } else if (params.get('error_code') === '403') {
          title = "Authentication Error (403)";
        }
        
        setAuthError({
          title: title,
          description: errorDescription,
        });
        if (window.history.replaceState) {
          const cleanURL = window.location.protocol + "//" + window.location.host + window.location.pathname;
          window.history.replaceState({ path: cleanURL }, '', cleanURL);
        } else {
           window.location.hash = ''; 
        }
      }
    };
    
    handleOAuthError();

    const getSession = async () => {
      setLoading(true);
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error && error.message.includes("Invalid token")) {
         setAuthError({
          title: "Session Error",
          description: "Your session is invalid. Please try logging in again.",
        });
        await supabase.auth.signOut();
        setUser(null);
      } else if (session) {
        const userEmail = session.user.email;
        if (!userEmail.endsWith('@iiss.ae')) {
          await supabase.auth.signOut();
          setAuthError({
            title: "Invalid Email Domain",
            description: "Access denied. Only @iiss.ae email addresses are allowed.",
          });
          setUser(null);
        } else {
          const role = determineUserRole(userEmail);
          const userData = {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || userEmail.split('@')[0],
            email: userEmail,
            role: role,
            picture: session.user.user_metadata?.avatar_url
          };
          setUser(userData);
        }
      }
      setLoading(false);
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        if (event === 'SIGNED_IN' && session) {
          const userEmail = session.user.email;
          if (!userEmail.endsWith('@iiss.ae')) {
            await supabase.auth.signOut();
            setAuthError({
              title: "Invalid Email Domain",
              description: "Access denied. Only @iiss.ae email addresses are allowed.",
            });
            setUser(null);
            setLoading(false);
            return;
          }

          const role = determineUserRole(userEmail);
          const userData = {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || userEmail.split('@')[0],
            email: userEmail,
            role: role, 
            picture: session.user.user_metadata?.avatar_url
          };
          setUser(userData);
          setAuthError(null); 
          toast({
            title: "Welcome! 🎉",
            description: `Logged in as ${userData.name} (${role.replace('-', ' ')})`,
          });
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          toast({
            title: "Logged out successfully",
            description: "See you next time!",
          });
        } else if (event === 'TOKEN_REFRESHED' && !session) {
          await supabase.auth.signOut();
           setAuthError({
            title: "Session Expired",
            description: "Your session has expired. Please log in again.",
          });
          setUser(null);
        } else if (event === 'INITIAL_SESSION' && !session) {
           setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Logout Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const closeAuthErrorDialog = () => {
    setAuthError(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16"
        >
          <Loader2 className="w-full h-full text-blue-500 animate-spin"/>
        </motion.div>
      </div>
    );
  }

  const renderDashboard = () => {
    if (!user) return <LoginPage />;
    switch (user.role) {
      case 'admin':
        return <AdminDashboard key="admin" user={user} />;
      case 'teacher':
        return <TeacherDashboard key="teacher" user={user} />;
      case 'student-council':
        return <StudentCouncilDashboard key="student-council" user={user} />;
      case 'student':
      default:
        return <StudentDashboard key="student" user={user} />;
    }
  };
  
  const getRoleIcon = (role) => {
    if (role === 'admin') return <Settings className="w-6 h-6 text-white" />;
    if (role === 'student-council') return <ShieldCheck className="w-6 h-6 text-white" />;
    return <User className="w-6 h-6 text-white" />;
  };


  return (
    <div className="min-h-screen bg-gray-900">
      {authError && (
        <AlertDialog open={!!authError} onOpenChange={closeAuthErrorDialog}>
          <AlertDialogContent className="glass-effect border-red-500/50">
            <AlertDialogHeader>
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-500/20 sm:mx-0 sm:h-10 sm:w-10">
                <AlertTriangle className="h-6 w-6 text-red-400" aria-hidden="true" />
              </div>
              <AlertDialogTitle className="text-white">{authError.title}</AlertDialogTitle>
              <AlertDialogDescription className="text-white/70">
                {authError.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button onClick={closeAuthErrorDialog} className="bg-red-500 hover:bg-red-600 text-white">OK</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {!user ? (
        <LoginPage />
      ) : (
        <>
          <motion.header
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="glass-effect border-b border-white/20 p-4 sticky top-0 z-40"
          >
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center space-x-3"
              >
                {user.picture ? (
                  <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full border-2 border-blue-400" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center border-2 border-blue-400">
                    {getRoleIcon(user.role)}
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold text-white">{user.name}</h1>
                  <p className="text-sm text-white/70">{user.email} ({user.role.replace('-', ' ')})</p>
                </div>
              </motion.div>
              <div className="flex items-center space-x-4">
                <Notifications userId={user.id} />
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="glass-effect border-white/30 text-white hover:bg-white/20"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </motion.header>

          <AnimatePresence mode="wait">
            {renderDashboard()}
          </AnimatePresence>
        </>
      )}
      <Toaster />
    </div>
  );
}

export default App;
