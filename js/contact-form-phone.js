'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('master-modal');
  const modalContent = document.getElementById('modal-content-area');

  if (!modal || !modalContent) {
    console.error('Could not initialize the contact form: the modal is unavailable.');
    return;
  }

  window.openContactModal = () => {
    const isArabic = document.documentElement.lang === 'ar';
    const labels = isArabic
      ? {
          heading: 'يسعدني تلقي رسالتك في أي وقت',
          name: 'الاسم',
          email: 'البريد الإلكتروني',
          phone: 'رقم الهاتف (اختياري)',
          message: 'رسالتك...',
          send: 'إرسال الرسالة',
          sending: 'جاري الإرسال...',
          error: 'خطأ - حاول مرة أخرى',
        }
      : {
          heading: 'Feel free to drop me a message',
          name: 'Name',
          email: 'Email',
          phone: 'Phone Number (Optional)',
          message: 'Message',
          send: 'Send Message',
          sending: 'Sending...',
          error: 'Error - Try Again',
        };

    modalContent.innerHTML = `
      <div class="contact-form-wrapper">
        <h3>${labels.heading}</h3>
        <form class="ajax-contact-form" id="ajax-contact-form">
          <input
            autocomplete="off"
            type="text"
            name="user_name"
            placeholder="${labels.name}"
            aria-label="${labels.name}"
            required
          >
          <input
            autocomplete="off"
            type="email"
            name="user_email"
            id="form_email"
            placeholder="${labels.email}"
            aria-label="${labels.email}"
            required
          >
          <input
            autocomplete="tel"
            type="tel"
            name="user_phone"
            placeholder="${labels.phone}"
            aria-label="${labels.phone}"
          >
          <textarea
            name="user_message"
            placeholder="${labels.message}"
            aria-label="${labels.message}"
            required
          ></textarea>
          <button type="submit" id="form-submit-btn" class="btn btn-primary">
            <span class="button-content">
              <span>${labels.send}</span>
              <span aria-hidden="true">${labels.send}</span>
            </span>
          </button>
        </form>
      </div>
    `;

    modal.classList.add('active', 'modal-contact');

    const form = modalContent.querySelector('#ajax-contact-form');
    const submitButton = form.querySelector('#form-submit-btn');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      submitButton.disabled = true;
      submitButton.innerText = labels.sending;

      try {
        const response = await fetch('contact.php', {
          method: 'POST',
          body: new FormData(form),
        });
        const result = await response.json();

        if (result.status !== 'success') {
          throw new Error(result.message || 'The message could not be sent.');
        }

        closeMasterModal();
        setTimeout(() => startConversationFlow('msg_success'), 500);
      } catch (error) {
        console.error('Submission Error:', error);
        submitButton.innerText = labels.error;
        submitButton.disabled = false;
      }
    });
  };
});
