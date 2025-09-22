import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Writer, WriterRole } from '../../types';
import { WRITER_ROLE_OPTIONS, PRO_LIST } from '../../constants';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import { supabase } from '../../services/supabaseClient';

// Type for the joined data
interface WriterEntry extends Writer {
    songs: {
        id: string;
        title: string;
    } | null;
}

// New Modal Component for editing
const EditWriterModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    writer: WriterEntry;
    onSave: (writer: Writer) => Promise<void>;
}> = ({ isOpen, onClose, writer, onSave }) => {
    const [formData, setFormData] = useState<Writer | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (writer) {
            const { songs, ...writerData } = writer;
            setFormData(writerData);
        }
    }, [writer]);
    
    const handleChange = <K extends keyof Writer>(field: K, value: Writer[K]) => {
        setFormData(prev => (prev ? { ...prev, [field]: value } : null));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData) return;
        setIsSaving(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error(error);
            alert('Failed to save writer.');
        } finally {
            setIsSaving(false);
        }
    };
    
    if (!formData) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Edit Writer: ${writer.name}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Writer Name" id="name" value={formData.name} onChange={e => handleChange('name', e.target.value)} required />
                <Input label="IPI/CAE #" id="ipi_cae" value={formData.ipi_cae} onChange={e => handleChange('ipi_cae', e.target.value)} required />
                <Input label="Split %" id="split_percent" type="number" value={formData.split_percent} onChange={e => handleChange('split_percent', parseFloat(e.target.value) || 0)} min="0" max="100" step="0.01" required />
                <Select label="Role" id="role" value={formData.role} onChange={e => handleChange('role', e.target.value as WriterRole)}>
                    {Object.entries(WRITER_ROLE_OPTIONS).map(([key, value]) => (<option key={key} value={key}>{value}</option>))}
                </Select>
                <Select label="PRO" id="pro" value={formData.pro} onChange={e => handleChange('pro', e.target.value)}>
                    {PRO_LIST.map(pro => <option key={pro} value={pro}>{pro}</option>)}
                </Select>
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" isLoading={isSaving}>Save Changes</Button>
                </div>
            </form>
        </Modal>
    );
};

const ManageWriters: React.FC = () => {
  const [writers, setWriters] = useState<WriterEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingWriter, setEditingWriter] = useState<WriterEntry | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  
  const fetchWriters = async () => {
    setIsLoading(true);
    setError(null);
    const { data, error } = await supabase.from('writers').select('*, songs(id, title)');
    if (error) {
        setError(error.message);
    } else {
        setWriters(data as WriterEntry[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchWriters();
  }, []);

  const filteredWriters = useMemo(() => {
    return writers.filter(writer => {
      const lowercasedQuery = searchQuery.toLowerCase().trim();
      return lowercasedQuery === '' ||
        writer.name.toLowerCase().includes(lowercasedQuery) ||
        writer.ipi_cae.toLowerCase().includes(lowercasedQuery) ||
        writer.songs?.title.toLowerCase().includes(lowercasedQuery);
    });
  }, [writers, searchQuery]);

  const paginatedWriters = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredWriters.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredWriters, currentPage]);

  const totalPages = Math.ceil(filteredWriters.length / ITEMS_PER_PAGE);

  const handleSaveWriter = async (updatedWriter: Writer) => {
    const { id, ...updateData } = updatedWriter;
    // FIX: Cast update payload to 'any' to resolve a Supabase client type inference issue where the parameter is incorrectly inferred as 'never'.
    const { error } = await supabase.from('writers').update(updateData as any).eq('id', id);
    if (error) throw error;
    // Refresh list
    await fetchWriters();
  };
  
  const handleDeleteWriter = async (writerId: string) => {
    if (window.confirm('Are you sure you want to remove this writer from this song? This action cannot be undone.')) {
        const { error } = await supabase.from('writers').delete().eq('id', writerId);
        if (error) {
            alert(`Failed to delete writer: ${error.message}`);
        } else {
            // Refresh list
            await fetchWriters();
        }
    }
  };

  return (
    <>
      {editingWriter && (
        <EditWriterModal
          isOpen={!!editingWriter}
          onClose={() => setEditingWriter(null)}
          writer={editingWriter}
          onSave={handleSaveWriter}
        />
      )}
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-white">Writer Management</h1>
        <p className="text-gray-400">This section lists all writer entries across all songs. Editing a writer here will only affect their splits and data for the associated song.</p>
        
        <Card>
          <div className="mb-4">
              <Input
                label="Search by Writer Name, IPI, or Song Title"
                id="writer-search"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              />
          </div>

          {isLoading ? <p>Loading writers...</p> : error ? <p className="text-red-400">{error}</p> : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">IPI/CAE #</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Associated Song</th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Split %</th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {paginatedWriters.map(writer => (
                      <tr key={writer.id} className="hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{writer.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{writer.ipi_cae}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {writer.songs ? (
                            <Link to={`/admin/songs/${writer.songs.id}`} className="hover:underline text-indigo-400">{writer.songs.title}</Link>
                          ) : ( 'N/A' )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-indigo-300">{writer.split_percent}%</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <Button variant="secondary" size="sm" onClick={() => setEditingWriter(writer)}>Edit</Button>
                          <Button variant="danger" size="sm" onClick={() => handleDeleteWriter(writer.id)}>Remove</Button>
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

export default ManageWriters;
