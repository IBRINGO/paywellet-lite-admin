import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  showBack?: boolean;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, showBack = true }) => {
  const parent = items.length > 1 ? items[items.length - 2] : null;

  return (
    <div className="flex items-center gap-2 mb-4">
      {showBack && parent?.path && (
        <Link to={parent.path} className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 mr-2">
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Link>
      )}
      <nav className="flex items-center text-sm text-gray-500" aria-label="Breadcrumb">
        {items.map((item, index) => (
          <React.Fragment key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight className="w-4 h-4 mx-1" />}
            {item.path && index < items.length - 1 ? (
              <Link to={item.path} className="hover:text-primary-700">
                {item.label}
              </Link>
            ) : (
              <span className={index === items.length - 1 ? 'text-gray-900 font-medium' : ''}>
                {item.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
};
