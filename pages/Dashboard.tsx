import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Song, UserRole } from '../types';
import { useSongs } from '../contexts/SongContext';
import { useEarnings } from '../contexts/EarningsContext';

const StatCard: React.FC<{ title: string; value: string; icon: JSX.Element; linkTo?: string; isLoading?: boolean }> = ({ title, value, icon, linkTo, isLoading }) => {
    const content = (
        <Card className="flex items-center space-x-4 transition-colors hover:bg-gray-700">
            <div className="text-indigo-400">{icon}</div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                {isLoading ? (
                     <div className="h-8 w-24 bg-gray-700 rounded animate-pulse"></div>
                ) : (
                    <p className="text-2xl font-bold text-white">{value}</p>
                )}
            </div>
        </Card>
    );

    return linkTo ? <Link to={linkTo}>{content}</Link> : content;
};


const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { pendingSongs, registeredSongs, getUserSongs, isLoading: areSongsLoading } = useSongs();
  const { earnings, isLoading: areEarningsLoading } = useEarnings();

  const { userPendingSongs, userRegisteredSongs, totalUserEarnings } = useMemo(() => {
    if (!user) return { userPendingSongs: [], userRegisteredSongs: [], totalUserEarnings: 0 };
    const { pending, registered } = getUserSongs(user.id);
    const userEarnings = earnings.filter(e => e.user_id === user.id);
    const totalEarnings = userEarnings.reduce((sum, e) => sum + e.amount, 0);
    return { userPendingSongs: pending, userRegisteredSongs: registered, totalUserEarnings: totalEarnings };
  }, [user, getUserSongs, pendingSongs, registeredSongs, earnings]);

  // Data for admin view
  const adminPendingCount = pendingSongs.length;

  if (!user) {
    return (
        <div className="text-center">
            <h1 className="text-2xl font-bold">Please log in</h1>
            <p className="text-gray-400">You need to be logged in to view the dashboard.</p>
            <Link to="/login" className="mt-4 inline-block"><Button>Go to Login</Button></Link>
        </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Welcome, {user.name}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total Earnings"
          value={`$${totalUserEarnings.toFixed(2)}`}
          icon={<IconDollar />}
          linkTo="/earnings"
          isLoading={areEarningsLoading}
        />
        <StatCard 
          title="Registered Songs" 
          value={userRegisteredSongs.length.toString()} 
          icon={<IconMusic />}
          isLoading={areSongsLoading} 
        />
        {user.role === UserRole.ADMIN ? (
             <StatCard 
               title="Pending Approvals" 
               value={adminPendingCount.toString()} 
               icon={<IconClock />} 
               linkTo="/admin/songs/approvals"
               isLoading={areSongsLoading} 
             />
        ) : (
             <StatCard title="Pending Songs" value={userPendingSongs.length.toString()} icon={<IconClock />} isLoading={areSongsLoading} />
        )}
      </div>

      {user.role === UserRole.ADMIN && (
          <Card title="Admin Panel">
            <div className="flex flex-wrap gap-4">
                <Link to="/admin/users"><Button>Manage Users</Button></Link>
                <Link to="/admin/songs/approvals"><Button>Song Approvals</Button></Link>
                <Link to="/admin/earnings"><Button>Manage Earnings</Button></Link>
            </div>
          </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Quick Actions">
            <div className="flex flex-wrap gap-4">
                <Link to="/songs/new"><Button>Register a New Song</Button></Link>
                <Link to="/payouts"><Button variant="secondary">Request Payout</Button></Link>
                <Link to="/earnings"><Button variant="secondary">View Earnings</Button></Link>
            </div>
          </Card>
           <Card title="My Registered Songs">
            {areSongsLoading ? <p>Loading songs...</p> : userRegisteredSongs.length > 0 ? (
              <ul className="space-y-3">
                {userRegisteredSongs.slice(0, 5).map((song: Song) => (
                   <li key={song.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-700">
                      <div className="flex items-center space-x-3">
                        <img src={song.cover_art_url} alt={song.title} className="w-10 h-10 rounded-md object-cover" />
                        <div>
                          <p className="font-semibold text-white">{song.title}</p>
                          <p className="text-sm text-gray-400">{song.artists.join(', ')}</p>
                        </div>
                      </div>
                      <Link to={`/songs/${song.id}`}>
                         <Button variant="secondary" size="sm">Details</Button>
                      </Link>
                   </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">
                You don't have any registered songs yet.
                <Link to="/songs/new" className="text-indigo-400 hover:underline ml-1">Register one now!</Link>
              </p>
            )}
          </Card>
      </div>

    </div>
  );
};

const IconMusic = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 6l12-3" /></svg>
);
const IconClock = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const IconDollar = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 16v-1m0-1v.01M4 4h16v16H4V4z" /></svg>
);

export default Dashboard;