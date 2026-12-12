(() => {
  'use strict';

  // Set to false once send_demo_mail.php is deployed on the server
  const DEMO_TRIAL_MODE = true;
  const CONTACT_POPUP_DELAY_MS = 5000;

  const DEMO_STEPS = [
    {
      elementId: 'inputStructure',
      title: 'Interactive Demo',
      desc: 'Welcome to the Protposer demo! Click Start to begin the guided interactive demo.',
      textValue: null,
      position: 'above',
      buttonText: 'Start'
    },
    {
      elementId: 'jobname',
      title: 'Step 1: Title for this job',
      desc: 'Give a unique title or identification name to your project.',
      textValue: 'protposer demo',
      position: 'left'
    },
    {
      elementId: 'inputTypeSection',
      title: 'Step 2: Choose Input Format',
      desc: 'Select one of three ways to provide your 3D structure:<ul><li><b>PDB ID:</b> Fetch directly from the Protein Data Bank.</li><li><b>AlphaFold:</b> Use an AlphaFold DB identifier.</li><li><b>Send file:</b> Upload your own custom .pdb file.</li></ul>For this demo, we will select <b>PDB ID</b>.',
      textValue: null,
      selectRadioId: 'radioPdb',
      position: 'left'
    },
    {
      elementId: 'pdb',
      title: 'Step 3: Input PDB ID',
      desc: 'Enter a Protein Data Bank code (e.g. 1FLV) to fetch the 3D structure.',
      textValue: '1flv',
      position: 'left'
    },
    {
      elementId: 'commonChain1',
      title: 'Step 4: Select Chain',
      desc: 'Specify which protein chain (e.g. A) within the structure should be analyzed.',
      textValue: 'A',
      position: 'right'
    },
    {
      elementId: 'email',
      title: 'Step 5: Email Address',
      desc: 'Provide an email address where job status updates and notifications are sent.',
      textValue: 'user@example.com',
      position: 'left'
    },
    {
      elementId: 'license',
      title: 'Step 6: Academic / Commercial License',
      desc: 'Enter your valid license required to perform calculations on the server.',
      textValue: '12345678',
      position: 'left'
    },
    {
      elementId: 'btn-fetch',
      title: 'Step 7: Submit Job',
      desc: 'Click "Fetch" to submit your structure to the Protposer server.',
      textValue: null,
      position: 'left'
    }
  ];

  let currentStep = 0;
  let typingTimer = null;
  let contactPopupTimer = null;
  let contactPopupShown = false;
  let contactFormInteracted = false;

  function lockDemoForm() {
    document.querySelectorAll('input[name="radioInput"]').forEach((radio) => {
      radio.checked = false;
      radio.disabled = true;
    });

    ['pdb', 'commonChain1', 'alphafold', 'commonChain2', 'fileToUpload', 'commonChain3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = true;
    });

    ['jobname', 'pdb', 'commonChain1', 'email', 'license'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.readOnly = true;
    });

    const btnFetch = document.getElementById('btn-fetch');
    if (btnFetch) btnFetch.disabled = true;

    const formProteins = document.getElementById('proteins');
    if (formProteins) formProteins.style.pointerEvents = 'none';
  }

  function positionTooltip(elementId, preferredPos) {
    const startPop = document.getElementById('demo-start');
    const normalPop = document.getElementById('demo-tooltip');
    if (!startPop || !normalPop) return;

    const tooltip = currentStep === 0 ? startPop : normalPop;
    const other = tooltip === startPop ? normalPop : startPop;
    other.style.display = 'none';

    const target = document.getElementById(elementId);
    if (!target) return;

    document.querySelectorAll('.demo-active-field').forEach((el) => {
      el.classList.remove('demo-active-field', 'demo-active-square');
    });

    const highlightBox = document.getElementById('demo-highlight');
    if (highlightBox) highlightBox.style.display = 'none';

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let rect = target.getBoundingClientRect();

    if (elementId === 'inputTypeSection' && highlightBox) {
      const firstCheck = document.getElementById('radioPdb')?.closest('.form-check');
      const lastCheck = document.getElementById('radioFile')?.closest('.form-check');

      if (firstCheck && lastCheck) {
        const r1 = firstCheck.getBoundingClientRect();
        const r2 = lastCheck.getBoundingClientRect();
        const padX = 8;
        const padY = 6;

        highlightBox.style.top = `${r1.top + scrollTop - padY}px`;
        highlightBox.style.left = `${r1.left + scrollLeft - padX}px`;
        highlightBox.style.width = `${Math.max(r1.width, r2.width) + padX * 2}px`;
        highlightBox.style.height = `${r2.bottom - r1.top + padY * 2}px`;
        highlightBox.style.display = 'block';

        rect = highlightBox.getBoundingClientRect();
      }
    } else {
      target.classList.add('demo-active-field');
      if (elementId === 'inputStructure' || elementId === 'launchPdb') {
        target.classList.add('demo-active-square');
      }
    }

    tooltip.style.display = 'block';
    tooltip.className = 'demo-pop';

    const tooltipHeight = tooltip.offsetHeight || 120;
    const tooltipWidth = tooltip.offsetWidth || 320;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const margin = 10;

    let top = 0;
    let left = 0;
    let arrowClass = 'arrow-left';

    if (preferredPos === 'above') {
      top = rect.top + scrollTop - tooltipHeight - 16;
      left = rect.left + scrollLeft + rect.width / 2 - tooltipWidth / 2;
      arrowClass = 'arrow-bottom';
    } else if (preferredPos === 'left') {
      const candidateLeft = rect.left + scrollLeft - (tooltipWidth + 16);
      const candidateRight = rect.right + scrollLeft + 16;

      if (candidateLeft >= margin) {
        top = rect.top + scrollTop + rect.height / 2 - tooltipHeight / 2;
        left = candidateLeft;
        arrowClass = 'arrow-right';
      } else if (candidateRight + tooltipWidth <= scrollLeft + viewportWidth - margin) {
        top = rect.top + scrollTop + rect.height / 2 - tooltipHeight / 2;
        left = candidateRight;
        arrowClass = 'arrow-left';
      } else {
        const aboveTop = rect.top + scrollTop - tooltipHeight - 16;
        if (aboveTop >= margin) {
          top = aboveTop;
          arrowClass = 'arrow-bottom';
        } else {
          top = rect.bottom + scrollTop + 16;
          arrowClass = 'arrow-top';
        }
        left = rect.left + scrollLeft + rect.width / 2 - tooltipWidth / 2;
      }
    } else {
      const candidateRight = rect.right + scrollLeft + 16;
      const candidateLeft = rect.left + scrollLeft - (tooltipWidth + 16);

      if (candidateRight + tooltipWidth <= scrollLeft + viewportWidth - margin) {
        top = rect.top + scrollTop + rect.height / 2 - tooltipHeight / 2;
        left = candidateRight;
        arrowClass = 'arrow-left';
      } else if (candidateLeft >= margin) {
        top = rect.top + scrollTop + rect.height / 2 - tooltipHeight / 2;
        left = candidateLeft;
        arrowClass = 'arrow-right';
      } else {
        const aboveTop = rect.top + scrollTop - tooltipHeight - 16;
        if (aboveTop >= margin) {
          top = aboveTop;
          arrowClass = 'arrow-bottom';
        } else {
          top = rect.bottom + scrollTop + 16;
          arrowClass = 'arrow-top';
        }
        left = rect.left + scrollLeft + rect.width / 2 - tooltipWidth / 2;
      }
    }

    const maxLeft = scrollLeft + viewportWidth - tooltipWidth - margin;
    if (left < scrollLeft + margin) left = scrollLeft + margin;
    if (left > maxLeft) left = Math.max(scrollLeft + margin, maxLeft);

    tooltip.classList.add(arrowClass);
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  }

  function showStepTooltip(index) {
    if (index >= DEMO_STEPS.length) return;
    const step = DEMO_STEPS[index];

    if (index === 0) {
      const startBtn = document.getElementById('start-btn');
      if (startBtn) startBtn.disabled = false;
    } else {
      const titleSpan = document.getElementById('tooltip-title-text');
      if (titleSpan) titleSpan.textContent = step.title;

      const descEl = document.getElementById('tooltip-desc');
      if (descEl) descEl.innerHTML = step.desc;

      const btnFetch = document.getElementById('btn-fetch');
      if (btnFetch) btnFetch.disabled = index !== DEMO_STEPS.length - 1;

      const btn = document.getElementById('tooltip-btn');
      if (btn) {
        btn.textContent = index === DEMO_STEPS.length - 1 ? 'Submit Job ▶' : 'Next ▶';
        btn.disabled = false;
      }

      const prevBtn = document.getElementById('prev-btn');
      if (prevBtn) {
        prevBtn.style.display = 'block';
        prevBtn.disabled = false;
      }
    }

    positionTooltip(step.elementId, step.position);
  }

  function animateTyping(element, text, callback) {
    if (!element || !text) {
      if (callback) callback();
      return;
    }

    if (typingTimer) clearInterval(typingTimer);

    element.value = '';
    element.focus();
    let i = 0;

    typingTimer = setInterval(() => {
      element.value += text[i];
      element.dispatchEvent(new Event('input', { bubbles: true }));
      i += 1;
      if (i >= text.length) {
        clearInterval(typingTimer);
        typingTimer = null;
        setTimeout(callback, 200);
      }
    }, 60);
  }

  function resetContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.reset();
      contactForm.classList.remove('d-none');
    }

    const contactSuccess = document.getElementById('contactSuccessMessage');
    if (contactSuccess) contactSuccess.classList.add('d-none');

    const contactError = document.getElementById('contactErrorMessage');
    if (contactError) {
      contactError.textContent = '';
      contactError.classList.add('d-none');
    }

    const btnSubmit = document.getElementById('btnSubmitContact');
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Send Message';
    }
  }

  function clearContactPopupTimer() {
    if (contactPopupTimer) {
      clearTimeout(contactPopupTimer);
      contactPopupTimer = null;
    }
  }

  function openContactPopup() {
    const overlay = document.getElementById('contact-popup-overlay');
    const card = document.getElementById('contact-card');
    if (!overlay || !card) return;

    overlay.appendChild(card);
    overlay.classList.remove('d-none');
    document.getElementById('contactPopupCloseBtn')?.classList.remove('d-none');
    document.getElementById('contactPopupDismissBtn')?.classList.remove('d-none');
    document.getElementById('contactSuccessCloseBtn')?.classList.remove('d-none');
    document.body.classList.add('contact-popup-open');
    contactPopupShown = true;

    const closeBtn = document.getElementById('contactPopupCloseBtn');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeContactPopup() {
    const overlay = document.getElementById('contact-popup-overlay');
    const slot = document.getElementById('contact-card-slot');
    const card = document.getElementById('contact-card');

    if (slot && card && card.parentElement !== slot) {
      slot.appendChild(card);
    }
    if (overlay) overlay.classList.add('d-none');
    document.getElementById('contactPopupCloseBtn')?.classList.add('d-none');
    document.getElementById('contactPopupDismissBtn')?.classList.add('d-none');
    document.getElementById('contactSuccessCloseBtn')?.classList.add('d-none');
    document.body.classList.remove('contact-popup-open');
  }

  function showResultsView() {
    const tooltip = document.getElementById('demo-tooltip');
    const startPop = document.getElementById('demo-start');
    if (tooltip) tooltip.style.display = 'none';
    if (startPop) startPop.style.display = 'none';

    const highlightBox = document.getElementById('demo-highlight');
    if (highlightBox) highlightBox.style.display = 'none';

    const mainContent = document.getElementById('main-page-content');
    if (mainContent) mainContent.classList.add('d-none');

    const iframe = document.getElementById('results-iframe');
    if (iframe) iframe.src = 'results.html';

    const resContainer = document.getElementById('results-container');
    if (resContainer) resContainer.classList.remove('d-none');

    clearContactPopupTimer();
    closeContactPopup();
    resetContactForm();
    contactPopupShown = false;
    contactFormInteracted = false;

    contactPopupTimer = setTimeout(() => {
      contactPopupTimer = null;
      const resultsVisible = resContainer && !resContainer.classList.contains('d-none');
      if (resultsVisible && !contactPopupShown && !contactFormInteracted) {
        openContactPopup();
      }
    }, CONTACT_POPUP_DELAY_MS);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function advanceDemo() {
    const tooltipBtn = document.getElementById('tooltip-btn');
    const prevBtn = document.getElementById('prev-btn');

    if (currentStep >= DEMO_STEPS.length) {
      showResultsView();
      return;
    }

    const step = DEMO_STEPS[currentStep];

    if (step.selectRadioId) {
      const radio = document.getElementById(step.selectRadioId);
      if (radio) radio.checked = true;

      const pdbInput = document.getElementById('pdb');
      const chainInput = document.getElementById('commonChain1');
      if (pdbInput) pdbInput.disabled = false;
      if (chainInput) chainInput.disabled = false;

      currentStep += 1;
      if (currentStep < DEMO_STEPS.length) showStepTooltip(currentStep);
    } else if (step.textValue) {
      const el = document.getElementById(step.elementId);
      if (tooltipBtn) {
        tooltipBtn.disabled = true;
        tooltipBtn.textContent = 'Writing...';
      }
      if (prevBtn) prevBtn.disabled = true;

      animateTyping(el, step.textValue, () => {
        currentStep += 1;
        if (currentStep < DEMO_STEPS.length) showStepTooltip(currentStep);
      });
    } else if (currentStep === DEMO_STEPS.length - 1) {
      currentStep += 1;
      if (tooltipBtn) {
        tooltipBtn.disabled = true;
        tooltipBtn.textContent = 'Processing...';
      }

      const elJobname = document.getElementById('jobname');
      const elPdb = document.getElementById('pdb');
      const elChain = document.getElementById('commonChain1');
      const elEmail = document.getElementById('email');

      setTimeout(() => {
        const cardForm = document.getElementById('inputStructure');
        if (cardForm) cardForm.classList.add('d-none');

        const spans = document.querySelectorAll('#launchPdb .list-group-item span');
        if (spans.length >= 5) {
          spans[0].textContent = '906';
          spans[1].textContent = elJobname ? elJobname.value : 'protposer demo';
          spans[2].textContent = elPdb ? elPdb.value : '1flv';
          spans[3].textContent = elChain ? elChain.value : 'A';
          spans[4].textContent = elEmail ? elEmail.value : 'user@example.com';
        }

        const cardSuccess = document.getElementById('launchPdb');
        if (cardSuccess) cardSuccess.classList.remove('d-none');

        const titleSpan = document.getElementById('tooltip-title-text');
        if (titleSpan) titleSpan.textContent = 'Job Submitted!';

        const descEl = document.getElementById('tooltip-desc');
        if (descEl) {
          descEl.textContent = 'The job has been queued. Click below to view the results.';
        }

        if (tooltipBtn) {
          tooltipBtn.textContent = 'See Results ▶';
          tooltipBtn.disabled = false;
        }

        positionTooltip('launchPdb', 'left');
      }, 600);
    } else {
      currentStep += 1;
      if (currentStep < DEMO_STEPS.length) showStepTooltip(currentStep);
    }
  }

  function stepBackDemo() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }

    if (currentStep <= 0) return;

    if (currentStep >= DEMO_STEPS.length) {
      const cardSuccess = document.getElementById('launchPdb');
      if (cardSuccess) cardSuccess.classList.add('d-none');

      const cardForm = document.getElementById('inputStructure');
      if (cardForm) cardForm.classList.remove('d-none');

      currentStep = DEMO_STEPS.length - 1;
      showStepTooltip(currentStep);
      return;
    }

    const leavingStep = DEMO_STEPS[currentStep];
    if (leavingStep.textValue) {
      const el = document.getElementById(leavingStep.elementId);
      if (el) el.value = '';
    }

    currentStep -= 1;

    const targetStep = DEMO_STEPS[currentStep];
    if (targetStep.selectRadioId) {
      const radio = document.getElementById(targetStep.selectRadioId);
      if (radio) radio.checked = false;

      const pdbInput = document.getElementById('pdb');
      const chainInput = document.getElementById('commonChain1');
      if (pdbInput) {
        pdbInput.value = '';
        pdbInput.disabled = true;
      }
      if (chainInput) {
        chainInput.value = '';
        chainInput.disabled = true;
      }
    } else if (targetStep.textValue) {
      const el = document.getElementById(targetStep.elementId);
      if (el) el.value = '';
    }

    showStepTooltip(currentStep);
  }

  async function submitContactForm(event) {
    event.preventDefault();

    const firstNameInput = document.getElementById('contactFirstName');
    const lastNameInput = document.getElementById('contactLastName');
    const institutionInput = document.getElementById('contactInstitution');
    const emailInput = document.getElementById('contactEmail');
    const topicInput = document.getElementById('contactTopic');
    const messageInput = document.getElementById('contactMessage');
    const hpInput = document.getElementById('contactHpWebsite');

    const contactForm = document.getElementById('contactForm');
    const contactSuccess = document.getElementById('contactSuccessMessage');
    const contactError = document.getElementById('contactErrorMessage');
    const btnSubmit = document.getElementById('btnSubmitContact');

    if (!emailInput || !emailInput.value) return;

    if (hpInput && hpInput.value !== '') {
      if (contactForm) contactForm.classList.add('d-none');
      if (contactSuccess) contactSuccess.classList.remove('d-none');
      return;
    }

    if (contactError) {
      contactError.textContent = '';
      contactError.classList.add('d-none');
    }

    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Sending...';
    }

    try {
      let data;
      if (DEMO_TRIAL_MODE) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        data = { status: 'success' };
      } else {
        const formData = new FormData();
        formData.append('first_name', firstNameInput ? firstNameInput.value.trim() : '');
        formData.append('last_name', lastNameInput ? lastNameInput.value.trim() : '');
        formData.append('institution', institutionInput ? institutionInput.value.trim() : '');
        formData.append('email', emailInput.value.trim());
        formData.append('inquiry_type', topicInput ? topicInput.value : '');
        formData.append('message', messageInput ? messageInput.value.trim() : '');
        formData.append('website_url_check', hpInput ? hpInput.value : '');
        formData.append('source', 'private-demo');

        const response = await fetch('send_demo_mail.php', { method: 'POST', body: formData });
        data = await response.json();
      }

      if (data.status === 'success') {
        if (contactForm) contactForm.classList.add('d-none');
        if (contactSuccess) contactSuccess.classList.remove('d-none');
      } else {
        if (contactError) {
          contactError.textContent = data.message || 'There was an issue sending your message. Please try again.';
          contactError.classList.remove('d-none');
        }
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.textContent = 'Send Message';
        }
      }
    } catch (error) {
      if (contactError) {
        contactError.textContent = 'Connection error with the server. Please try again.';
        contactError.classList.remove('d-none');
      }
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Send Message';
      }
    }
  }

  function resetDemo() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }

    const mainContent = document.getElementById('main-page-content');
    if (mainContent) mainContent.classList.remove('d-none');

    const resContainer = document.getElementById('results-container');
    if (resContainer) resContainer.classList.add('d-none');

    const cardSuccess = document.getElementById('launchPdb');
    if (cardSuccess) cardSuccess.classList.add('d-none');

    const cardForm = document.getElementById('inputStructure');
    if (cardForm) cardForm.classList.remove('d-none');

    const formProteins = document.getElementById('proteins');
    if (formProteins) formProteins.reset();

    ['jobname', 'pdb', 'commonChain1', 'email', 'license'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = '';
        el.removeAttribute('value');
      }
    });

    clearContactPopupTimer();
    closeContactPopup();
    contactPopupShown = false;
    contactFormInteracted = false;
    resetContactForm();

    lockDemoForm();
    currentStep = 0;
    showStepTooltip(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function repositionActiveTooltip() {
    const resContainer = document.getElementById('results-container');
    if (resContainer && !resContainer.classList.contains('d-none')) return;

    if (currentStep >= DEMO_STEPS.length) {
      positionTooltip('launchPdb', 'left');
    } else {
      const step = DEMO_STEPS[currentStep];
      if (step) positionTooltip(step.elementId, step.position);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('form').forEach((form) => form.reset());
    resetDemo();

    document.getElementById('start-btn')?.addEventListener('click', advanceDemo);
    document.getElementById('tooltip-btn')?.addEventListener('click', advanceDemo);
    document.getElementById('prev-btn')?.addEventListener('click', stepBackDemo);
    document.getElementById('btn-restart-demo')?.addEventListener('click', resetDemo);
    document.getElementById('btn-newjob')?.addEventListener('click', resetDemo);
    document.getElementById('btn-newtry')?.addEventListener('click', resetDemo);
    document.getElementById('contactForm')?.addEventListener('submit', submitContactForm);

    const contactFormEl = document.getElementById('contactForm');
    if (contactFormEl) {
      contactFormEl.addEventListener('focusin', () => {
        contactFormInteracted = true;
      });
      contactFormEl.addEventListener('input', () => {
        contactFormInteracted = true;
      });
    }

    document.getElementById('contactPopupCloseBtn')?.addEventListener('click', closeContactPopup);
    document.getElementById('contactPopupDismissBtn')?.addEventListener('click', closeContactPopup);
    document.getElementById('contactSuccessCloseBtn')?.addEventListener('click', closeContactPopup);

    const contactOverlay = document.getElementById('contact-popup-overlay');
    if (contactOverlay) {
      contactOverlay.addEventListener('click', (event) => {
        if (event.target === contactOverlay) closeContactPopup();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        const overlay = document.getElementById('contact-popup-overlay');
        if (overlay && !overlay.classList.contains('d-none')) {
          event.preventDefault();
          closeContactPopup();
          return;
        }
      }
      if (event.target?.closest('#contactForm')) return;
      if (document.querySelector('.modal.show')) return;
      const overlay = document.getElementById('contact-popup-overlay');
      if (overlay && !overlay.classList.contains('d-none')) return;
      const resContainer = document.getElementById('results-container');
      if (resContainer && !resContainer.classList.contains('d-none')) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        const btn = document.getElementById(currentStep === 0 ? 'start-btn' : 'tooltip-btn');
        if (btn && !btn.disabled) advanceDemo();
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(repositionActiveTooltip, 100);
    });
  });

  window.addEventListener('pageshow', () => {
    resetDemo();
  });
})();
