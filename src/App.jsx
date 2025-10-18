import React, { useState, useEffect, useRef } from 'react';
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
import ProfilePage from '@/components/ProfilePage';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
 

function App() {
  const [user, setUser] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userTriggerRef = useRef(null);
  const userSidebarRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [profilePageOpen, setProfilePageOpen] = useState(false);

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

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    const onClick = (e) => {
      const t = e.target;
      const insideTrigger = userTriggerRef.current && userTriggerRef.current.contains(t);
      const insideSidebar = userSidebarRef.current && userSidebarRef.current.contains(t);
      if (!insideTrigger && !insideSidebar) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) {
      document.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onClick);
      // lock body scroll while sidebar is open
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('mousedown', onClick);
        document.body.style.overflow = prevOverflow;
      };
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [userMenuOpen]);

  const switchRole = (role) => {
    setUser((prev) => (prev ? { ...prev, role } : prev));
    setUserMenuOpen(false);
    toast({ title: 'Role switched', description: `Now viewing as ${role.replace('-', ' ')}` });
  };

  const canShowRoleSwitch = (user?.email || '').toLowerCase() === 's16762@iiss.ae';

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
            className={`glass-effect border-b border-white/20 p-4 sticky top-0 z-40 ${userMenuOpen ? 'pointer-events-none' : ''}`}
          >
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <motion.div
                whileHover={userMenuOpen ? undefined : { scale: 1.05 }}
                className="relative flex items-center space-x-3 cursor-pointer select-none"
                onClick={() => setUserMenuOpen((v) => !v)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setUserMenuOpen((v) => !v);
                  }
                }}
                ref={userTriggerRef}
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

          {/* Root-level sidebar overlay */}
          <AnimatePresence>
            {userMenuOpen && (
              <>
                <motion.div
                  key="user-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[50]"
                  aria-hidden
                  onClick={() => setUserMenuOpen(false)}
                />
                <motion.aside
                  key="user-sidebar"
                  ref={userSidebarRef}
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'tween', duration: 0.25 }}
                  style={{ willChange: 'transform' }}
                  className="fixed left-0 top-0 h-full w-72 bg-gray-900 border-r border-white/20 z-[60] p-4 flex flex-col pointer-events-auto"
                  role="dialog"
                  aria-label="User menu"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {user.picture ? (
                        <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full border-2 border-blue-400" />
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center border-2 border-blue-400">
                          {getRoleIcon(user.role)}
                        </div>
                      )}
                      <div>
                        <div className="text-white font-semibold leading-tight">{user.name}</div>
                        <div className="text-white/70 text-xs leading-tight">{user.email}</div>
                      </div>
                    </div>
                    <button
                      className="text-white/70 hover:text-white"
                      onClick={() => setUserMenuOpen(false)}
                      aria-label="Close menu"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="text-white/80 text-xs uppercase tracking-wide px-1 mb-2">Account</div>
                  <button
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
                    onClick={() => { setUserMenuOpen(false); setProfilePageOpen(true); }}
                  >
                    <User className="w-4 h-4" /> View Profile
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </button>

                  {canShowRoleSwitch && (
                    <>
                      <div className="my-3 h-px bg-white/10" />
                      <div className="text-white/80 text-xs uppercase tracking-wide px-1 mb-2">Switch role (test)</div>
                      <div className="grid grid-cols-2 gap-2 px-1">
                        {['student', 'student-council', 'teacher', 'admin'].filter(r => r !== user.role).map((r) => (
                          <button
                            key={r}
                            className="px-2 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/90 text-sm"
                            onClick={(e) => { e.stopPropagation(); switchRole(r); }}
                          >
                            {r.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="mt-auto pt-3">
                    <div className="my-2 h-px bg-white/10" />
                    <button
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-white flex items-center gap-2"
                      onClick={() => { setUserMenuOpen(false); handleLogout(); }}
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {profilePageOpen ? (
              <motion.div
                key="profile-page"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
              >
                <ProfilePage
                  user={user}
                  onClose={() => setProfilePageOpen(false)}
                  onSaved={({ display_name }) => {
                    setUser((prev) => (prev ? { ...prev, name: display_name || prev.name } : prev));
                  }}
                />
              </motion.div>
            ) : (
              renderDashboard()
            )}
          </AnimatePresence>
        </>
      )}
      <Toaster />

      {/* Bottom-right clickable credit */}
      <div
        className="fixed bottom-3 right-4 z-[60] select-none cursor-pointer"
        title="Double-click"
        onDoubleClick={() => window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank', 'noopener')}
      >
        <span className="font-mono text-[13px] uppercase font-extrabold tracking-[0.08em] text-white/85">///</span>
        <span className="font-mono text-[13px] uppercase font-extrabold tracking-[0.08em] text-white/85 ml-1">A SUGESH PRODUCTION</span>
      </div>
    </div>
  );
}

export default App;
