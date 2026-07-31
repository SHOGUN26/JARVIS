const token = localStorage.getItem('token');

if (!token) {
  window.location.href = '/html/index.html';
}

// Récupérer l'id du document depuis l'URL (?id=3)
const params = new URLSearchParams(window.location.search);
const idDocument = params.get('id');

const titreEl = document.getElementById('titreDocument');
const resumeEl = document.getElementById('contenuResume');
const ficheEl = document.getElementById('contenuFiche');
const chargementEl = document.getElementById('chargementMessage');
const btnResume = document.getElementById('btnResume');
const btnFiche = document.getElementById('btnFiche');

async function chargerDetail() {
  const reponse = await fetch(`/api/documents/${idDocument}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await reponse.json();

  titreEl.textContent = data.document.titre;

  if (data.resume) {
    resumeEl.textContent = data.resume.contenu;
  }

  if (data.fiche) {
    ficheEl.textContent = data.fiche.contenu;
  }
}

btnResume.addEventListener('click', async () => {
  chargementEl.textContent = 'Génération du résumé en cours...';
  btnResume.disabled = true;

  try {
    const reponse = await fetch(`/api/resumes/${idDocument}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      chargementEl.textContent = data.error;
      return;
    }

    resumeEl.textContent = data.contenu;
    chargementEl.textContent = 'Résumé généré !';

  } catch (err) {
    console.error(err);
    chargementEl.textContent = 'Erreur lors de la génération';
  } finally {
    btnResume.disabled = false;
  }
});

btnFiche.addEventListener('click', async () => {
  chargementEl.textContent = 'Génération de la fiche en cours...';
  btnFiche.disabled = true;

  try {
    const reponse = await fetch(`/api/fiches/${idDocument}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      chargementEl.textContent = data.error;
      return;
    }

    ficheEl.textContent = data.contenu;
    chargementEl.textContent = 'Fiche générée !';

  } catch (err) {
    console.error(err);
    chargementEl.textContent = 'Erreur lors de la génération';
  } finally {
    btnFiche.disabled = false;
  }
});
const btnSupprimer = document.getElementById('btnSupprimer');

btnSupprimer.addEventListener('click', async () => {
  const confirmation = confirm('Supprimer définitivement ce document, son résumé et sa fiche ?');
  if (!confirmation) return;

  try {
    const reponse = await fetch(`/api/documents/${idDocument}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!reponse.ok) {
      const data = await reponse.json();
      chargementEl.textContent = data.error;
      return;
    }

    window.location.href = '/html/dashboard.html';

  } catch (err) {
    console.error(err);
    chargementEl.textContent = 'Erreur lors de la suppression';
  }
});

chargerDetail();