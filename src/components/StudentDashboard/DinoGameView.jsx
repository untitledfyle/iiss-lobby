import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Game from 'react-t-rex-game';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabaseClient';
import { Award, Crown, CalendarDays, Play, Gamepad2 } from 'lucide-react';

const MAX_PLAYS_PER_DAY = 3;

const DinoGameView = ({ user }) => {
  const [playsLeft, setPlaysLeft] = useState(MAX_PLAYS_PER_DAY);
  const [currentScore, setCurrentScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [dailyHighScore, setDailyHighScore] = useState(0);
  const [allTimeHighScore, setAllTimeHighScore] = useState(0);
  const [gameKey, setGameKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserGameData = useCallback(async () => {
    setIsLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: playCountData, error: playCountError } = await supabase
        .from('daily_dino_plays')
        .select('play_count, last_played_date')
        .eq('user_id', user.id)
        .single();

      if (playCountError && playCountError.code !== 'PGRST116') {
        throw playCountError;
      }

      if (playCountData) {
        if (playCountData.last_played_date === today) {
          setPlaysLeft(MAX_PLAYS_PER_DAY - playCountData.play_count);
        } else {
          await supabase
            .from('daily_dino_plays')
            .update({ play_count: 0, last_played_date: today })
            .eq('user_id', user.id);
          setPlaysLeft(MAX_PLAYS_PER_DAY);
        }
      } else {
         await supabase
          .from('daily_dino_plays')
          .insert({ user_id: user.id, play_count: 0, last_played_date: today });
        setPlaysLeft(MAX_PLAYS_PER_DAY);
      }

      const { data: userScores, error: userScoresError } = await supabase
        .from('dino_game_scores')
        .select('score')
        .eq('user_id', user.id)
        .order('score', { ascending: false })
        .limit(1);
      if (userScoresError) throw userScoresError;
      setHighScore(userScores?.[0]?.score || 0);

      const { data: dailyScores, error: dailyScoresError } = await supabase
        .from('dino_game_scores')
        .select('score')
        .gte('played_at', `${today}T00:00:00.000Z`)
        .lte('played_at', `${today}T23:59:59.999Z`)
        .order('score', { ascending: false })
        .limit(1);
      if (dailyScoresError) throw dailyScoresError;
      setDailyHighScore(dailyScores?.[0]?.score || 0);

      const { data: allTimeScores, error: allTimeScoresError } = await supabase
        .from('dino_game_scores')
        .select('score')
        .order('score', { ascending: false })
        .limit(1);
      if (allTimeScoresError) throw allTimeScoresError;
      setAllTimeHighScore(allTimeScores?.[0]?.score || 0);

    } catch (error) {
      console.error("Error fetching game data:", error);
      toast({ title: "Error fetching game data", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [user.id, user.name]);

  useEffect(() => {
    fetchUserGameData();
  }, [fetchUserGameData]);

  const handleRestart = () => {
    setCurrentScore(0);
    setGameKey(prevKey => prevKey + 1); 
    setIsPlaying(true);
  };

  const handleGameOver = async (score) => {
    setIsPlaying(false);
    setCurrentScore(score);

    if (score > highScore) setHighScore(score);
    if (score > dailyHighScore) setDailyHighScore(score);
    if (score > allTimeHighScore) setAllTimeHighScore(score);
    
    try {
      const { error: insertScoreError } = await supabase
        .from('dino_game_scores')
        .insert({ user_id: user.id, user_name: user.name, score: score });
      if (insertScoreError) throw insertScoreError;

      const { data: playCountData, error: playCountFetchError } = await supabase
        .from('daily_dino_plays')
        .select('play_count')
        .eq('user_id', user.id)
        .single();
      
      if (playCountFetchError && playCountFetchError.code !== 'PGRST116') throw playCountFetchError;
      
      const currentPlays = playCountData?.play_count || 0;
      const newPlayCount = currentPlays + 1;

      const { error: updatePlaysError } = await supabase
        .from('daily_dino_plays')
        .update({ play_count: newPlayCount, last_played_date: new Date().toISOString().split('T')[0] })
        .eq('user_id', user.id);
      
      if (updatePlaysError) throw updatePlaysError;
      
      setPlaysLeft(MAX_PLAYS_PER_DAY - newPlayCount);
      
      toast({ title: "Score Saved!", description: `Your score of ${score} has been saved.`});
    } catch (error) {
      console.error("Error saving score:", error);
      toast({ title: "Error saving score", description: error.message, variant: "destructive" });
    }
  };

  const startGame = () => {
    if (playsLeft > 0) {
      setIsPlaying(true);
      setCurrentScore(0);
      setGameKey(prevKey => prevKey + 1);
    } else {
      toast({ title: "No Plays Left", description: "You've used all your plays for today. Come back tomorrow!", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-effect rounded-2xl p-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-4 md:mb-0 flex items-center">
          <Gamepad2 className="w-8 h-8 mr-3 text-green-400" />
          Dino Run
        </h2>
        <div className="text-center md:text-right">
            <p className="text-white/80">Plays left today: <span className="font-bold text-xl text-green-400">{playsLeft}</span> / {MAX_PLAYS_PER_DAY}</p>
            {isPlaying && <p className="text-white/80">Current Score: <span className="font-bold text-xl text-yellow-400">{currentScore}</span></p>}
        </div>
      </div>

      {!isPlaying && (
        <div className="text-center mb-6">
          <Button 
            onClick={startGame} 
            disabled={playsLeft <= 0 || isLoading}
            className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-semibold px-10 py-4 rounded-xl text-lg"
          >
            <Play className="w-6 h-6 mr-2" />
            {playsLeft > 0 ? 'Start Game' : 'No Plays Left'}
          </Button>
        </div>
      )}

      {isPlaying && (
        <div className="border-2 border-white/30 rounded-lg overflow-hidden mb-6 h-64 md:h-80 lg:h-96 relative bg-gray-800/30">
          <Game
            key={gameKey}
            onScoreUpdate={(newScore) => setCurrentScore(newScore)}
            onRestart={handleRestart}
            onGameOver={(score) => handleGameOver(score)}
            speed={10}
            styles={{ 
              gameContainer: { height: '100%', width: '100%', background: 'transparent' },
            }}
          />
           <style>{`
            .trex-game-container canvas {
              image-rendering: pixelated;
              object-fit: contain;
              width: 100% !important;
              height: 100% !important;
            }
            .trex-game-container > div > div:nth-child(2) {
                display: none !important; /* Hides the "GAME OVER" text from the library */
            }
          `}</style>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-white">
        <div className="glass-effect rounded-xl p-4 text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-yellow-400"/>
          <h3 className="font-semibold">Your High Score</h3>
          <p className="text-2xl font-bold">{highScore}</p>
        </div>
        <div className="glass-effect rounded-xl p-4 text-center">
          <CalendarDays className="w-8 h-8 mx-auto mb-2 text-blue-400"/>
          <h3 className="font-semibold">Today's High Score</h3>
          <p className="text-2xl font-bold">{dailyHighScore}</p>
        </div>
        <div className="glass-effect rounded-xl p-4 text-center">
          <Crown className="w-8 h-8 mx-auto mb-2 text-purple-400"/>
          <h3 className="font-semibold">All Time High Score</h3>
          <p className="text-2xl font-bold">{allTimeHighScore}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default DinoGameView;