import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-white">
      <header className="px-12 py-8 bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">{policy.title}</h1>
            <p className="text-trust-blue mt-1 font-bold text-xs uppercase tracking-widest opacity-60">
              Version {policy.version} • Draft - Requires Legal Review
            </p>
          </div>
          <Link to="/" className="text-trust-blue hover:text-trust-green transition-colors">
            <ChevronLeft size={32} />
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-12 py-12">
        <div className="prose prose-trust max-w-none">
          {/* Simple markdown-to-html rendering for now */}
          <div className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed space-y-4">
            {policy.content}
          </div>
        </div>
      </main>

      <footer className="max-w-4xl mx-auto px-12 py-12 border-t border-gray-100 text-center">
        <p className="text-sm text-gray-400">
          © 2026 MyMatching. All rights reserved. 
          This document is a draft and is subject to change.
        </p>
      </footer>
    </div>
  );
};

export default LegalPage;
