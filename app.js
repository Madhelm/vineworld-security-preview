(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Radish reference: words fade in from 0.18em to the right, over 760ms,
  // with 65ms between words and a 180ms offset for each explicit line.
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    const headingObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-playing');
        headingObserver.unobserve(entry.target);
      }
    }), { threshold: .18, rootMargin: '0px 0px -7% 0px' });
    $$('main h1, main h2').forEach(heading => {
      const label = heading.innerText.replace(/\s+/g, ' ').trim();
      let line = 0, word = 0;
      const split = element => {
        [...element.childNodes].forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            const fragment = document.createDocumentFragment();
            node.textContent.split(/(\s+)/).forEach(token => {
              if (!token) return;
              if (/^\s+$/.test(token)) { fragment.append(document.createTextNode(token)); return; }
              const wrapper = document.createElement('span');
              const ink = document.createElement('span');
              wrapper.className = 'heading-word';
              wrapper.setAttribute('aria-hidden', 'true');
              ink.className = 'heading-ink';
              ink.textContent = token;
              ink.style.setProperty('--word-delay', `${line * 180 + word++ * 65}ms`);
              wrapper.append(ink);
              fragment.append(wrapper);
            });
            node.replaceWith(fragment);
          } else if (node.nodeName === 'BR') { line++; word = 0; }
          else if (node.nodeType === Node.ELEMENT_NODE) split(node);
        });
      };
      split(heading);
      heading.setAttribute('aria-label', label);
      heading.classList.remove('reveal', 'is-visible');
      heading.classList.add('heading-entrance');
      headingObserver.observe(heading);
    });
  }
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    document.body.classList.add('js-motion');
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveals.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -25px 0px' });
    $$('.reveal').forEach(el => reveals.observe(el));
  }
  const contents = $('.article-contents-disclosure');
  if (contents) {
    const wideScreen = window.matchMedia('(min-width: 801px)');
    contents.open = wideScreen.matches;
    wideScreen.addEventListener('change', event => { contents.open = event.matches; });
  }
  const menu = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  const setMenu = open => { menu.setAttribute('aria-expanded', String(open)); mobileNav.hidden = !open; };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileNav).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) { setMenu(false); menu.focus(); }
  });
  document.addEventListener('click', event => { if (!mobileNav.hidden && !$('.header').contains(event.target)) setMenu(false); });
  window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

  if ('IntersectionObserver' in window) {
    const cards = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) $$('.service-pagination span').forEach((span, i) => span.classList.toggle('active', i === Number(entry.target.dataset.card)));
    }), { rootMargin: '-10% 0px -45% 0px', threshold: .1 });
    $$('.service-card').forEach(card => cards.observe(card));
  }

  const services = {
    onsite: { title: 'On-site security', kicker: 'Presence that reassures', intro: 'Professional armed and unarmed officers who become a familiar, dependable part of your environment. We build coverage around your location, operating hours and priorities.', points: ['Access control and visitor management', 'Interior, exterior and perimeter patrols', 'Lobby and reception security', 'Incident reporting and emergency response support'], selection: 'On-site security' },
    patrol: { title: 'Mobile patrols', kicker: 'Vigilance in motion', intro: 'Flexible security for large properties, multiple sites and the hours when your team is away. Scheduled and randomized checks create a visible deterrent and help identify concerns early.', points: ['Property, parking lot and perimeter inspections', 'Lock and unlock services', 'Alarm response and after-hours checks', 'Patrol reports and notification of security concerns'], selection: 'Mobile patrols' },
    executive: { title: 'Executive protection', kicker: 'Close by. A step ahead.', intro: 'Discreet, considered protection for executives, private clients and their families. Our approach starts with understanding your routines, assessing risk and planning ahead.', points: ['Close protection and residential coverage', 'Site assessments and advance planning', 'Travel security and route planning', 'Protective support for events and public appearances'], selection: 'Executive protection' },
    events: { title: 'Event security', kicker: 'A safer experience for everyone', intro: 'Security that works with your event, from the first arrival to the final departure. We coordinate with your team around the venue, audience and schedule.', points: ['Entry screening and credential verification', 'Crowd management and guest assistance', 'VIP and backstage access control', 'Emergency response and evacuation support'], selection: 'Event security' },
    firewatch: { title: 'Fire watch', kicker: 'Vigilance when systems are offline', intro: 'Focused coverage during fire alarm or sprinkler impairments, maintenance and construction. We discuss your site requirements and coordinate the scope of coverage with your team.', points: ['Patrols of designated areas', 'Monitoring for fire hazards and unsafe conditions', 'Detailed activity logs', 'Emergency notification and evacuation support'], selection: 'Fire watch' },
    construction: { title: 'Construction security', kicker: 'From groundbreaking to completion', intro: 'Protect your equipment, materials and project progress with coverage that adapts as your site changes.', points: ['Gate access and contractor verification', 'Equipment, material and perimeter protection', 'After-hours and overnight coverage', 'Mobile patrols and incident reporting'], selection: 'Construction security' },
    custom: { title: 'Built around your operation', kicker: 'One partner. A connected plan.', intro: 'Bring on-site officers, mobile patrols and specialist services together in a program that fits your risks and everyday operations. From one location to multiple sites.', points: ['Site-specific needs and risk assessment', 'Coverage aligned with your hours and priorities', 'Officer preparation and active supervision', 'Clear reporting and ongoing communication'], selection: 'Custom security program' }
  };
  const detailDialog = $('#detail-dialog');
  const consultDialog = $('#consult-dialog');
  let returnFocus = null;
  function openDialog(dialog, trigger) {
    if (trigger) returnFocus = trigger;
    setMenu(false);
    dialog.showModal();
    document.body.classList.add('modal-open');
  }
  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('modal-open');
        if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      }
    });
  });
  const detailConsult = $('#detail-consult');
  function fillDetails(data) {
    $('#detail-kicker').textContent = data.kicker;
    $('#detail-title').textContent = data.title;
    $('#detail-description').textContent = data.intro;
    const media = $('#detail-media');
    const photo = $('#detail-photo');
    const placeholder = $('.detail-placeholder');
    media.hidden = !data.selection;
    const servicePhotos = {
      'Event security': { name: 'event-security', alt: 'Event security officers welcoming guests and checking admission at a corporate gathering.' },
      'On-site security': { name: 'on-site-welcome-cropped', alt: 'Security officer welcoming a visitor at a reception desk.' },
      'Mobile patrols': { name: 'mobile-patrol-cropped', alt: 'Security officer using a radio beside a VINEWORLD Security Services mobile patrol vehicle.' },
      'Executive protection': { name: 'executive-protection', alt: 'Executive protection team in business attire beside a black vehicle outside a modern building.' }
    };
    const servicePhoto = servicePhotos[data.selection];
    photo.hidden = !servicePhoto;
    placeholder.hidden = Boolean(servicePhoto);
    if (servicePhoto) {
      photo.src = `./assets/photos/${servicePhoto.name}-1280.webp`;
      photo.srcset = `./assets/photos/${servicePhoto.name}-800.webp 800w, ./assets/photos/${servicePhoto.name}-1280.webp 1280w`;
      photo.sizes = '(max-width: 800px) 90vw, 640px';
      photo.alt = servicePhoto.alt;
    } else {
      photo.removeAttribute('src');
      photo.removeAttribute('srcset');
      photo.removeAttribute('sizes');
      const label = data.selection || 'Service image';
      $('.placeholder-label', placeholder).textContent = label;
      placeholder.setAttribute('aria-label', `${label}: photograph to follow`);
    }
    $('#detail-list').replaceChildren(...data.points.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    detailConsult.hidden = false;
    detailConsult.textContent = 'Let’s discuss your needs ↗';
    detailConsult.onclick = () => { const trigger = returnFocus; detailDialog.close(); openConsult(data.selection, trigger); };
  }
  $$('[data-service]').forEach(button => button.addEventListener('click', () => {
    fillDetails(services[button.dataset.service]);
    openDialog(detailDialog, button);
  }));
  function openConsult(selection, trigger) {
    const select = $('select[name="service"]');
    select.value = [...select.options].some(option => option.value === selection) ? selection : 'Not sure yet';
    $('#consult-form').hidden = false;
    $('#enquiry-ready').hidden = true;
    openDialog(consultDialog, trigger);
  }
  $$('[data-consult]').forEach(button => button.addEventListener('click', () => openConsult(button.dataset.consult, button)));

  const industries = {
    healthcare: { photo: { name: 'healthcare', width: 480, alt: 'Two security officers in blue shirts and security vests at a hospital entrance.' }, kicker: 'Healthcare', title: ['The VINEWORLD Difference in Healthcare Security Protection'], description: 'Healthcare facilities present unique security challenges that require specialized training, constant vigilance, and a patient-centered approach. Unlike traditional commercial properties, hospitals and healthcare campuses operate 24 hours a day, 365 days a year, serving diverse populations in constantly changing environments.', cta: 'Discuss your facility', selection: 'Healthcare', label: 'PEOPLE AT THE CENTER', path: 'M40 15h20v25h25v20H60v25H40V60H15V40h25Z' },
    commercial: { kicker: 'A place to work. A place to belong.', title: ['Welcoming spaces', 'Watchful protection'], description: 'Security for offices, business parks and residential communities. Professional officers who protect property while supporting tenants, residents and visitors.', cta: 'Discuss your property', selection: 'Commercial & residential', label: 'EVERYDAY PEACE OF MIND', path: 'M20 85V20h40v65M60 40h20v45M12 85h76M30 30h20M30 45h20M30 60h20M35 85V70h10v15M68 50h4m-4 15h4' },
    retail: { kicker: 'Confidence in every interaction', title: ['Protect your business', 'Welcome your guests'], description: 'A professional, approachable presence for shops, luxury retail and hospitality. Asset protection and access control that respect the experience you create.', cta: 'Discuss your business', selection: 'Retail & hospitality', label: 'SERVICE MEETS SECURITY', path: 'M20 35h60v50H20ZM35 35V25a15 15 0 0 1 30 0v10M20 48h60M42 85V65h16v20' },
    logistics: { kicker: 'Keep your operation moving', title: ['Critical assets', 'Considered protection'], description: 'Site security for warehouses, ports, data centers, manufacturing and energy facilities. Control access, monitor perimeters and support operational continuity.', cta: 'Discuss your operation', selection: 'Logistics & infrastructure', label: 'CONNECTED OPERATIONS', path: 'm15 30 35-20 35 20v40L50 90 15 70ZM15 30l35 20 35-20M50 50v40M32 20l35 20v20' },
    dealership: { photo: { name: 'auto-dealership', alt: 'Security officers patrolling the gate and vehicle lot at an auto dealership.' }, kicker: 'Auto dealership security', title: ['Protect your inventory', 'Welcome your customers'], description: 'A visible security presence for showrooms, service areas and vehicle lots. Site patrols, access control and after-hours coverage shaped around your dealership.', cta: 'Discuss your dealership', selection: 'Auto dealership security' },
    datacenter: { photo: { name: 'data-center', alt: 'Security officers checking access to a data center with server racks and a biometric reader.' }, kicker: 'Data center security', title: ['Secure access', 'Protected infrastructure'], description: 'Physical security for data centers and critical IT facilities. Access control, visitor verification and patrols help safeguard your people, equipment and operations.', cta: 'Discuss your data center', selection: 'Data center security' },
    education: { photo: { name: 'education', alt: 'Security officers speaking with a staff member outside an educational campus building.' }, kicker: 'Room to learn and thrive', title: ['Safer campuses', 'Stronger communities'], description: 'An attentive, approachable presence for schools and educational facilities. Visitor management, campus patrols and event support aligned with your community.', cta: 'Discuss your campus', selection: 'Education', label: 'PROTECTING POSSIBILITY', path: 'm10 35 40-20 40 20-40 20ZM25 44v25q25 20 50 0V44M90 35v38M85 80h10' },
    government: { kicker: 'A responsibility we understand', title: ['Public trust', 'Professional standards'], description: 'Security support for public facilities and financial institutions. Thoughtful access control, visible deterrence and coverage shaped around your operational requirements.', cta: 'Discuss your requirements', selection: 'Government & financial', label: 'ACCOUNTABILITY IN ACTION', path: 'm10 30 40-20 40 20ZM20 35v40m20-40v40m20-40v40m20-40v40M10 80h80M5 90h90' }
  };
  const tabs = $$('[data-industry]');
  function selectIndustry(tab, focus = false) {
    const data = industries[tab.dataset.industry];
    tabs.forEach(item => { item.setAttribute('aria-selected', String(item === tab)); item.tabIndex = item === tab ? 0 : -1; });
    const panel = $('#industry-panel');
    panel.setAttribute('aria-labelledby', tab.id);
    $('#industry-kicker').textContent = data.kicker;
    const title = $('#industry-title');
    title.replaceChildren(...data.title.flatMap((line, index) => index ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
    $('#healthcare-details').hidden = tab.dataset.industry !== 'healthcare';
    $('#industry-description').textContent = data.description;
    const placeholder = $('.industry-placeholder');
    const photo = $('#industry-image');
    photo.hidden = !data.photo;
    placeholder.hidden = Boolean(data.photo);
    if (data.photo) {
      photo.src = `./assets/photos/${data.photo.name}-${data.photo.width || 1280}.webp`;
      if (data.photo.width) {
        photo.removeAttribute('srcset');
        photo.removeAttribute('sizes');
      } else {
        photo.srcset = `./assets/photos/${data.photo.name}-800.webp 800w, ./assets/photos/${data.photo.name}-1280.webp 1280w`;
        photo.sizes = '(max-width: 800px) 90vw, 52vw';
      }
      photo.alt = data.photo.alt;
    } else {
      photo.removeAttribute('src');
      photo.removeAttribute('srcset');
      photo.removeAttribute('sizes');
      photo.alt = '';
    }
    $('.placeholder-label', placeholder).textContent = data.selection;
    placeholder.setAttribute('aria-label', `${data.selection}: photograph to follow`);
    const cta = $('#industry-cta');
    cta.firstChild.textContent = data.cta + ' ';
    cta.dataset.consult = data.selection;
    panel.classList.remove('switching');
    requestAnimationFrame(() => panel.classList.add('switching'));
    if (focus) tab.focus();
    if (panel.getBoundingClientRect().top < -100) {
      panel.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectIndustry(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectIndustry(tabs[next], true); }
    });
  });

  let emailBody = '';
  $('#consult-form').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const location = String(data.get('location')).trim();
    if (!name || !location) {
      const field = !name ? $('input[name="name"]') : $('input[name="location"]');
      field.setCustomValidity('Please enter ' + (!name ? 'your name.' : 'your location.'));
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
      return;
    }
    const service = String(data.get('service'));
    const company = String(data.get('company')).trim();
    emailBody = `Hello VINEWORLD Security Services,\n\nI’d like to discuss security coverage.\n\nName: ${name}\nEmail: ${email}\nCompany: ${company || 'Not provided'}\nLocation: ${location}\nService: ${service}\n\n${String(data.get('message')).trim() || 'Please contact me to discuss the right coverage.'}\n\nThank you,\n${name}`;
    $('#email-enquiry').href = `mailto:vineworld78@gmail.com?subject=${encodeURIComponent('Security enquiry — ' + service)}&body=${encodeURIComponent(emailBody)}`;
    $('#enquiry-text').textContent = emailBody;
    $('#copy-status').textContent = '';
    $('#consult-form').hidden = true;
    $('#enquiry-ready').hidden = false;
    $('#email-enquiry').focus();
  });
  $('#edit-enquiry').addEventListener('click', () => {
    $('#consult-form').hidden = false;
    $('#enquiry-ready').hidden = true;
    $('input[name="name"]').focus();
  });
  $('#copy-enquiry').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(`To: vineworld78@gmail.com\n\n${emailBody}`);
      $('#copy-status').textContent = 'Copied. Paste it into your email app to review and send.';
    } catch {
      $('.enquiry-preview').open = true;
      $('#copy-status').textContent = 'Select and copy the email text shown below.';
    }
  });

  $('[data-careers]').addEventListener('click', event => {
    fillDetails({ kicker: 'Purpose. Professionalism. People.', title: 'Build a career that matters', intro: 'Interested in joining VINEWORLD Security Services? We welcome enquiries from service-minded security professionals. Contact us about current opportunities and the qualifications for each role.', points: ['On-site armed and unarmed officers', 'Mobile patrol and healthcare security', 'Executive protection and event security', 'A commitment to integrity, communication and ongoing learning'] });
    detailConsult.textContent = 'Email about opportunities ↗';
    detailConsult.onclick = () => { window.location.href = 'mailto:vineworld78@gmail.com?subject=Career%20enquiry'; };
    openDialog(detailDialog, event.currentTarget);
  });
  $('[data-privacy]').addEventListener('click', event => {
    fillDetails({ kicker: 'Your information', title: 'A clear, simple enquiry', intro: 'The enquiry builder prepares an email on your device. Your details are not submitted through this website. You decide whether to send the email using your own email provider.', points: ['This website does not use analytics or advertising trackers.', 'The enquiry builder does not store your details in browser storage.', 'If you email or call us, your email or phone provider processes that communication.'] });
    detailConsult.hidden = true;
    openDialog(detailDialog, event.currentTarget);
  });
  $('#year').textContent = String(new Date().getFullYear());
})();
