import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  type?: string;
  image?: string;
}

const SEO: React.FC<SEOProps> = ({
  title = 'Play Chess Online Free | Win Real Money | ChessMaster',
  description = 'Play chess online for free against AI or friends. Earn points with every victory and convert them to real money. Join 10,000+ players!',
  canonical = 'https://chessmasterss.vercel.app/',
  type = 'website',
  image = 'https://chessmasterss.vercel.app/og-image.png'
}) => {
  const fullTitle = title.includes('ChessMaster') ? title : `${title} | ChessMaster`;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
};

export default SEO;
