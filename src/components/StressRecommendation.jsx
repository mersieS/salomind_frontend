import React from 'react';
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const StressRecommendation = ({ stressData }) => {
  if (!stressData) {
    return null;
  }

  const { stress_score, stress_level, recommendation } = stressData;

  // Stres seviyesine göre renk ve ikon belirleme
  const getStressLevelConfig = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
      case 'düşük':
        return {
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          icon: CheckCircleIcon,
          iconColor: 'text-green-500'
        };
      case 'medium':
      case 'orta':
        return {
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          icon: ExclamationTriangleIcon,
          iconColor: 'text-yellow-500'
        };
      case 'high':
      case 'yüksek':
        return {
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          icon: ExclamationTriangleIcon,
          iconColor: 'text-red-500'
        };
      default:
        return {
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          icon: InformationCircleIcon,
          iconColor: 'text-blue-500'
        };
    }
  };

  const config = getStressLevelConfig(stress_level);
  const IconComponent = config.icon;

  // Öneri metnini temiz paragraflar halinde ayırma
  const formatRecommendation = (text) => {
    if (!text) return [];
    
    // Metni temizle ve paragrafları ayır
    const paragraphs = text
      .split(/\n\s*\n/) // Çift satır sonu ile paragrafları ayır
      .map(p => p.replace(/\n/g, ' ').trim()) // Tek satır sonlarını boşlukla değiştir
      .filter(p => p.length > 0); // Boş paragrafları filtrele
    
    return paragraphs.map(paragraph => ({
      type: 'paragraph',
      text: paragraph
    }));
  };

  const sections = formatRecommendation(recommendation);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Başlık ve Stres Skoru */}
      <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-6 mb-6`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <IconComponent className={`h-8 w-8 ${config.iconColor}`} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Stres Analiz Raporu</h1>
              <p className="text-gray-600">Günlük stres değerlendirmeniz tamamlandı</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">{stress_score}</div>
            <div className={`text-sm font-medium ${config.color}`}>
              Stres Skoru
            </div>
          </div>
        </div>
        
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bgColor} ${config.color} border ${config.borderColor}`}>
          <span className={`w-2 h-2 rounded-full ${config.iconColor.replace('text-', 'bg-')} mr-2`}></span>
          {stress_level} Seviye Stres
        </div>
      </div>

      {/* Öneri İçeriği */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Değerlendirme Raporu
        </h2>
        
        <div className="prose prose-gray max-w-none">
          {sections.map((paragraph, index) => (
            <p key={index} className="text-gray-700 leading-relaxed mb-4 text-base">
              {paragraph.text}
            </p>
          ))}
        </div>
      </div>

      {/* Alt Bilgi */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <InformationCircleIcon className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Önemli Not:</p>
            <p>Bu rapor kişisel gelişim amaçlıdır. Ciddi sağlık sorunları için mutlaka bir sağlık uzmanına başvurun.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StressRecommendation;