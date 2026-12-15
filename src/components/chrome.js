export function mountChrome({ active = 'index', basePath = '/', previewMode = true } = {}) {
  const headerMount = document.getElementById('wa-header-mount');
  const footerMount = document.getElementById('wa-footer-mount');

  const link = (path) => `${basePath}${path}`.replace(/\/+/g, '/');

  if (headerMount) {
    const navLinks = previewMode
      ? `
          <nav class="wa-nav-links" aria-label="Navegación principal">
            <a href="#porque-previa" class="wa-nav-link wa-nav-hide-mobile">¿Por qué esta previa?</a>
            <a href="#pre-registro" class="wa-nav-cta">Pre-Inscribirme</a>
          </nav>
        `
      : `
          <nav class="wa-nav-links" aria-label="Navegación principal">
            <a href="${link('index.html')}" class="wa-nav-link wa-nav-hide-mobile ${active === 'index' ? 'active' : ''}">Inicio</a>
            <a href="${link('workshop.html')}" class="wa-nav-link ${active === 'workshop' ? 'active' : ''}">Workshop</a>
            <a href="${link('curso-wolfauction-eeuu.html')}" class="wa-nav-link ${active === 'curso' ? 'active' : ''}">Curso en Vivo</a>
            <a href="${link('index.html#pre-registro')}" class="wa-nav-cta">Pre-Inscripción</a>
          </nav>
        `;

    headerMount.innerHTML = `
      <header class="wa-header" role="banner">
        <div class="wa-container wa-nav">
          <a href="${link('index.html')}" class="wa-brand" aria-label="WolfAuction Inicio">
            <img src="/logo/Logo-WolfAuction.png" alt="Logo WolfAuction" class="wa-brand-logo" />
            <span class="wa-brand-text">Wolf<span>Auction</span></span>
          </a>
          ${navLinks}
        </div>
      </header>
    `;
  }

  if (footerMount) {
    const year = new Date().getFullYear();
    const footerLinks = previewMode
      ? `
          <div class="wa-footer-links">
            <a href="#pre-registro">Pre-Inscripción</a>
            <a href="#porque-previa">¿Por qué esta previa?</a>
            <a href="https://wa.me/14695596166?text=%C2%BFDe%20qu%C3%A9%20se%20trata%20WolfAuction%3F" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        `
      : `
          <div class="wa-footer-links">
            <a href="${link('index.html')}">Inicio</a>
            <a href="${link('workshop.html')}">Workshop</a>
            <a href="${link('curso-wolfauction-eeuu.html')}">Curso en Vivo</a>
            <a href="${link('flow/form.html')}">Registro</a>
            <a href="https://wa.me/14695596166?text=%C2%BFDe%20qu%C3%A9%20se%20trata%20WolfAuction%3F" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        `;

    footerMount.innerHTML = `
      <footer class="wa-footer" role="contentinfo">
        <div class="wa-container wa-footer-inner">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="/logo/Logo-WolfAuction.png" alt="WolfAuction" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--wa-brand);" />
            <span>© ${year} WolfAuction. Todos los derechos reservados.</span>
          </div>
          ${footerLinks}
        </div>
      </footer>
    `;
  }
}
