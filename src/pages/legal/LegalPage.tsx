import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ShieldAlert } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// Import markdown files as raw strings
import termsOfService from '@/content/legal/TERMS_OF_SERVICE.md?raw';
import privacyPolicy from '@/content/legal/PRIVACY_POLICY.md?raw';
import communityGuidelines from '@/content/legal/COMMUNITY_GUIDELINES.md?raw';
import cookiePolicy from '@/content/legal/COOKIE_POLICY.md?raw';
import safetyGuidelines from '@/content/legal/SAFETY_GUIDELINES.md?raw';

interface PolicyData {
  title: string;
  version: string;
  content: string;
}

const policies: Record<string, PolicyData> = {
  'terms_of_service': {
    title: 'Terms of Service',
    version: '2.0',
    content: termsOfService,
  },
  'privacy_policy': {
    title: 'Privacy Policy',
    version: '2.0',
    content: privacyPolicy,
  },
  'community_guidelines': {
    title: 'Community Guidelines',
    version: '2.0',
    content: communityGuidelines,
  },
  'cookie_policy': {
    title: 'Cookie Policy',
    version: '2.0',
    content: cookiePolicy,
  },
  'safety_guidelines': {
    title: 'Safety Guidelines',
    version: '1.0',
    content: safetyGuidelines,
  },
};

const LegalPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const policy = slug ? policies[slug] : undefined;

  if (!policy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">Policy Not Found</h1>
        <p className="text-gray-600">The legal document you are looking for does not exist.</p>
        <Link to="/" className="text-trust-green font-bold hover:underline flex items-center">
          <ChevronLeft size={20} />
          Back to Home
        </Link>
      </div>
    );
  }

  const lastUpdatedMatch = policy.content.match(/Last Updated:\s*(.*)/);
  const lastUpdated = lastUpdatedMatch ? lastUpdatedMatch[1] : '';

  // Clean up the markdown: remove title, draft notice, version, and last updated lines
  const cleanContent = policy.content
    .replace(/^# .*/m, '') 
    .replace(/\*\*DRAFT - REQUIRES LEGAL REVIEW\*\*/g, '')
    .replace(/^Last Updated: .*/m, '')
    .replace(/^Version: .*/m, '')
    .trim();

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans selection:bg-trust-green/20">
      <header className="px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4 max-w-4xl mx-auto w-full">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900"
            aria-label="Go back"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight">{policy.title}</h1>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-xs font-bold text-trust-green uppercase tracking-widest">MyMatching Legal</span>
              {lastUpdated && (
                <>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="text-xs font-medium text-gray-500">Last Updated: {lastUpdated}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-4 mb-12 flex items-start gap-3 shadow-sm">
          <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="text-xs font-black text-amber-800 uppercase tracking-widest">Beta Document</h3>
            <p className="text-sm text-amber-700/80 mt-1 font-medium">This document is a draft and is currently pending final legal review for the Closed Beta phase.</p>
          </div>
        </div>

        <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:tracking-tight prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-gray-100 prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-a:text-trust-green prose-a:font-semibold hover:prose-a:text-trust-green/80 prose-strong:text-gray-900">
          <ReactMarkdown>{cleanContent}</ReactMarkdown>
        </div>
      </main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-gray-200 text-center mt-12">
        <p className="text-sm text-gray-400 font-medium">
          © {new Date().getFullYear()} MyMatching. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default LegalPage;
