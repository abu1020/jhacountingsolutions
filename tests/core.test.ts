import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/contact.js';
import { approvedServicesEnum } from '../src/lib/validations.ts';

test('approved services enum still guards the admin/CRM service list', () => {
  assert.equal(approvedServicesEnum.safeParse('GST services').success, true);
  assert.equal(approvedServicesEnum.safeParse('Basic Business Compliance Plan').success, true);
  assert.equal(approvedServicesEnum.safeParse('Direct Consultation Request').success, false);
  assert.equal(approvedServicesEnum.safeParse('Invented Service').success, false);
});
function response() {
  const result: { headers: Record<string, string>, statusCode?: number, body?: any, setHeader: Function, status: Function, json: Function } = { headers: {}, setHeader(key: string, value: string) { result.headers[key] = value; }, status(code: number) { result.statusCode = code; return result; }, json(body: any) { result.body = body; return result; } };
  return result;
}
test('retired enquiry endpoint accepts no submissions and points to WhatsApp', () => {
  for (const method of ['POST', 'PUT', 'PATCH']) {
    const res = response(); handler({ method, body: {} }, res);
    assert.equal(res.statusCode, 410); assert.equal(res.body.success, false); assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.match(res.body.message, /WhatsApp/);
    assert.ok(!/contact form/i.test(res.body.message), 'stale contact-form wording removed');
  }
});
test('retired enquiry endpoint answers reads and rejects unsupported methods', () => {
  const read = response(); handler({ method: 'GET' }, read);
  assert.equal(read.statusCode, 200); assert.equal(read.body.retired, true);
  assert.match(read.body.message, /WhatsApp/);
  const unsupported = response(); handler({ method: 'DELETE' }, unsupported);
  assert.equal(unsupported.statusCode, 405); assert.equal(unsupported.headers.Allow, 'GET, OPTIONS');
});

test('shared theme and master typography are used by both entry pages', async () => {
  const { readFileSync } = await import('node:fs');
  const index = readFileSync('index.html', 'utf8');
  const portal = readFileSync('public/portal.html', 'utf8');
  const css = readFileSync('src/index.css', 'utf8');
  const theme = readFileSync('public/theme.css', 'utf8');
  assert.match(index, /href="\/theme\.css"/);
  assert.match(portal, /href="\/theme\.css"/);
  // Master brand typography: Manrope (headings) + Inter (body), shared tokens.
  assert.match(index, /Manrope/);
  assert.match(index, /Inter/);
  assert.match(css, /--jas-font-head/);
  assert.match(css, /--jas-font-body/);
  assert.match(theme, /--forest/);
  assert.match(theme, /--gold/);
  assert.doesNotMatch(index + css + portal, /Georgia|JetBrains|Plus Jakarta/);
});

test('company logo is the site favicon and the floating WhatsApp control opens a direct chat', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { COMPANY_CONTENT } = await import('../src/data/content.ts');
  const { WhatsAppFloatingWidget } = await import('../src/components/WhatsAppFloatingWidget.tsx');
  const { whatsappLink } = await import('../src/lib/whatsapp.ts');
  const index = readFileSync('index.html', 'utf8');
  const portal = readFileSync('public/portal.html', 'utf8');
  assert.match(index, /<link rel="icon"[^>]+href="\/favicon\.svg"/);
  assert.match(portal, /<link rel="icon"[^>]+href="\/favicon\.svg"/);
  const button = renderToStaticMarkup(React.createElement(WhatsAppFloatingWidget));
  // The floating control uses the shared helper, so it opens the same official
  // number with the same URL-encoded consultation message as every other CTA.
  const expectedHref = whatsappLink('consultation').replaceAll('&', '&amp;');
  assert.ok(button.includes(`href="${expectedHref}"`), 'floating control points at the shared wa.me link');
  assert.ok(whatsappLink('consultation').startsWith(`https://wa.me/${COMPANY_CONTENT.brand.directMobileRaw.replace(/\D/g, '')}?text=`));
  assert.match(button, /Chat on WhatsApp/);
  assert.match(button, /target="_blank"/);
  assert.match(button, /rel="noopener noreferrer"/);
  assert.match(button, /Chat directly with Jha Accounting Solutions on WhatsApp/);
  assert.match(readFileSync('src/components/WhatsAppFloatingWidget.tsx', 'utf8'), /trackClickWhatsApp\('Floating_Widget'\)/);
});

test('official contact email is consistent across business data, links and structured data', async () => {
  const { COMPANY_CONTENT, OFFICIAL_EMAIL } = await import('../src/data/content.ts');
  const { JHA_ACCOUNTING_DATA } = await import('../src/data/firmData.ts');
  const { readFileSync } = await import('node:fs');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const React = await import('react');
  const { Footer } = await import('../src/components/Footer.tsx');
  const { TestimonialsCarousel } = await import('../src/components/TestimonialsCarousel.tsx');
  const { FreeToolsSection } = await import('../src/components/FreeToolsSection.tsx');
  assert.equal(OFFICIAL_EMAIL, 'jhacountingsolutions@outlook.com');
  assert.equal(COMPANY_CONTENT.brand.primaryEmail, OFFICIAL_EMAIL);
  assert.ok(COMPANY_CONTENT.officeLocations.every(office => office.email === OFFICIAL_EMAIL));
  assert.equal(JHA_ACCOUNTING_DATA.firm.primaryEmail, OFFICIAL_EMAIL);
  assert.ok(COMPANY_CONTENT.faqs.some(faq => faq.answer.includes(OFFICIAL_EMAIL)));
  const html = readFileSync('index.html', 'utf8');
  assert.ok(html.includes(`"email": "${OFFICIAL_EMAIL}"`));
  const footer = renderToStaticMarkup(React.createElement(Footer, { onNavigate: () => {} }));
  const about = renderToStaticMarkup(React.createElement(TestimonialsCarousel));
  assert.ok(footer.includes(`mailto:${OFFICIAL_EMAIL}`));
  assert.ok(footer.includes(OFFICIAL_EMAIL));
  assert.ok(about.includes(`mailto:${OFFICIAL_EMAIL}`));
  const tools = renderToStaticMarkup(React.createElement(FreeToolsSection, {}));
  assert.ok(tools.includes(`mailto:${OFFICIAL_EMAIL}`));
});

test('retired contact address is absent from repository source and configuration', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const retiredAddress = ['rishijha', 'tuta.io'].join('@');
  const files: string[] = ['index.html', 'server.ts', 'firestore.rules', 'firebase-applet-config.json', 'firebase-blueprint.json', 'metadata.json', 'vercel.json'];
  const walk = (dir: string) => { for (const entry of readdirSync(dir, { withFileTypes: true })) { const path = join(dir, entry.name); if (entry.isDirectory()) walk(path); else if (/\.(tsx?|jsx?|html|json|md|css)$/.test(path)) files.push(path); } };
  ['src', 'public', 'api', 'docs'].forEach(walk);
  for (const file of files) assert.ok(!readFileSync(file, 'utf8').toLowerCase().includes(retiredAddress), `retired contact address in ${file}`);
});

