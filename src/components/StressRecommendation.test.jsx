import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StressRecommendation from './StressRecommendation';

// Mock data örneği
const mockStressData = {
  stress_score: 56,
  stress_level: "Medium",
  recommendation: `Stres Raporu 

1. Stres Özeti 
Mevcut duruma baktığımızda, stres seviyenizin orta düzeyde olduğunu görmekteyiz. Normalleştirilmiş stres skorunuz 6 olarak ölçülmüş, bu da günlük yaşamınızdaki zorluklar karşısında bir miktar baskı hissettiğinizi gösteriyor.

2. Önemli Gözlemler
- Stres algınız 5 üzerinden 5 ile oldukça yüksek olmasına rağmen, ruh haliniz 4 seviyesinde
- Fiziksel yorgunluğunuz ve kalp atış hızınızdaki yükselme, bedeninizin strese verdiği yanıt
- Uyku miktarınız biraz az ve kalitesi orta düzeyde

3. Kişisel Öneriler
- Günlük uyku sürenizi mümkün olduğunca 7-8 saate çıkarmaya çalışın
- Fiziksel aktiviteyi artırmak, stresle başa çıkmada faydalı olabilir
- Caffeine alımınızı gün içinde dengeli tutmaya devam edin`
};

describe('StressRecommendation', () => {
  test('renders stress recommendation with correct data', () => {
    render(<StressRecommendation stressData={mockStressData} />);
    
    // Başlık kontrolü
    expect(screen.getByText('Stres Analiz Raporu')).toBeInTheDocument();
    
    // Stres skoru kontrolü
    expect(screen.getByText('56')).toBeInTheDocument();
    expect(screen.getByText('Medium Seviye Stres')).toBeInTheDocument();
    
    // İçerik kontrolü
    expect(screen.getByText(/Stres Özeti/)).toBeInTheDocument();
    expect(screen.getByText(/Önemli Gözlemler/)).toBeInTheDocument();
    expect(screen.getByText(/Kişisel Öneriler/)).toBeInTheDocument();
  });

  test('renders nothing when no data provided', () => {
    const { container } = render(<StressRecommendation stressData={null} />);
    expect(container.firstChild).toBeNull();
  });

  test('handles different stress levels correctly', () => {
    const lowStressData = { ...mockStressData, stress_level: 'Low' };
    const { rerender } = render(<StressRecommendation stressData={lowStressData} />);
    
    expect(screen.getByText('Low Seviye Stres')).toBeInTheDocument();
    
    const highStressData = { ...mockStressData, stress_level: 'High' };
    rerender(<StressRecommendation stressData={highStressData} />);
    
    expect(screen.getByText('High Seviye Stres')).toBeInTheDocument();
  });

  test('displays important note at the bottom', () => {
    render(<StressRecommendation stressData={mockStressData} />);
    
    expect(screen.getByText('Önemli Not:')).toBeInTheDocument();
    expect(screen.getByText(/Bu rapor kişisel gelişim amaçlıdır/)).toBeInTheDocument();
  });
});