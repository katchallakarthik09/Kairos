import React from 'react';

export const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-bg-primary pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-full border border-accent flex items-center justify-center">
                <div className="w-2 h-2 bg-accent rounded-full" />
              </div>
              <span className="font-display font-bold text-lg tracking-wide text-white">
                KAIROS
              </span>
            </div>
            <p className="text-text-secondary max-w-sm mb-6">
              A Behavioral Dialogue System for Adversarial Intellectual Mentorship. 
              Not a chatbot. An architecture for thinking.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-4">Project</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="#" className="hover:text-white transition-colors">Architecture</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Methodology</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Whitepaper</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Open Source Hub</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Ethics Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-text-secondary">
          <p>© {new Date().getFullYear()} Kairos Intelligence. All rights reserved.</p>
          <div className="mt-4 md:mt-0 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Systems fully operational (Local inference)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
