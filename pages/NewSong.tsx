import React, { useState } from 'react';
import { Song, Writer, SongStatus, UserRole, User, SpotifyTrackData } from '../types';
import WriterRepeater from '../components/WriterRepeater';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { GENRES } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import { generateContractPdf } from '../utils/contractGenerator';
import { useContractTemplate } from '../contexts/ContractContext';
import PreviewContractModal from '../components/PreviewContractModal';
import { useSongs } from '../contexts/SongContext';
import SpotifyFetchWidget from '../components/SpotifyFetchWidget';
import SpotifyArtistImportWidget from '../components/SpotifyArtistImportWidget';

const SubmissionSuccess: React.FC<{ song: Partial<Song> }> = ({ song }) => {
    return (
        <div className="text-center max-w-2xl mx-auto">
            <Card>
                <h2 className="text-2xl font-bold text-green-400 mb-4">Submission Successful!</h2>
                <p className="text-gray-300 mb-2">
                    Your song, "{song.title}", has been submitted for review.
                </p>
                <p className="text-gray-400 mb-6">
                    As per our terms, an exclusive publishing agreement has been generated. Please download a copy for your records. This is also available to the publishing administrator.
                </p>
                <Button onClick={() => generateContractPdf(song.title!, song.contract_text!)}>
                    Download Publishing Agreement
                </Button>
                <Link to="/dashboard" className="ml-4">
                    <Button variant="secondary">Back to Dashboard</Button>
                </Link>
            </Card>
        </div>
    );
};


