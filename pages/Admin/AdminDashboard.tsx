
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSongs } from '../../contexts/SongContext';
import { usePayouts } from '../../contexts/PayoutContext';
import Card from '../../components/ui/Card';
import { supabase } from '../../services/supabaseClient';
import Button from '../../components/ui/Button';
import { PayoutStatus } from '../../types';

const StatCard: React.FC<{ title: string; value: string; icon: JSX.Element; linkTo?: string; isLoading?: boolean }> = ({ title, value, icon, linkTo, isLoading }) => {
    const content = (
        <div className="flex items-center space-x-4">
            <div className="text-indigo-400">{icon}</div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                {isLoading ? (
                     <div className="h-8 w-24 bg-gray-700 rounded animate-pulse"></div>
                ) : (
                    <p className="text-2xl font-bold text-white">{value}</p>
                )}
            </div>
        </div>
    );

    return linkTo ? <Link to={linkTo}><Card className="transition-colors hover:bg-gray-700">{content}</Card></Link> : <Card>{content}</Card>;
};


const AdminDashboard: React.FC = () => {
    const { pendingSongs, registeredSongs, isLoading: areSongsLoading } = useSongs();
    const { payouts, isLoading: arePayoutsLoading } = usePayouts();
    const [userCount, setUserCount] = useState<number>(0);
    const [isUserCountLoading, setIsUserCountLoading] = useState(true);

    useEffect(() => {
        const fetchUserCount = async () => {
            setIsUserCountLoading(true);
            const { count, error } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
            if (error) {
                console.error("Error fetching user count:", error);
            } else {
                setUserCount(count || 0);
            }
            setIsUserCountLoading(false);
        };
        fetchUserCount();
    }, []);

    const pendingPayoutsCount = payouts.filter(p => p.status === PayoutStatus.PENDING).length;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Administrator Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Users" 
                    value={userCount.toString()} 
                    icon={<IconUsers />}
                    linkTo="/admin/users"
                    isLoading={isUserCountLoading} 
                />
                <StatCard 
                    title="Pending Song Approvals" 
                    value={pendingSongs.length.toString()} 
                    icon={<IconClock />} 
                    linkTo="/admin/songs/approvals"
                    isLoading={areSongsLoading} 
                />
                <StatCard 
                    title="Pending Payouts" 
                    value={pendingPayoutsCount.toString()} 
                    icon={<IconReceipt />}
                    linkTo="/admin/payouts"
                    isLoading={arePayoutsLoading}
                />
                <StatCard 
                    title="Total Registered Songs" 
                    value={registeredSongs.length.toString()} 
                    icon={<IconMusic />}
                    isLoading={areSongsLoading} 
                />
            </div>

            <Card title="Quick Actions">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                    <Link to="/admin/users"><Button className="w-full">Manage Users</Button></Link>
                    <Link to="/admin/songs/approvals"><Button className="w-full">Song Approvals</Button></Link>
                    <Link to="/admin/payouts"><Button className="w-full">Payout Manager</Button></Link>
                    <Link to="/admin/earnings"><Button className="w-full">Manage Earnings</Button></Link>
                    <Link to="/admin/contract"><Button className="w-full">Contract Template</Button></Link>
                    <Link to="/admin/branding"><Button className="w-full">Site Branding</Button></Link>
                </div>
            </Card>
        </div>
    );
};

// Icons
const IconUsers = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.975 5.975 0 0112 13a5.975 5.975 0 013 1.803M15 21a9 9 0 00-5.657-8.386M12 13a4 4 0 110-5.292" /></svg>
);
const IconMusic = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 6l12-3" /></svg>
);
const IconClock = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconReceipt = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
);


export default AdminDashboard;