test('the client portal is a separate deployment reached through an animated hand-off', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { CLIENT_PORTAL_URL } = await import('../src/config/portal.ts');
  const { LoginRedirectModal } = await import('../src/components/LoginRedirectModal.tsx');
  const app = readFileSync('src/App.tsx', 'utf8');

  // The portal lives on its own deployment, not inside this repo.
  assert.equal(CLIENT_PORTAL_URL, 'https://jhacountingsolution.vercel.app');
  assert.equal(readFileSync('src/config/portal.ts', 'utf8').includes('CLIENT_PORTAL_HIGHLIGHTS'), true);

  // Every portal entry point opens the guided hand-off.
  assert.match(app, /LoginRedirectModal/);
  assert.match(app, /setIsLoginRedirectOpen\(true\)/);
  for (const route of ['/client-portal', '/dashboard', '/setup']) {
    assert.ok(app.includes(`pathname === '${route}'`), `portal route missing: ${route}`);
  }

  // The hand-off is animated, cancellable and keyboard-accessible.
  const html = renderToStaticMarkup(React.createElement(LoginRedirectModal, { isOpen: true, onClose: () => {} }));
  assert.ok(html.includes(`href="${CLIENT_PORTAL_URL}"`));
  assert.match(html, /Taking you to/);
  assert.match(html, /Stay on this website/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /Open in new tab/);
  assert.match(html, /Copy portal link/);
  assert.match(html, /Pause/);
  assert.match(html, /Compliance &amp; Filing Tracker/);
  assert.doesNotMatch(html, /SSL Handshake|256-Bit Encrypted Channel/);

  // It is a real transition, not a dead end: 3s countdown then navigation.
  const modal = readFileSync('src/components/LoginRedirectModal.tsx', 'utf8');
  assert.match(modal, /const REDIRECT_SECONDS = 3/);
  assert.match(modal, /resolvePortalUrl/);
  assert.match(modal, /window\.location\.assign\(safeTargetUrl\)/);
});

test('the hand-off overlay is positioned and animated by the stylesheet', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync('src/index.css', 'utf8');
  for (const rule of [
    '.jas-portal-overlay {',
    '.jas-portal-backdrop {',
    '.jas-portal-card {',
    '.jas-portal-visual {',
    '.jas-portal-orbit {',
    '.jas-portal-highlights {',
    '.jas-portal-status {',
    '.jas-portal-progress > span',
    '.jas-portal-actions {',
    '.jas-portal-primary {'
  ]) {
    assert.ok(css.includes(rule), `missing portal rule: ${rule}`);
  }
  // Without position:fixed the card rendered inline at the foot of the page and
  // the 3-second redirect fired out of sight — the original defect.
  const overlay = /\.jas-portal-overlay \{([\s\S]*?)\}/.exec(css)?.[1] ?? '';
  assert.match(overlay, /position:\s*fixed/);
  assert.match(overlay, /z-index:/);
  assert.match(css, /@keyframes jas-portal-orbit/);
  assert.match(css, /prefers-reduced-motion:[\s\S]{0,200}jas-portal-orbit/);
});

test('GST calculator handles inclusive, exclusive and invalid amounts', async () => {
  const { calculateGst } = await import('../src/lib/gst.ts');
  const intra = calculateGst(1000, 18, false, 'intra');
  assert.equal(intra.total, 1180);
  assert.equal(intra.cgst, 90);
  assert.equal(intra.sgst, 90);
  assert.equal(intra.igst, 0);
  const inter = calculateGst(1180, 18, true, 'inter');
  assert.equal(inter.base, 1000);
  assert.equal(inter.igst, 180);
  assert.equal(inter.total, 1180);
  assert.equal(calculateGst(Infinity, 18, false, 'intra').total, 0);
  assert.equal(calculateGst(-10, 18, false, 'intra').total, 0);
});

test('both tools use the shared theme and accessible controls', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { FreeToolsSection } = await import('../src/components/FreeToolsSection.tsx');
  const calculator = renderToStaticMarkup(React.createElement(FreeToolsSection, { initialTab: 'calculator' }));
  const dates = renderToStaticMarkup(React.createElement(FreeToolsSection, { initialTab: 'dates' }));
  assert.match(calculator, /jas-free-tools/);
  assert.match(dates, /jas-free-tools/);
  assert.match(calculator, /for="gst-amount"/);
  assert.match(calculator, /role="switch"/);
  assert.match(calculator, /aria-pressed="true"/);
  assert.match(readFileSync('src/index.css', 'utf8'), /\.jas-free-tools[^\n]*font-family:var\(--jas-font/);
});

test('browser security information makes no unverified security grade claims', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { SecurityAudit } = await import('../src/components/SecurityAudit.tsx');
  const html = renderToStaticMarkup(React.createElement(SecurityAudit));
  assert.match(html, /not a security audit/);
  assert.match(html, /do not verify TLS configuration/);
  assert.doesNotMatch(html, /Grade A\+|TLS 1\.3 Active|verified safe/);
  const dashboard = readFileSync('src/pages/ClientDashboardPage.tsx', 'utf8');
  assert.doesNotMatch(dashboard, /Grade A\+|Inspect Full Audit/);
});

test('public app reuses the auth provider and separates lazy home sections', async () => {
  const { readFileSync } = await import('node:fs');
  const app = readFileSync('src/App.tsx', 'utf8');
  assert.match(app, /const \{ user: currentUser \} = useAuth\(\)/);
  assert.doesNotMatch(app, /onAuthStateChanged/);
  for (const component of ['TestimonialsCarousel', 'VirtualCfoSpotlight', 'SupportingTools', 'ContactFormAndOffices', 'SupportingResources']) {
    assert.match(app, new RegExp(`<Suspense fallback=\\{<Skeleton className="h-64 w-full" \\/>\\}><${component}\\b`));
  }
});

test('optional home sections have separate error recovery and no unsupported push promises', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { SectionErrorBoundary } = await import('../src/components/SectionErrorBoundary.tsx');
  const app = readFileSync('src/App.tsx', 'utf8');
  for (const component of ['TestimonialsCarousel', 'VirtualCfoSpotlight', 'SupportingTools', 'ContactFormAndOffices', 'SupportingResources']) {
    assert.match(app, new RegExp(`<SectionErrorBoundary><Suspense[^\\n]*<${component}\\b`));
  }
  assert.doesNotMatch(app, /PushNotificationManager/);
  assert.equal(existsSync('src/components/PushNotificationManager.tsx'), false);
  assert.match(renderToStaticMarkup(React.createElement(SectionErrorBoundary, null, 'Section content')), /Section content/);
});

test('authentication is strictly Email/Password Admin-only with no registration and external Client Portal redirect', async () => {
  const { readFileSync } = await import('node:fs');
  const firebaseLib = readFileSync('src/lib/firebase.ts', 'utf8');
  const authCtx = readFileSync('src/context/AuthContext.tsx', 'utf8');
  const adminModal = readFileSync('src/components/AdminPortalModal.tsx', 'utf8');
  const app = readFileSync('src/App.tsx', 'utf8');
  const portalHtml = readFileSync('public/portal.html', 'utf8');

  const combined = firebaseLib + authCtx + adminModal + app + portalHtml;
  assert.doesNotMatch(combined, /GoogleAuthProvider|signInWithGoogle|signInWithPopup|signInWithRedirect|createUserWithEmailAndPassword/);
  assert.match(firebaseLib, /signInWithEmailAndPassword/);
  assert.match(adminModal, /type="email"/);
  assert.match(adminModal, /autoComplete="current-password"/);
  assert.match(portalHtml, /https:\/\/jhacountingsolution\.vercel\.app/);
});

