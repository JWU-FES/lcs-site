/* Single source of truth for kit-questions.html and dashboard.html (question set v2).
   Every question has a stable id. Answers are stored as { id: value }.
   Extra keys: "<id>__fix" (text shown on "No, it is…" for confirm questions)
               "<id>__other" (text for a radio's "Other" option). */
(function (g) {
  var YES = 'Yes, correct', NO = 'No, it is…';
  var S = function (title, note, qs) { return { title: title, note: note, qs: qs }; };
  var Q = function (id, short, label, help, extra) { return Object.assign({ id: id, short: short, label: label, help: help || '', type: 'text' }, extra || {}); };
  var C = function (id, short, label, help) { return Q(id, short, label, help, { type: 'confirm', options: [YES, NO] }); };

  var sections = [
    S('The caravan', 'Already known: Fès to Taounate, 75 children, 20 volunteers, one school. Estimates are fine.', [
      Q('c_date', 'Caravan date', 'When does the caravan take place?', 'A date or a period, e.g. “Saturday 14 March 2027”.'),
      Q('c_school', 'School', 'Which school and village in Taounate?', 'Name of the school and the commune. Leave empty if it should not be shown.'),
      C('c_counts', 'Caravan numbers', 'Confirm the numbers', '75 children, 20 volunteers, 1 school.'),
      Q('c_need', 'School situation', 'What is the school’s situation today?', 'How many classrooms, what condition, what is missing. Sponsors want to see the need.', { type: 'long' }),
      Q('c_consent', 'Photo permission', 'Do we have permission to show photos of the school and children?', '', { type: 'radio', options: ['Yes, from the school and parents', 'Only the school, no children', 'Not yet'] })
    ]),
    S('The budget', 'Amounts in MAD. Rough figures are fine for now.', [
      Q('b_transport', 'Minibus and transport (MAD)', 'Minibus and transport', '', { type: 'number' }),
      Q('b_kits', 'Clothes and school kits (MAD)', 'Clothes and school kits', '', { type: 'number' }),
      Q('b_reno', 'School renovation (MAD)', 'School renovation (paint and materials)', '', { type: 'number' }),
      Q('b_other', 'Food, hygiene and communication (MAD)', 'Food, hygiene and communication', '', { type: 'number' }),
      Q('b_total', 'Total budget (MAD)', 'Total budget (MAD)', '', { type: 'number' }),
      Q('b_notes', 'Budget notes', 'Anything missing from the budget?', 'Gifts for the director and teachers, certificates and frames, extra costs.', { type: 'long' })
    ]),
    S('What a sponsor gets', 'Only promise what you can really deliver.', [
      Q('s_offers', 'Sponsor benefits', 'Which of these can we offer?', '', { type: 'check', options: ['Logo on caravan materials', 'Thank-you posts on Instagram and LinkedIn', 'A mention at the handover', 'Photos and a recap after the caravan', 'Banner at events', 'A thank-you certificate or framed plaque'] }),
      Q('s_more', 'Other benefits', 'Anything else we can offer?', '', { type: 'long' })
    ]),
    S('Contact details for the kit', 'Who should sponsors reach today?', [
      Q('k_name', 'Contact name', 'Contact name', '', { autocomplete: 'name' }),
      Q('k_role', 'Role', 'Role', ''),
      Q('k_phone', 'Phone / WhatsApp', 'Phone / WhatsApp', '', { inputmode: 'tel', autocomplete: 'tel' }),
      C('k_email', 'Club e-mail', 'Club e-mail', 'We currently use lescreateurssociaux@gmail.com.'),
      Q('k_ig', 'Instagram handle', 'Official Instagram handle', '', { type: 'radio', options: ['@lcs.fegf', '@lcs.fsjesf', 'Other'], otherOption: 'Other' })
    ]),
    S('Cover and facts to confirm', '', [
      Q('x_year', 'Academic year', 'Academic year for the cover', '', { placeholder: '2026–2027' }),
      Q('x_lang', 'Kit language', 'Language of the kit', '', { type: 'radio', options: ['French', 'English', 'Both'] }),
      C('x_fig', 'Figures', 'Are these figures correct?', '1,000+ students in the community · 100–150 active members a year · 500K+ Instagram views on Fye9 · 46 members ran Fye9.'),
      Q('x_fye9', 'Fye9 date', 'Fye9 date', 'Our report says 18 May 2025, the old dossier said 17 May.', { type: 'radio', options: ['18 May 2025', '17 May 2025'] }),
      C('x_fs', 'The First Step: date and venue', 'The First Step: exact date and venue', 'We currently say May 2024, FST Fès.'),
      Q('x_quote', 'Quote', 'A short quote we can use', 'One line from a sponsor, a teacher or a participant, with their name and role. Optional, but very effective.', { type: 'long' })
    ]),
    S('Partners', 'Currently shown: HECF Business School, SIG, Wisdom School, ALC Fès, Yanafus · EST Béni Mellal, Art Waves.', [
      Q('p_names', 'Partners to name', 'Which partners can we name?', '', { type: 'check', options: ['HECF Business School', 'SIG', 'Wisdom School', 'ALC Fès', 'Yanafus · EST Béni Mellal', 'Art Waves'] }),
      Q('p_add', 'Partners to add or remove', 'Partners to add or remove', '', { type: 'long' }),
      Q('p_logos', 'Partner logos', 'Can we show their logos?', '', { type: 'radio', options: ['Yes, I will send them', 'No, names only', 'Need to ask them first'] })
    ]),
    S('Photos and logos', 'Photos and logos cannot be uploaded here. Please send them in a separate message (WhatsApp or e-mail). Landscape, high resolution, and with the consent of the people shown, especially children.', [
      Q('f_have', 'Can send', 'Which can you send?', '', { type: 'check', note: 'Send these separately: this page cannot take files.', options: ['The First Step', 'Fye9', 'A workshop', 'An iftar outing (Ramadan)', 'The team', 'The school today (caravan)', 'Partner logos (PNG, transparent background)'] })
    ]),
    S('Anything else?', '', [
      Q('z_notes', 'Anything else', 'Anything we forgot, or something you want in the kit', '', { type: 'long' })
    ])
  ];

  var fields = [], byId = {};
  sections.forEach(function (s) { s.qs.forEach(function (q) { fields.push(q); byId[q.id] = q; }); });

  /* question set v1 (old ids), kept readable in the dashboard under "Previous version" */
  var LEG = [['q1', 'Destination'], ['q2', 'Date'], ['q3a', 'Pupils'], ['q3b', 'Schools'], ['q3c', 'Student volunteers'], ['q4', 'What the caravan brings'], ['q5', 'First edition'], ['q6', 'Previous results'], ['q7', 'Transport (MAD)'], ['q8', 'School supplies (MAD)'], ['q9', 'Catering for volunteers (MAD)'], ['q10', 'Printing and media (MAD)'], ['q11', 'Total budget (MAD)'], ['q12', 'Other costs'], ['q13', 'Sponsor benefits'], ['q14', 'Other benefits'], ['q15', 'Contact name'], ['q16', 'Role'], ['q17', 'Phone / WhatsApp'], ['q18', 'Club e-mail'], ['q19', 'Academic year on the cover'], ['q20', 'Figures correct'], ['q21', 'Corrected figures'], ['q22', 'Partners to name'], ['q23', 'Partner logos'], ['q24', 'The First Step (May 2024)'], ['q25', 'Fye9 (May 2025)'], ['q26', 'Kit language'], ['q27', 'Separate caravan pages'], ['q28', 'Can send'], ['q29', 'Anything else']];
  var legacyLabel = {}; LEG.forEach(function (x) { legacyLabel[x[0]] = x[1]; });

  function str(v) { if (Array.isArray(v)) v = v.join(', '); return v == null ? '' : String(v).trim(); }
  function val(a, id) {
    var f = byId[id], v = str(a[id]);
    if (f && f.type === 'confirm') {
      if (v === YES) return v;
      if (v === NO || v === 'No') return str(a[id + '__fix']) || 'No';
      return '';
    }
    if (f && f.otherOption && v === f.otherOption) return str(a[id + '__other']) || v;
    return v;
  }
  function answered(a) { return fields.filter(function (f) { return val(a, f.id) !== ''; }).length; }
  function format(a) {
    var lines = ['LCS sponsorship kit: my answers', ''];
    fields.forEach(function (f) { var v = val(a, f.id); if (v) lines.push(f.short + ': ' + v.replace(/\s*\n\s*/g, ' / ')); });
    return lines.join('\n');
  }
  /* answers whose id is not in the current question set (old version or unknown). Never throws. */
  function legacy(a) {
    var out = [];
    Object.keys(a || {}).forEach(function (k) {
      var base = k.replace(/__(fix|other)$/, '');
      if (byId[k] || byId[base]) return;
      var v = str(a[k]);
      if (v) out.push({ id: k, label: legacyLabel[k] || k, value: v });
    });
    return out;
  }
  /* for the dashboard "Missing across all responses" panel */
  function missing(rows) {
    return fields.map(function (f) {
      var n = rows.filter(function (r) { return val(r.answers || {}, f.id) === ''; }).length;
      return { id: f.id, short: f.short, section: null, missing: n, total: rows.length };
    }).filter(function (m) { return m.missing > 0; }).sort(function (a, b) { return b.missing - a.missing; });
  }
  g.KIT = { sections: sections, fields: fields, byId: byId, total: fields.length, val: val, answered: answered, format: format, legacy: legacy, missing: missing, YES: YES, NO: NO };
})(window);
