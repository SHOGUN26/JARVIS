import axios from "axios";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export const extraireTexte = async (urlFichier, nomFichier) => {
  // 1. Télécharger le fichier depuis Cloudinary
  const reponse = await axios.get(urlFichier, {
    responseType: "arraybuffer",
  });

  const buffer = Buffer.from(reponse.data);

  // 2. Déterminer l'extension
  const extension = nomFichier.split(".").pop().toLowerCase();

  // 3. Extraction selon le format

  if (extension === "pdf") {
    const parser = new PDFParse({
      data: buffer,
    });

    const resultat = await parser.getText();

    return resultat.text;
  }

  if (extension === "docx" || extension === "doc") {
    const resultat = await mammoth.extractRawText({
      buffer,
    });

    return resultat.value;
  }

  if (extension === "txt") {
    return buffer.toString("utf8");
  }

  throw new Error("Format de fichier non supporté pour l'extraction");
};