test('high-concurrency readiness: zero static Firebase on public home page, resilience helpers, and server RAM compression', async () => {
  const { readFileSync } = await import('node:fs');
  const { retryWithBackoff, getSubmitCooldownRemaining, markSubmitCompleted } = await import('../src/lib/resilience.ts');

  // 1. Public home components must NOT statically import Firebase (10,000+ visitors stay 100% static)
  const contactSection = readFileSync('src/components/ContactFormAndOffices.tsx', 'utf8');
  const whatsappCta = readFileSync('src/components/WhatsAppCta.tsx', 'utf8');
  const authCtx = readFileSync('src/context/AuthContext.tsx', 'utf8');
  assert.doesNotMatch(contactSection, /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/lib\/firebase['"]/);
  assert.doesNotMatch(whatsappCta, /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/lib\/firebase['"]/);
  assert.doesNotMatch(authCtx, /onSnapshot\s*\(|import\s*\([^)]*onSnapshot/);

  // 2. Server has Brotli/Gzip in-memory cache, /healthz, and bounded /api rate limiter
  const serverCode = readFileSync('server.ts', 'utf8');
  assert.match(serverCode, /brotliCompressSync/);
  assert.match(serverCode, /apiRateLimiter/);
  assert.match(serverCode, /\/healthz/);

  // 3. The portal is a separate deployment, so the landing page preconnects to
  //    its origin on the critical path (the hand-off then feels instant).
  const indexHtml = readFileSync('index.html', 'utf8');
  assert.match(indexHtml, /rel="preconnect"\s+href="https:\/\/jhacountingsolution\.vercel\.app"/);
  assert.match(indexHtml, /rel="dns-prefetch"\s+href="https:\/\/jhacountingsolution\.vercel\.app"/);

  // 4. Retry with backoff recovers from transient failures
  let attempts = 0;
  const recovered = await retryWithBackoff(async () => {
    attempts += 1;
    if (attempts < 2) {
      const err = new Error('transient network error') as Error & { code?: string };
      err.code = 'unavailable';
      throw err;
    }
    return 'ok';
  }, { maxAttempts: 3, baseDelayMs: 5, maxDelayMs: 20 });
  assert.equal(recovered, 'ok');
  assert.equal(attempts, 2);

  // 5. Submit cooldown enforces burst protection
  assert.equal(getSubmitCooldownRemaining('test-form', 5000), 0);
  markSubmitCompleted('test-form');
  assert.ok(getSubmitCooldownRemaining('test-form', 5000) > 0);

  // 6. The hand-off modal is code-split: a public visitor never downloads it
  //    until they actually open the portal.
  const app = readFileSync('src/App.tsx', 'utf8');
  assert.match(app, /const LoginRedirectModal = lazy\(\(\) =>/);
  assert.match(app, /import\('\.\/components\/LoginRedirectModal'\)/);
});

test('service section renders master icon cards with preserved WhatsApp actions', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { ServicesSection } = await import('../src/components/ServicesSection.tsx');
  const { SERVICE_GROUPS } = await import('../src/data/services.ts');
  const html = renderToStaticMarkup(React.createElement(ServicesSection, {}));
  assert.equal(SERVICE_GROUPS.length, 4);
  for (const group of SERVICE_GROUPS) {
    assert.ok(html.includes(group.title), group.title);
  }
  // Each of the four cards and the closing inquiry CTA open WhatsApp.
  assert.equal((html.match(/https:\/\/wa\.me\/918882860226\?text=/g) || []).length, 5);
  assert.match(html, /Discuss your requirements/);
});

test('admin workspace keeps demo explicit and portal copy errors visible', async () => {
  const { readFileSync } = await import('node:fs');
  const workspace = readFileSync('src/components/admin/AdminWorkspace.tsx', 'utf8');
  const login = readFileSync('src/components/AdminPortalModal.tsx', 'utf8');
  const portal = readFileSync('src/components/LoginRedirectModal.tsx', 'utf8');
  assert.doesNotMatch(workspace, /if \(realRecords\.length === 0\) setDemoMode\(true\)/);
  assert.match(workspace, /Demo data is shown/);
  assert.match(login, /aria-labelledby="admin-login-title"/);
  assert.match(login, /event\.key !== 'Tab'/);
  // A failed clipboard write is reported inline rather than swallowed.
  assert.match(portal, /Could not copy the link/);
  assert.doesNotMatch(portal, /execCommand\('copy'\)/);
  assert.match(portal, /role="alert"/);
});

test('sales-focused homepage offers clear WhatsApp paths and no public enquiry form', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { HeroSection } = await import('../src/components/HeroSection.tsx');
  const { COMPANY_CONTENT } = await import('../src/data/content.ts');
  const html = renderToStaticMarkup(React.createElement(HeroSection, { onExploreServices: () => {} }));
  assert.ok(html.includes(`https://wa.me/${COMPANY_CONTENT.brand.directMobileRaw.replace(/\D/g, '')}?text=`));
  assert.match(html, /Get started/);
  assert.match(html, /Explore services/);
  assert.equal(COMPANY_CONTENT.services.length, 4);
  assert.doesNotMatch(html, /<form|Request a consultation/);
  const app = readFileSync('src/App.tsx', 'utf8');
  assert.ok(app.indexOf('<ContactFormAndOffices />') < app.indexOf('<SupportingTools />'));
  const hero = readFileSync('src/components/HeroSection.tsx', 'utf8');
  assert.match(hero, /WhatsAppButton|whatsappLink/);
});

test('the "Our approach" and "Bulk clients" buttons are removed everywhere', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync, existsSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { Navbar } = await import('../src/components/Navbar.tsx');
  const { Footer } = await import('../src/components/Footer.tsx');
  const { ServicesSection } = await import('../src/components/ServicesSection.tsx');

  assert.equal(existsSync('src/components/BulkRequestLink.tsx'), false);
  const nav = renderToStaticMarkup(React.createElement(Navbar, { currentView: 'home', onNavigate: () => {} }));
  const footer = renderToStaticMarkup(React.createElement(Footer, { onNavigate: () => {} }));
  const services = renderToStaticMarkup(React.createElement(ServicesSection, {}));
  for (const markup of [nav, footer, services]) {
    assert.doesNotMatch(markup, /Our approach/i);
    assert.doesNotMatch(markup, /Bulk client/i);
    assert.doesNotMatch(markup, /BULK CLIENT MANAGEMENT/);
  }

  // No source file still refers to the deleted component, its URL or its copy.
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(tsx?|css)$/.test(path)) files.push(path);
    }
  };
  ['src', 'api'].forEach(walk);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /BulkRequestLink|BULK_REQUEST_/, file);
    assert.doesNotMatch(source, /Our approach/, file);
  }
  // The "process" section itself stays — only its nav button was removed.
  assert.match(readFileSync('src/App.tsx', 'utf8'), /VirtualCfoSpotlight/);
});

