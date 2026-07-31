const form = document.getElementById('registerForm');
const messageEl = document.getElementById('message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nom = document.getElementById('nom').value;
  const email = document.getElementById('email').value;
  const mot_de_passe = document.getElementById('motDePasse').value;

  try {
    const reponse = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom, email, mot_de_passe }),
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      messageEl.textContent = data.error;
      messageEl.className = 'mt-3 text-sm text-center text-red-600';
      return;
    }

    messageEl.textContent = 'Compte créé ! Redirection...';
    messageEl.className = 'mt-3 text-sm text-center text-green-600';

    setTimeout(() => {
      window.location.href = '/html/index.html';
    }, 1000);

  } catch (err) {
    console.error(err);
    messageEl.textContent = 'Erreur de connexion au serveur';
    messageEl.className = 'mt-3 text-sm text-center text-red-600';
  }
});