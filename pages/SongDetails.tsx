import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Song, UserRole, Writer, SongStatus } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { WRITER_ROLE_OPTIONS, GENRES } from '../constants';
import { useSongs } from '../contexts/SongContext';
import { useAuth } from '../hooks/useAuth';
import EditWritersModal from '../components/Admin/EditWritersModal';
import ViewContractModal from '../components/ViewContractModal';

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div>
    <p className="text-sm font-medium text-gray-400">{label}</p>
    <div className="text-md text-white mt-1">{value}</div>
  </div>
);

const SongDetails: React.FC = () => {
  const { songId } = useParams<{ songId: string }>();
  const { getSongById, updateSong, isLoading: areSongsLoading } = useSongs();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editableSong, setEditableSong] = useState<Partial<Song> | null>(null);
  const [isWritersModalOpen, setIsWritersModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // FIX: useMemo was not defined. It is now imported from React.
  const originalSong = useMemo(() => songId ? getSongById(songId) : undefined, [songId, getSongById]);

  useEffect(() => {
    if (originalSong) {
      setEditableSong(originalSong);
    }
  }, [originalSong]);

  if (areSongsLoading) {
    return <div className="text-center"><p>Loading song details...</p></div>;
  }

  if (!originalSong) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-500">Song Not Found</h1>
        <p className="text-gray-400 mt-2">The song you are looking for does not exist.</p>
        <Link to="/dashboard" className="mt-4 inline-block">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  // --- Access Control Check ---
  const isOwner = originalSong.ownerUserId === user?.id;
  const isAdmin = user?.role === UserRole.ADMIN;

  if (!isOwner && !isAdmin) {
    // Using navigate programmatically is better inside component logic
    useEffect(() => {
        navigate('/access-denied');
    }, [navigate]);
    return null; // Render nothing while redirecting
  }
  
  const generateRevisionNote = (oldSong: Song, newSong: Partial<Song>): string => {
    const changes: string[] = [];
    if (oldSong.title !== newSong.title) changes.push('Title');
    if (oldSong.artists.join(', ') !== newSong.artists?.join(', ')) changes.push('Artists');
    if (oldSong.status !== newSong.status) changes.push('Status');
    // ... more detailed checks ...
    if (changes.length === 0) return 'Admin made no changes to details.';
    return `Admin updated: ${changes.join(', ')}.`;
  };
  
  const handleSaveDetails = async () => {
    if (originalSong && editableSong) {
      setIsSaving(true);
      const { id, writers, revisionHistory, ownerUserId, ownerName, duration_ms, ...cleanedEditableSong } = editableSong;
      const revisionNote = generateRevisionNote(originalSong, cleanedEditableSong);
      try {
        await updateSong(originalSong.id, cleanedEditableSong, revisionNote);
        setIsEditingDetails(false);
      } catch (error) {
        console.error("Failed to save song details:", error);
        alert("An error occurred while saving.");
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleCancelEditDetails = () => {
    setEditableSong(originalSong);
    setIsEditingDetails(false);
  };
  
  const handleSaveWriters = async (newWriters: Writer[]) => {
    if (originalSong) {
        setIsSaving(true);
        try {
            await updateSong(originalSong.id, { writers: newWriters }, 'Admin updated writer information.');
            setIsWritersModalOpen(false);
        } catch (error) {
            console.error("Failed to save writers:", error);
            alert("An error occurred while saving writers.");
        } finally {
            setIsSaving(false);
        }
    }
  };

  const handleDetailChange = (field: keyof Song, value: any) => {
    setEditableSong(prev => prev ? ({...prev, [field]: value }) : null);
  };

  const formatTimestamp = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <ViewContractModal isOpen={isContractModalOpen} onClose={() => setIsContractModalOpen(false)} contractText={originalSong.contract_text} songTitle={originalSong.title} />
      {isAdmin && (
        <EditWritersModal isOpen={isWritersModalOpen} onClose={() => setIsWritersModalOpen(false)} initialWriters={originalSong.writers} onSave={handleSaveWriters} />
      )}
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          {isEditingDetails && isAdmin && editableSong ? (
            <Input label="Song Title" id="title" value={editableSong.title || ''} onChange={e => handleDetailChange('title', e.target.value)} className="text-3xl font-bold !p-0 !bg-transparent !border-0" />
          ) : ( <h1 className="text-3xl font-bold text-white">{originalSong.title}</h1> )}
          {isEditingDetails && isAdmin && editableSong ? (
             <Input label="Artist(s)" id="artists" value={editableSong.artists?.join(', ') || ''} onChange={e => handleDetailChange('artists', e.target.value.split(',').map(s => s.trim()))} className="text-lg !p-0 !bg-transparent !border-0" />
          ) : ( <p className="text-lg text-gray-300">{originalSong.artists.join(', ')}</p> )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
              <img src={originalSong.cover_art_url} alt={`${originalSong.title} cover art`} className="rounded-lg shadow-lg w-full" />
          </div>
          <div className="md:col-span-2">
              <Card title="Core Details">
                {isEditingDetails && isAdmin && editableSong ? (
                  <div className="space-y-4">
                    <Select label="Status" id="status" value={editableSong.status} onChange={e => handleDetailChange('status', e.target.value as SongStatus)}>
                      {Object.values(SongStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </Select>
                    {/* Other editable fields... */}
                  </div>
                ) : (
                  <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                        <DetailItem label="Status" value={<span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${originalSong.status === 'REGISTERED' ? 'bg-green-900 text-green-200' : originalSong.status === 'PENDING' ? 'bg-yellow-900 text-yellow-200' : 'bg-red-900 text-red-200'}`}>{originalSong.status}</span>} />
                        <DetailItem label="Genre" value={originalSong.genre} />
                        <DetailItem label="ISRC" value={<span className="font-mono bg-gray-700 px-2 py-0.5 rounded text-sm">{originalSong.isrc || 'N/A'}</span>} />
                        <DetailItem label="Duration" value={`${Math.floor(originalSong.duration_ms / 60000)}:${('0' + Math.floor((originalSong.duration_ms % 60000) / 1000)).slice(-2)}`} />
                      </div>
                      {originalSong.status === SongStatus.REJECTED && originalSong.rejection_reason && (
                        <DetailItem label="Rejection Reason" value={<p className="text-red-400 whitespace-pre-wrap">{originalSong.rejection_reason}</p>} />
                      )}
                  </div>
                )}
                <div className="mt-6 pt-4 border-t border-gray-600 flex justify-end gap-2">
                    {originalSong.contract_text && (isOwner || isAdmin) && !isEditingDetails && (
                        <Button variant="secondary" onClick={() => setIsContractModalOpen(true)}>View Agreement</Button>
                    )}
                    {isAdmin && (
                        <>
                            {isEditingDetails ? (
                            <>
                                <Button variant="secondary" onClick={handleCancelEditDetails}>Cancel</Button>
                                <Button onClick={handleSaveDetails} isLoading={isSaving}>Save Changes</Button>
                            </>
                            ) : (
                            <Button onClick={() => setIsEditingDetails(true)}>Edit Details</Button>
                            )}
                        </>
                    )}
                </div>
              </Card>
          </div>
        </div>
        
        <Card title="Writers & Splits">
          {originalSong.writers && originalSong.writers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">Name</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-300 uppercase">Split %</th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {originalSong.writers.map(writer => (
                    <tr key={writer.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{writer.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold text-indigo-300">{writer.split_percent.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : ( <p className="text-gray-400">No writer information available for this song.</p> )}
           {isAdmin && (
                <div className="mt-6 pt-4 border-t border-gray-600 flex justify-end">
                    <Button onClick={() => setIsWritersModalOpen(true)}>Manage Writers</Button>
                </div>
            )}
        </Card>

        <Card title="Revision History">
          {originalSong.revisionHistory && originalSong.revisionHistory.length > 0 ? (
            <ul className="space-y-4">
              {[...originalSong.revisionHistory].reverse().map((rev, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                    {rev.userName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm text-white"><span className="font-semibold">{rev.userName}</span></p>
                    <p className="text-xs text-gray-400">{formatTimestamp(rev.timestamp)}</p>
                    <p className="text-sm text-gray-300 mt-1 italic">"{rev.notes}"</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : ( <p className="text-gray-400">No revision history found for this song.</p> )}
        </Card>
      </div>
    </>
  );
};

export default SongDetails;
