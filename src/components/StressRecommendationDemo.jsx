import React from 'react';
import StressRecommendation from './StressRecommendation';

// Demo sayfası - API response'unu test etmek için
const StressRecommendationDemo = () => {
  // Verdiğiniz örnek API response
  const sampleStressData = {
    stress_score: 56,
    stress_level: "Medium",
    recommendation: `Stres Raporu 

1. Stres Özeti 
Mevcut duruma baktığımızda, stres seviyenizin orta düzeyde olduğunu görmekteyiz. Normalleştirilmiş stres skorunuz 6 olarak ölçülmüş, bu da günlük yaşamınızdaki zorluklar karşısında bir miktar baskı hissettiğinizi gösteriyor. Ruh haliniz genel olarak olumlu olsa da, stres algınız oldukça yüksek seviyede seyrediyor. Fiziksel olarak kalp atış hızınız biraz yüksek ve yorgunluk hissiniz orta düzeyde. Uyku süreniz 6.5 saat civarında ve uyku kaliteniz orta düzeyde, bu da iyileştirme için fırsat olduğunu işaret ediyor.

2. Önemli Gözlemler
- Stres algınız 5 üzerinden 5 ile oldukça yüksek olmasına rağmen, ruh haliniz 4 seviyesinde, bu da stresle başa çıkma becerilerinizin olumlu olduğunu gösteriyor.
- Fiziksel yorgunluğunuz ve kalp atış hızınızdaki yükselme, bedeninizin strese ve günlük aktivitelerinizin etkisine verdiği yanıtlar olabilir.
- Uyku miktarınız biraz az ve kalitesi orta düzeyde; bu durum stresle başa çıkmanızı zorlaştırabilir ve genel iyilik halinizi etkileyebilir.

3. Kişisel Öneriler
- Günlük uyku sürenizi mümkün olduğunca 7-8 saate çıkarmaya çalışın. Uykunuzun kalitesini artırmak için yatmadan önce ekran kullanımını azaltabilir ve rahatlatıcı aktivitelere yönelerek uyku rutini oluşturabilirsiniz.
- Fiziksel aktiviteyi artırmak, stresle başa çıkmada ve yorgunluğun azaltılmasında faydalı olabilir. Hafif yürüyüşler veya yoga gibi egzersizler gününüze eklemek olumlu etkiler sağlar.
- Caffeine alımınızı gün içinde dengeli tutmaya devam edin; özellikle öğleden sonra kafein tüketimini sınırlamak uyku kalitesine katkı sağlayabilir.
- Gün içinde kısa molalar verip derin nefes egzersizleri yaparak kalp atış hızınızı dengeleyebilir ve zihinsel rahatlama sağlayabilirsiniz.
- Ekran başında geçirdiğiniz süreyi mümkün olduğunca düzenleyip, dijital detoks yapacağınız zaman dilimleri belirlemek, hem göz sağlığınızı hem de zihinsel sağlığınızı destekler.

Unutmayın, her küçük adım genel iyiliğiniz için büyük fark yaratabilir. Kendinize karşı nazik olun ve ihtiyaç duyduğunuzda dinlenmeyi ihmal etmeyin.`
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Stres Önerisi Demo
          </h1>
          <p className="text-gray-600">
            API'den gelen örnek response'un nasıl görüneceğini test edebilirsiniz.
          </p>
        </div>
        
        <StressRecommendation stressData={sampleStressData} />
      </div>
    </div>
  );
};

export default StressRecommendationDemo;