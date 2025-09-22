import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_SLOGAN = 'SMP - Maximize Your Music Revenue';
const DEFAULT_FAVICON = '/favicon.svg';

interface Settings {
    slogan: string;
    logoUrl: string | null;
    faviconUrl: string;
}

interface SettingsContextType {
  settings: Settings;
  updateSettings: (updates: { slogan?: string; logoFile?: File; faviconFile?: File }) => Promise<void>;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>({
    slogan: DEFAULT_SLOGAN,
    logoUrl: null,
    faviconUrl: DEFAULT_FAVICON,
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase.from('settings').select('*');
    if (error) {
        console.error("Error fetching site settings:", error);
    }

    if (data) {
        // FIX: Cast `setting` to `any` to access its properties. This is a workaround for Supabase client
        // type inference issues where the iterated object can be incorrectly inferred as `never`.
        const settingsMap: { [key: string]: string } = data.reduce((acc, setting: any) => {
            acc[setting.id] = setting.content as string;
            return acc;
        }, {} as { [key: string]: string });
        
        setSettings({
            slogan: settingsMap['site-slogan'] || DEFAULT_SLOGAN,
            logoUrl: settingsMap['site-logo-url'] || null,
            faviconUrl: settingsMap['site-favicon-url'] || DEFAULT_FAVICON
        });
    }
    setIsLoading(false);
  }, []);
  
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Effect to apply settings to the document
  useEffect(() => {
    document.title = settings.slogan;
    const faviconElement = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
    if (faviconElement) {
        faviconElement.href = settings.faviconUrl;
    }
  }, [settings]);

  const updateSettings = async (updates: { slogan?: string; logoFile?: File; faviconFile?: File }) => {
    let logoUrl = settings.logoUrl;
    let faviconUrl = settings.faviconUrl;

    // Handle file uploads
    if (updates.logoFile) {
        const { data, error } = await supabase.storage
            .from('site-assets')
            .upload(`public/logo-${uuidv4()}`, updates.logoFile, {
                cacheControl: '3600',
                upsert: false
            });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('site-assets').getPublicUrl(data.path);
        logoUrl = publicUrl;
    }

    if (updates.faviconFile) {
        const { data, error } = await supabase.storage
            .from('site-assets')
            .upload(`public/favicon-${uuidv4()}`, updates.faviconFile, {
                cacheControl: '3600',
                upsert: false
            });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('site-assets').getPublicUrl(data.path);
        faviconUrl = publicUrl;
    }

    // Prepare settings to upsert into the database
    const settingsToUpsert = [];
    if (updates.slogan && updates.slogan !== settings.slogan) {
        settingsToUpsert.push({ id: 'site-slogan', content: updates.slogan });
    }
    if (logoUrl !== settings.logoUrl) {
        settingsToUpsert.push({ id: 'site-logo-url', content: logoUrl });
    }
    if (faviconUrl !== settings.faviconUrl) {
        settingsToUpsert.push({ id: 'site-favicon-url', content: faviconUrl });
    }

    if (settingsToUpsert.length > 0) {
        // FIX: Cast upsert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
        const { error } = await supabase.from('settings').upsert(settingsToUpsert as any);
        if (error) throw error;
    }
    
    // Refetch to update state
    await fetchSettings();
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
