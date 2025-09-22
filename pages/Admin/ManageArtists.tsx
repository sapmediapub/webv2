import React, { useState, useMemo, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import EditUserModal from '../../components/Admin/EditUserModal';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import ViewPayoutsModal from '../../components/Admin/ViewPayoutsModal';
import { supabase } from '../../services/supabaseClient';

const ManageArtists: React.FC = () => {
  const [artists, setArtists] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingPayoutsUser, setViewingPayoutsUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  
  useEffect(() => {
    const fetchArtists = async () => {
        setIsLoading(true);
        setError(null);
        const { data, error } = await supabase.from('profiles').select('*').eq('role', UserRole.ARTIST);
        if (error) {
            setError(error.message);
        } else {
            setArtists(data as User[]);
        }
        setIsLoading(false);
    };
    fetchArtists();
  }, []);

  const filteredArtists = useMemo(() => {
    return artists.filter(artist => {
      const lowercasedQuery = searchQuery.toLowerCase().trim();
      return lowercasedQuery === '' ||
        artist.name.toLowerCase().includes(lowercasedQuery) ||
        artist.email.toLowerCase().includes(lowercasedQuery);
    });
  }, [artists, searchQuery]);

  const paginatedArtists = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredArtists.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredArtists, currentPage]);

  const totalPages = Math.ceil(filteredArtists.length / ITEMS_PER_PAGE);

  const handleToggleStatus = async (userId: string) => {
    const userToUpdate = artists.find(u => u.id === userId);
    if (!userToUpdate) return;
    
    const newStatus = userToUpdate.status === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;
    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { data, error } = await supabase
        .from('profiles')
        .update({ status: newStatus } as any)
        .eq('id', userId)
        .select()
        .single();
        
    if (error) {
        alert(`Failed to update status: ${error.message}`);
        return;
    }

    setArtists(artists.map(artist => artist.id === userId ? (data as User) : artist));
  };

  const handleSaveUser = (updatedUser: User) => {
    setArtists(artists.map(artist => artist.id === updatedUser.id ? updatedUser : artist));
    setEditingUser(null);
  };

  return (
    <>
      {editingUser && (
        <EditUserModal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          user={editingUser}
          onSave={handleSaveUser}
        />
      )}
      {viewingPayoutsUser && (
        <ViewPayoutsModal
            isOpen={!!viewingPayoutsUser}
            onClose={() => setViewingPayoutsUser(null)}
            user={viewingPayoutsUser}
        />
      )}
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-white">Artist Management</h1>
        
        <Card>
          <div className="mb-4">
              <Input
                label="Search by Name or Email"
                id="artist-search"
                placeholder="e.g., Burna Boy or tems@example.com"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
          </div>

          {isLoading ? <p>Loading artists...</p> : error ? <p className="text-red-400">{error}</p> : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {paginatedArtists.map(artist => (
                      <tr key={artist.id} className="hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{artist.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{artist.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            artist.status === UserStatus.ACTIVE ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
                          }`}>
                            {artist.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <Button variant="secondary" size="sm" onClick={() => setEditingUser(artist)}>Edit</Button>
                          <Button variant="secondary" size="sm" onClick={() => setViewingPayoutsUser(artist)}
                            disabled={!artist.payoutDetails?.preferredMethod}
                            title={!artist.payoutDetails?.preferredMethod ? 'User has not set up payout details' : 'View payout details'}>
                            View Payouts
                          </Button>
                          <Button variant={artist.status === UserStatus.ACTIVE ? 'danger' : 'primary'} size="sm" onClick={() => handleToggleStatus(artist.id)}>
                            {artist.status === UserStatus.ACTIVE ? 'Deactivate' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </>
          )}
        </Card>
      </div>
    </>
  );
};

export default ManageArtists;
