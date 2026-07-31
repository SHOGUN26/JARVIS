import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

export const genererResume = async (texte) => {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: `Voici le contenu d'un document. Rédige un résumé clair et structuré en français, qui capture les idées principales et les points essentiels.

Texte :
${texte.slice(0, 30000)}

Résumé :`,
      },
    ],
  });

  return completion.choices[0].message.content;
};

export const genererFiche = async (texte) => {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: `Voici le contenu d'un document. Transforme-le en fiche de révision structurée en français, avec :
- Les points clés organisés par thème ou section
- Les définitions ou notions importantes mises en évidence
- Une formulation concise, pensée pour la mémorisation et la relecture rapide

Texte :
${texte.slice(0, 30000)}

Fiche de révision :`,
      },
    ],
  });

  return completion.choices[0].message.content;
};