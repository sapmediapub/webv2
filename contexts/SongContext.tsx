


import React, { createContext, useState, useContext, ReactNode, useMemo, useCallback, useEffect } from 'react';
import { Song, SongStatus, Revision, UserRole, Writer } from '../types';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabaseClient';
// FIX: Import Database type for casting to fix Supabase client type inference issues.
import type { Database } from '../supabase';

interface SongContextType {
  // FIX: Add 'songs' to the context type so it can be exposed to consumers.
  songs: Song[];
  pendingSongs: Song[];
  registeredSongs: Song[];
  approveSong: (songId: string) => Promise<void>;
  rejectSong: (songId: string, reason: string) => Promise<void>;
  addSong: (song: Omit<Song, 'id' | 'writers' | 'ownerName'>, writers: Omit<Writer, 'id'>[]) => Promise<void>;
  getUserSongs: (userId: string) => { pending: Song[]; registered: Song[] };
  getSongById: (songId: string) => Song | undefined;
  updateSong: (songId: string, updates: Partial<Song>, revisionNote: string) => Promise<void>;
  bulkAddRegisteredSongs: (songs: Partial<Song>[]) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

const SongContext = createContext<SongContextType | undefined>(undefined);

// FIX: Define type aliases for Supabase table operations to simplify casting.
type SongInsert = Database['public']['Tables']['songs']['Insert'];
type SongUpdate = Database['public']['Tables']['songs']['Update'];
type SongRow = Database['public']['Tables']['songs']['Row'];
type WriterInsert = Database['public']['Tables']['writers']['Insert'];

export const SongProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user } = useAuth();

  const fetchSongs = useCallback(async () => {
    // Prevent fetching if no user is logged in, and clear state on logout.
    if (!user) {
      setSongs([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    // The query fetches all songs. For non-admins, Supabase RLS should filter this to only their songs.
    // For admins, RLS should allow all songs. The client-side logic is correct for either case.
    const { data, error } = await supabase.from('songs').select(`
      *,
      writers ( * ),
      profiles ( name )
    `);

    if (error) {
      console.error("Error fetching songs:", error);
      setError(error);
      setSongs([]); // Clear songs on error
    } else {
      const transformedData = data.map((song: any) => {
        const { profiles, ...restOfSong } = song;
        return {
          ...restOfSong,
          ownerName: profiles?.name || null,
        };
      });
      setSongs(transformedData as Song[]);
    }
    setIsLoading(false);
  }, [user]); // Depend on the user object.

  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]); // This effect now re-runs when the user logs in or out.

  const pendingSongs = useMemo(() => songs.filter(s => s.status === SongStatus.PENDING), [songs]);
  const registeredSongs = useMemo(() => songs.filter(s => s.status === SongStatus.REGISTERED), [songs]);

  const addSong = async (songData: Omit<Song, 'id' | 'writers' | 'ownerName'>, writersData: Omit<Writer, 'id'>[]) => {
    // 1. Insert the song
    // FIX: Cast insert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
    const { data: newSong, error: songError } = await supabase
      .from('songs')
      .insert(songData as any)
      .select()
      .single();

    if (songError) throw songError;
    if (!newSong) throw new Error("Failed to create song.");

    // 2. Insert the writers with the new song's ID
    if (writersData.length > 0) {
        // FIX: Cast newSong to access its 'id' property and cast writer data for insert.
        const writersToInsert = writersData.map(w => ({ ...w, song_id: (newSong as SongRow).id }));
        // FIX: Cast insert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
        const { error: writerError } = await supabase.from('writers').insert(writersToInsert as any);
        if (writerError) throw writerError;
    }

    await fetchSongs(); // Refetch all songs
  };
  
  const bulkAddRegisteredSongs = async (songsToAdd: Partial<Song>[]) => {
    // FIX: Cast insert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
    const { error } = await supabase.from('songs').insert(songsToAdd as any);
    if (error) throw error;
    await fetchSongs();
  };

  const createRevision = (notes: string): Revision => {
    if (!user) throw new Error("Action requires a logged-in user.");
    return {
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      notes,
    };
  };

  const approveSong = async (songId: string) => {
    if (!user || user.role !== UserRole.ADMIN) throw new Error("Unauthorized.");
    
    const songToApprove = songs.find(s => s.id === songId);
    if (!songToApprove) throw new Error("Song not found.");

    const revision = createRevision('Song status updated to REGISTERED.');
    
    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { error } = await supabase
        .from('songs')
        .update({ 
            status: SongStatus.REGISTERED, 
            revisionHistory: [...(songToApprove.revisionHistory || []), revision]
        } as any)
        .eq('id', songId);
    
    if (error) throw error;
    await fetchSongs();
  };

  const rejectSong = async (songId: string, reason: string) => {
    if (!user || user.role !== UserRole.ADMIN) throw new Error("Unauthorized.");

    const songToReject = songs.find(s => s.id === songId);
    if (!songToReject) throw new Error("Song not found.");

    const revision = createRevision(`Song status updated to REJECTED. Reason: ${reason}`);

    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { error } = await supabase
        .from('songs')
        .update({
            status: SongStatus.REJECTED,
            rejection_reason: reason,
            revisionHistory: [...(songToReject.revisionHistory || []), revision]
        } as any)
        .eq('id', songId);
        
    if (error) throw error;
    await fetchSongs();
  };

  const getUserSongs = useMemo(() => (userId: string) => {
    return {
      pending: songs.filter(s => s.ownerUserId === userId && s.status === SongStatus.PENDING),
      registered: songs.filter(s => s.ownerUserId === userId && s.status === SongStatus.REGISTERED)
    };
  }, [songs]);

  const getSongById = useCallback((songId: string): Song | undefined => {
    return songs.find(s => s.id === songId);
  }, [songs]);

  const updateSong = useCallback(async (songId: string, updates: Partial<Song>, revisionNote: string) => {
    if (!user || user.role !== UserRole.ADMIN) throw new Error("Unauthorized.");

    const songToUpdate = songs.find(s => s.id === songId);
    if (!songToUpdate) throw new Error("Song not found.");

    const revision = createRevision(revisionNote);
    const { writers, ...songUpdates } = updates;

    // 1. Update the song details
    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { error: songUpdateError } = await supabase
      .from('songs')
      .update({
        ...songUpdates,
        revisionHistory: [...(songToUpdate.revisionHistory || []), revision],
      } as any)
      .eq('id', songId);

    if (songUpdateError) throw songUpdateError;
    
    // 2. Update writers (delete existing and insert new ones)
    if (writers) {
        const { error: deleteError } = await supabase.from('writers').delete().eq('song_id', songId);
        if (deleteError) throw deleteError;

        if (writers.length > 0) {
            const writersToInsert = writers.map(({ id, ...w }) => ({ ...w, song_id: songId }));
            // FIX: Cast insert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
            const { error: insertError } = await supabase.from('writers').insert(writersToInsert as any);
            if (insertError) throw insertError;
        }
    }
    
    await fetchSongs();
  }, [user, songs, fetchSongs]);

  return (
    // FIX: Add 'songs' to the provider value to make it accessible to consumers.
    <SongContext.Provider value={{ songs, pendingSongs, registeredSongs, approveSong, rejectSong, addSong, getUserSongs, getSongById, updateSong, bulkAddRegisteredSongs, isLoading, error }}>
      {children}
    </SongContext.Provider>
  );
};

export const useSongs = (): SongContextType => {
  const context = useContext(SongContext);
  if (context === undefined) {
    throw new Error('useSongs must be used within a SongProvider');
  }
  return context;
};
