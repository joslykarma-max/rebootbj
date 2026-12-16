// Les six lieux de la Maison, dans l'ordre de la marche.
// `ancre` place le personnage qui marche exactement sur celui de l'image du lieu :
// [x de la tête, y des pieds, hauteur du corps (tête → pieds)], en fraction de l'image.
// Mesurées sur les images des lieux (haut de la tête détecté, bas des chaussures relevé).

export type Lieu = {
  slug: string
  surtitre: string
  titre: string
  texte: string
  /** Description du décor, pour les lecteurs d'écran. */
  decor: string
  action: string
  /** Index du lieu vers lequel marcher, ou page à ouvrir. */
  vers: number | string
  ancre: [number, number, number]
}

export const LIEUX: Lieu[] = [
  {
    slug: 'maison',
    surtitre: 'Cotonou',
    titre: 'La Maison',
    texte: 'Un moment à part, imaginé pour vous.',
    decor: 'Une cour intérieure à Cotonou, porte en bois ouverte, banc blanc et ombre de palmier.',
    action: 'Découvrir les expériences',
    vers: 1,
    ancre: [0.4635, 0.947, 0.366],
  },
  {
    slug: 'soir-a-deux',
    surtitre: 'Les expériences',
    titre: 'Un soir à deux',
    texte: 'Une soirée préparée autour de votre histoire.',
    decor: 'Un appartement aux rideaux de lin, une table dressée pour deux face à la mer au crépuscule.',
    action: 'Imaginer mon moment à deux',
    vers: '/commander?experience=soir-a-deux',
    ancre: [0.498, 0.895, 0.303],
  },
  {
    slug: 'au-fil-de-l-eau',
    surtitre: 'Les expériences',
    titre: 'Au fil de l’eau',
    texte: 'Quelques heures pour changer de rythme.',
    decor: 'Une cascade dans une forêt de fougères, une pierre au bord de l’eau.',
    action: 'Choisir la nature',
    vers: '/commander?experience=au-fil-de-l-eau',
    ancre: [0.495, 0.897, 0.3205],
  },
  {
    slug: 'atelier',
    surtitre: 'Commander mon Reboot',
    titre: 'L’atelier sur mesure',
    texte: 'Qu’avez-vous envie de vivre ?',
    decor: 'Un atelier lumineux : table de travail, papiers, matières et deux chaises.',
    action: 'Commencer ma demande',
    vers: '/commander',
    ancre: [0.498, 0.906, 0.4115],
  },
  {
    slug: 'grande-table',
    surtitre: 'Les Reboot de groupe',
    titre: 'La grande table',
    texte: 'Une place à table, même si vous venez seul.',
    decor: 'Une grande table dressée sous un arbre, guirlandes allumées à la tombée du jour.',
    action: 'Être prévenu de la prochaine édition',
    vers: '/groupe',
    ancre: [0.417, 0.928, 0.3534],
  },
  {
    slug: 'cadeau',
    surtitre: 'Offrir un Reboot',
    titre: 'Offrir un Reboot',
    texte: 'À qui aimeriez-vous offrir un moment à part ?',
    decor: 'Une console en pierre sous une voûte, une enveloppe ivoire nouée d’un ruban.',
    action: 'Préparer mon cadeau',
    vers: '/offrir',
    ancre: [0.4535, 0.888, 0.371],
  },
]

/** Les cinq onglets du menu, d'après la direction artistique. */
export const ONGLETS: { titre: string; lieu: number }[] = [
  { titre: 'La Maison', lieu: 0 },
  { titre: 'Les expériences', lieu: 1 },
  { titre: 'Commander mon Reboot', lieu: 3 },
  { titre: 'Les Reboot de groupe', lieu: 4 },
  { titre: 'Offrir un Reboot', lieu: 5 },
]
