(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    document.body.classList.add('js-motion');
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveals.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -25px 0px' });
    $$('.reveal').forEach(el => reveals.observe(el));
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

  // Animate illustrative scenes only while visible. All motion also honors the pause control and OS preference.
  if ('IntersectionObserver' in window) {
    const scenes = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('scene-active', entry.isIntersecting);
    }), { threshold: .15 });
    $$('.iso-scene').forEach(scene => scenes.observe(scene));
  } else {
    $$('.iso-scene').forEach(scene => scene.classList.add('scene-active'));
  }
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('page-hidden', document.hidden));

  const motionButton = $('.motion-toggle');
  motionButton.addEventListener('click', () => {
    const paused = motionButton.getAttribute('aria-pressed') !== 'true';
    motionButton.setAttribute('aria-pressed', String(paused));
    $('.motion-label').textContent = paused ? 'Resume motion' : 'Pause motion';
    $('.pause-symbol').textContent = paused ? '▷' : 'Ⅱ';
    document.body.classList.toggle('motion-paused', paused);
  });
  if ('IntersectionObserver' in window) {
    const cards = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) $$('.service-pagination span').forEach((span, i) => span.classList.toggle('active', i === Number(entry.target.dataset.card)));
    }), { rootMargin: '-10% 0px -45% 0px', threshold: .1 });
    $$('.service-card').forEach(card => cards.observe(card));
  }

  const services = {
    onsite: { title: 'On-site security.', kicker: 'Presence that reassures', intro: 'Professional armed and unarmed officers who become a familiar, dependable part of your environment. We build coverage around your location, operating hours and priorities.', points: ['Access control and visitor management', 'Interior, exterior and perimeter patrols', 'Lobby and reception security', 'Incident reporting and emergency response support'], selection: 'On-site security' },
    patrol: { title: 'Mobile patrols.', kicker: 'Vigilance in motion', intro: 'Flexible security for large properties, multiple sites and the hours when your team is away. Scheduled and randomized checks create a visible deterrent and help identify concerns early.', points: ['Property, parking lot and perimeter inspections', 'Lock and unlock services', 'Alarm response and after-hours checks', 'Patrol reports and notification of security concerns'], selection: 'Mobile patrols' },
    executive: { title: 'Executive protection.', kicker: 'Close by. A step ahead.', intro: 'Discreet, considered protection for executives, private clients and their families. Our approach starts with understanding your routines, assessing risk and planning ahead.', points: ['Close protection and residential coverage', 'Site assessments and advance planning', 'Travel security and route planning', 'Protective support for events and public appearances'], selection: 'Executive protection' },
    events: { title: 'Event security.', kicker: 'A safer experience for everyone', intro: 'Security that works with your event, from the first arrival to the final departure. We coordinate with your team around the venue, audience and schedule.', points: ['Entry screening and credential verification', 'Crowd management and guest assistance', 'VIP and backstage access control', 'Emergency response and evacuation support'], selection: 'Event security' },
    firewatch: { title: 'Fire watch.', kicker: 'Vigilance when systems are offline', intro: 'Focused coverage during fire alarm or sprinkler impairments, maintenance and construction. We discuss your site requirements and coordinate the scope of coverage with your team.', points: ['Patrols of designated areas', 'Monitoring for fire hazards and unsafe conditions', 'Detailed activity logs', 'Emergency notification and evacuation support'], selection: 'Fire watch' },
    construction: { title: 'Construction security.', kicker: 'From groundbreaking to completion', intro: 'Protect your equipment, materials and project progress with coverage that adapts as your site changes.', points: ['Gate access and contractor verification', 'Equipment, material and perimeter protection', 'After-hours and overnight coverage', 'Mobile patrols and incident reporting'], selection: 'Construction security' },
    custom: { title: 'Built around your operation.', kicker: 'One partner. A connected plan.', intro: 'Bring on-site officers, mobile patrols and specialist services together in a program that fits your risks and everyday operations. From one location to multiple sites.', points: ['Site-specific needs and risk assessment', 'Coverage aligned with your hours and priorities', 'Officer preparation and active supervision', 'Clear reporting and ongoing communication'], selection: 'Custom security program' }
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
    healthcare: { kicker: 'A safer space for care', title: ['Protecting people.', 'Supporting healing.'], description: 'A calm, compassionate presence for patients, visitors and staff. Access control, de-escalation and security support that respects the care environment.', cta: 'Discuss your facility', selection: 'Healthcare', label: 'PEOPLE AT THE CENTER', path: 'M40 15h20v25h25v20H60v25H40V60H15V40h25Z' },
    commercial: { kicker: 'A place to work. A place to belong.', title: ['Welcoming spaces.', 'Watchful protection.'], description: 'Security for offices, business parks and residential communities. Professional officers who protect property while supporting tenants, residents and visitors.', cta: 'Discuss your property', selection: 'Commercial & residential', label: 'EVERYDAY PEACE OF MIND', path: 'M20 85V20h40v65M60 40h20v45M12 85h76M30 30h20M30 45h20M30 60h20M35 85V70h10v15M68 50h4m-4 15h4' },
    retail: { kicker: 'Confidence in every interaction', title: ['Protect your business.', 'Welcome your guests.'], description: 'A professional, approachable presence for shops, luxury retail and hospitality. Asset protection and access control that respect the experience you create.', cta: 'Discuss your business', selection: 'Retail & hospitality', label: 'SERVICE MEETS SECURITY', path: 'M20 35h60v50H20ZM35 35V25a15 15 0 0 1 30 0v10M20 48h60M42 85V65h16v20' },
    logistics: { kicker: 'Keep your operation moving', title: ['Critical assets.', 'Considered protection.'], description: 'Site security for warehouses, ports, data centers, manufacturing and energy facilities. Control access, monitor perimeters and support operational continuity.', cta: 'Discuss your operation', selection: 'Logistics & infrastructure', label: 'CONNECTED OPERATIONS', path: 'm15 30 35-20 35 20v40L50 90 15 70ZM15 30l35 20 35-20M50 50v40M32 20l35 20v20' },
    education: { kicker: 'Room to learn and thrive', title: ['Safer campuses.', 'Stronger communities.'], description: 'An attentive, approachable presence for schools and educational facilities. Visitor management, campus patrols and event support aligned with your community.', cta: 'Discuss your campus', selection: 'Education', label: 'PROTECTING POSSIBILITY', path: 'm10 35 40-20 40 20-40 20ZM25 44v25q25 20 50 0V44M90 35v38M85 80h10' },
    government: { kicker: 'A responsibility we understand', title: ['Public trust.', 'Professional standards.'], description: 'Security support for public facilities and financial institutions. Thoughtful access control, visible deterrence and coverage shaped around your operational requirements.', cta: 'Discuss your requirements', selection: 'Government & financial', label: 'ACCOUNTABILITY IN ACTION', path: 'm10 30 40-20 40 20ZM20 35v40m20-40v40m20-40v40m20-40v40M10 80h80M5 90h90' }
  };
  const tabs = $$('[data-industry]');
  function selectIndustry(tab, focus = false) {
    const data = industries[tab.dataset.industry];
    tabs.forEach(item => { item.setAttribute('aria-selected', String(item === tab)); item.tabIndex = item === tab ? 0 : -1; });
    const panel = $('#industry-panel');
    panel.setAttribute('aria-labelledby', tab.id);
    $('#industry-kicker').textContent = data.kicker;
    const title = $('#industry-title');
    title.replaceChildren(document.createTextNode(data.title[0]), document.createElement('br'), document.createTextNode(data.title[1]));
    $('#industry-description').textContent = data.description;
    $('#industry-symbol path').setAttribute('d', data.path);
    $('.industry-art-label').textContent = data.label;
    const cta = $('#industry-cta');
    cta.firstChild.textContent = data.cta + ' ';
    cta.dataset.consult = data.selection;
    panel.classList.remove('switching');
    requestAnimationFrame(() => panel.classList.add('switching'));
    if (focus) tab.focus();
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
    fillDetails({ kicker: 'Purpose. Professionalism. People.', title: 'Build a career that matters.', intro: 'Interested in joining VINEWORLD Security Services? We welcome enquiries from service-minded security professionals. Contact us about current opportunities and the qualifications for each role.', points: ['On-site armed and unarmed officers', 'Mobile patrol and healthcare security', 'Executive protection and event security', 'A commitment to integrity, communication and ongoing learning'] });
    detailConsult.textContent = 'Email about opportunities ↗';
    detailConsult.onclick = () => { window.location.href = 'mailto:vineworld78@gmail.com?subject=Career%20enquiry'; };
    openDialog(detailDialog, event.currentTarget);
  });
  $('[data-privacy]').addEventListener('click', event => {
    fillDetails({ kicker: 'Your information', title: 'A clear, simple enquiry.', intro: 'The enquiry builder prepares an email on your device. Your details are not submitted through this website. You decide whether to send the email using your own email provider.', points: ['This website does not use analytics or advertising trackers.', 'The enquiry builder does not store your details in browser storage.', 'If you email or call us, your email or phone provider processes that communication.'] });
    detailConsult.hidden = true;
    openDialog(detailDialog, event.currentTarget);
  });
  $('#year').textContent = String(new Date().getFullYear());
})();
