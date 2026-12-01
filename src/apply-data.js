/* Recruitment form definition. Shared by apply.html and dashboard.html.
   Mirrors the former Google Form "Formulaire de Recrutement 2026/2027" (8 required questions). */
(function (g) {
  var fields = [
    { id: 'a1', short: 'Nom complet', label: 'Quel est ton nom complet ?', type: 'text', autocomplete: 'name' },
    { id: 'a2', short: 'Téléphone', label: 'Numéro de téléphone', type: 'tel', autocomplete: 'tel' },
    { id: 'a3', short: 'Établissement, filière, année', label: 'Dans quel établissement étudies-tu actuellement, quelle est ta filière et en quelle année es-tu ?', type: 'text' },
    { id: 'a4', short: 'Découverte de LCS', label: 'Comment as-tu découvert LCS ?', type: 'radio', options: ['Instagram', 'TikTok', 'LinkedIn', 'Un ami / une connaissance', 'Un événement', 'Autre'] },
    { id: 'a5', short: 'Motivation', label: 'Qu’est-ce qui t’a donné envie de rejoindre LCS et qu’aimerais-tu vivre ou apprendre au sein du club ?', type: 'long' },
    { id: 'a6', short: 'Département (1er choix)', label: 'Quel département souhaites-tu intégrer en premier choix ?', type: 'radio', options: ['Ressources humaines (RH)', 'Organisation & événementiel', 'Communication & Marketing (Médias)', 'Trésorerie', 'Secrétariat', 'Partenariats & Sponsoring'] },
    { id: 'a7', short: 'Atouts pour le département', label: 'Quelles sont les compétences, qualités ou expériences qui pourraient faire de toi un atout pour ce département ?', type: 'long' },
    { id: 'a8', short: 'Idée / initiative', label: 'Si tu avais l’occasion d’apporter une idée ou de lancer une initiative au sein de LCS, que proposerais-tu ?', type: 'long' }
  ];
  g.APPLY = { fields: fields, total: fields.length };
})(window);
