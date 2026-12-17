const rules = [
  ['CMS', 'WordPress', /\/wp-(?:content|includes)\/|name=["']generator["'][^>]+wordpress/i, 'WordPress asset path or generator tag'],
  ['CMS', 'Webflow', /\bdata-wf-(?:site|page)=|\.website-files\.com\//i, 'Webflow page attribute or asset host'],
  ['CMS', 'Wix', /static\.wixstatic\.com\/|wix-thunderbolt/i, 'Wix asset or renderer marker'],
  ['CMS', 'Squarespace', /static\d*\.squarespace\.com\/|\bstatic\.squarespace-cdn\.com\//i, 'Squarespace asset host'],
  ['CMS', 'Drupal', /drupalSettings|\/core\/misc\/drupal\.js/i, 'Drupal settings or script'],
  ['CMS', 'Ghost', /name=["']generator["'][^>]+Ghost|cdn\.ghost\.io\//i, 'Ghost generator or asset host'],
  ['CMS', 'Joomla', /name=["']generator["'][^>]+Joomla|\/media\/system\/js\/core\.min\.js/i, 'Joomla generator or core asset'],
  ['CMS', 'Framer', /\bdata-framer-name=|framerusercontent\.com\//i, 'Framer markup or asset host'],
  ['Commerce', 'Shopify', /\bShopify\.(?:shop|routes|theme)\b|cdn\.shopify\.com\/s\//i, 'Shopify storefront marker or CDN asset'],
  ['Commerce', 'WooCommerce', /\/plugins\/woocommerce\/|\bwoocommerce-(?:page|cart|checkout)\b/i, 'WooCommerce plugin asset or page class'],
  ['Commerce', 'BigCommerce', /cdn\d*\.bigcommerce\.com\/s-|\bdata-stencil-/i, 'BigCommerce CDN or Stencil markup'],
  ['Commerce', 'Magento', /Magento_[A-Za-z]+\/|\bdata-mage-init=/i, 'Magento module asset or component attribute'],
  ['Commerce', 'PrestaShop', /\bprestashop\.urls\b|name=["']generator["'][^>]+PrestaShop/i, 'PrestaShop storefront configuration or generator'],
  ['Framework', 'Astro', /<astro-island\b|\bdata-astro-cid-|\/(?:_astro)\//i, 'Astro island, scoped CSS attribute, or build asset'],
  ['Framework', 'Next.js', /\/_next\/(?:static|image)\b|\bid=["']__NEXT_DATA__["']|self\.__next_f\.push/i, 'Next.js build asset or hydration marker'],
  ['Framework', 'Nuxt', /\/_nuxt\/|\bid=["']__NUXT_DATA__["']|window\.__NUXT__\b/i, 'Nuxt build asset or hydration marker'],
  ['Framework', 'SvelteKit', /\/_app\/immutable\/|\bdata-sveltekit-(?:preload-data|preload-code)\b/i, 'SvelteKit build asset or preload attribute'],
  ['Framework', 'Angular', /\bng-version=|\b_nghost-[\w-]+=/i, 'Angular runtime or component attribute'],
  ['Framework', 'Gatsby', /\bid=["']___gatsby["']|\/page-data\/app-data\.json/i, 'Gatsby root or page data path'],
  ['Framework', 'Remix', /window\.__remixContext\b|window\.__remixManifest\b/i, 'Remix hydration context or manifest'],
  ['Framework', 'React Router', /window\.__reactRouterContext\b/i, 'React Router framework hydration context'],
  ['Framework', 'Hugo', /name=["']generator["'][^>]+Hugo/i, 'Hugo generator tag'],
  ['Framework', 'Jekyll', /name=["']generator["'][^>]+Jekyll/i, 'Jekyll generator tag'],
  ['Library', 'React', /\bdata-reactroot\b|\breact-dom(?:\.production)?(?:\.min)?\.js\b/i, 'React root marker or React DOM script'],
  ['Library', 'Vue', /\bdata-v-app\b|\bvue(?:\.runtime)?(?:\.global)?(?:\.prod)?\.js\b/i, 'Vue mount marker or Vue script'],
  ['Builder', 'Elementor', /\/plugins\/elementor(?:-pro)?\/|\bdata-elementor-(?:id|type)=/i, 'Elementor assets or document attributes'],
  ['Builder', 'Divi', /\/themes\/Divi\/|\bet_pb_section\b/i, 'Divi theme asset or layout class'],
  ['Builder', 'WPBakery', /\/plugins\/js_composer\/|\bwpb_wrapper\b/i, 'WPBakery asset or layout class'],
  ['Builder', 'Bricks', /\/themes\/bricks\/|\bbrxe-section\b/i, 'Bricks theme asset or layout class'],
];

export function detect(html, headers = new Headers()) {
  const findings = [];
  const add = (category, name, evidence) => findings.push({ category, name, evidence });
  for (const [category, name, pattern, evidence] of rules) {
    if (pattern.test(html)) add(category, name, evidence);
  }
  const { themes, plugins } = Object.fromEntries(['themes', 'plugins'].map(kind => [
    kind, [...new Set([...html.matchAll(new RegExp('/wp-content/' + kind + '/([a-z0-9_-]{1,90})/', 'gi'))]
      .map(match => match[1].toLowerCase()))].slice(0, 25),
  ]));
  for (const slug of themes) add('Theme asset', slug, 'Public WordPress theme path');
  for (const slug of plugins) add('Plugin asset', slug, 'Public WordPress plugin path');
  if (headers.has('cf-ray') || /cloudflare/i.test(headers.get('server') || '')) add('Network', 'Cloudflare', 'Cloudflare response header');
  if (headers.has('x-vercel-id')) add('Network', 'Vercel', 'Vercel response header');
  if (headers.has('x-nf-request-id')) add('Network', 'Netlify', 'Netlify response header');
  if (/cloudfront/i.test(headers.get('via') || '')) add('Network', 'Amazon CloudFront', 'CloudFront Via header');
  return findings;
}
