
import React, { useState, useEffect } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const SiteBranding: React.FC = () => {
  const { settings, updateSettings, isLoading: areSettingsLoading } = useSettings();
  
  const [slogan, setSlogan] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setSlogan(settings.slogan);
      setLogoPreview(settings.logoUrl);
      setFaviconPreview(settings.faviconUrl);
    }
  }, [settings]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'favicon') => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      if (type === 'logo') {
        setLogoFile(file);
        setLogoPreview(previewUrl);
      } else {
        setFaviconFile(file);
        setFaviconPreview(previewUrl);
      }
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      await updateSettings({
        slogan: slogan,
        logoFile: logoFile || undefined,
        faviconFile: faviconFile || undefined
      });
      setSaveSuccess(true);
      // Clear file inputs after successful save
      setLogoFile(null);
      setFaviconFile(null);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Failed to save branding settings:", err);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSaving(false);
    }
  };
  
  if (areSettingsLoading) {
    return <p>Loading settings...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-white">Site Branding & Identity</h1>
      
      <Card title="Manage Branding">
        <div className="space-y-6">
          
          <Input
            label="Site Slogan / Title"
            id="site-slogan"
            value={slogan}
            onChange={(e) => setSlogan(e.target.value)}
            placeholder="e.g., SMP - Your Music Publishing Partner"
          />
          <p className="text-xs text-gray-400 -mt-4">This appears in the browser tab and is used for SEO.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-700">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Site Logo
              </label>
              <div className="flex items-center space-x-4">
                {logoPreview && (
                  <div className="w-12 h-12 bg-gray-900 rounded-md flex items-center justify-center p-1 border border-gray-600">
                     <img src={logoPreview} alt="Logo preview" className="max-w-full max-h-full object-contain" />
                  </div>
                )}
                <input
                  type="file"
                  id="logo-upload"
                  accept="image/svg+xml, image/png, image/jpeg"
                  onChange={(e) => handleFileChange(e, 'logo')}
                  className="block w-full text-sm text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-600 file:text-white
                    hover:file:bg-indigo-500"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Recommended: SVG or transparent PNG.</p>
            </div>

            {/* Favicon Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Site Favicon
              </label>
               <div className="flex items-center space-x-4">
                {faviconPreview && (
                  <div className="w-12 h-12 bg-gray-900 rounded-md flex items-center justify-center p-1 border border-gray-600">
                     <img src={faviconPreview} alt="Favicon preview" className="max-w-full max-h-full object-contain" />
                  </div>
                )}
                <input
                  type="file"
                  id="favicon-upload"
                  accept="image/svg+xml, image/png, image/x-icon"
                  onChange={(e) => handleFileChange(e, 'favicon')}
                   className="block w-full text-sm text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-600 file:text-white
                    hover:file:bg-indigo-500"
                />
              </div>
               <p className="text-xs text-gray-400 mt-1">Recommended: 32x32 SVG or PNG.</p>
            </div>
          </div>
          
          <div className="flex justify-end items-center gap-4 pt-6 border-t border-gray-700">
            {saveSuccess && <p className="text-green-400 text-sm">Branding updated successfully!</p>}
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button onClick={handleSaveChanges} isLoading={isSaving}>
              Save Changes
            </Button>
          </div>

        </div>
      </Card>
    </div>
  );
};

export default SiteBranding;