const NewSong: React.FC = () => {
  const { user } = useAuth();
  const { contractTemplate } = useContractTemplate();
  const { addSong } = useSongs();
  const [song, setSong] = useState<Partial<Song>>({
    title: '',
    duration_ms: 0,
    genre: GENRES[0],
    isrc: '',
    cover_art_url: 'https://picsum.photos/seed/placeholder/640',
    status: SongStatus.PENDING,
    available_for_sync: false,
    artists: [],
    mood_tags: [], // FIX: Initialize mood_tags to prevent database NOT NULL violation.
  });
  const [writers, setWriters] = useState<Writer[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedSong, setSubmittedSong] = useState<Partial<Song> | null>(null);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: string, value: any) => {
    setSong(prev => ({ ...prev, [field]: value }));
  };
  
  const handleDataFetched = (data: SpotifyTrackData) => {
    setSong(prev => ({
        ...prev,
        title: data.title,
        artists: data.artists,
        duration_ms: data.duration_ms,
        isrc: data.isrc,
        cover_art_url: data.cover_art_url,
        album: data.album,
        release_date: data.release_date,
        preview_url: data.preview_url,
        spotify_track_id: data.spotify_track_id,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    setError(null);

    const mockIpAddress = `192.168.1.${Math.floor(Math.random() * 254) + 1} (Simulated IP)`; 

    const submissionDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const writerNames = writers.map(w => w.name).join(', ') || 'N/A';
    const artistNames = song.artists?.join(', ') || 'N/A';
    const generatedContractText = contractTemplate
        .replace(/\[SONG_TITLE\]/g, song.title || 'Untitled')
        .replace(/\[ARTIST_NAMES\]/g, artistNames)
        .replace(/\[WRITER_NAMES\]/g, writerNames)
        .replace(/\[SUBMITTER_NAME\]/g, user.name)
        .replace(/\[SUBMISSION_DATE\]/g, submissionDate)
        .replace(/\[SIGNING_IP_ADDRESS\]/g, mockIpAddress);

    const finalSongData: Omit<Song, 'id' | 'writers' | 'ownerName'> = {
      ...song,
      ownerUserId: user.id,
      // ownerName: user.name, // FIX: Removed ownerName as it does not exist in the 'songs' table schema. It will be fetched via a join instead.
      contract_text: generatedContractText,
      isrc: song.isrc || null, // Convert empty string to null for the database
    } as Omit<Song, 'id'| 'writers' | 'ownerName'>;
    
    // Writers without UUIDs, DB will generate them
    const writersToInsert = writers.map(({ id, ...w }) => w);

    try {
        await addSong(finalSongData, writersToInsert);
        setSubmittedSong({ ...finalSongData, writers, ownerName: user.name });
        setIsSubmitted(true);
    } catch (error) {
        console.error("Failed to submit song:", error);
        // Parse the Supabase error object to get a detailed message.
        let errorMessage = 'An unknown error occurred. Please check the console for details.';
        if (error && typeof error === 'object' && 'message' in error) {
            const err = error as { message: string; details?: string; hint?: string };
            errorMessage = err.message;
            if (err.details) errorMessage += `\nDetails: ${err.details}`;
            if (err.hint) errorMessage += `\nHint: ${err.hint}`;
        }
        setError(errorMessage);
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const totalSplit = writers.reduce((sum, writer) => sum + Number(writer.split_percent || 0), 0);

  if (!user) {
    return (
        <div className="text-center">
            <h1 className="text-2xl font-bold">Please log in</h1>
            <p className="text-gray-400">You need to be logged in to register a song.</p>
            <Link to="/login" className="mt-4 inline-block"><Button>Go to Login</Button></Link>
        </div>
    )
  }

  if (isSubmitted && submittedSong) {
    return <SubmissionSuccess song={submittedSong} />;
  }

  return (
    <>
      <PreviewContractModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        song={{...song, writers}}
        user={user}
        contractTemplate={contractTemplate}
      />
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Register a New Song</h1>

        <Card title="Auto-fill from Spotify (Optional)" className="mb-8">
            <div className="space-y-4">
                <details className="bg-gray-900 p-4 rounded-lg border border-gray-700 open:ring-1 open:ring-indigo-500 transition-all">
                    <summary className="cursor-pointer font-semibold text-white list-none flex justify-between items-center">
                        <span>Option 1: Fetch a Single Track</span>
                        <span className="text-gray-400 text-sm transform transition-transform duration-200 detail-arrow">&#9656;</span>
                    </summary>
                    <div className="mt-4">
                        <SpotifyFetchWidget onDataFetched={handleDataFetched} />
                    </div>
                </details>
                <details className="bg-gray-900 p-4 rounded-lg border border-gray-700 open:ring-1 open:ring-indigo-500 transition-all">
                    <summary className="cursor-pointer font-semibold text-white list-none flex justify-between items-center">
                        <span>Option 2: Import from Artist's Top Tracks</span>
                        <span className="text-gray-400 text-sm transform transition-transform duration-200 detail-arrow">&#9656;</span>
                    </summary>
                    <div className="mt-4">
                        <SpotifyArtistImportWidget onSongSelected={handleDataFetched} />
                    </div>
                </details>
            </div>
            <style>{`details > summary::-webkit-details-marker { display: none; } details[open] .detail-arrow { transform: rotate(90deg); }`}</style>
        </Card>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <Card title="Song Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Song Title"
                id="title"
                value={song.title || ''}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
              />
              <Input
                label="Artist(s)"
                id="artists"
                value={song.artists?.join(', ') || ''}
                onChange={(e) => handleInputChange('artists', e.target.value.split(',').map(s => s.trim()))}
                placeholder="Artist One, Artist Two"
                required
              />
              <Input
                label="ISRC"
                id="isrc"
                value={song.isrc || ''}
                onChange={(e) => handleInputChange('isrc', e.target.value)}
              />
              <Input
                label="Duration (seconds)"
                id="duration"
                type="number"
                min="1"
                value={song.duration_ms ? song.duration_ms / 1000 : ''}
                onChange={(e) => handleInputChange('duration_ms', Number(e.target.value) * 1000)}
                required
              />
              <Select
                label="Genre"
                id="genre"
                value={song.genre}
                onChange={(e) => handleInputChange('genre', e.target.value)}
              >
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </Select>
              <Input
                label="Cover Art URL"
                id="cover_art_url"
                value={song.cover_art_url || ''}
                onChange={(e) => handleInputChange('cover_art_url', e.target.value)}
              />
              <div className="md:col-span-2 flex items-center space-x-3">
                <input type="checkbox" id="available_for_sync" className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  checked={song.available_for_sync}
                  onChange={(e) => handleInputChange('available_for_sync', e.target.checked)}
                />
                <label htmlFor="available_for_sync" className="text-sm text-gray-300">Available for Sync Licensing</label>
              </div>
            </div>
          </Card>
          
          <Card>
            <WriterRepeater writers={writers} setWriters={setWriters} />
          </Card>

          <Card title="Agreement">
            <div className="flex items-start space-x-3">
              <input
                id="agree-to-terms"
                type="checkbox"
                className="h-4 w-4 mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 flex-shrink-0"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
              />
              <div>
                <label htmlFor="agree-to-terms" className="text-sm font-medium text-white">
                  I have reviewed and agree to the terms of the Publishing Agreement.
                </label>
                <p className="text-xs text-gray-400">
                  By submitting, you and all contributing writers agree to be bound by this exclusive agreement.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => setIsPreviewModalOpen(true)}
                  disabled={!user}
                >
                  Preview Agreement
                </Button>
              </div>
            </div>
          </Card>

          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 p-4 rounded-lg">
              <h4 className="font-bold">Submission Failed</h4>
              <p className="text-sm whitespace-pre-wrap">{error}</p>
            </div>
          )}

          <div className="flex justify-end">
              <Button type="submit" disabled={totalSplit !== 100 || !agreeToTerms || isSubmitting} isLoading={isSubmitting}>
                  Submit for Review
              </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default NewSong;