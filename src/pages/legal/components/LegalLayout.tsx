import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ShieldAlert,
  FileText,
  Shield,
  Users,
  Cookie,
  Heart,
} from "lucide-react";
import { clsx } from "clsx";

interface TOCItem {
  id: string;
  title: string;
}

interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  toc: TOCItem[];
  children: React.ReactNode;
}

const SIDEBAR_LINKS = [
  {
    path: "/legal/terms_of_service",
    label: "Terms of Service",
    icon: FileText,
  },
  { path: "/legal/privacy_policy", label: "Privacy Policy", icon: Shield },
  {
    path: "/legal/community_guidelines",
    label: "Community Guidelines",
    icon: Users,
  },
  { path: "/legal/cookie_policy", label: "Cookie Policy", icon: Cookie },
  { path: "/legal/safety_guidelines", label: "Safety Guidelines", icon: Heart },
];

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  lastUpdated,
  toc,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const handleScroll = () => {
      const headings = toc.map((item) => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 120; // Offset for sticky header

      let currentId = "";
      for (const heading of headings) {
        if (heading && heading.offsetTop <= scrollPosition) {
          currentId = heading.id;
        }
      }

      if (currentId !== activeId) {
        setActiveId(currentId);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [toc, activeId]);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-trust-green/20">
      {/* Global Header */}
      <header className="px-6 py-4 bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 transition-all">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate("/legal")}
              className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-trust-green transition-colors"
            >
              <ChevronLeft size={18} />
              Return to Legal Center
            </button>
            <div className="w-px h-4 bg-gray-200 hidden md:block"></div>
            <Link
              to="/legal"
              className="text-sm font-black tracking-tight text-gray-900 hover:text-trust-green transition-colors hidden md:block"
            >
              MyMatching Legal
            </Link>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-trust-green bg-trust-green/5 px-3 py-1.5 rounded-full border border-trust-green/10">
            Closed Beta
          </div>
        </div>
      </header>

      <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-start pt-12 pb-24 px-6 gap-16">
        {/* Left Sidebar (Desktop Navigation) */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-32">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">
            Legal Documents
          </h3>
          <nav className="space-y-1">
            {SIDEBAR_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={clsx(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-all",
                    isActive
                      ? "bg-gray-50 text-trust-green shadow-sm shadow-gray-100/50"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                  )}
                >
                  <Icon
                    size={16}
                    className={clsx(
                      isActive ? "text-trust-green" : "text-gray-400",
                    )}
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0 max-w-[760px]">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gray-900 mb-4">
              {title}
            </h1>
            <p className="text-sm font-medium text-gray-500">
              Last Updated: {lastUpdated}
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 bg-amber-50/50 border border-amber-200/50 rounded-lg mb-12">
            <ShieldAlert size={16} className="text-amber-600 shrink-0" />
            <p className="text-xs font-semibold text-amber-800">
              This document is a draft and is pending final legal review for the
              Closed Beta phase.
            </p>
          </div>

          <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:tracking-tight prose-h2:text-2xl prose-h2:mt-16 prose-h2:mb-6 prose-h2:pb-4 prose-h2:border-b prose-h2:border-gray-100 prose-h3:text-lg prose-h3:mt-8 prose-h3:mb-4 prose-p:text-gray-600 prose-p:leading-loose prose-p:text-[15px] prose-li:text-gray-600 prose-li:text-[15px] prose-li:leading-relaxed prose-a:text-trust-green prose-a:font-semibold prose-a:no-underline hover:prose-a:underline hover:prose-a:decoration-trust-green/50 prose-strong:text-gray-900 prose-strong:font-bold">
            {children}
          </div>
        </main>

        {/* Right Sidebar (Table of Contents) */}
        {toc.length > 0 && (
          <aside className="hidden xl:block w-56 shrink-0 sticky top-32">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">
              On This Page
            </h3>
            <nav className="space-y-3 border-l-2 border-gray-100 pl-4">
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => scrollTo(e, item.id)}
                  className={clsx(
                    "block text-xs font-bold leading-relaxed transition-colors",
                    activeId === item.id
                      ? "text-trust-green"
                      : "text-gray-500 hover:text-gray-900",
                  )}
                >
                  {item.title}
                </a>
              ))}
            </nav>
          </aside>
        )}
      </div>
    </div>
  );
};
