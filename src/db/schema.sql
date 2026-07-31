CREATE TABLE utilisateurs (
    id_utilisateur SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documents (
    id_document SERIAL PRIMARY KEY,
    titre VARCHAR(255) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    url_fichier TEXT NOT NULL,
    statut VARCHAR(50) DEFAULT 'UPLOADED',
    date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    id_utilisateur INTEGER NOT NULL,

    FOREIGN KEY (id_utilisateur)
    REFERENCES utilisateurs(id_utilisateur)
    ON DELETE CASCADE
);

CREATE TABLE resumes (
    id_resume SERIAL PRIMARY KEY,
    contenu TEXT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    id_document INTEGER UNIQUE NOT NULL,

    FOREIGN KEY (id_document)
    REFERENCES documents(id_document)
    ON DELETE CASCADE
);

CREATE TABLE fiches_revision (
    id_fiche SERIAL PRIMARY KEY,
    titre VARCHAR(255) NOT NULL,
    contenu TEXT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    id_document INTEGER UNIQUE NOT NULL,

    FOREIGN KEY (id_document)
    REFERENCES documents(id_document)
    ON DELETE CASCADE
);