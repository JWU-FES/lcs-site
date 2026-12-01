/* Shared by kit-questions.html and dashboard.html */
(function (g) {
  var S = function (title, note, qs) { return { title: title, note: note, qs: qs }; };
  var T = function (id, short, label, help, extra) { return Object.assign({ id: id, short: short, label: label, help: help || '', type: 'text' }, extra || {}); };
  var sections = [
    S('The caravan', 'These go on the caravan pages. Estimates are fine.', [
      T('q1', 'Destination', 'Where is the caravan going?', 'Region or province, and what kind of schools (rural, primary…).'),
      T('q2', 'Date', 'When does it take place?', 'A date or a period is enough, e.g. “April 2027”.'),
      { id: 'q3', label: 'How many?', help: 'Targets are fine.', type: 'numbers', fields: [{ id: 'q3a', short: 'Pupils', label: 'Pupils', type: 'number' }, { id: 'q3b', short: 'Schools', label: 'Schools', type: 'number' }, { id: 'q3c', short: 'Student volunteers', label: 'Student volunteers', type: 'number' }] },
      T('q4', 'What the caravan brings', 'What does the caravan bring to the pupils?', 'Supplies, activities, workshops. Who leads them?', { type: 'long' }),
      T('q5', 'First edition', 'Is this the first edition?', '', { type: 'radio', options: ['Yes, first edition', 'No, it has run before'] }),
      T('q6', 'Previous results', 'If it ran before: any results to show?', 'Schools visited, pupils helped, photos, press.', { type: 'long' })
    ]),
    S('The budget', 'Amounts in MAD. Rough figures are fine for now.', [
      T('q7', 'Transport (MAD)', 'Transport', '', { type: 'number' }),
      T('q8', 'School supplies (MAD)', 'School supplies', '', { type: 'number' }),
      T('q9', 'Catering for volunteers (MAD)', 'Catering for volunteers', '', { type: 'number' }),
      T('q10', 'Printing and media (MAD)', 'Printing and media', '', { type: 'number' }),
      T('q11', 'Total budget (MAD)', 'Total budget (MAD)', '', { type: 'number' }),
      T('q12', 'Other costs', 'Any other cost?', '', { type: 'long' })
    ]),
    S('What a sponsor gets', 'Only promise what you can really deliver.', [
      T('q13', 'Sponsor benefits', 'Which of these can we offer?', '', { type: 'check', options: ['Logo on materials', 'Social media thank-you (Instagram and LinkedIn)', 'Mention at the handover', 'Photos and recap after the caravan', 'Banner / stand at events', 'Speaking slot'] }),
      T('q14', 'Other benefits', 'Anything else we can offer?', '', { type: 'long' })
    ]),
    S('Contact details for the kit', 'Who should sponsors reach?', [
      T('q15', 'Contact name', 'Contact name', ''),
      T('q16', 'Role', 'Role', ''),
      T('q17', 'Phone / WhatsApp', 'Phone / WhatsApp', '', { inputmode: 'tel', autocomplete: 'tel' }),
      T('q18', 'Club e-mail', 'Club e-mail', '', { inputmode: 'email', autocomplete: 'email' })
    ]),
    S('Facts to confirm', '', [
      T('q19', 'Academic year on the cover', 'Which academic year goes on the cover?', '', { placeholder: '2026–2027' }),
      T('q20', 'Figures correct', 'Are these figures correct?', '1,000+ students in the community · 100–150 active members a year · 10,000+ digital reach · 6 departments.', { type: 'radio', options: ['Yes, all correct', 'Some need changing'] }),
      T('q21', 'Corrected figures', 'If something is wrong, write the right figure', '', { type: 'long' }),
      T('q22', 'Partners to name', 'Partners we can name', 'Currently shown: HECF Business School, ALC Fès, Yanafus · EST Béni Mellal, Art Waves. Remove, add or confirm.', { type: 'long' }),
      T('q23', 'Partner logos', 'Can we show partner logos?', '', { type: 'radio', options: ['Yes', 'No, names only', 'Need to ask them'] }),
      T('q24', 'The First Step (May 2024)', 'The First Step (May 2024): attendees and speakers', 'Any numbers or notable names we can mention.', { type: 'long' }),
      T('q25', 'Fye9 (May 2025)', 'Fye9 L’Entrepreneur Li Fik (May 2025): speakers or sponsors to mention', '', { type: 'long' })
    ]),
    S('Language and format', '', [
      T('q26', 'Kit language', 'Which language should the kit be in?', '', { type: 'radio', options: ['French', 'English', 'Both', 'Arabic too'] }),
      T('q27', 'Separate caravan pages', 'Do we need a separate version of the caravan pages?', '', { type: 'radio', options: ['Yes', 'No, one kit is enough'] })
    ]),
    S('Photos and logos', 'Photos cannot be sent from this page. Send them separately by WhatsApp or e-mail.', [
      T('q28', 'Can send', 'Which can you send?', '', { type: 'check', options: ['The First Step', 'Fye9', 'A workshop', 'An outing', 'The team', 'Partner logos'] })
    ]),
    S('Anything else?', '', [
      T('q29', 'Anything else', 'Anything we forgot, or something you want in the kit', '', { type: 'long' })
    ])
  ];
  // flat list of answerable fields (31 = 29 questions, one of which has 3 fields)
  var fields = [];
  sections.forEach(function (s) { s.qs.forEach(function (q) { if (q.type === 'numbers') q.fields.forEach(function (f) { fields.push(f); }); else fields.push(q); }); });
  function val(a, id) { var v = a[id]; if (Array.isArray(v)) return v.join(', '); return v == null ? '' : String(v).trim(); }
  function answered(a) { return fields.filter(function (f) { return val(a, f.id) !== ''; }).length; }
  function format(a) {
    var lines = ['LCS sponsorship kit: my answers', ''];
    fields.forEach(function (f) { var v = val(a, f.id); if (v) lines.push(f.short + ': ' + v.replace(/\s*\n\s*/g, ' / ')); });
    return lines.join('\n');
  }
  g.KIT = { sections: sections, fields: fields, total: fields.length, val: val, answered: answered, format: format };
})(window);