test('every WhatsApp CTA uses the official number with a URL-encoded pre-filled message', async () => {
  const { whatsappLink, whatsappLinkForService, WHATSAPP_NUMBER, WHATSAPP_MESSAGES } = await import('../src/lib/whatsapp.ts');
  const { COMPANY_CONTENT } = await import('../src/data/content.ts');

  // The number is reused from the existing site data, never re-typed.
  assert.equal(WHATSAPP_NUMBER, COMPANY_CONTENT.brand.directMobileRaw.replace(/\D/g, ''));
  assert.equal(WHATSAPP_NUMBER, '918882860226');

  const general = new URL(whatsappLink('general'));
  assert.equal(general.origin, 'https://wa.me');
  assert.equal(general.pathname, '/918882860226');
  assert.equal(general.searchParams.get('text'), WHATSAPP_MESSAGES.general);

  // The five required opening messages survive encoding intact.
  assert.equal(new URL(whatsappLink('general')).searchParams.get('text'), 'Hello Jha Accounting Solutions, I would like to know more about your services.');
  assert.equal(new URL(whatsappLink('gst')).searchParams.get('text'), WHATSAPP_MESSAGES.gst);
  assert.equal(new URL(whatsappLink('incomeTax')).searchParams.get('text'), 'Hello, I need assistance with Income Tax services.');
  assert.equal(new URL(whatsappLink('startup')).searchParams.get('text'), 'Hello, I would like assistance with business registration and compliance setup.');
  assert.equal(new URL(whatsappLink('packages')).searchParams.get('text'), WHATSAPP_MESSAGES.packages);

  // Every intent encodes cleanly: no raw spaces, newlines or unescaped ampersands.
  for (const intent of Object.keys(WHATSAPP_MESSAGES) as Array<keyof typeof WHATSAPP_MESSAGES>) {
    const href = whatsappLink(intent);
    assert.ok(href.startsWith('https://wa.me/918882860226?text='), href);
    assert.doesNotMatch(href, /[\s\n#]/, href);
    assert.equal(new URL(href).searchParams.get('text'), WHATSAPP_MESSAGES[intent]);
  }

  // Service-aware routing picks the right topic.
  assert.equal(new URL(whatsappLinkForService('GST Compliance Services')).searchParams.get('text'), 'Hello, I am interested in your GST Compliance Services. Please share the details.');
  assert.equal(new URL(whatsappLinkForService('Income Tax Return Filing')).searchParams.get('text'), 'Hello, I need assistance with Income Tax Return Filing.');
  assert.match(new URL(whatsappLinkForService('TDS Return Filing')).searchParams.get('text') ?? '', /TDS/);
  assert.match(new URL(whatsappLinkForService('Limited Company Registration')).searchParams.get('text') ?? '', /Limited Company Registration/);
  assert.match(new URL(whatsappLinkForService('Monthly Compliance Package')).searchParams.get('text') ?? '', /Monthly Compliance Package/);
});

test('no visitor-facing backend enquiry form remains outside login/portal surfaces', async () => {
  const { readFileSync, readdirSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');

  assert.equal(existsSync('src/components/ContactConsultationModal.tsx'), false);
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(path)) files.push(path);
    }
  };
  walk('src');

  // Retained form-like surfaces: admin login, client portal sign-in, client
  // profile/setup and access request, plus the master-aligned mailto contact
  // form (no backend submission).
  const allowed = [
    'src/pages/SetupPage.tsx',
    'src/pages/ClientProfilePage.tsx',
    'src/components/ClientProfileView.tsx',
    'src/components/AdminPortalModal.tsx',
    'src/components/portal/ClientPortalGate.tsx',
    'src/components/AccessRequestModal.tsx',
    'src/components/ContactFormAndOffices.tsx'
  ];
  const offenders = files
    .filter(file => !allowed.includes(file))
    .filter(file => /<form\b|motion\.form|onSubmit=/.test(readFileSync(file, 'utf8')));
  assert.deepEqual(offenders, []);

  const app = readFileSync('src/App.tsx', 'utf8');
  assert.doesNotMatch(app, /ContactConsultationModal/);
  assert.doesNotMatch(app, /isBookingModalOpen/);
  const contact = readFileSync('src/components/ContactFormAndOffices.tsx', 'utf8');
  // Contact form is mailto-only (master-aligned), never a backend enquiry submission.
  assert.doesNotMatch(contact, /saveInquiry|contactFormSchema|fetch\(|supabase/i);
  assert.match(contact, /mailto:/);
  assert.match(contact, /whatsappLink\(/);
});

test('client directory page filtering searches loaded name, company, ID, phone and email without altering data', async () => {
  const { filterClientPage } = await import('../src/lib/clientDirectoryFilter.ts');
  const first = { id: 'abc123', name: 'Anita', company: 'Example Ltd', email: 'a@example.test', phone: '9876543210', service: '', updatedAt: '' };
  const second = { id: 'xyz', name: 'Raj', company: '', email: 'r@example.test', phone: '1111111111', service: '', updatedAt: '' };
  const page = [first, second];
  for (const query of ['ANITA', ' example ltd ', 'abc123', '9876543210', 'a@example.test']) assert.deepEqual(filterClientPage(page, query), [first]);
  assert.deepEqual(filterClientPage(page, ''), page);
  assert.deepEqual(filterClientPage(page, 'not-here'), []);
  assert.equal(page.length, 2);
});

test('client directory uses server pagination and the existing verified-admin gate', async () => {
  const { readFileSync } = await import('node:fs');
  const integration = readFileSync('src/lib/clientDirectory.ts', 'utf8');
  const page = readFileSync('src/components/clients/ClientDirectory.tsx', 'utf8');
  const modal = readFileSync('src/components/AdminPortalModal.tsx', 'utf8');
  const app = readFileSync('src/App.tsx', 'utf8');
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(integration, /getDocsFromServer/);
  assert.match(integration, /limit\(pageSize \+ 1\)/);
  assert.match(integration, /startAfter\(cursor\)/);
  assert.doesNotMatch(integration, /setDoc|updateDoc|deleteDoc/);
  assert.match(app, /pathname === '\/bulk-clients'/);
  assert.match(modal, /isAdminAuthenticated && emailVerified/);
  assert.match(modal, /workspace === 'clients'/);
  assert.match(rules, /allow read: if isAdmin\(\) \|\| isOwner\(userId\)/);
  assert.match(page, /Search applies only to the current page/);
  assert.match(page, /Read-only directory/);
});

test('standalone free apps are removed while first-party accounting tools remain available', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync, existsSync } = await import('node:fs');
  const { SupportingTools } = await import('../src/components/SupportingTools.tsx');
  const tools = renderToStaticMarkup(React.createElement(SupportingTools, {}));
  assert.match(tools, /GST calculator/);
  assert.match(tools, /Compliance dates/);
  for (const removedTool of ['Jha Nooks', 'Jha Management', 'Cadence — Focus OS', 'jhanooks.vercel.app', 'jhamanagement.vercel.app', 'jhatasks.vercel.app']) {
    assert.ok(!tools.includes(removedTool), `unexpected removed tool in markup: ${removedTool}`);
  }
  assert.equal(existsSync('src/config/freeApps.ts'), false);
  assert.equal(existsSync('src/components/FreeAppDialog.tsx'), false);
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const csp = vercel.headers.flatMap((h: any) => h.headers).find((h: any) => h.key === 'Content-Security-Policy').value;
  const server = readFileSync('server.ts', 'utf8');
  for (const removedOrigin of ['jhanooks.vercel.app', 'jhamanagement.vercel.app', 'jhatasks.vercel.app']) {
    assert.ok(!csp.includes(removedOrigin));
    assert.ok(!server.includes(removedOrigin));
  }
});

test('company brand logo is used in the main navbar/footer and falls back safely', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { BRAND_LOGO_URL } = await import('../src/components/BrandLogoMark.tsx');
  const { Navbar } = await import('../src/components/Navbar.tsx');
  const { Footer } = await import('../src/components/Footer.tsx');
  const nav = renderToStaticMarkup(React.createElement(Navbar, { currentView: 'home', onNavigate: () => {} }));
  const footer = renderToStaticMarkup(React.createElement(Footer, { onNavigate: () => {} }));
  assert.ok(BRAND_LOGO_URL.startsWith('https://'));
  for (const markup of [nav, footer]) {
    assert.ok(markup.includes(BRAND_LOGO_URL));
    assert.match(markup, /alt=""/);
    assert.match(markup, /Jha Accounting/);
    assert.match(markup, /Solutions/);
  }
  assert.match(nav, /jas-brand-mark-fallback/);
});

test('X and Instagram links use the requested profiles and animated, cancellable redirect', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { SocialLinks, SOCIAL_PROFILES } = await import('../src/components/SocialLinks.tsx');
  assert.deepEqual(SOCIAL_PROFILES, {
    x: { label: 'X', url: 'https://x.com/Jhasolution' },
    instagram: { label: 'Instagram', url: 'https://www.instagram.com/jha.solution/' }
  });
  const markup = renderToStaticMarkup(React.createElement(SocialLinks));
  assert.match(markup, /Visit Jha Accounting Solutions on X/);
  assert.match(markup, /Visit Jha Accounting Solutions on Instagram/);
  const component = readFileSync('src/components/SocialLinks.tsx', 'utf8');
  const css = readFileSync('src/index.css', 'utf8');
  assert.match(component, /window\.location\.assign\(SOCIAL_PROFILES\[opening\]\.url\)/);
  assert.match(component, /event\.key === 'Escape'/);
  assert.match(component, /Stay on this website/);
  assert.match(css, /jas-social-plane-flight/);
  assert.match(css, /prefers-reduced-motion:\s*reduce\)[^{]*\{[^}]*jas-social-transition/);
});

