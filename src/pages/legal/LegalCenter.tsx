import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  FileText,
  Shield,
  Users,
  Cookie,
  Heart,
  ArrowRight,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function LegalCenter() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const cards = [
    {
      title: "Terms of Service",
      desc: "Rules and expectations for using the MyMatching platform.",
      icon: FileText,
      path: "/legal/terms_of_service",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "Privacy Policy",
      desc: "How we collect, use, and protect your personal data and location.",
      icon: Shield,
      path: "/legal/privacy_policy",
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      title: "Community Guidelines",
      desc: "Our standards for respectful, accountable, and safe behavior.",
      icon: Users,
      path: "/legal/community_guidelines",
      color: "bg-purple-50 text-purple-600 border-purple-100",
    },
    {
      title: "Safety Guidelines",
      desc: "Best practices for staying safe during real-world activities.",
      icon: Heart,
      path: "/legal/safety_guidelines",
      color: "bg-rose-50 text-rose-600 border-rose-100",
    },
    {
      title: "Cookie Policy",
      desc: "Information about how we use essential cookies on our platform.",
      icon: Cookie,
      path: "/legal/cookie_policy",
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-trust-green/20">
      <header className="px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                if (user) {
                  navigate("/");
                } else {
                  navigate("/auth/login");
                }
              }}
              className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-trust-green transition-colors"
            >
              <ChevronLeft size={18} />
              {user ? "Return to App" : "Return to Login"}
            </button>
            <div className="w-px h-4 bg-gray-200 hidden md:block"></div>
            <Link
              to="/legal"
              className="text-sm font-black tracking-tight text-gray-900 hidden md:block"
            >
              MyMatching Legal
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gray-900">
            Legal Center
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Everything you need to know about our policies, guidelines, and how
            we protect your trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                className="group bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl hover:shadow-gray-200/50 hover:border-gray-300 transition-all duration-300 flex flex-col h-full"
              >
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${card.color}`}
                >
                  <Icon size={24} strokeWidth={2.5} />
                </div>
                <h2 className="text-xl font-black tracking-tight text-gray-900 mb-2 group-hover:text-trust-green transition-colors">
                  {card.title}
                </h2>
                <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">
                  {card.desc}
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-trust-green mt-auto">
                  Read Document
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-gray-200 text-center">
        <p className="text-sm text-gray-400 font-medium">
          © {new Date().getFullYear()} MyMatching. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
