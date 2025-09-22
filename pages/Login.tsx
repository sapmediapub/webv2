import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      // If a user is already logged in, redirect them away from the login page.
      const redirectPath = user.role === UserRole.ADMIN ? '/admin/dashboard' : '/profile';
      navigate(redirectPath, { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const user = await login(email, password);
      // Role-based redirection
      if (user.role === UserRole.ADMIN) {
        navigate('/admin/dashboard');
      } else {
        navigate('/profile');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to log in.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card title="User Login">
        <form onSubmit={handleLogin} className="space-y-6 p-6">
            <Input 
                label="Email"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            <Input 
                label="Password"
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button type="submit" className="w-full" isLoading={isLoading}>
                Login
            </Button>
            <div className="text-center pt-2 border-t border-gray-700 space-y-2">
                <p className="text-sm text-gray-400">
                    Don't have an account? <Link to="/register" className="text-indigo-400 hover:underline">Sign up</Link>
                </p>
            </div>
        </form>
      </Card>
    </div>
  );
};

export default Login;