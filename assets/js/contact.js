if (typeof emailjs !== 'undefined') {
    emailjs.init("YOUR_EMAILJS_PUBLIC_KEY");
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const loader = submitBtn.querySelector('.loader');
    const formMessage = document.getElementById('form-message');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // UI Loading State
        btnText.style.display = 'none';
        loader.style.display = 'inline-block';
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const templateParams = {
            user_name: formData.get('user_name'),
            user_email: formData.get('user_email'),
            user_phone: formData.get('user_phone'),
            project_type: formData.get('project_type'),
            budget: formData.get('budget'),
            message: formData.get('message')
        };

        try {
            // Replace with your EmailJS Service ID and Template ID
            const response = await emailjs.send(
                'YOUR_SERVICE_ID', 
                'YOUR_TEMPLATE_ID', 
                templateParams
            );

            if (response.status === 200) {
                formMessage.className = 'form-message success';
                formMessage.textContent = 'Thank you! Your inquiry has been sent successfully.';
                form.reset();
                
                // Optional: Save to Supabase as well
                // await saveInquiryToSupabase(templateParams);
            }
        } catch (error) {
            console.error('EmailJS Error:', error);
            formMessage.className = 'form-message error';
            formMessage.textContent = 'Failed to send. Please try again or contact us via WhatsApp.';
        } finally {
            btnText.style.display = 'inline';
            loader.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
});