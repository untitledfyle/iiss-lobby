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
import { LogOut, User, AlertTriangle, ShieldCheck, Settings, Loader2, Sparkles } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-gray-900 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            animate={{
              background: [
                'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              ]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-full h-full"
          />
        </div>

        {/* Loading Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 flex flex-col items-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mb-4"
          >
            <Loader2 className="w-full h-full text-white animate-spin"/>
          </motion.div>
          
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-white text-lg font-medium mb-2"
          >
            Loading IISS Portal
          </motion.div>
          
          <div className="loading-dots text-white">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </motion.div>

        {/* Floating Elements */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>
    );
  }

  const renderDashboard = () => {
    if (!user) return <LoginPage />;
    
    const dashboardProps = { key: user.role, user };
    
    switch (user.role) {
      case 'admin':
        return <AdminDashboard {...dashboardProps} />;
      case 'teacher':
        return <TeacherDashboard {...dashboardProps} />;
      case 'student-council':
        return <StudentCouncilDashboard {...dashboardProps} />;
      case 'student':
      default:
        return <StudentDashboard {...dashboardProps} />;
    }
  };
  
  const getRoleIcon = (role) => {
    if (role === 'admin') return <Settings className="w-6 h-6 text-white" />;
    if (role === 'student-council') return <ShieldCheck className="w-6 h-6 text-white" />;
    return <User className="w-6 h-6 text-white" />;
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'from-red-500 to-pink-600';
      case 'teacher': return 'from-green-500 to-teal-600';
      case 'student-council': return 'from-purple-500 to-indigo-600';
      default: return 'from-blue-500 to-purple-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 relative">
      {/* Error Dialog */}
      {authError && (
        <AlertDialog open={!!authError} onOpenChange={closeAuthErrorDialog}>
          <AlertDialogContent className="glass-effect border-red-500/50">
            <AlertDialogHeader>
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-500/20 sm:mx-0 sm:h-10 sm:w-10">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: 2 }}
                >
                  <AlertTriangle className="h-6 w-6 text-red-400" aria-hidden="true" />
                </motion.div>
              </div>
              <AlertDialogTitle className="text-white">{authError.title}</AlertDialogTitle>
              <AlertDialogDescription className="text-white/70">
                {authError.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button onClick={closeAuthErrorDialog} className="bg-red-500 hover:bg-red-600 text-white">
                  OK
                </Button>
              </motion.div>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {!user ? (
        <LoginPage />
      ) : (
        <>
          {/* Header */}
          <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="glass-effect border-b border-white/20 p-4 sticky top-0 z-40 relative overflow-hidden"
          >
            {/* Header Background Animation */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "linear"
              }}
            />

            <div className="max-w-7xl mx-auto flex justify-between items-center relative z-10">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-3"
              >
                {user.picture ? (
                  <motion.img 
                    src={user.picture} 
                    alt={user.name} 
                    className="w-10 h-10 rounded-full border-2 border-blue-400"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  />
                ) : (
                  <motion.div 
                    className={`w-10 h-10 bg-gradient-to-r ${getRoleColor(user.role)} rounded-full flex items-center justify-center border-2 border-blue-400 relative`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {getRoleIcon(user.role)}
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      animate={{
                        boxShadow: [
                          '0 0 0 0 rgba(59, 130, 246, 0)',
                          '0 0 0 4px rgba(59, 130, 246, 0.3)',
                          '0 0 0 0 rgba(59, 130, 246, 0)'
                        ]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity
                      }}
                    />
                  </motion.div>
                )}
                
                <div>
                  <motion.h1 
                    className="text-xl font-bold text-white flex items-center gap-2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    {user.name}
                    <motion.div
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                    >
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                    </motion.div>
                  </motion.h1>
                  
                  <motion.p 
                    className="text-sm text-white/70"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {user.email} ({user.role.replace('-', ' ')})
                  </motion.p>
                </div>
              </motion.div>
              
              <div className="flex items-center space-x-4">
                <Notifications userId={user.id} />
                
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="glass-effect border-white/30 text-white hover:bg-white/20 button-glow"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.header>

          {/* Main Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={user.role}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderDashboard()}
            </motion.div>
          </AnimatePresence>
        </>
      )}
      
      <Toaster />
    </div>
  );
}

export default App;