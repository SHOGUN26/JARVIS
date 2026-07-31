const token = localStorage.getItem('token');

if (!token) {
  window.location.href = '/html/index.html';
}

const listeEl = document.getElementById('listeDocuments');
const uploadForm = document.getElementById('uploadForm');
const uploadMessage = document.getElementById('uploadMessage');
const btnBadge = document.getElementById('btnBadge');
const menuProfil = document.getElementById('menuProfil');
const menuNom = document.getElementById('menuNom');
const sousTitre = document.getElementById('sousTitre');
const btnDeconnexion = document.getElementById('btnDeconnexion');

// Charger les infos du profil (badge + salutation)
async function chargerProfil() {
  const reponse = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!reponse.ok) return;

  const utilisateur = await reponse.json();

  const initiales = utilisateur.nom
    .split(' ')
    .map(mot => mot[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  btnBadge.textContent = initiales;
  menuNom.textContent = utilisateur.nom;
  sousTitre.textContent = `Bienvenue, ${utilisateur.nom.split(' ')[0]}`;
}

// Ouvrir/fermer le menu profil
btnBadge.addEventListener('click', () => {
  menuProfil.classList.toggle('hidden');
});

// Fermer le menu si on clique ailleurs
document.addEventListener('click', (e) => {
  if (!btnBadge.contains(e.target) && !menuProfil.contains(e.target)) {
    menuProfil.classList.add('hidden');
  }
});

btnDeconnexion.addEventListener('click', () => {
  localStorage.removeItem('token');
  window.location.href = '/html/index.html';
});

// Liste des documents
async function chargerDocuments() {
  const reponse = await fetch('/api/documents', {
    headers: { Authorization: `Bearer ${token}` },
  });

  const documents = await reponse.json();

  listeEl.innerHTML = documents.map(doc => `
    <div class="bg-white p-4 rounded-xl border border-gray-200 flex flex-col gap-1">
      <p class="font-semibold text-sm text-gray-900">${doc.titre}</p>
      <p class="text-xs text-gray-400">${new Date(doc.date_ajout).toLocaleDateString('fr-FR')}</p>
      <a href="/html/document.html?id=${doc.id_document}" class="text-indigo-600 text-sm hover:underline mt-2">
        Voir →
      </a>
    </div>
  `).join('');
}

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fichier = document.getElementById('fichier').files[0];
  const formData = new FormData();
  formData.append('document', fichier);

  uploadMessage.textContent = 'Envoi en cours...';
  uploadMessage.className = 'text-sm mb-4 text-gray-600';

  try {
    const reponse = await fetch('/api/documents/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      uploadMessage.textContent = data.error;
      uploadMessage.className = 'text-sm mb-4 text-red-600';
      return;
    }

    uploadMessage.textContent = 'Document uploadé avec succès !';
    uploadMessage.className = 'text-sm mb-4 text-green-600';
    uploadForm.reset();
    chargerDocuments();

  } catch (err) {
    console.error(err);
    uploadMessage.textContent = 'Erreur lors de l\'upload';
    uploadMessage.className = 'text-sm mb-4 text-red-600';
  }
});

chargerProfil();
chargerDocuments();