
import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

const IconGlobe = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h8a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.737 10.5h8.526M7.737 13.5h8.526M6 10.5h.01M6 13.5h.01m5.98-5.98h.01M12 10.5h.01M12 13.5h.01M12 6.5h.01M18 10.5h.01M18 13.5h.01m-5.98 2.98h.01M12 16.5h.01" />
    </svg>
);

const IconSync = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
);

const IconShield = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944a11.955 11.955 0 019-2.606z" />
    </svg>
);

const Feature: React.FC<{ title: string; description: string; icon: JSX.Element }> = ({ title, description, icon }) => (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-gray-700 text-center transform hover:-translate-y-2 transition-transform duration-300">
        <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white">{icon}</div>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400">{description}</p>
    </div>
);

const LandingPage: React.FC = () => {
  return (
    <div className="w-full text-white bg-gray-900">
      {/* Hero Section */}
      <section className="relative text-center py-32 md:py-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/30 to-gray-900"></div>
        <div className="absolute top-0 left-0 w-72 h-72 bg-purple-600/20 rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-600/20 rounded-full filter blur-3xl opacity-50 animate-pulse delay-2000"></div>
        
        <div className="relative z-10 container mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            The Future of <span className="text-indigo-400">Music Publishing</span> is Here.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
            Sap Media Publishing is the all-in-one platform for artists and songwriters to manage their catalog, collect royalties worldwide, and unlock new revenue streams.
          </p>
          <div className="mt-10">
            <Link to="/register">
              <Button size="md" className="bg-indigo-600 hover:bg-indigo-500 text-base font-bold py-3 px-8 transform hover:scale-105 transition-transform">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Everything You Need To Succeed</h2>
            <p className="text-gray-400 mt-2 max-w-2xl mx-auto">From royalty collection to sync licensing, we've got you covered.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Feature 
              title="Global Royalty Collection"
              description="We register your songs with collection societies worldwide to ensure you're paid for every stream, performance, and sale."
              icon={<IconGlobe />}
            />
            <Feature 
              title="Sync Licensing Opportunities"
              description="Get your music placed in films, TV shows, commercials, and video games through our dedicated sync team."
              icon={<IconSync />}
            />
            <Feature 
              title="Comprehensive Rights Management"
              description="Protect your copyrights and manage your catalog with our powerful, easy-to-use dashboard."
              icon={<IconShield />}
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-800">
          <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold">Get Started in Minutes</h2>
              </div>
              <div className="relative">
                {/* Connecting line */}
                <div className="hidden md:block absolute top-8 left-0 w-full h-0.5 bg-gray-700"></div>
                <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="text-center">
                        <div className="relative z-10 w-16 h-16 mx-auto mb-4 bg-gray-900 border-2 border-indigo-500 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-400">1</div>
                        <h3 className="text-xl font-semibold mb-2">Create Your Account</h3>
                        <p className="text-gray-400">Sign up for free and tell us about yourself. It only takes a couple of minutes.</p>
                    </div>
                     <div className="text-center">
                        <div className="relative z-10 w-16 h-16 mx-auto mb-4 bg-gray-900 border-2 border-indigo-500 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-400">2</div>
                        <h3 className="text-xl font-semibold mb-2">Register Your Songs</h3>
                        <p className="text-gray-400">Easily add your entire catalog. Import from Spotify or add songs one-by-one.</p>
                    </div>
                     <div className="text-center">
                        <div className="relative z-10 w-16 h-16 mx-auto mb-4 bg-gray-900 border-2 border-indigo-500 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-400">3</div>
                        <h3 className="text-xl font-semibold mb-2">We Collect Your Royalties</h3>
                        <p className="text-gray-400">Our global network gets to work, tracking and collecting all the publishing revenue you're owed.</p>
                    </div>
                </div>
              </div>
          </div>
      </section>
      
      {/* Testimonial Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 rounded-lg text-center shadow-lg">
                <blockquote className="text-xl md:text-2xl font-medium text-white italic">
                    “Working with SMP has been a game changer. Their platform is intuitive, and their team has helped me secure sync placements I never thought possible. My publishing income has doubled since I joined.”
                </blockquote>
                <cite className="block mt-6 text-indigo-200 not-italic">
                    - Alex Rivera, Artist & Songwriter
                </cite>
            </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-gray-800">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Take Control of Your Music?</h2>
          <p className="text-gray-400 mt-2 max-w-xl mx-auto">Join thousands of creators who trust Sap Media Publishing to manage their careers.</p>
          <div className="mt-8">
            <Link to="/register">
              <Button size="md" className="bg-indigo-600 hover:bg-indigo-500 text-base font-bold py-3 px-8 transform hover:scale-105 transition-transform">
                Sign Up Now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