test('both official contact addresses appear in contact surfaces and structured data', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { COMPANY_CONTENT, CONTACT_EMAILS } = await import('../src/data/content.ts');
  const { JHA_ACCOUNTING_DATA } = await import('../src/data/firmData.ts');
  const { Footer } = await import('../src/components/Footer.tsx');
  const { FreeToolsSection } = await import('../src/components/FreeToolsSection.tsx');
  const { TestimonialsCarousel } = await import('../src/components/TestimonialsCarousel.tsx');
  assert.deepEqual([...CONTACT_EMAILS], ['jhacountingsolutions@outlook.com', 'jhacountingsolutions@gmail.com']);
  assert.deepEqual([...COMPANY_CONTENT.brand.contactEmails], [...CONTACT_EMAILS]);
  assert.deepEqual([...JHA_ACCOUNTING_DATA.firm.contactEmails], [...CONTACT_EMAILS]);
  const footer = renderToStaticMarkup(React.createElement(Footer, { onNavigate: () => {} }));
  const tools = renderToStaticMarkup(React.createElement(FreeToolsSection, {}));
  const about = renderToStaticMarkup(React.createElement(TestimonialsCarousel));
  const index = readFileSync('index.html', 'utf8');
  const json = index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(json);
  const structured = JSON.parse(json[1]);
  for (const email of CONTACT_EMAILS) {
    assert.ok(footer.includes(`mailto:${email}`));
    assert.ok(tools.includes(`mailto:${email}`));
    assert.ok(about.includes(`mailto:${email}`));
    assert.ok(structured['@graph'][0].contactPoint.some((point: { email: string }) => point.email === email));
  }
  assert.doesNotMatch(index, /outlook\.comOutlook\.com/);
});

test('removed personal name does not appear in website source or metadata', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const name = ['rishi', 'jha'].join(' ');
  const visit = (dir: string) => { for (const entry of readdirSync(dir, { withFileTypes: true })) { const path = join(dir, entry.name); if (entry.isDirectory()) visit(path); else if (/\.(tsx?|jsx?|html|json|css)$/.test(path)) assert.ok(!readFileSync(path, 'utf8').toLowerCase().includes(name), `name present in ${path}`); } };
  visit('src'); visit('public');
  assert.ok(!readFileSync('index.html', 'utf8').toLowerCase().includes(name));
});

test('backend server, Firebase SDK, storage, blueprint and rules stay synchronized and hardened', async () => {
  const { readFileSync } = await import('node:fs');
  const blueprint = JSON.parse(readFileSync('firebase-blueprint.json', 'utf8'));
  for (const col of ['/inquiries/{inquiryId}', '/scopeAssessments/{assessmentId}', '/users/{userId}', '/accessRequests/{requestId}', '/crmMeta/{metaId}']) {
    assert.ok(blueprint.firestore[col], `Missing blueprint collection ${col}`);
  }
  const rules = readFileSync('firestore.rules', 'utf8');
  for (const fn of ['isValidId', 'isValidInquiry', 'isValidScopeAssessment', 'isValidUserProfile', 'isValidAccessRequestCreate', 'isValidCrmMeta']) {
    assert.match(rules, new RegExp(`function ${fn}\\(`));
  }
  assert.match(rules, /match \/test\/\{docId\}/);

  const firebaseLib = readFileSync('src/lib/firebase.ts', 'utf8');
  assert.match(firebaseLib, /experimentalAutoDetectLongPolling:\s*true/);
  assert.match(firebaseLib, /ignoreUndefinedProperties:\s*true/);
  assert.match(firebaseLib, /getFirebaseStorage/);
  assert.match(firebaseLib, /testFirestoreConnection\(\)/);
  assert.match(firebaseLib, /JSON\.stringify\(errInfo\)/);

  const serverCode = readFileSync('server.ts', 'utf8');
  assert.match(serverCode, /\/api\/health/);
  assert.match(serverCode, /distDir \+ path\.sep/);
  assert.match(serverCode, /https:\/\/\*\.firebasestorage\.app/);
});

test('databases sync bidirectionally via CRM reconciliation, real-time listeners, and entitlement rules', async () => {
  const { readFileSync } = await import('node:fs');
  const { reconcileMetaMaps } = await import('../src/lib/crm.ts');

  const base = { priority: 'medium' as const, tags: [], notes: [] };
  const local = {
    'inquiry:1': { ...base, status: 'qualified' as const, updatedAt: '2026-04-02T10:00:00.000Z' },
    'inquiry:2': { ...base, status: 'new' as const, updatedAt: '2026-04-01T10:00:00.000Z' },
    'inquiry:localOnly': { ...base, status: 'contacted' as const, updatedAt: '2026-04-02T09:00:00.000Z' }
  };
  const cloud = {
    'inquiry:1': { ...base, status: 'contacted' as const, updatedAt: '2026-04-01T12:00:00.000Z' },
    'inquiry:2': { ...base, status: 'quoted' as const, updatedAt: '2026-04-02T11:00:00.000Z' },
    'inquiry:cloudOnly': { ...base, status: 'onboarded' as const, updatedAt: '2026-04-02T12:00:00.000Z' }
  };

  const { merged, toPushToCloud } = reconcileMetaMaps(local, cloud);
  assert.equal(merged['inquiry:1'].status, 'qualified');
  assert.equal(merged['inquiry:2'].status, 'quoted');
  assert.equal(merged['inquiry:localOnly'].status, 'contacted');
  assert.equal(merged['inquiry:cloudOnly'].status, 'onboarded');
  assert.deepEqual(
    toPushToCloud.map(item => item.key).sort(),
    ['inquiry:1', 'inquiry:localOnly']
  );

  const firebaseLib = readFileSync('src/lib/firebase.ts', 'utf8');
  assert.match(firebaseLib, /waitForPendingWrites/);
  assert.match(firebaseLib, /subscribeAllClientUsers/);
  assert.match(firebaseLib, /subscribeInquiries/);
  assert.match(firebaseLib, /subscribeScopeAssessments/);
  assert.match(firebaseLib, /subscribeAccessRequests/);
  assert.match(firebaseLib, /createAccessRequest/);

  const workspace = readFileSync('src/components/admin/AdminWorkspace.tsx', 'utf8');
  assert.match(workspace, /subscribeAllClientUsers/);
  assert.match(workspace, /metaStore\.subscribe/);
  assert.match(workspace, /syncLocalToCloud/);

  const authCtx = readFileSync('src/context/AuthContext.tsx', 'utf8');
  assert.match(authCtx, /jas:auth-sync/);
  assert.doesNotMatch(authCtx, /onSnapshot\s*\(|import\s*\([^)]*onSnapshot/);

  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /unlockedSoftware/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['plan', 'unlockedSoftware', 'notes', 'updatedAt'\]\)/);
});

