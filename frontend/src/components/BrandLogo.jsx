import { Link } from 'react-router-dom';
import logoSvg from '../assets/logo.svg';

export default function BrandLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
      <img
        src={logoSvg}
        alt="SmartMart Logo"
        className={`${iconSize} rounded-xl shadow-sm transition-transform group-hover:scale-105`}
      />
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-extrabold tracking-tight text-slate-900`}>
          Smart<span className="text-emerald-600">Mart</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 mt-0.5">
            Curated Everyday Store
          </span>
        )}
      </div>
    </Link>
  );
}
