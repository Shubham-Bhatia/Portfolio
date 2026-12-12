/* Edit these templates once: homepage and every solution page use them. */
(() => {
  const root = new URL("../", document.currentScript.src);
  const templates = {
    "navbar": `<nav class="navbar" aria-label="Main navigation">
      <a class="navbar__brand" href="./index.html" aria-label="CTPL home"><img class="navbar__logo" src="./assets/ctpl-logo.svg" alt="CTPL" width="100" height="24"></a>
      <button class="navbar__toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navbar-links"><svg viewBox="0 0 24 18" fill="none" aria-hidden="true"><path class="navbar__line navbar__line--top" d="M1 5H23" stroke="currentColor" stroke-width="2"/><path class="navbar__line navbar__line--bottom" d="M1 13H23" stroke="currentColor" stroke-width="2"/></svg></button>
      
<div class="navbar__links" id="navbar-links">
  <a href="./about.html">About</a>

  <div class="navbar__solutions">
    <a class="navbar__solutions-trigger" href="./index.html#growth" aria-expanded="false" aria-controls="solutions-menu">Solutions &amp; Products</a>

    <div class="navbar__mega" id="solutions-menu">
      <div class="navbar__mega-growth">
        <h2>Growth<br><strong>Solution</strong></h2>
        <div class="navbar__mega-list">
          <a href="./solutions/admission-xlerator.html">Admission <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Xlerator</span></a>
          <a href="./solutions/admission-xlerator-online.html">Admission <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Xlerator</span> Online</a>
          <a href="./solutions/outreach.html"><span class="navbar__word--purple">Outreach</span> <br class="navbar__mobile-name-break">Engagements</a>
          <a href="./solutions/digital-xlerator.html">Digital <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Xlerator</span></a>
          <a href="./solutions/talent-xlerator.html">Talent <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Xlerator</span></a>
          <a href="./solutions/brand-consulting.html"><span class="navbar__word--purple">Brand</span> <br class="navbar__mobile-name-break">Consulting</a>
        </div>
      </div>

      <div class="navbar__mega-previews" aria-hidden="true">
        <img src="./assets/navbar-office-team-bw.webp" alt="">
      </div>

      <div class="navbar__mega-tech">
        <h2>Technology<br><strong>Solutions</strong></h2>

        <div class="navbar__mega-list navbar__mega-list--tech">
          <a class="navbar__srem" href="./srem.html" aria-label="SREM">
            <img src="./assets/srem-logo.svg" width="74" height="18" alt="SREM">
          </a>
          <a href="./srem.html#campus-management"><span class="navbar__word--blue">Campus</span> <br class="navbar__mobile-name-break">Management</a>
          <a href="./srem.html#marketing-automation">Marketing <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Automation</span></a>
          <a href="./srem.html#campaign-management"><span class="navbar__word--purple">Campaign</span> <br class="navbar__mobile-name-break">Management</a>
          <a href="./srem.html#entrance-exams">Entrance <br class="navbar__mobile-name-break"><span class="navbar__word--blue">Exams</span></a>
          <a href="./srem.html#mobile-crm">Mobile <br class="navbar__mobile-name-break"><span class="navbar__word--teal">CRM</span></a>
          <a href="./intelligence.html#ai-counsellor">AI <br class="navbar__mobile-name-break">Counsellor</a>
          <a href="./intelligence.html#ai-chatbot">AI <br class="navbar__mobile-name-break">Chatbot</a>
          <a href="./intelligence.html#ai-calling-agents">AI Calling <br class="navbar__mobile-name-break">Agents</a>
          <a href="./intelligence.html#admission-prediction">Admission <br class="navbar__mobile-name-break">Prediction</a>
          <a href="./intelligence.html#conversation-intelligence">Conversation <br class="navbar__mobile-name-break">Intelligence</a>
          <a href="./intelligence.html#smart-automation">Smart <br class="navbar__mobile-name-break"><span class="navbar__word--pink">Automation</span></a>
        </div>
      </div>
    </div>
  </div>

  <a href="./nextgen.html">NextGen</a>
  <a href="./partner-connect.html">Partner Connect</a>
  <a href="./clients.html">Clients</a>
  <a href="https://creanovation.ctpl.io/contact.php">Contact</a>
</div>

    </nav>`,
    "faq-form": `<section class="faqs" aria-labelledby="faqs-title">
        <hr class="faqs__intro-divider" aria-hidden="true">
        <div class="faqs__slide faqs__slide--questions">
        <div class="faqs__layout">
          <h2 class="section-label section-label--stacked faqs__label" id="faqs-title"><span>QUESTIONS WE</span><span><strong>GET ASKED <b class="faqs__accent">A LOT</b></strong></span></h2>
          <div class="faqs__list">
<details class="faqs__item" name="ctpl-faq" open><summary>What does CTPL do?</summary><p>CTPL helps universities grow through admissions support, technology, AI tools, learning programmes and a nationwide partner network.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>Which parts of the admission journey can CTPL support?</summary><p>From student enquiries and counselling to application tracking, document verification and fee submission, CTPL helps institutions manage the admission journey.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>How can AI help our admissions team?</summary><p>Our AI solutions help answer student queries, qualify leads, automate follow-ups and identify prospective students who are more likely to enrol.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>Can we choose specific solutions for our university?</summary><p>Yes. You can explore individual solutions or a combination of services based on your institution’s needs and growth priorities.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>What is NextGen Academy?</summary><p>NextGen Academy brings together degree programmes, micro-credentials and professional certifications to support career-focused learning.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>How can we explore a partnership with CTPL?</summary><p>Fill in the enquiry form below. Share your institution’s details and requirements, and our team will contact you to discuss the next steps.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>What is CTPL Partner Connect?</summary><p>CTPL Partner Connect brings admission partners together through a shared platform for lead management, training and regional outreach.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>What is SREM?</summary><p>SREM is CTPL’s technology platform for managing student relationships and enrolment workflows, helping teams track enquiries, communication and admission progress.</p></details>
<details class="faqs__item" name="ctpl-faq"><summary>How does CTPL help universities reach more students?</summary><p>CTPL combines digital campaigns, regional outreach and its partner network to help universities connect with prospective students across different regions.</p></details>
          </div>
        </div>
        </div>
        <div class="enquiry__backdrop">
        <div class="faqs__slide faqs__slide--enquiry solution-card-surface" id="enquiry">
          <div class="enquiry__ambient" aria-hidden="true"><span class="enquiry__ellipse enquiry__ellipse--left"></span><span class="enquiry__ellipse enquiry__ellipse--right"></span></div>

          <div class="enquiry__layout">
            <form class="enquiry__form enquiry__form--columns">
              <div class="enquiry__intro">
                <h3 class="enquiry__title">Have More<br>Questions ?<span>Let us call you back</span></h3>
                <label class="enquiry__consent"><input name="consent" type="checkbox" required/><span>I agree to receive information<br>regarding my submitted enquiry *</span></label>
              </div>
              <div class="enquiry__details">
                <div class="enquiry__fields">
                  <label class="enquiry__half">Name<input name="fullName" autocomplete="name" required placeholder="Your full name"/></label>
                  <label class="enquiry__half">Phone<span class="enquiry__phone"><select name="countryCode" aria-label="Country calling code"><option value="+91">🇮🇳 +91</option><option value="+1">+1</option><option value="+44">+44</option><option value="+971">+971</option><option value="+65">+65</option></select><input name="mobile" type="tel" autocomplete="tel-national" required placeholder="Mobile number"/></span></label>
                  <label>Company<input name="company" autocomplete="organization" required placeholder="Company / Institute"/></label>
                  <label>Designation<input name="designation" autocomplete="organization-title" required placeholder="Your designation"/></label>
                  <label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@company.com"/></label>
                  <label class="enquiry__purpose enquiry__wide">Purpose<textarea name="purpose" rows="2" required placeholder="How can we help?"></textarea></label>
                </div>
                <div class="enquiry__submit-row"><button class="enquiry__submit" type="submit">Submit <span aria-hidden="true">→</span></button></div>
                <p class="enquiry__status" role="status"></p>
              </div>
            </form>
          </div>
        </div>
        </div>
      </section>`,
    "footer": `<footer id="contact" class="footer-shell" aria-label="CTPL footer"><div class="site-footer" aria-label="CTPL directory">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <img class="site-footer__logo" src="./assets/0a144baf-0b71-4248-a89a-df527808ce54.svg" alt="CTPL.io" width="90" height="21">
          <p><strong>One Partner</strong> for<br><span style="white-space: nowrap">every dimension</span><br>of <strong>University's Growth</strong></p>
        </div>
        <div class="site-footer__connect"><h2>Let’s Get Connected</h2><div class="site-footer__socials" aria-label="Social media"><a href="https://www.facebook.com/ctplofficial" aria-label="Facebook" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3h-4v-8h2.5l.4-3H15V9c0-.9.3-1.5 1.5-1.5H18V4.8a18 18 0 0 0-2.2-.2C13.6 4.6 12 6 12 8.5V11H9.5v3H12v8H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z"/></svg></a><a href="https://www.instagram.com/ctpl.official/" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm5.5-4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg></a><a href="https://www.linkedin.com/company/ctplofficial/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 7v10h3V9H6Zm1.5-4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM11 9v10h3v-5.3c0-1.4.6-2.1 1.6-2.1 1.1 0 1.4.8 1.4 2.1V19h3v-5.9c0-2.7-1.4-4.1-3.5-4.1-1.3 0-2.1.6-2.5 1.3V9h-3Z"/></svg></a></div></div></div></div>

    <div class="footer-end footer-end--reference" aria-label="CTPL offices and copyright">
      <div class="footer-end__copyright-row"><p class="footer-end__copyright">All Rights Reserved © CTPL 2027</p><hr></div>
      <div class="footer-end__brand-mask" aria-hidden="true"><img class="footer-end__background-brand" src="./assets/footer-large-logo.svg" alt="" aria-hidden="true"></div>
    </div></footer>`,
  };
  templates['form-only'] = '<section class="faqs" aria-label="Enquiry form">' + templates['faq-form'].slice(templates['faq-form'].indexOf('<div class="enquiry__backdrop">'));
  document.querySelectorAll('[data-ctpl-component]').forEach(mount => {
    const template = templates[mount.dataset.ctplComponent];
    if (!template) return;
    mount.innerHTML = template.replace(/(src|href)="\.\/([^"\n]+)"/g, (_, attribute, path) => `${attribute}="${new URL(path, root).href}"`);
  });


  // Local file exports have no server to resolve clean URL routes.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(link => {
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#')) return;
      const url = new URL(raw.startsWith('/') ? raw.slice(1) : raw, raw.startsWith('/') ? root : location.href);
      if (url.protocol !== 'file:') return;
      if (/\/(srem|intelligence)\/?$/.test(url.pathname)) url.pathname = url.pathname.replace(/\/?$/, '.html');
      link.href = url.href;
    });
  }


      const navbar = document.querySelector('.navbar');
      const syncNavbarScrollFill = () => navbar.classList.toggle('is-at-top', window.scrollY <= 1);
      syncNavbarScrollFill();
      addEventListener('scroll', syncNavbarScrollFill, {passive:true});

      const navContrastTargets = [...navbar.querySelectorAll('.navbar__brand, .navbar__links a, .navbar__toggle')];
      function updateNavbarContrast() {
        navContrastTargets.forEach(target => {
          const bounds = target.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          const x = bounds.left + bounds.width / 2;
          const y = bounds.top + bounds.height / 2;
          const underneath = document.elementsFromPoint(x, y).find(element => !navbar.contains(element) && element !== navbar);
          const lightCurtain = underneath?.closest('.promise');
          let dark = !lightCurtain && !!underneath?.closest('.site-footer, .footer-end, [data-nav-dark]');
          if (target.classList.contains('navbar__brand')) {
            dark = [bounds.left + 1, x, bounds.right - 1].every(sampleX => {
              const background = document.elementsFromPoint(sampleX, y).find(element => !navbar.contains(element) && element !== navbar);
              return !background?.closest('.promise') && !!background?.closest('.site-footer, .footer-end, [data-nav-dark]');
            });
          }
          target.classList.toggle('is-on-dark', dark);
        });
        const navBounds = navbar.getBoundingClientRect();
        const behind = document.elementsFromPoint(window.innerWidth / 2, navBounds.top + navBounds.height / 2)
          .find(element => !navbar.contains(element) && element !== navbar);
        navbar.classList.toggle('is-on-dark', !behind?.closest('.promise') && !!behind?.closest('.site-footer, .footer-end, [data-nav-dark]'));
      }
      const navToggle = document.querySelector('.navbar__toggle');
      const navLinks = document.querySelector('.navbar__links');
      navToggle.addEventListener('click', () => {
        const open = navToggle.getAttribute('aria-expanded') !== 'true';
        navToggle.setAttribute('aria-expanded', String(open));
        navLinks.classList.toggle('is-open', open);
        navbar.classList.toggle('is-menu-open', open);
        document.documentElement.classList.toggle('has-mobile-menu', open && matchMedia('(max-width:700px)').matches);
      });
      function closeNavMenu() {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
        navbar.classList.remove('is-menu-open');
        document.documentElement.classList.remove('has-mobile-menu');
      }
      window.addEventListener('resize', closeNavMenu);
      document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNavMenu(); });
      document.addEventListener('click', event => { if (!navbar.contains(event.target)) closeNavMenu(); });
      navbar.addEventListener('pointerleave', () => { if (matchMedia('(min-width:701px)').matches) closeNavMenu(); });
      navLinks.addEventListener('click', event => {
        if (event.target.closest('a') && !event.target.closest('.navbar__solutions-trigger')) {
          navToggle.setAttribute('aria-expanded', 'false');
          navLinks.classList.remove('is-open');
        navbar.classList.remove('is-menu-open');
        document.documentElement.classList.remove('has-mobile-menu');
        }
      });

  let contrastFrame = false;
  const scheduleContrast = () => {
    if (contrastFrame) return;
    contrastFrame = true;
    requestAnimationFrame(() => { contrastFrame = false; updateNavbarContrast(); });
  };
  addEventListener('scroll', scheduleContrast, {passive: true});
  addEventListener('resize', scheduleContrast);
  document.fonts.ready.then(scheduleContrast);
  const solutionsMenu = document.querySelector('.navbar__solutions');
  if (solutionsMenu) {
    const trigger = solutionsMenu.querySelector('.navbar__solutions-trigger');
    const setOpen = open => { solutionsMenu.classList.toggle('is-open', open); trigger.setAttribute('aria-expanded', String(open)); };
    solutionsMenu.addEventListener('mouseenter', () => { if (matchMedia('(min-width:701px)').matches) setOpen(true); });
    solutionsMenu.addEventListener('mouseleave', () => { if (matchMedia('(min-width:701px)').matches) setOpen(false); });
    solutionsMenu.addEventListener('focusin', () => { if (matchMedia('(min-width:701px)').matches) setOpen(true); });
    solutionsMenu.addEventListener('focusout', e => { if (!solutionsMenu.contains(e.relatedTarget)) setOpen(false); });
    trigger.addEventListener('click', e => { e.preventDefault(); setOpen(!solutionsMenu.classList.contains('is-open')); });
    solutionsMenu.querySelectorAll('.navbar__mega a').forEach(link => {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        solutionsMenu.classList.add('is-dismissed');
        navbar.classList.remove('is-menu-open');
        document.documentElement.classList.remove('has-mobile-menu');
        const mobileLinks = navbar.querySelector('.navbar__links');
        mobileLinks?.classList.remove('is-open');
        navbar.querySelector('.navbar__toggle')?.setAttribute('aria-expanded', 'false');
        link.blur();
        const destination = new URL(link.href);
        const samePage = destination.origin === window.location.origin && destination.pathname.replace(/\/index\.html$/, '/') === window.location.pathname.replace(/\/index\.html$/, '/');
        if (samePage) {
          const target = destination.hash ? document.querySelector(destination.hash) : null;
          if (target) {
            target.scrollIntoView({behavior: 'smooth', block: 'start'});
            history.replaceState(null, '', destination.hash);
          } else {
            window.scrollTo({top: 0, behavior: 'smooth'});
          }
        } else {
          window.location.assign(destination.href);
        }
      });
    });
    solutionsMenu.addEventListener('mouseleave', () => solutionsMenu.classList.remove('is-dismissed'));
    trigger.addEventListener('click', () => solutionsMenu.classList.remove('is-dismissed'));
    solutionsMenu.addEventListener('keydown', e => { if (e.key === 'Escape') { setOpen(false); trigger.focus(); setOpen(false); } });
  }
  updateNavbarContrast();
  window.CTPLShared = {updateNavbarContrast};


      (() => {
        document.querySelectorAll('.footer-shell').forEach(section => {
          const glow=document.createElement('span');
          glow.className='footer__cursor-glow'; glow.setAttribute('aria-hidden','true');
          section.prepend(glow);
          let x=0,y=0,frame=0;
          section.addEventListener('pointermove',event=>{
            if(event.pointerType==='touch')return;
            const bounds=section.getBoundingClientRect();x=event.clientX-bounds.left;y=event.clientY-bounds.top;
            glow.classList.add('is-active');
            if(!frame)frame=requestAnimationFrame(()=>{
              glow.style.transform=`translate(${x-96}px, ${y-96}px)`;frame=0;
            });
          },{passive:true});
          section.addEventListener('pointerleave',()=>glow.classList.remove('is-active'));
        });
      })();
    

      (() => {
        const form = document.querySelector('.enquiry__form');
        if (!form) return;
        form.addEventListener('submit',event=>{
          event.preventDefault();
          form.querySelector('.enquiry__status').textContent='Online enquiry submission is not connected yet.';
        });
      })();
    

      (() => {
        const nav = document.querySelector('.navbar');
        const syncHeroHeader = () => {
          if (!nav.classList.contains('is-menu-open')) document.documentElement.style.setProperty('--hero-nav-height', `${nav.getBoundingClientRect().height}px`);
        };
        new ResizeObserver(syncHeroHeader).observe(nav);
        syncHeroHeader();
      })();
    

})();