test('master-synced catalogue: service groups match master website exactly', async () => {
  const {
    SERVICE_GROUPS,
    SERVICE_CATALOGUE,
    CATALOGUE_ITEM_COUNT,
    BASIC_PLAN,
    ADVANCED_PLAN,
    CUSTOM_PLAN,
    PLAN_DISCLAIMER
  } = await import('../src/data/services.ts');

  // Exact 4 service groups in master order.
  assert.deepEqual(SERVICE_GROUPS.map(g => g.title), ['GST services', 'Income tax', 'Accounting', 'Other compliances']);
  assert.deepEqual(SERVICE_GROUPS.map(g => g.number), ['01', '02', '03', '04']);

  // Exact items (names + count) per master.
  assert.deepEqual(SERVICE_GROUPS[0].items, [
    'GST Registration', 'Monthly GSTR-1 & GSTR-3B', 'GSTR-2B Reconciliation',
    'Annual GST Returns', 'GST Amendments', 'GST Compliance Assistance'
  ]);
  assert.deepEqual(SERVICE_GROUPS[1].items, [
    'Individual ITR Filing', 'Business ITR Filing', 'Tax Planning Assistance',
    'Advance Tax', 'Income Tax Compliance'
  ]);
  assert.deepEqual(SERVICE_GROUPS[2].items, [
    'Bookkeeping', 'Ledger Management', 'Bank Reconciliation',
    'Trial Balance', 'Profit & Loss Statements', 'Balance Sheet Preparation'
  ]);
  assert.deepEqual(SERVICE_GROUPS[3].items, [
    'TDS/TCS Returns', 'Quarterly TDS Filing', 'Form 16/16A Assistance',
    'Business Registration', 'Other Applicable Statutory Compliance'
  ]);
  assert.equal(CATALOGUE_ITEM_COUNT, 22);
  assert.equal(SERVICE_CATALOGUE.length, 4);

  // Basic plan — exact master prices/inclusions.
  assert.equal(BASIC_PLAN.name, 'Basic Business Compliance Plan');
  assert.deepEqual(BASIC_PLAN.prices, { monthly: 2499, quarterly: 5999, yearly: 19999 });
  assert.deepEqual(BASIC_PLAN.savings, { monthly: 0, quarterly: 1498, yearly: 9989 });
  assert.equal(BASIC_PLAN.yearlyMonthlyEquivalent, 1667);
  assert.deepEqual(BASIC_PLAN.inclusions, [
    'GST registration assistance', 'Monthly GST compliance', 'Income tax return filing',
    'Bookkeeping up to 50 bills annually', 'Basic accounting support', 'Routine compliance assistance'
  ]);
  assert.match(BASIC_PLAN.suitability, /Annual turnover up to ₹50 lakh/);
  assert.match(BASIC_PLAN.suitability, /Maximum 50 bills per financial year/);

  // Advanced plan — exact master prices/inclusions.
  assert.equal(ADVANCED_PLAN.name, 'Advanced Business Compliance Plan');
  assert.deepEqual(ADVANCED_PLAN.prices, { monthly: 3499, yearly: 28999 });
  assert.deepEqual(ADVANCED_PLAN.savings, { monthly: 0, yearly: 12989 });
  assert.equal(ADVANCED_PLAN.yearlyMonthlyEquivalent, 2417);
  assert.equal(ADVANCED_PLAN.yearlyMonthlyRateNote, '₹41,988 at monthly rates');
  assert.deepEqual(ADVANCED_PLAN.inclusions, [
    'Bookkeeping up to 150 bills', 'E-Way Bill generation', 'E-Invoicing assistance',
    'GST and other tax compliances', 'Income tax compliance',
    'Additional statutory compliance support', 'One business planning consultation',
    'Dedicated compliance assistance'
  ]);

  // Custom plan — exact master.
  assert.deepEqual(CUSTOM_PLAN.nameLines, ['Your Business.', 'Your Requirements.', 'Your Customised Solution.']);
  assert.equal(CUSTOM_PLAN.priceValue, 'Customised quotation');
  assert.equal(CUSTOM_PLAN.priceNote, 'Scope and duration agreed together.');
  assert.deepEqual(CUSTOM_PLAN.inclusions, [
    'Bookkeeping volume', 'GST compliance', 'Income tax services',
    'E-Way Bills & E-Invoicing', 'Additional tax & statutory compliance',
    'Consultation & scope of accounting services', 'Pricing & engagement duration'
  ]);

  assert.equal(PLAN_DISCLAIMER, 'Plan suitability and final scope are confirmed after understanding your business requirements. Prices shown in Indian rupees.');

  // Canonical catalogue source is identical in src/ and public/ (single source of truth).
  const { readFileSync } = await import('node:fs');
  const srcCatalogue = JSON.parse(readFileSync('src/data/catalogue.json', 'utf8'));
  const publicCatalogue = JSON.parse(readFileSync('public/catalogue.json', 'utf8'));
  assert.deepEqual(publicCatalogue, srcCatalogue);
  assert.equal(srcCatalogue.source, 'https://rishijha.vercel.app');
  assert.equal(srcCatalogue.currency, 'INR');
  assert.equal(srcCatalogue.catalogueStatus, 'active');
  assert.equal(srcCatalogue.products.length, 3);
  assert.deepEqual(srcCatalogue.products.map((p: any) => p.name), [BASIC_PLAN.name, ADVANCED_PLAN.name, 'Custom Business Solution']);
  assert.deepEqual(srcCatalogue.plans.basic.pricingOptions.map((o: any) => o.price), [2499, 5999, 19999]);
  assert.deepEqual(srcCatalogue.plans.advanced.pricingOptions.map((o: any) => o.price), [3499, 28999]);
  assert.equal(srcCatalogue.plans.custom.pricingOptions[0].price, null);
});

test('services page and home plans render master catalogue with working WhatsApp CTAs', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { ServicesPage } = await import('../src/components/ServicesPage.tsx');
  const { HomePlansSection } = await import('../src/components/HomePlansSection.tsx');
  const { SERVICE_GROUPS, BASIC_PLAN, ADVANCED_PLAN, CUSTOM_PLAN, SERVICE_INTEREST_VALUES } = await import('../src/data/services.ts');
  const { approvedServicesEnum } = await import('../src/lib/validations.ts');

  const servicesHtml = renderToStaticMarkup(React.createElement(ServicesPage, {}));
  const homePlansHtml = renderToStaticMarkup(React.createElement(HomePlansSection, {}));
  const html = servicesHtml + homePlansHtml;

  // Service groups and every master item present.
  const esc = (value: string) => value.replace(/&/g, '&amp;');
  for (const group of SERVICE_GROUPS) {
    assert.ok(html.includes(esc(group.title)), `group missing: ${group.title}`);
    for (const item of group.items) {
      assert.ok(html.includes(esc(item)), `service item missing: ${item}`);
    }
  }

  // Plan names and key prices present (defaults: yearly).
  for (const amount of ['2,499', '19,999', '28,999']) {
    assert.ok(html.includes(amount), `price missing: ${amount}`);
  }
  assert.ok(html.includes('Basic Business'));
  assert.ok(html.includes('Advanced Business'));
  assert.ok(html.includes('Customised'));
  assert.ok(html.includes('quotation'));

  // Savings shown (default yearly selection).
  assert.ok(html.includes('9,989'));
  assert.ok(html.includes('12,989'));

  // WhatsApp CTAs present.
  assert.ok(html.includes('https://wa.me/918882860226?text='));
  assert.ok(html.includes('Choose Basic plan'));
  assert.ok(html.includes('Choose Advanced plan'));
  assert.ok(html.includes('Discuss your requirements'));

  // Master disclaimer present.
  assert.ok(html.includes('Plan suitability and final scope are confirmed after understanding your business requirements. Prices shown in Indian rupees.'));

  // No old outdated package naming on the rendered public pages.
  assert.doesNotMatch(servicesHtml, /Start your business with proper registration/i);
  assert.doesNotMatch(servicesHtml, /GST \+ Income Tax Compliance Package/i);

  // Premium comparison section shows actual payable prices and plan coverage.
  assert.ok(html.includes('Compare plans'));
  assert.ok(html.includes('See what fits your business.'));
  assert.ok(html.includes('₹7,497'));
  assert.ok(html.includes('₹29,988'));
  assert.ok(html.includes('₹41,988'));
  assert.ok(html.includes('Yearly saving'));
  assert.ok(html.includes('Best for'));

  // Every displayed master service item and plan name is an accepted enquiry value.
  for (const group of SERVICE_GROUPS) {
    for (const item of group.items) {
      assert.equal(approvedServicesEnum.safeParse(item).success, true, `enum missing: ${item}`);
    }
  }
  for (const name of [BASIC_PLAN.name, ADVANCED_PLAN.name, 'Custom business solution']) {
    assert.equal(approvedServicesEnum.safeParse(name).success, true, `enum missing plan: ${name}`);
  }
  assert.ok(SERVICE_INTEREST_VALUES.includes('GST compliance'));
  assert.ok(SERVICE_INTEREST_VALUES.includes('Business registration'));
});

