import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface LoadingScreenProps {
  schoolName?: string;
  logoUrl?: string;
  primaryColor?: string;
}

export const LoadingScreen = ({ schoolName = 'SchoolConnect', logoUrl, primaryColor = '#2563eb' }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="text-center space-y-8 px-4 animate-fade-in">
        <div className="flex justify-center">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={schoolName}
              className="h-24 w-24 object-contain animate-bounce-slow"
            />
          ) : (
            <div
              className="h-24 w-24 rounded-2xl flex items-center justify-center shadow-2xl animate-bounce-slow"
              style={{ backgroundColor: primaryColor }}
            >
              <GraduationCap className="h-14 w-14 text-white" strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            {schoolName}
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Connecting Schools, Students & Parents
          </p>
        </div>

        <div className="w-64 mx-auto space-y-2">
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${progress}%`,
                backgroundColor: primaryColor,
              }}
            />
          </div>
          <p className="text-xs text-slate-400 font-medium">
            Loading your dashboard...
          </p>
        </div>
      </div>
    </div>
  );
};
