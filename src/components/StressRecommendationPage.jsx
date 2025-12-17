import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from './Layout';
import StressRecommendation from './StressRecommendation';

const StressRecommendationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [stressData, setStressData] = useState(null);

  useEffect(() => {
    // TEMPORARY: Skip auth check for development
    // if (!isLoading && !isAuthenticated) {
    //   navigate('/signin', { replace: true });
    //   return;
    // }

    // Sadece URL state'inden stres verilerini al (1 seferlik)
    const data = location.state?.stressData;
    
    console.log('StressRecommendationPage: location.state =', location.state);
    console.log('StressRecommendationPage: Received data:', data); // Debug
    
    if (data) {
      setStressData(data);
      console.log('StressRecommendationPage: Data set successfully, data =', data); // Debug
    } else {
      console.log('StressRecommendationPage: No data, redirecting to dashboard'); // Debug
      // TEMPORARY: Don't redirect for now, let's see what happens
      // navigate('/dashboard', { replace: true });
    }
  }, [location.state, navigate]);

  // TEMPORARY: Skip auth loading check for development
  // if (isLoading) {
  //   return (
  //     <div className="min-h-screen calming-gradient flex items-center justify-center">
  //       <div className="text-center space-y-4">
  //         <div className="calm-spinner h-12 w-12 mx-auto"></div>
  //         <p className="text-slate-600 gentle-pulse">Önerileriniz hazırlanıyor...</p>
  //       </div>
  //     </div>
  //   );
  // }

  // if (!isAuthenticated) {
  //   return null;
  // }

  return (
    <Layout title="Stres Analiz Raporu - saloMind">
      <div className="min-h-screen calming-gradient py-8">
        <div className="container mx-auto px-4">
          {/* Geri Dönüş Butonu */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors duration-200"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span>Dashboard'a Dön</span>
            </button>
          </div>

          {/* Stres Önerisi Komponenti */}
          <StressRecommendation stressData={stressData} />



          {/* Motivasyon Mesajı */}
          <div className="max-w-4xl mx-auto mt-8 text-center">
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 soft-shadow">
              <p className="text-slate-700 leading-relaxed">
                🌱 <strong>Unutmayın:</strong> Bu analiz, kendinizi daha iyi anlamanız için bir araçtır. 
                Her gün küçük adımlar atmak, uzun vadede büyük değişimler yaratır. 
                Kendinize karşı sabırlı ve nazik olun.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StressRecommendationPage;