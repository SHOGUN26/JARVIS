const form = document.getElementById('loginForm');
const messageEl = document.getElementById('message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const mot_de_passe = document.getElementById('motDePasse').value;

  try {
    const reponse = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mot_de_passe }),
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      messageEl.textContent = data.error;
      messageEl.className = 'mt-4 text-sm text-center text-red-600';
      return;
    }

    // Stocker le token pour les prochaines requêtes
    localStorage.setItem('token', data.token);
    messageEl.textContent = 'Connexion réussie !';
    messageEl.className = 'mt-4 text-sm text-center text-green-600';

    // On redirigera vers le tableau de bord une fois qu'il existera
    window.location.href = '/html/dashboard.html';

  } catch (err) {
    console.error(err);
    messageEl.textContent = 'Erreur de connexion au serveur';
    messageEl.className = 'mt-4 text-sm text-center text-red-600';
  }
});