import React, { useEffect, useState } from 'react';

// Declaration for window.katex
declare global {
  interface Window {
    katex: any;
  }
}

interface LatexTextProps {
  children: React.ReactNode;
  block?: boolean;
}

const LatexText: React.FC<LatexTextProps> = ({ children, block = false }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check if Katex is already loaded on window
    if (window.katex) { 
      setIsLoaded(true); 
      return; 
    }

    // Polling for Katex loaded via index.html scripts
    const i = setInterval(() => { 
      if (window.katex) { 
        setIsLoaded(true); 
        clearInterval(i); 
      } 
    }, 100);
    
    return () => clearInterval(i);
  }, []);

  const renderContent = () => {
    if (!children) return null;
    const text = String(children);
    if (!isLoaded || !window.katex) return <span className="opacity-70">{text}</span>;
    
    const regex = /(\$\$[\s\S]+?\$\$|\$[^\$]+?\$)/g;
    const parts = text.split(regex);
    
    return (
      <span>{parts.map((part, index) => {
          if (part.startsWith('$$')) {
            return <span key={index} dangerouslySetInnerHTML={{ __html: window.katex.renderToString(part.slice(2, -2), { displayMode: true, throwOnError: false }) }} />;
          }
          if (part.startsWith('$')) {
            return <span key={index} dangerouslySetInnerHTML={{ __html: window.katex.renderToString(part.slice(1, -1), { displayMode: false, throwOnError: false }) }} />;
          }
          return <span key={index}>{part}</span>;
      })}</span>
    );
  };

  return <div className={block ? "block my-2" : "inline"}>{renderContent()}</div>;
};

export default LatexText;
