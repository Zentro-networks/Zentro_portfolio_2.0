import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageRenderer } from '@zentro/renderer';

export const HomePage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const navigate = useNavigate();
  const content = bootstrap?.homePage || { sections: [] };

  return (
    <PageRenderer
      content={content}
      data={{
        products: bootstrap?.products || [],
        projects: bootstrap?.projects || [],
        services: bootstrap?.services || [],
        technologies: bootstrap?.technologies || [],
        company: bootstrap?.settings?.company_info || {},
        onNavigate: (href) => navigate(href),
      }}
    />
  );
};
