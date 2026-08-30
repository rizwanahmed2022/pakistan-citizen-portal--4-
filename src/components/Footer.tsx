import React from 'react';
import { OfficialLogo } from './OfficialLogo';
import { ShieldCheck, PhoneCall, Mail, MapPin, Building, Globe } from 'lucide-react';

export function Footer({ navigate }: { navigate: (path: string) => void }) {
  return (
    <footer className="bg-[#042413] text-emerald-100/80 border-t border-[#0b532c] text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Mission */}
          <div className="space-y-4 md:col-span-1">
            <OfficialLogo size="lg" variant="light" />
            <p className="text-xs text-emerald-200/70 leading-relaxed pt-1">
              Official public grievance redressal portal of the Government of Pakistan. Empowering citizens across all provinces to report civic issues and track municipal resolutions.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-[#013516] border border-emerald-700/60 px-2.5 py-1 rounded-md w-fit">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>PMDU Grievance Delivery Unit Active</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Citizen Services</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigate('/complaints/new')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Report a Civic Problem
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/complaints')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Public Grievance Feed
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Citizen Resolution Tracker
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/complaints/mine')}
                  className="hover:text-amber-300 transition-colors"
                >
                  My Submitted Complaints
                </button>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-emerald-400" />
              <span>Civic Authorities</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center justify-between">
                <span>Metropolitan / Municipal Corp.</span>
                <span className="text-[10px] text-emerald-400">Roads & Works</span>
              </li>
              <li className="flex items-center justify-between">
                <span>Waste Management Company (WMC)</span>
                <span className="text-[10px] text-emerald-400">Sanitation</span>
              </li>
              <li className="flex items-center justify-between">
                <span>Water & Sanitation Agency (WASA)</span>
                <span className="text-[10px] text-emerald-400">Water Supply</span>
              </li>
              <li className="flex items-center justify-between">
                <span>Electric Supply Co. (DISCOs)</span>
                <span className="text-[10px] text-emerald-400">Power Grid</span>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">
              Official Helpline & Support
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>UAN Helpline: <strong className="text-white">1334 (PMDU)</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>grievances@citizenportal.gov.pk</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Prime Minister's Office, Constitution Avenue, Islamabad</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-emerald-900/60 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-300/60">
          <div>
            © {new Date().getFullYear()} Pakistan Citizen Portal (PCP) • Government of Pakistan.
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-emerald-200 cursor-pointer">Citizen's Charter</span>
            <span>•</span>
            <span className="hover:text-emerald-200 cursor-pointer">Public Redressal SLA</span>
            <span>•</span>
            <span className="hover:text-emerald-200 cursor-pointer">Official Transparency Data</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
