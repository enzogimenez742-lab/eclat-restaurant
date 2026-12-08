import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { DEMO_REVIEWS } from '@/data/seed';
import { formatPrice } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { DishVisual } from '@/components/ui/DishVisual';
import { EmptyState } from '@/components/ui/Feedback';
import { LocationMap } from '@/components/map/LocationMap';
import { clsx } from '@/lib/cn';
import { useState, type ReactNode } from 'react';

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={clsx(
        'transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}

function HeroPhoto() {
  const sources = ['/images/hero.jpg', 'https://loremflickr.com/1600/1000/restaurant,fine-dining?lock=11', 'https://picsum.photos/seed/eclat-hero/1600/1000'];
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  if (attempt >= sources.length) return null;
  return (
    <img
      key={sources[attempt]}
      src={sources[attempt]}
      alt=""
      aria-hidden
      width={1600}
      height={1000}
      decoding="async"
      fetchPriority="high"
      onLoad={() => setLoaded(true)}
      onError={() => { setLoaded(false); setAttempt((a) => a + 1); }}
      className={clsx('absolute inset-0 h-full w-full animate-kenburns object-cover mix-blend-luminosity transition-opacity duration-1000', loaded ? 'opacity-40' : 'opacity-0')}
    />
  );
}

function Hero() {
  const settings = useAppStore((s) => s.settings);
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-carbon-950 text-ivory-100">
      {/* Fondo: degradado + fotografía de ambiente (demostración). Para usar la propia: /public/images/hero.jpg */}
      <div className="absolute inset-0 animate-kenburns bg-[radial-gradient(ellipse_at_30%_20%,#7b4a2c_0%,#2b1a10_40%,#0e0d0c_85%)]" />
      <HeroPhoto />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(255,226,170,0.22),transparent_40%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/40 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-6 pb-24 pt-40 md:pb-32">
        <p className="eyebrow animate-fade-in text-gold-300">Alta cocina contemporánea</p>
        <h1 className="mt-6 animate-fade-up font-serif text-6xl leading-[0.95] md:text-8xl lg:text-9xl">
          ÉCLAT
        </h1>
        <p className="mt-8 max-w-xl animate-fade-up font-serif text-2xl italic leading-snug text-ivory-100/85 [animation-delay:200ms] md:text-3xl">
          Una cocina de precisión que nace del producto y termina en la memoria.
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-4 animate-fade-up [animation-delay:400ms]">
          <Link to="/reservas">
            <Button size="lg" className="bg-gold-500 text-carbon-950 hover:bg-gold-400">
              Reservar mesa
            </Button>
          </Link>
          <Link to="/menu">
            <Button size="lg" variant="secondary" className="border-ivory-100/40 text-ivory-100 hover:border-gold-400 hover:text-gold-300">
              Ver menú
            </Button>
          </Link>
        </div>
        <p className="mt-10 text-xs uppercase tracking-[0.2em] text-ivory-100/50">{settings.address}</p>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="section grid gap-16 md:grid-cols-2 md:items-center">
      <Reveal>
        <p className="eyebrow">Bienvenidos</p>
        <h2 className="mt-5 font-serif text-5xl leading-[1.05] md:text-6xl">
          Una mesa pensada para detenerse
        </h2>
      </Reveal>
      <Reveal className="space-y-6 text-lg leading-relaxed text-carbon-700 dark:text-ivory-200/90">
        <p>
          ÉCLAT propone una cocina contemporánea construida sobre tres principios: producto de temporada, técnica
          sin ostentación y un servicio que acompaña sin interrumpir.
        </p>
        <p>
          Cada menú se reescribe con las estaciones. Lo que llega a la mesa es el resultado de semanas de pruebas,
          conversaciones con productores y una obsesión por el detalle.
        </p>
      </Reveal>
    </section>
  );
}

function FeaturedDishes() {
  const dishes = useAppStore((s) => s.dishes);
  const featured = dishes.filter((d) => d.featured && d.available).slice(0, 3);

  return (
    <section className="bg-carbon-900 py-24 text-ivory-100 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-gold-300">Platos destacados</p>
            <h2 className="mt-4 font-serif text-5xl md:text-6xl">Lo que más nos define</h2>
          </div>
          <Link to="/menu" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-gold-300 hover:text-gold-400">
            Menú completo <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Reveal>

        {featured.length === 0 ? (
          <EmptyState title="Próximamente nuevos platos" description="Estamos preparando la carta de temporada." />
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            {featured.map((dish, i) => (
              <Reveal key={dish.id} className={clsx(i === 1 && 'md:translate-y-12')}>
                <Link to="/menu" className="group block">
                  <DishVisual
                    dish={dish}
                    className="aspect-[4/5] rounded-3xl shadow-depth transition duration-700 group-hover:-translate-y-2 group-hover:shadow-glow"
                  />
                  <div className="mt-6 flex items-start justify-between gap-4">
                    <h3 className="font-serif text-2xl leading-tight">{dish.name}</h3>
                    <span className="shrink-0 text-sm text-gold-300">{formatPrice(dish.price)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-ivory-100/65">{dish.description}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Philosophy() {
  const pillars = [
    { title: 'Origen', text: 'Trabajamos con productores de la región y del litoral. Cada ingrediente tiene nombre y procedencia.' },
    { title: 'Técnica', text: 'Fermentación, maduración y cocción controlada. La precisión está en lo que no se ve.' },
    { title: 'Pausa', text: 'Menús que respetan el ritmo de la conversación. Ningún plato compite con la mesa.' },
  ];
  return (
    <section className="section">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Historia y filosofía</p>
        <h2 className="mt-5 font-serif text-5xl leading-tight md:text-6xl">
          Nacimos de una cocina que quería ser más honesta
        </h2>
        <p className="mt-8 text-lg leading-relaxed text-carbon-700 dark:text-ivory-200/90">
          ÉCLAT surgió en una pequeña cocina con una mesa para doce. Su fundador buscaba recuperar sabores de la infancia
          con herramientas contemporáneas. Hoy seguimos esa misma búsqueda, con una brigada más grande y el mismo
          cuidado por cada decisión.
        </p>
      </Reveal>
      <div className="mt-20 grid gap-6 md:grid-cols-3">
        {pillars.map((p, i) => (
          <Reveal key={p.title} className="glass rounded-3xl p-10 transition duration-500 hover:-translate-y-1 hover:shadow-depth" >
            <p className="font-serif text-6xl italic text-gold-500/60">0{i + 1}</p>
            <h3 className="mt-4 font-serif text-3xl">{p.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-carbon-600 dark:text-ivory-300/80">{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Reviews() {
  return (
    <section className="border-y border-carbon-900/10 bg-ivory-200/40 py-24 dark:border-ivory-100/10 dark:bg-carbon-900/50">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="mb-14 text-center">
          <p className="eyebrow">Opiniones</p>
          <h2 className="mt-4 font-serif text-5xl">Lo que dicen nuestros comensales</h2>
        </Reveal>
        {DEMO_REVIEWS.length === 0 ? (
          <EmptyState title="Todavía no hay opiniones" description="Sé la primera persona en contarnos su experiencia." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {DEMO_REVIEWS.map((r) => (
              <Reveal key={r.id} className="glass flex flex-col gap-4 rounded-3xl p-7">
                <div className="flex gap-1" aria-label={`Calificación ${r.rating} de 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={clsx('h-4 w-4', i < r.rating ? 'fill-gold-500 text-gold-500' : 'text-carbon-300')} aria-hidden />
                  ))}
                </div>
                <p className="flex-1 font-serif text-lg italic leading-snug">“{r.text}”</p>
                <p className="text-xs uppercase tracking-[0.18em] text-carbon-500 dark:text-ivory-300/70">{r.name}</p>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ReserveCTA() {
  return (
    <section className="section">
      <Reveal className="relative overflow-hidden rounded-[2.5rem] bg-carbon-950 px-8 py-20 text-center text-ivory-100 shadow-depth md:px-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,169,97,0.25),transparent_60%)]" />
        <div className="relative">
          <p className="eyebrow text-gold-300">Reservas</p>
          <h2 className="mt-5 font-serif text-5xl md:text-6xl">Tu mesa te espera</h2>
          <p className="mx-auto mt-6 max-w-lg text-ivory-100/70">
            Elegí fecha, horario y cantidad de personas. Confirmamos al instante y podés modificar o cancelar tu reserva
            cuando quieras.
          </p>
          <div className="mt-10">
            <Link to="/reservas">
              <Button size="lg" className="bg-gold-500 text-carbon-950 hover:bg-gold-400">
                Reservar ahora
              </Button>
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Location() {
  return (
    <section className="section pt-0">
      <Reveal>
        <LocationMap />
      </Reveal>
    </section>
  );
}

export function HomePage() {
  usePageMeta(null, 'ÉCLAT, alta cocina contemporánea. Menú de temporada, platos destacados y reservas online.');
  return (
    <>
      <Hero />
      <Intro />
      <FeaturedDishes />
      <Philosophy />
      <Reviews />
      <ReserveCTA />
      <Location />
    </>
  );
}
