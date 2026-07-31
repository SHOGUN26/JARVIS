const token = localStorage.getItem('token');

if (!token) {
  window.location.href = '/html/index.html';
}

const nomEl = document.getElementById('nom');
const emailEl = document.getElementById('email');
const ancienMotDePasseEl = document.getElementById('ancienMotDePasse');
const nouveauMotDePasseEl = document.getElementById('nouveauMotDePasse');
const messageEl = document.getElementById('message');
const btnEnregistrer = document.getElementById('btnEnregistrer');

// Pré-remplir avec les infos actuelles
async function chargerProfil() {
  const reponse = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });

  const utilisateur = await reponse.json();
  nomEl.value = utilisateur.nom;
  emailEl.value = utilisateur.email;
}

btnEnregistrer.addEventListener('click', async () => {
  const body = {
    nom: nomEl.value,
    email: emailEl.value,
  };

  if (nouveauMotDePasseEl.value) {
    body.ancien_mot_de_passe = ancienMotDePasseEl.value;
    body.nouveau_mot_de_passe = nouveauMotDePasseEl.value;
  }

  try {
    const reponse = await fetch('/api/auth/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      messageEl.textContent = data.error;
      messageEl.className = 'text-sm mt-4 text-red-600';
      return;
    }

    messageEl.textContent = 'Profil mis à jour avec succès !';
    messageEl.className = 'text-sm mt-4 text-green-600';
    ancienMotDePasseEl.value = '';
    nouveauMotDePasseEl.value = '';

  } catch (err) {
    console.error(err);
    messageEl.textContent = 'Erreur lors de la mise à jour';
    messageEl.className = 'text-sm mt-4 text-red-600';
  }
});

chargerProfil();