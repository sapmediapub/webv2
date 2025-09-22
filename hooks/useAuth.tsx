

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { User, UserRole } from '../types';
import { supabase } from '../services/supabaseClient';
import { AuthChangeEvent, Session, User as SupabaseUser } from '@supabase/supabase-js';
// FIX: Import Database type for casting to fix Supabase client type inference issues.
import type { Database } from '../supabase';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        // FIX: Spread types may only be created from object types. The Supabase user object is not a plain object. Use profile data directly.
        setUser(profile as User ?? null);
      }
      setLoading(false);
    };

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        setLoading(true);
        if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            // FIX: Spread types may only be created from object types. The Supabase user object is not a plain object. Use profile data directly.
            setUser(profile as User ?? null);
        } else {
            setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!authData.user) throw new Error("Login failed: No user returned from Supabase.");

    // Fetch profile immediately after successful sign-in
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();
    
    if (profileError) throw profileError;
    if (!profile) throw new Error("Login failed: User profile not found.");

    // The onAuthStateChange listener will also fire, but setting the user here
    // allows us to return the user object immediately for role-based redirection.
    setUser(profile as User);
    return profile as User;
  };

  const register = async (name: string, email: string, password: string, role: UserRole) => {
    // Pass user metadata during sign-up. This data will be used by the
    // `handle_new_user` database trigger to create the corresponding profile row.
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
          role: role,
        }
      }
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error("Registration failed: no user created.");

    // The manual profile insertion has been removed. The database trigger `on_auth_user_created`
    // is now the single source of truth for creating a user profile, which prevents
    // race conditions and errors when both the client and a trigger try to insert a row.
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };
  
  const updateUser = async (updatedUser: User) => {
    if (!user) return;
    const { id, ...updateData } = updatedUser;
    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { data, error } = await supabase
        .from('profiles')
        .update(updateData as any)
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    setUser(data as User);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, register, loading }}>
      {loading ? <div className="flex h-screen items-center justify-center"><p>Loading session...</p></div> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
