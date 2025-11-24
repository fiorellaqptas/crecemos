// script.js
// Handles calendar rendering, appointment confirmation and contact form validation

document.addEventListener('DOMContentLoaded', function(){
  initCalendar();
  initAppointmentForm();
  initContactForm();
});

/* ------------------ Calendar ------------------ */
function initCalendar(){
  const calendarEl = document.getElementById('calendar');
  if(!calendarEl) return;

  let today = new Date();
  let currentMonth = today.getMonth();
  let currentYear = today.getFullYear();
  let selected = null;

  function render(){
    calendarEl.innerHTML = '';
    const monthHeader = document.createElement('div');
    monthHeader.className = 'month d-flex align-items-center justify-content-between';
    const title = document.createElement('h5');
    title.textContent = today.toLocaleString('es-ES',{month:'long'}) + ' ' + currentYear;
    const nav = document.createElement('div');
    nav.innerHTML = `<button class="btn btn-sm btn-outline" id="prev">&lt;</button> <button class="btn btn-sm btn-outline" id="next">&gt;</button>`;
    monthHeader.appendChild(title);
    monthHeader.appendChild(nav);
    calendarEl.appendChild(monthHeader);

    const grid = document.createElement('div');
    grid.className = 'calendar-grid';

    // add weekday headers
    const weekdays = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
    weekdays.forEach(w=>{
      const el = document.createElement('div');
      el.className = 'text-center fw-semibold small';
      el.textContent = w;
      grid.appendChild(el);
    });

    const firstOfMonth = new Date(currentYear, currentMonth, 1);
    // JS weekday: 0 Sun - 6 Sat. We'll transform to Monday-first
    let startOffset = (firstOfMonth.getDay() + 6) % 7; // 0=Mon
    const daysInMonth = new Date(currentYear, currentMonth+1, 0).getDate();

    // fill blanks
    for(let i=0;i<startOffset;i++){ const blank = document.createElement('div'); blank.className='day disabled'; grid.appendChild(blank); }

    for(let d=1; d<=daysInMonth; d++){
      const date = new Date(currentYear, currentMonth, d);
      const el = document.createElement('button');
      el.className = 'day';
      el.type = 'button';
      el.textContent = d;
      el.tabIndex = 0;
      // disable past dates
      const now = new Date(); now.setHours(0,0,0,0);
      if(date < now){ el.classList.add('disabled'); el.disabled=true; }

      el.addEventListener('click', ()=>{
        // clear previous
        const prev = calendarEl.querySelector('.day.selected');
        if(prev) prev.classList.remove('selected');
        el.classList.add('selected');
        selected = date;
        document.getElementById('selectedDate').value = selected.toLocaleDateString('es-ES');
        populateTimes();
      });

      grid.appendChild(el);
    }

    calendarEl.appendChild(grid);

    // navigation
    calendarEl.querySelector('#prev').addEventListener('click', ()=>{ currentMonth--; if(currentMonth<0){currentMonth=11; currentYear--;} render(); });
    calendarEl.querySelector('#next').addEventListener('click', ()=>{ currentMonth++; if(currentMonth>11){currentMonth=0; currentYear++} render(); });
  }

  render();

  function populateTimes(){
    const timeSelect = document.getElementById('timeSelect');
    timeSelect.innerHTML = '<option value="">-- Selecciona hora --</option>';
    const startHour = 9; const endHour = 17;
    for(let h = startHour; h<=endHour; h++){
      const opt = document.createElement('option');
      const hh = String(h).padStart(2,'0');
      opt.value = `${hh}:00`;
      opt.textContent = `${hh}:00`;
      timeSelect.appendChild(opt);

      const opt2 = document.createElement('option');
      opt2.value = `${hh}:30`;
      opt2.textContent = `${hh}:30`;
      timeSelect.appendChild(opt2);
    }
  }
}

/* ------------------ Appointment Form ------------------ */
function initAppointmentForm(){
  const form = document.getElementById('appointmentForm');
  if(!form) return;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    const date = document.getElementById('selectedDate').value;
    const time = document.getElementById('timeSelect').value;
    const msgEl = document.getElementById('appointmentMessage');
    if(!date || !time){
      msgEl.className = 'error';
      msgEl.textContent = 'Por favor selecciona fecha y hora.';
      return;
    }

    // simulate saving appointment (localStorage)
    const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
    appts.push({date,time,created:new Date().toISOString()});
    localStorage.setItem('appointments', JSON.stringify(appts));

    msgEl.className = 'success';
    msgEl.textContent = 'Tu cita ha sido registrada';
    form.reset();
    document.getElementById('selectedDate').value = '';
    document.getElementById('timeSelect').innerHTML = '<option value="">-- Selecciona hora --</option>';
  });
}

/* ------------------ Contact Form Validation ------------------ */
function initContactForm(){
  const form = document.getElementById('contactForm');
  if(!form) return;
  const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;

  form.addEventListener('submit', function(e){
    e.preventDefault();
    clearValidation();
    let valid = true;

    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');
    const terms = document.getElementById('terms');

    if(!name.value.trim()){ setInvalid(name, 'Por favor indica tu nombre.'); valid=false; }
    if(!email.value.trim() || !emailRegex.test(email.value.trim())){ setInvalid(email, 'Por favor indica un email válido.'); valid=false; }
    if(!subject.value.trim()){ setInvalid(subject, 'Indica el asunto.'); valid=false; }
    if(!message.value.trim()){ setInvalid(message, 'Escribe un mensaje.'); valid=false; }
    if(!terms.checked){ setInvalid(terms, 'Debes aceptar los términos.'); valid=false; }

    const msgEl = document.getElementById('contactMessage');
    if(!valid){ msgEl.className = 'error'; msgEl.textContent = 'Corrige los errores en el formulario.'; return; }

    // For prototype, simulate submission
    msgEl.className = 'success';
    msgEl.textContent = '¡Mensaje enviado! Nos pondremos en contacto pronto.';
    msgEl.style.color = getComputedStyle(document.documentElement).getPropertyValue('--green');
    form.reset();
  });

  function setInvalid(el, message){
    if(el.classList) el.classList.add('is-invalid');
    const fb = el.parentElement.querySelector('.invalid-feedback');
    if(fb) fb.textContent = message;
  }
  function clearValidation(){
    document.querySelectorAll('.is-invalid').forEach(n=>n.classList.remove('is-invalid'));
    document.getElementById('contactMessage').textContent='';
  }
}
