import {
  BellAlertIcon,
  ChartBarIcon,
  DocumentCheckIcon,
  HeartIcon,
  LightBulbIcon,
  SparklesIcon,
  SignalIcon,
} from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'
import './App.css'

const howItWorksSteps = [
  {
    title: 'Günlük sinyalleri kaydet',
    description:
      'Ruh halini, kalp atışını ve uyku süresini girerek saloMind’e günün ritmini anlat.',
    icon: DocumentCheckIcon,
  },
  {
    title: 'Stres örüntülerini değerlendir',
    description:
      'Biyometrik ve davranışsal veriler dengelenerek Düşük / Orta / Yüksek stres seviyeleri güvenle sunulur.',
    icon: SignalIcon,
  },
  {
    title: 'Sakinleştirici rehberlik al',
    description:
      'Hazır oluşuna göre nefes egzersizleri ve nazik hatırlatmalar önerilir.',
    icon: SparklesIcon,
  },
]

const features = [
  {
    title: 'Stres seviyesi tespiti',
    description: 'Düşük, Orta veya Yüksek durumları netleştirir ve mola zamanını gösterir.',
    icon: HeartIcon,
  },
  {
    title: 'Zihinsel sağlık görselleştirmeleri',
    description: 'Kalp atışı, ruh hali ve uyku verilerinden güvenilir trendler çıkar.',
    icon: ChartBarIcon,
  },
  {
    title: 'Kişiselleştirilmiş rahatlama rehberliği',
    description: 'Nasıl hissettiğine özel nefes, esneme ve farkındalık önerileri sunulur.',
    icon: LightBulbIcon,
  },
  {
    title: 'Otomasyon destekli iç görüler',
    description: 'Akıllı iş akışları ihtiyacın olan anda yeni farkındalıklar sunar.',
    icon: BellAlertIcon,
  },
]

const benefits = [
  'Zihinsel dengeyi destekle',
  'Stres farkındalığını artır',
  'Sağlıklı günlük alışkanlıkları destekle',
  'Basit ve sezgisel deneyim sun',
]

function SectionHeading({ title, description, id }) {
  return (
    <header className="space-y-2 text-center md:text-left" id={id}>
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
        {title}
      </p>
      <p className="text-3xl font-semibold text-slate-900 sm:text-4xl">{description}</p>
    </header>
  )
}

function StepCard({ title, description, icon: Icon, step }) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_20px_45px_rgba(15,30,61,0.07)] backdrop-blur">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-saloMint/80 text-slate-900">
          {step}
        </span>
        <Icon className="h-6 w-6 text-slate-600" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600">{description}</p>
      </div>
    </article>
  )
}

function FeatureCard({ title, description, icon: Icon }) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-white/60 bg-white p-6 shadow-[0_15px_30px_rgba(15,30,61,0.06)] transition hover:-translate-y-1 hover:shadow-[0_25px_45px_rgba(15,30,61,0.15)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saloBlue/70 text-slate-900">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600">{description}</p>
    </article>
  )
}

function BenefitItem({ text }) {
  return (
    <li className="flex items-center gap-3 text-slate-700">
      <span className="inline-flex h-2 w-2 rounded-full bg-saloMint" aria-hidden="true" />
      <span>{text}</span>
    </li>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-saloGray text-slate-900">
      <nav className="border-b border-white/60 bg-white/80 px-6 py-4 shadow-sm shadow-slate-900/5 backdrop-blur-md md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-lg font-semibold uppercase tracking-[0.3em] text-slate-600">
              saloMind
            </p>
            <p className="text-xs text-slate-500">Dijital sağlık</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/signin"
              className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:border-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Giriş Yap
            </Link>
            <Link
              to="/signup"
              className="rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Kayıt Ol
            </Link>
          </div>
        </div>
      </nav>

      <header className="relative overflow-hidden rounded-b-[3rem] bg-white py-16 px-6 shadow-2xl hero-wave md:px-10">
        <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-saloBlue/70 to-transparent" aria-hidden="true" />
        <div className="mx-auto max-w-5xl space-y-6"> 
          <p className="text-xl font-semibold text-slate-600 max-w-2xl">
            Akıllı Stres Seviyesi Tahmini ve Zihinsel İyi Oluş Asistanı
          </p>
          <p className="text-base text-slate-600 sm:text-lg max-w-2xl">
            saloMind günlük ruh halini, kalp atışını ve uyku düzenini analiz ederek stresini
            anlamana ve yönetmene yardımcı olur.
          </p>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-16 md:px-10">
        <section className="space-y-6">
          <SectionHeading
            title="saloMind nasıl çalışır"
            description="Basit günlük girişler, düşünceli çıkışlar"
            id="how-it-works"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {howItWorksSteps.map((step, index) => (
              <StepCard
                key={step.title}
                title={step.title}
                description={step.description}
                icon={step.icon}
                step={`0${index + 1}`}
              />
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeading
            title="Öne çıkan özellikler"
            description="Sakin ve kendinden emin tercihler için araçlar"
            id="features"
          />
          <div className="grid gap-6 md:grid-cols-2">
            {features.map((feature) => (
              <FeatureCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeading
            title="Faydalar"
            description="Her gün için sağlamlık"
            id="benefits"
          />
          <div className="rounded-3xl bg-white p-8 shadow-[0_30px_60px_rgba(15,30,61,0.08)]">
            <ul className="grid gap-4 sm:grid-cols-2">
              {benefits.map((item) => (
                <BenefitItem key={item} text={item} />
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-6 rounded-3xl bg-slate-900/95 px-6 py-10 text-white shadow-[0_25px_50px_rgba(15,30,61,0.35)]">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.4em] text-slate-300">
              Hazırsan başla
            </p>
            <h2 className="text-3xl font-semibold">Zihinsel iyi oluşunun kontrolünü ele al</h2>
            <p className="text-slate-300">
              Kişisel ve gizliliğe önem veren içgörüler seni dengede tutar ve stres eğilimlerinden
              haberdar eder.
            </p>
          </div>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-full bg-saloMint px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-saloMint/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            saloMind’i Kullan
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/60 bg-white/70 px-6 py-10 text-slate-700 md:px-10">
        <div className="mx-auto max-w-6xl space-y-3 text-center">
          <p className="text-2xl font-semibold text-slate-900">saloMind</p>
          <p>Günlük zihinsel sağlık yardımcın</p>
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} saloMind. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
