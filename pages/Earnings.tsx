import React, { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import { Earning, Song } from '../types';
import Button from '../components/ui/Button';
import DateRangeModal from '../components/ui/DateRangeModal';
import { useEarnings } from '../contexts/EarningsContext';
import { useSongs } from '../contexts/SongContext';
import { useAuth } from '../hooks/useAuth';

declare const window: any; // To access jsPDF from the window object

const Earnings: React.FC = () => {
    const { user } = useAuth();
    const { earnings, isLoading: areEarningsLoading } = useEarnings();
    const { songs, isLoading: areSongsLoading } = useSongs();
    const [isDateModalOpen, setIsDateModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const userEarnings = useMemo(() => {
        if (!user) return [];
        return earnings.filter(e => e.user_id === user.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [earnings, user]);
    
    const songMap = useMemo(() => {
        const map = new Map<string, Song>();
        songs.forEach(song => map.set(song.id, song));
        return map;
    }, [songs]);

    const handleGenerateStatement = ({ startDate, endDate }: { startDate: string, endDate: string }) => {
        setIsDateModalOpen(false);
        setIsGenerating(true);

        try {
            const start = new Date(startDate);
            const end = new Date(endDate);
            // Add a day to the end date to make the range inclusive
            end.setDate(end.getDate() + 1);

            const statementData = userEarnings.filter(e => {
                const earningDate = new Date(e.date);
                return earningDate >= start && earningDate <= end;
            });
            
            if (statementData.length === 0) {
                alert('No earnings data found for the selected period.');
                return;
            }
            
            if (!window.jspdf || !window.jspdf.jsPDF) {
                throw new Error("jsPDF library not found.");
            }
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFontSize(20);
            doc.text('Earnings Statement', 14, 22);
            doc.setFontSize(12);
            doc.text(`Period: ${startDate} to ${endDate}`, 14, 30);
            
            doc.autoTable({
                startY: 40,
                head: [['Date', 'Song Title', 'Source', 'Platform', 'Amount']],
                body: statementData.map(e => [
                    e.date,
                    songMap.get(e.song_id)?.title || 'Unknown Song',
                    e.source,
                    e.platform,
                    `$${e.amount.toFixed(2)}`
                ]),
                theme: 'striped',
                headStyles: { fillColor: '#374151' }, // gray-700
            });
        
            doc.save(`SapMedia-Earnings-Statement-${startDate}-to-${endDate}.pdf`);

        } catch (error) {
            console.error("Failed to generate PDF:", error);
            alert("An error occurred while generating the PDF statement.");
        } finally {
            setIsGenerating(false);
        }
    };
    
    const isLoading = areEarningsLoading || areSongsLoading;

  return (
    <>
    <DateRangeModal
        isOpen={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        onSubmit={handleGenerateStatement}
    />
    <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-white">Earnings History</h1>
            <Button onClick={() => setIsDateModalOpen(true)} isLoading={isGenerating} disabled={userEarnings.length === 0}>
                Download Statement
            </Button>
        </div>
      
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Song Title</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Platform</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Source</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="bg-gray-800 divide-y divide-gray-700">
                {isLoading ? (
                    <tr><td colSpan={5} className="text-center py-4">Loading earnings...</td></tr>
                ) : userEarnings.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-4 text-gray-400">No earnings data available yet.</td></tr>
                ) : (
                    userEarnings.map((earning) => (
                        <tr key={earning.id} className="hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{earning.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{songMap.get(earning.song_id)?.title || 'Unknown Song'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{earning.platform}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{earning.source}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-green-400">${earning.amount.toFixed(2)}</td>
                        </tr>
                    ))
                )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
    </>
  );
};

export default Earnings;