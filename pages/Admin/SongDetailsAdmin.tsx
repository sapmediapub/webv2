import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Song, SongStatus } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useSongs } from '../../contexts/SongContext';
import ViewContractModal from '../../components/ViewContractModal';
import RejectSongModal from '../../components/Admin/RejectSongModal';

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div>
    <p className="text-sm font-medium text-gray-400">{label}</p>
    <div className="text-md text-white mt-1">{value}</div>
  </div>
);

const SongDetailsAdmin: React.FC = () => {
  const { songId } = useParams<{ songId: string }>();
  const { getSongById, approveSong, rejectSong, isLoading: areSongsLoading } = useSongs();
  const navigate = useNavigate();
  
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [songToReject, setSongToReject] = useState<Song | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const song = useMemo(() => songId ? getSongById(songId) : undefined, [songId, getSongById]);

  if (areSongsLoading) {
    return <div className="text-center"><p>Loading song details...</p></div>;
  }

  if (!song) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-500">Song Not Found</h1>
        <p className="text-gray-400 mt-2">The song you are looking for does not exist.</p>
        <Link to="/admin/songs/approvals" className="mt-4 inline-block">
          <Button>Back to Approvals</Button>
        </Link>
      </div>
    );
  }

  const handleApprove = async () => {
    setIsActionLoading(true);
    try {
        await approveSong(song.id);
        // The context will refetch and update the song, so we don't need to navigate,
        // but we can show a success message or just let the UI update.
    } catch (error) {
        alert('Failed to approve song.');
        console.error(error);
    } finally {
        setIsActionLoading(false);
    }
  };

  const handleRejectSubmit = async (reason: string) => {
    if (!songToReject) return;
    setIsActionLoading(true);
    try {
      await rejectSong(songToReject.id, reason);
      setSongToReject(null);
    } catch (error) {
        alert('Failed to reject song.');
        console.error(error);
    } finally {
        setIsActionLoading(false);
    }
  };

  const formatTimestamp = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  
  const getStatusColor = (status: SongStatus) => {
    switch (status) {
      case SongStatus.REGISTERED: return 'bg-green-900 text-green-200';
      case SongStatus.PENDING: return 'bg-yellow-900 text-yellow-200';
      case SongStatus.REJECTED: return 'bg-red-900 text-red-200';
      default: return 'bg-gray-700 text-gray-200';
    }
  };

  return (
    <>
      <ViewContractModal isOpen={isContractModalOpen} onClose={() => setIsContractModalOpen(false)} contractText={song.contract_text} songTitle={song.title} />
      {songToReject && (
        <RejectSongModal
            isOpen={!!songToReject}
            onClose={() => setSongToReject(null)}
            onSubmit={handleRejectSubmit}
            songTitle={songToReject.title}
        />
      )}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold text-white">{song.title}</h1>
                <p className="text-lg text-gray-300">{song.artists.join(', ')}</p>
            </div>
            <Link to="/admin/songs/approvals">
                <Button variant="secondary">&larr; Back to Approvals</Button>
            </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
              <img src={song.cover_art_url} alt={`${song.title} cover art`} className="rounded-lg shadow-lg w-full" />
          </div>
          <div className="md:col-span-2">
              <Card title="Core Details">
                  <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                        <DetailItem label="Status" value={<span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(song.status)}`}>{song.status}</span>} />
                        <DetailItem label="Genre" value={song.genre} />
                        <DetailItem label="ISRC" value={<span className="font-mono bg-gray-700 px-2 py-0.5 rounded text-sm">{song.isrc || 'N/A'}</span>} />
                        <DetailItem label="Duration" value={`${Math.floor(song.duration_ms / 60000)}:${('0' + Math.floor((song.duration_ms % 60000) / 1000)).slice(-2)}`} />
                        <DetailItem label="Submitted By" value={song.ownerName || 'N/A'} />
                        <DetailItem label="Release Date" value={song.release_date || 'N/A'} />
                        <DetailItem label="Album" value={song.album || 'N/A'} />
                        <DetailItem 
                          label="Preview URL" 
                          value={
                            song.preview_url ? (
                                <a href={song.preview_url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline break-all">
                                    Listen to Preview
                                </a>
                            ) : 'N/A'
                          } 
                        />
                      </div>
                      {song.status === SongStatus.REJECTED && song.rejection_reason && (
                        <DetailItem label="Rejection Reason" value={<p className="text-red-400 whitespace-pre-wrap">{song.rejection_reason}</p>} />
                      )}
                  </div>
                <div className="mt-6 pt-4 border-t border-gray-600 flex justify-end gap-2">
                    {song.contract_text && (
                        <Button variant="secondary" onClick={() => setIsContractModalOpen(true)}>View Agreement</Button>
                    )}
                    {song.status === SongStatus.PENDING && (
                        <>
                            <Button variant="danger" onClick={() => setSongToReject(song)} isLoading={isActionLoading}>Reject</Button>
                            <Button variant="primary" onClick={handleApprove} isLoading={isActionLoading}>Approve</Button>
                        </>
                    )}
                </div>
              </Card>
          </div>
        </div>
        
        <Card title="Writers & Splits">
          {song.writers && song.writers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">IPI/CAE</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">PRO</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-300 uppercase">Split %</th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {song.writers.map(writer => (
                    <tr key={writer.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{writer.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{writer.ipi_cae}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{writer.pro}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold text-indigo-300">{writer.split_percent.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : ( <p className="text-gray-400">No writer information available for this song.</p> )}
        </Card>

        <Card title="Revision History">
          {song.revisionHistory && song.revisionHistory.length > 0 ? (
            <ul className="space-y-4">
              {[...song.revisionHistory].reverse().map((rev, index) => (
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

export default SongDetailsAdmin;