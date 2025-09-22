
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Song, SongStatus } from '../types';
import Card from '../components/ui/Card';
import { useSongs } from '../contexts/SongContext';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import SpotifyBulkImportWidget from '../components/SpotifyBulkImportWidget';

const SyncCatalog: React.FC = () => {
  const { user } = useAuth();
  const { songs, isLoading } = useSongs();

  const userSongs = useMemo(() => {
    if (!user) return [];
    return songs.filter(s => s.ownerUserId === user.id);
  }, [songs, user]);

  const getStatusColor = (status: SongStatus) => {
    switch (status) {
      case SongStatus.REGISTERED: return 'bg-green-900 text-green-200';
      case SongStatus.PENDING: return 'bg-yellow-900 text-yellow-200';
      case SongStatus.REJECTED: return 'bg-red-900 text-red-200';
      default: return 'bg-gray-700 text-gray-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">My Catalog</h1>
        <Link to="/songs/new">
          <Button>Register New Song</Button>
        </Link>
      </div>

      <SpotifyBulkImportWidget />

      <Card>
        {isLoading ? (
          <p className="text-center py-8">Loading your songs...</p>
        ) : userSongs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-800">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Song</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">ISRC</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {userSongs.map(song => (
                  <tr key={song.id} className="hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-md object-cover" src={song.cover_art_url} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">{song.title}</div>
                          <div className="text-sm text-gray-400">{song.artists.join(', ')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{song.isrc || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(song.status)}`}>
                        {song.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/songs/${song.id}`}>
                        <Button variant="secondary" size="sm">View Details</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <h3 className="text-xl font-semibold text-white">Your Catalog is Empty</h3>
            <p className="text-gray-400 mt-2">
              You haven't registered any songs yet. Get started by adding your first song.
            </p>
            <Link to="/songs/new" className="mt-4 inline-block">
                <Button>Register Your First Song</Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};

export default SyncCatalog;
