import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRO_LIST } from '../constants';
import { UserRole } from '../types';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import UserAgreementModal from '../components/UserAgreementModal';
import { useAuth } from '../hooks/useAuth';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, user } = useAuth();
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      // If a user is already logged in, redirect them away from the register page.
      const redirectPath = user.role === UserRole.ADMIN ? '/admin/dashboard' : '/profile';
      navigate(redirectPath, { replace: true });
    }
  }, [user, navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirm-password') as string;
    const role = formData.get('role') as UserRole;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }
    
    try {
      await register(name, email, password, role);
      alert('Registration successful! Please check your email to confirm your account.');
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Failed to register.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <UserAgreementModal 
        isOpen={isAgreementModalOpen} 
        onClose={() => setIsAgreementModalOpen(false)} 
      />
      <div className="max-w-2xl mx-auto">
        <Card title="Create a New Account">
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Full Name" id="name" name="name" type="text" required />
              <Input label="Email Address" id="email" name="email" type="email" required />
              <Input label="Password" id="password" name="password" type="password" required />
              <Input label="Confirm Password" id="confirm-password" name="confirm-password" type="password" required />
              
              <Select label="Account Type" id="role" name="role" defaultValue={UserRole.ARTIST}>
                <option value={UserRole.ARTIST}>Artist</option>
                <option value={UserRole.LABEL}>Label</option>
                <option value={UserRole.WRITER}>Writer</option>
              </Select>
            </div>

            <div className="pt-4 border-t border-gray-700">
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
                            I have read and agree to the terms of the{' '}
                            <button
                            type="button"
                            className="text-indigo-400 hover:underline focus:outline-none"
                            onClick={() => setIsAgreementModalOpen(true)}
                            >
                            Exclusive Publishing Agreement
                            </button>
                            .
                        </label>
                        <p className="text-xs text-gray-400 mt-1">
                            By creating an account, you agree to an exclusive publishing deal with Sap Media Publishing for all compositions you control during the term.
                        </p>
                    </div>
                </div>
            </div>
            
            {error && <p className="text-red-400 text-sm">{error}</p>}

            <Button type="submit" className="w-full" disabled={!agreeToTerms || isLoading} isLoading={isLoading}>
              Create Account
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
};

export default Register;