test('services route, nav and contact options stay wired for master catalogue', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { Navbar } = await import('../src/components/Navbar.tsx');

  const homeNav = renderToStaticMarkup(React.createElement(Navbar, { currentView: 'home', onNavigate: () => {} }));
  const servicesNav = renderToStaticMarkup(React.createElement(Navbar, { currentView: 'services', onNavigate: () => {} }));
  assert.match(homeNav, /Services/);
  assert.doesNotMatch(homeNav, /aria-current="page"[^>]*>Services/);
  assert.match(servicesNav, /aria-current="page"[^>]*>Services/);

  const navSource = readFileSync('src/components/Navbar.tsx', 'utf8');
  const mobileBlock = navSource.slice(navSource.indexOf('jas-mobile-nav'));
  assert.ok(mobileBlock.includes("aria-current={onServices ? 'page' : undefined}"));
  assert.ok(mobileBlock.indexOf('Services') < mobileBlock.indexOf('PRIMARY_NAV.map'));

  const app = readFileSync('src/App.tsx', 'utf8');
  assert.ok(app.includes("pathname === '/services'"));
  assert.ok(app.includes('<ServicesPage'));

  // Contact form options aligned to master.
  const contactSource = readFileSync('src/components/ContactFormAndOffices.tsx', 'utf8');
  for (const opt of ['GST compliance', 'Income tax', 'Accounting & bookkeeping', 'TDS/TCS returns', 'Business registration', 'Basic Business Compliance Plan', 'Advanced Business Compliance Plan', 'Custom business solution']) {
    assert.ok(contactSource.includes(opt), `contact option missing: ${opt}`);
  }
  // No outdated package name in contact options.
  assert.doesNotMatch(contactSource, /GST \+ Income Tax package/);
});

test('insights index shows exactly four reading categories in a 2 x 2 grid with real routes', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { BlogInsightsEngine } = await import('../src/components/BlogInsightsEngine.tsx');
  const { INSIGHT_CATEGORIES } = await import('../src/data/insightCategories.ts');
  const { JHA_ACCOUNTING_DATA } = await import('../src/data/firmData.ts');

  assert.equal(INSIGHT_CATEGORIES.length, 4);
  assert.deepEqual(
    INSIGHT_CATEGORIES.map(category => category.title),
    ['All Tax Updates', 'Startup Compliance', 'Bookkeeping Guides', 'Case Studies']
  );

  const html = renderToStaticMarkup(React.createElement(BlogInsightsEngine, { pathname: '/blog', onNavigate: () => {} }));
  const cards = html.match(/class="jas-cat-card"/g) || [];
  assert.equal(cards.length, 4, 'exactly four category cards');

  for (const category of INSIGHT_CATEGORIES) {
    assert.ok(html.includes(`href="/blog/${category.slug}"`), `card links to /blog/${category.slug}`);
    assert.ok(html.includes(category.description), `description missing: ${category.title}`);
    for (const topic of category.topics) {
      assert.ok(html.includes(topic), `topic missing on ${category.title}: ${topic}`);
    }
    assert.equal(category.topics.length, 5);
  }

  // 2 × 2 on desktop, single column on phones.
  const css = readFileSync('src/index.css', 'utf8');
  assert.match(css, /\.jas-cat-grid \{\s*display: grid;\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 640px\) \{[^}]*\.jas-cat-grid \{ grid-template-columns: minmax\(0, 1fr\)/s);
  assert.match(css, /\.jas-cat-card \{[^}]*height: 100%/s);

  // No invented content: every linked article exists in the published archive.
  for (const category of INSIGHT_CATEGORIES) {
    const page = renderToStaticMarkup(
      React.createElement(BlogInsightsEngine, { pathname: `/blog/${category.slug}`, onNavigate: () => {} })
    );
    const published = JHA_ACCOUNTING_DATA.blogArticles.filter(article =>
      category.articleCategories.includes(article.category)
    );
    for (const article of published) {
      assert.ok(page.includes(article.title.replace(/&/g, '&amp;')), `missing article: ${article.title}`);
    }
    assert.ok(page.includes('class="jas-back-link"'), 'category page has a back control');
  }
});

test('each category page renders its own landing content and never fabricates articles', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { BlogInsightsEngine } = await import('../src/components/BlogInsightsEngine.tsx');
  const { INSIGHT_CATEGORIES } = await import('../src/data/insightCategories.ts');
  const { JHA_ACCOUNTING_DATA } = await import('../src/data/firmData.ts');
  const { INDUSTRY_CASE_STUDIES } = await import('../src/data/industryCaseStudies.ts');

  const totalPublished = JHA_ACCOUNTING_DATA.blogArticles.length;
  let renderedArticles = 0;
  let renderedCaseStudies = 0;

  for (const category of INSIGHT_CATEGORIES) {
    const html = renderToStaticMarkup(
      React.createElement(BlogInsightsEngine, { pathname: `/blog/${category.slug}`, onNavigate: () => {} })
    );
    renderedArticles += (html.match(/class="jas-article-card"/g) || []).length;
    renderedCaseStudies += (html.match(/class="jas-case-item"/g) || []).length;

    // Every category page lists the other three categories for navigation.
    const others = INSIGHT_CATEGORIES.filter(other => other.id !== category.id);
    for (const other of others) {
      assert.ok(html.includes(`/blog/${other.slug}`) || html.includes(other.title), `cross link missing: ${other.title}`);
    }

    // An unpublished category says so plainly instead of showing filler.
    if (category.articleCategories.length === 0 && !category.includesCaseStudies) {
      assert.match(html, /Nothing is published in/);
      assert.match(html, /never padded with filler/);
    }
  }

  assert.equal(renderedArticles, totalPublished, 'every published article appears exactly once across the category pages');
  assert.equal(renderedCaseStudies, INDUSTRY_CASE_STUDIES.length, 'case studies page shows only the approved scenarios');
  assert.ok(totalPublished > 0 && INDUSTRY_CASE_STUDIES.length > 0);
});

test('an unknown category slug falls back to the insights index', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { BlogInsightsEngine } = await import('../src/components/BlogInsightsEngine.tsx');
  const html = renderToStaticMarkup(
    React.createElement(BlogInsightsEngine, { pathname: '/blog/not-a-real-category', onNavigate: () => {} })
  );
  assert.ok(html.includes('class="jas-cat-grid"'));
  assert.match(html, /Regulatory notes/);
});

test('office hours are Monday to Saturday 10:00–18:00 IST with Sunday closed', async () => {
  const { OFFICE_HOURS, isOfficeOpen, officeStatusLabel } = await import('../src/lib/officeHours.ts');

  assert.equal(OFFICE_HOURS.weekdays, 'Monday to Saturday');
  assert.equal(OFFICE_HOURS.time, '10:00 AM – 6:00 PM');
  assert.equal(OFFICE_HOURS.sunday, 'Sunday: Closed');

  const ist = (iso: string) => new Date(iso);
  assert.equal(isOfficeOpen(ist('2026-12-07T04:30:00Z')), true, 'Monday 10:00 IST is open');
  assert.equal(isOfficeOpen(ist('2026-12-07T04:29:00Z')), false, 'Monday 09:59 IST is closed');
  assert.equal(isOfficeOpen(ist('2026-12-07T12:29:00Z')), true, 'Monday 17:59 IST is open');
  assert.equal(isOfficeOpen(ist('2026-12-07T12:30:00Z')), false, 'Monday 18:00 IST is closed');
  assert.equal(isOfficeOpen(ist('2026-12-05T12:00:00Z')), true, 'Saturday 17:30 IST is open');
  assert.equal(isOfficeOpen(ist('2026-12-06T06:00:00Z')), false, 'Sunday midday is closed');
  // Late Friday UTC is already Saturday in IST and therefore a working day.
  assert.equal(isOfficeOpen(ist('2026-12-04T23:00:00Z')), false, 'Saturday 04:30 IST is outside hours');
  assert.equal(officeStatusLabel(ist('2026-12-07T05:00:00Z')), 'Currently open');
  assert.equal(officeStatusLabel(ist('2026-12-06T05:00:00Z')), 'Currently closed');
});

