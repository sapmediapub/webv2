import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { DEFAULT_CONTRACT_TEMPLATE } from '../utils/legalTemplate';
import { supabase } from '../services/supabaseClient';
// FIX: Import Database type for casting to fix Supabase client type inference issues.
import type { Database } from '../supabase';

const CONTRACT_SETTING_ID = 'contract-template';

interface ContractContextType {
  contractTemplate: string;
  setContractTemplate: (template: string) => Promise<void>;
  isLoading: boolean;
}

const ContractContext = createContext<ContractContextType | undefined>(undefined);

export const ContractProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contractTemplate, setContractTemplateState] = useState<string>(DEFAULT_CONTRACT_TEMPLATE);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTemplate = useCallback(async () => {
    setIsLoading(true);
    // Use .maybeSingle() to gracefully handle cases where the template has not been set in the DB yet.
    // This prevents a "0 rows" error from being thrown.
    const { data, error } = await supabase
      .from('settings')
      .select('content')
      .eq('id', CONTRACT_SETTING_ID)
      .maybeSingle();

    if (error) {
      // A real error occurred (e.g., network issue, RLS)
      console.error("Failed to fetch contract template from database. Using default.", error);
      setContractTemplateState(DEFAULT_CONTRACT_TEMPLATE);
    } else {
      // FIX: Cast `data` to 'any' to access its properties. This is a workaround for Supabase client
      // type inference issues where `data` can be incorrectly inferred as `never`.
      const content = (data as any)?.content;
      if (data && typeof content === 'string') {
        setContractTemplateState(content);
      } else {
        // No template found in the database. This is an expected case, so we use the default without a warning.
        setContractTemplateState(DEFAULT_CONTRACT_TEMPLATE);
      }
    }
    setIsLoading(false);
  }, []);
  
  useEffect(() => {
    fetchTemplate();
  }, [fetchTemplate]);


  const setContractTemplate = async (template: string) => {
    // FIX: Cast upsert payload to 'any' to bypass Supabase client type inference issues where the parameter is incorrectly inferred as 'never'.
    const { error } = await supabase
      .from('settings')
      .upsert({ id: CONTRACT_SETTING_ID, content: template } as any);
      
    if (error) {
        console.error("Failed to save contract template to Supabase", error);
        throw error;
    }
    setContractTemplateState(template);
  };

  return (
    <ContractContext.Provider value={{ contractTemplate, setContractTemplate, isLoading }}>
      {children}
    </ContractContext.Provider>
  );
};

export const useContractTemplate = (): ContractContextType => {
  const context = useContext(ContractContext);
  if (context === undefined) {
    throw new Error('useContractTemplate must be used within a ContractProvider');
  }
  return context;
};