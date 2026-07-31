export const corrigerEncodage = (texte) => {
  return Buffer.from(texte, 'latin1').toString('utf8');
};