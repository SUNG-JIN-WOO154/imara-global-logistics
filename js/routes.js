/* =====================================================
   DESTINATIONS — modifiez seulement cette liste.
   Une ville = { name: "Nom", at: [latitude, longitude] }
   La carte, les cartes pays et le formulaire se mettent à jour.
   ===================================================== */
window.IMARA_ROUTES = {
  origin: { name: 'Dar es Salaam', at: [-6.833, 39.292] },
  countries: [
    { code: 'cd', flag: '🇨🇩', color: '#E8C875',
      name: ['Democratic Republic of the Congo', 'République démocratique du Congo', 'Jamhuri ya Kidemokrasia ya Kongo'],
      cities: [
        { name: 'Lubumbashi', at: [-11.664, 27.479] },
        { name: 'Kolwezi', at: [-10.715, 25.467] },
        { name: 'Mukambo', at: [-12.40, 28.30] }   // position à confirmer
      ] },
    { code: 'bi', flag: '🇧🇮', color: '#6FB1FF',
      name: ['Burundi', 'Burundi', 'Burundi'],
      cities: [
        { name: 'Bujumbura', at: [-3.376, 29.360] },
        { name: 'Gitega', at: [-3.427, 29.925] }
      ] },
    { code: 'rw', flag: '🇷🇼', color: '#FFFFFF',
      name: ['Rwanda', 'Rwanda', 'Rwanda'],
      cities: [
        { name: 'Kigali', at: [-1.950, 30.059] }
        // Ajoutez ici, par exemple : , { name: 'Rubavu', at: [-1.678, 29.259] }
      ] }
  ]
};
