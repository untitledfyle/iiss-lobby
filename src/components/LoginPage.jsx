import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { GraduationCap, Users, BookOpen, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');

  const handleGoogleLogin = async () => {
    console.log('Login button clicked');
    setDebugInfo('Login button clicked...');
    setIsLoading(true);
    
    const redirectURL = window.location.origin;
    console.log('Redirect URL:', redirectURL);
    setDebugInfo(`Redirect URL: ${redirectURL}`);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectURL, 
        queryParams: {
          hd: 'iiss.ae' 
        }
      }
    });

    if (error) {
      console.error('OAuth error:', error);
      setDebugInfo(`OAuth error: ${error.message}`);
      toast({
        title: "Login Error",
        description: `Could not initiate Google Sign-In: ${error.message}`,
        variant: "destructive"
      });
      setIsLoading(false);
    } else {
      console.log('OAuth initiated successfully');
      setDebugInfo('OAuth initiated successfully');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass-effect rounded-3xl p-8 shadow-2xl">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 pulse-glow">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">IISS Portal</h1>
            <p className="text-white/70">India International School Sharjah</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-6 mb-8"
          >
            <div className="grid grid-cols-3 gap-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect rounded-xl p-4 text-center"
              >
                <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <p className="text-xs text-white/70">Teachers</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect rounded-xl p-4 text-center"
              >
                <BookOpen className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                <p className="text-xs text-white/70">Students</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-effect rounded-xl p-4 text-center"
              >
                <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-xs text-white/70">Competitions</p>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full bg-white text-gray-800 hover:bg-gray-100 font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full mr-2"
                />
              ) : (
                <img
                  src="https://developers.google.com/identity/images/g-logo.png"
                  alt="Google"
                  className="w-5 h-5 mr-2"
                />
              )}
              {isLoading ? 'Signing in...' : 'Sign in with Google'}
            </Button>
            
            <p className="text-center text-xs text-white/60 mt-4">
              Only @iiss.ae email addresses are allowed
            </p>
            
            {debugInfo && (
              <div className="mt-4 p-2 bg-white/10 rounded text-xs text-white/80">
                Debug: {debugInfo}
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;