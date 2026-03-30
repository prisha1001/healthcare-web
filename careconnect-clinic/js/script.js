// Shared JS for CareConnect Clinic - Appointments linked to Bookings
document.addEventListener('DOMContentLoaded', function() {
  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      document.querySelector('nav ul').classList.toggle('active');
    });
  }

  // Form validation
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', e => {
      if (!validateForm(form)) {
        e.preventDefault();
      }
    });
  });

  // Login tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      const targetTab = document.querySelector(btn.dataset.tab);
      targetTab.classList.add('active');
      // Clear and set placeholders for role
      const emailInput = targetTab.querySelector('[type="email"]');
      const passInput = targetTab.querySelector('[type="password"]');
      emailInput.value = '';
      passInput.value = '';
      const role = btn.textContent.toLowerCase();
      emailInput.placeholder = role.charAt(0).toUpperCase() + role.slice(1) + ' Email';
      passInput.placeholder = 'Password';
      emailInput.focus();
    });
  });

  // Interactive login
  const loginForm = document.querySelector('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const activeContent = document.querySelector('.tab-content.active');
      const email = activeContent.querySelector('[type="email"]').value;
      const pass = activeContent.querySelector('[type="password"]').value;
      const activeTab = document.querySelector('.tab-btn.active').textContent.toLowerCase();
      const mockCreds = {
        patient: {email: 'patient@test.com', pass: 'pass123'},
        doctor: {email: 'doctor@test.com', pass: 'pass456'},
        admin: {email: 'admin@test.com', pass: 'pass789'}
      };
      const role = activeTab;
      const creds = mockCreds[role];
      if (email === creds.email && pass === creds.pass) {
        localStorage.setItem('userRole', role);
        localStorage.setItem('userEmail', email);
        document.getElementById('login-status').textContent = `Logged in as ${role.toUpperCase()}! Redirecting...`;
        document.getElementById('login-status').style.color = 'green';
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else {
        document.getElementById('login-status').textContent = `Invalid credentials for ${role.toUpperCase()}. Try ${creds.email}/${creds.pass}`;
        document.getElementById('login-status').style.color = 'red';
        const emailInput = activeContent.querySelector('[type="email"]');
        emailInput.focus();
      }
    });
  }

  // Smooth scroll
  document.querySelectorAll('a[href^=\"#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      document.querySelector(this.getAttribute('href')).scrollIntoView({
        behavior: 'smooth'
      });
    });
  });

  // Appointment booking - auto redirect to bookings
  const appointmentForm = document.getElementById('appointmentForm');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', e => {
      e.preventDefault();
      if (validateForm(appointmentForm)) {
        const inputs = appointmentForm.querySelectorAll('input:not([type="submit"]), select, textarea');
        const appointment = {
          name: inputs[0].value,
          email: inputs[1].value,
          phone: inputs[2].value,
          date: inputs[3].value,
          time: inputs[4].options[inputs[4].selectedIndex].text,
          doctor: inputs[5].options[inputs[5].selectedIndex].text,
          notes: inputs[6].value,
          status: 'Confirmed',
          id: Date.now()
        };
        let appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        appointments.unshift(appointment);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        alert('Booked! Redirecting to Bookings...');
        appointmentForm.reset();
        window.location.href = 'bookings.html';
      }
    });
  }

  // Bookings page
  const bookingsList = document.getElementById('bookings-list');
  if (bookingsList) {
    let appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
      appointments = appointments.filter(a => a.email === userEmail);
    }
    if (appointments.length === 0) {
      bookingsList.innerHTML = '<p style="text-align: center; font-size: 1.2rem;">No bookings. <a href="appointments.html">← Book now</a></p>';
    } else {
      bookingsList.innerHTML = appointments.map((a, index) => `
        <div class="card">
          <h4>${a.doctor}</h4>
          <p><strong>Date:</strong> ${a.date} | <strong>Time:</strong> ${a.time}</p>
          <p>${a.name} (${a.phone}) | ${a.email}</p>
          <span style="color: green; font-weight: bold;">${a.status}</span>
        </div>
      `).join('');
    }
  }
});

function validateForm(form) {
  let valid = true;
  const required = form.querySelectorAll('[required]');
  required.forEach(field => {
    if (!field.value.trim()) {
      field.style.borderColor = 'red';
      valid = false;
    } else {
      field.style.borderColor = '#ddd';
    }
  });
  const email = form.querySelector('[type="email"]');
  if (email && email.value && !/^[\\w-.]+@([\\w-]+\\.)+[\\w-]{2,4}$/i.test(email.value)) {
    email.style.borderColor = 'red';
    valid = false;
  }
  if (!valid) {
    alert('Please fill all fields correctly.');
  }
  return valid;
}