test('footer and contact section show the new hours and never disable WhatsApp after hours', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { readFileSync } = await import('node:fs');
  const { Footer } = await import('../src/components/Footer.tsx');
  const { ContactFormAndOffices } = await import('../src/components/ContactFormAndOffices.tsx');
  const { OFF_CLOCK_MESSAGE, OFFICE_HOURS } = await import('../src/lib/officeHours.ts');

  const footer = renderToStaticMarkup(React.createElement(Footer, { onNavigate: () => {} }));
  const contact = renderToStaticMarkup(React.createElement(ContactFormAndOffices));

  for (const markup of [footer, contact]) {
    assert.ok(markup.includes('Office hours'), 'office hours label present');
    assert.ok(markup.includes(OFFICE_HOURS.weekdays), 'weekdays present');
    assert.ok(markup.includes(OFFICE_HOURS.time), 'timings present');
    assert.ok(markup.includes('Sunday: Closed'), 'Sunday closure present');
    // The clock icon is rendered as an SVG next to the label.
    assert.match(markup, /class="jas-hours-label"><svg/);
  }

  // WhatsApp stays available: the footer CTA is still a live wa.me link.
  assert.ok(footer.includes('https://wa.me/918882860226?text='));
  assert.ok(contact.includes('https://wa.me/918882860226?text='));
  assert.ok(contact.includes('jas-wa-panel-cta'));

  // The after-hours reassurance exists and is polite, not a shutdown notice.
  assert.match(OFF_CLOCK_MESSAGE, /still message us on WhatsApp/);
  assert.match(OFF_CLOCK_MESSAGE, /next working hours/);
  const source = readFileSync('src/components/OfficeHours.tsx', 'utf8');
  assert.doesNotMatch(source, /disabled/);
});

test('office hours appear in exactly one place in the codebase', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(tsx?|html)$/.test(path)) files.push(path);
    }
  };
  ['src', 'public', 'api'].forEach(walk);

  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /\b0?9:30\b/, `stale 09:30 timing in ${file}`);
    assert.doesNotMatch(source, /\b0?6:30\s*(AM|PM|am|pm)?\b/, `stale 06:30 timing in ${file}`);
  }
  assert.match(readFileSync('src/lib/officeHours.ts', 'utf8'), /10:00 AM – 6:00 PM/);
});

/* -------------------------------------------------------------------------
   Task E — site-wide repair regressions
   ------------------------------------------------------------------------- */

test('every jas-* class used by a component has a rule in the stylesheet', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const css = readFileSync('src/index.css', 'utf8') + readFileSync('public/theme.css', 'utf8');
  const defined = new Set(
    Array.from(css.matchAll(/\.(jas-[a-zA-Z0-9_-]+)/g), match => match[1])
  );

  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(path)) files.push(path);
    }
  };
  walk('src');

  // Storage keys / element ids share the jas- prefix but are not classes.
  const notClasses = new Set(['jas-crm-meta-v1', 'jas-crm-meta-demo-v1']);
  const orphaned: string[] = [];
  for (const file of files) {
    for (const match of readFileSync(file, 'utf8').matchAll(/(?<![\w-])jas-[a-zA-Z0-9_-]+/g)) {
      const token = match[0].replace(/-+$/, '');
      // Only tokens that appear as a whole class token in markup.
      if (notClasses.has(token)) continue;
      if (/\.(test|d)\.tsx?$/.test(file)) continue;
      const usage = new RegExp(`className=["'\`][^"'\`]*\\b${token}\\b`);
      if (!usage.test(readFileSync(file, 'utf8'))) continue;
      if (!defined.has(token) && !orphaned.includes(token)) orphaned.push(token);
    }
  }
  assert.deepEqual(orphaned, [], `classes used in markup with no CSS rule: ${orphaned.join(', ')}`);
});

test('no internal link points at a route or anchor that does not exist', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const app = readFileSync('src/App.tsx', 'utf8');

  // Home-page anchor ids must be registered with the router.
  const known = new Set(
    (Array.from(app.matchAll(/'([a-z-]+)',?\n/g), m => m[1]) as string[])
  );
  for (const anchor of ['home', 'services', 'about', 'free-tools', 'gst-map', 'required-documents', 'industries', 'faq', 'contact', 'process']) {
    assert.ok(known.has(anchor), `router does not know the #${anchor} anchor`);
  }

  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(path)) files.push(path);
    }
  };
  walk('src');
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    // A bare internal <a href="/…"> reloads the whole document. It is only
    // acceptable as progressive enhancement when the same element intercepts
    // the click with preventDefault() and hands it to the router, so inspect
    // the surrounding element markup for each internal href.
    for (const match of source.matchAll(/href="(\/[^"#][^"]*)"/g)) {
      const at = match.index ?? 0;
      const window = source.slice(Math.max(0, at - 400), at + 400);
      const intercepts = /preventDefault\(\)/.test(window) && /onClick=/.test(window);
      assert.ok(
        intercepts,
        `full-page internal link in ${file}: ${match[1]} — intercept it with the router or use a button`
      );
    }
    // href="#" is a dead link.
    assert.doesNotMatch(source, /href="#"/, `dead href="#" in ${file}`);
  }
});

test('the homepage can reach the /services page and plans section', async () => {
  const { readFileSync } = await import('node:fs');
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { ServicesSection } = await import('../src/components/ServicesSection.tsx');
  const app = readFileSync('src/App.tsx', 'utf8');

  const html = renderToStaticMarkup(React.createElement(ServicesSection, { onViewAllServices: () => {} }));
  assert.match(html, /See all services/);
  assert.match(app, /<ServicesSection onViewAllServices=/);
  assert.match(app, /<HomePlansSection/);
});

test('stale dynamic import recovery, route isolation, and missing-module 404 handling are wired', async () => {
  const { readFileSync } = await import('node:fs');
  const { isChunkLoadError, recoverFromChunkError } = await import('../src/lib/resilience.ts');

  assert.equal(
    isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://example.com/src/components/ContactConsultationModal.tsx')),
    true
  );
  assert.equal(isChunkLoadError(new Error('Importing a module script failed')), true);
  assert.equal(isChunkLoadError(new Error('ChunkLoadError: Loading chunk 4 failed.')), true);
  assert.equal(isChunkLoadError(new Error('Validation error')), false);
  assert.equal(recoverFromChunkError(new Error('Failed to fetch dynamically imported module')), false);

  const mainSrc = readFileSync('src/main.tsx', 'utf8');
  const ebSrc = readFileSync('src/components/ErrorBoundary.tsx', 'utf8');
  const sebSrc = readFileSync('src/components/SectionErrorBoundary.tsx', 'utf8');
  const appSrc = readFileSync('src/App.tsx', 'utf8');
  const serverSrc = readFileSync('server.ts', 'utf8');

  assert.match(mainSrc, /vite:preloadError/);
  assert.match(ebSrc, /recoverFromChunkError/);
  assert.match(sebSrc, /recoverFromChunkError/);

  // Secondary lazy views are wrapped inside SectionErrorBoundary
  for (const view of ['ServicesPage', 'BlogInsightsEngine', 'AnalyticsDashboard', 'NotFoundPage']) {
    const idx = appSrc.indexOf(`<${view}`);
    assert.ok(idx > 0, `${view} mounted in App.tsx`);
    const before = appSrc.slice(Math.max(0, idx - 350), idx);
    assert.match(before, /<SectionErrorBoundary>/, `${view} isolated by SectionErrorBoundary`);
  }

  // Server never serves SPA HTML for missing module or asset requests
  assert.match(serverSrc, /Module not found/);
  assert.match(serverSrc, /Asset not found/);
});

