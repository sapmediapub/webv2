import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { Earning, UserRole } from '../types';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabaseClient';
import { useSongs } from './SongContext';

interface EarningsContextType {
  earnings: Earning[];
  addEarning: (earningData: Omit<Earning, 'id' | 'song_id' | 'user_id'>, songId: string, ownerId: string) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

const EarningsContext = createContext<EarningsContextType | undefined>(undefined);

export const EarningsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user } = useAuth();
  const { songs, isLoading: areSongsLoading } = useSongs();

  const fetchEarnings = useCallback(async () => {
    // We must wait for songs to load, as we need them to map earnings to users.
    if (!user || areSongsLoading) {
      if (!user) { // If user logs out, clear state.
        setEarnings([]);
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setError(null);

    // Fetch all earnings. This relies on RLS for non-admins, but removes the client-side
    // filter on the non-existent `user_id` column, which was causing the error.
    const { data, error: fetchError } = await supabase.from('earnings').select('*');

    if (fetchError) {
      console.error(`Error fetching earnings: ${fetchError.message}`, fetchError);
      setError(fetchError);
      setEarnings([]);
      setIsLoading(false);
      return;
    }
    
    // WORKAROUND: Since `earnings.user_id` does not exist in the DB, we enrich the data
    // in the client by mapping the song's owner to each earning record.
    const songOwnerMap = new Map<string, string>();
    songs.forEach(song => {
      songOwnerMap.set(song.id, song.ownerUserId);
    });

    const enrichedEarnings: Earning[] = (data as Omit<Earning, 'user_id'>[]).map(earning => ({
      ...earning,
      user_id: songOwnerMap.get(earning.song_id) || 'unknown_user',
    }));

    // Now that we have the `user_id`, we can filter for non-admin users.
    if (user.role !== UserRole.ADMIN) {
        const userEarnings = enrichedEarnings.filter(e => e.user_id === user.id);
        setEarnings(userEarnings);
    } else {
        setEarnings(enrichedEarnings);
    }

    setIsLoading(false);
  }, [user, songs, areSongsLoading]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const addEarning = async (earningData: Omit<Earning, 'id' | 'song_id' | 'user_id'>, songId: string, ownerId: string) => {
    if (!user || user.role !== UserRole.ADMIN) {
        throw new Error("Unauthorized to add earnings.");
    }
    
    // The `user_id` column does not exist in the database, so we must not include it in the insert payload.
    const earningToInsert = {
        ...earningData,
        song_id: songId,
    };

    const { error } = await supabase.from('earnings').insert(earningToInsert as any);

    if (error) throw error;
    await fetchEarnings(); // Refetch to update list
  };

  return (
    <EarningsContext.Provider value={{ earnings, addEarning, isLoading, error }}>
      {children}
    </EarningsContext.Provider>
  );
};

export const useEarnings = (): EarningsContextType => {
  const context = useContext(EarningsContext);
  if (context === undefined) {
    throw new Error('useEarnings must be used within an EarningsProvider');
  }
  return context;
};
