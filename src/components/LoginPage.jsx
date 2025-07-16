import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { GraduationCap, Users, BookOpen, Trophy, Sparkles, Star } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Create floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      delay: Math.random() * 15,
    }));
    setParticles(newParticles);
  }, []);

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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  };

  const floatingVariants = {
    animate: {
      y: [-20, 20, -20],
      rotate: [-5, 5, -5],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="particle-bg">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="particle"
            style={{
              left: `${particle.x}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            animate={{
              y: [window.innerHeight + 100, -100],
              x: [0, Math.sin(particle.id) * 100],
              rotate: [0, 360],
            }}
            transition={{
              duration: 15 + particle.delay,
              repeat: Infinity,
              ease: "linear",
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      {/* Floating Background Elements */}
      <motion.div
        variants={floatingVariants}
        animate="animate"
        className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: '2s' }}
        className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: '4s' }}
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-50"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md"
      >
        <motion.div
          variants={itemVariants}
          className="glass-effect rounded-3xl p-8 shadow-2xl neon-border"
        >
          {/* Logo Section */}
          <motion.div
            variants={itemVariants}
            className="text-center mb-8"
          >
            <motion.div
              whileHover={{ 
                scale: 1.1,
                rotate: [0, -5, 5, 0],
                transition: { duration: 0.5 }
              }}
              className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 pulse-glow relative"
            >
              <GraduationCap className="w-10 h-10 text-white" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-dashed border-white/30 rounded-full"
              />
            </motion.div>
            
            <motion.h1
              variants={itemVariants}
              className="text-3xl font-bold text-white mb-2 gradient-text"
            >
              IISS Portal
            </motion.h1>
            
            <motion.p
              variants={itemVariants}
              className="text-white/70 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
              India International School Sharjah
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </motion.p>
          </motion.div>

          {/* Feature Cards */}
          <motion.div
            variants={itemVariants}
            className="space-y-6 mb-8"
          >
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Users, label: 'Teachers', color: 'text-blue-400', delay: 0 },
                { icon: BookOpen, label: 'Students', color: 'text-purple-400', delay: 0.1 },
                { icon: Trophy, label: 'Competitions', color: 'text-yellow-400', delay: 0.2 }
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + item.delay, type: "spring", stiffness: 200 }}
                  whileHover={{ 
                    scale: 1.1,
                    y: -5,
                    transition: { type: "spring", stiffness: 400 }
                  }}
                  className="glass-effect rounded-xl p-4 text-center card-hover group"
                >
                  <motion.div
                    animate={{ 
                      y: [0, -5, 0],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      delay: index * 0.5
                    }}
                  >
                    <item.icon className={`w-6 h-6 ${item.color} mx-auto mb-2 group-hover:scale-110 transition-transform`} />
                  </motion.div>
                  <p className="text-xs text-white/70 font-medium">{item.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Animated Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 }}
              className="glass-effect rounded-xl p-4 text-center"
            >
              <div className="flex justify-around items-center">
                <div className="text-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-2xl font-bold text-white"
                  >
                    500+
                  </motion.div>
                  <div className="text-xs text-white/60">Students</div>
                </div>
                <div className="text-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                    className="text-2xl font-bold text-white"
                  >
                    50+
                  </motion.div>
                  <div className="text-xs text-white/60">Teachers</div>
                </div>
                <div className="text-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                    className="text-2xl font-bold text-white"
                  >
                    100+
                  </motion.div>
                  <div className="text-xs text-white/60">Activities</div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Login Button */}
          <motion.div
            variants={itemVariants}
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full bg-white text-gray-800 hover:bg-gray-100 font-semibold py-3 rounded-xl transition-all duration-300 button-glow relative overflow-hidden group"
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full mr-2"
                      />
                      <span className="loading-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </span>
                      Signing in...
                    </motion.div>
                  ) : (
                    <motion.div
                      key="login"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center"
                    >
                      <motion.img
                        whileHover={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.5 }}
                        src="https://developers.google.com/identity/images/g-logo.png"
                        alt="Google"
                        className="w-5 h-5 mr-2"
                      />
                      Sign in with Google
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ 
                          duration: 2,
                          repeat: Infinity,
                          repeatDelay: 3,
                          ease: "easeInOut"
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="text-center text-xs text-white/60 mt-4 flex items-center justify-center gap-1"
            >
              <Star className="w-3 h-3 text-yellow-400" />
              Only @iiss.ae email addresses are allowed
              <Star className="w-3 h-3 text-yellow-400" />
            </motion.p>
            
            {debugInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 p-2 bg-white/10 rounded text-xs text-white/80 overflow-hidden"
              >
                <div className="typing-indicator mb-1">
                  Debug: <span></span><span></span><span></span>
                </div>
                {debugInfo}
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Floating Action Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoginPage;