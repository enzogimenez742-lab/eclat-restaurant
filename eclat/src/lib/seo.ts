const BASE_TITLE = 'ÉCLAT';

/** Actualiza el título y la descripción de la página para SEO y compartir. */
export function setPageMeta(title: string | null, description?: string): void {
  document.title = title ? `${title} · ${BASE_TITLE}` : `${BASE_TITLE} · Alta cocina contemporánea`;
  if (description) {
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.name = 'description';
      document.head.appendChild(tag);
    }
    tag.content = description;

    let og = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (!og) {
      og = document.createElement('meta');
      og.setAttribute('property', 'og:description');
      document.head.appendChild(og);
    }
    og.content = description;
  }
}

/** Datos estructurados (JSON-LD) para que buscadores reconozcan el restaurante. */
export function setRestaurantSchema(data: {
  name: string;
  address: string;
  telephone: string;
  url: string;
}): void {
  const id = 'restaurant-schema';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: data.name,
    address: data.address,
    telephone: data.telephone,
    url: data.url,
    servesCuisine: 'Contemporánea',
    priceRange: '$$$',
    acceptsReservations: 'True',
  });
}
