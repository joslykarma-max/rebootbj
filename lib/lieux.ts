// Les six lieux de la Maison, dans l'ordre de la marche.
// `ancre` place les pieds du personnage sur le décor pendant la marche :
// [x, y] en fraction de l'image, puis la hauteur du corps en fraction de l'image.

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
    ancre: [0.462, 0.947, 0.351],
  },
  {
    slug: 'soir-a-deux',
    surtitre: 'Les expériences',
    titre: 'Un soir à deux',
    texte: 'Une soirée préparée autour de votre histoire.',
    decor: 'Un appartement aux rideaux de lin, une table dressée pour deux face à la mer au crépuscule.',
    action: 'Imaginer mon moment à deux',
    vers: '/commander?experience=soir-a-deux',
    ancre: [0.496, 0.913, 0.276],
  },
  {
    slug: 'au-fil-de-l-eau',
    surtitre: 'Les expériences',
    titre: 'Au fil de l’eau',
    texte: 'Quelques heures pour changer de rythme.',
    decor: 'Une cascade dans une forêt de fougères, une pierre au bord de l’eau.',
    action: 'Choisir la nature',
    vers: '/commander?experience=au-fil-de-l-eau',
    ancre: [0.497, 0.905, 0.303],
  },
  {
    slug: 'atelier',
    surtitre: 'Commander mon Reboot',
    titre: 'L’atelier sur mesure',
    texte: 'Qu’avez-vous envie de vivre ?',
    decor: 'Un atelier lumineux : table de travail, papiers, matières et deux chaises.',
    action: 'Commencer ma demande',
    vers: '/commander',
    ancre: [0.498, 0.907, 0.389],
  },
  {
    slug: 'grande-table',
    surtitre: 'Les Reboot de groupe',
    titre: 'La grande table',
    texte: 'Une place à table, même si vous venez seul.',
    decor: 'Une grande table dressée sous un arbre, guirlandes allumées à la tombée du jour.',
    action: 'Être prévenu de la prochaine édition',
    vers: '/groupe',
    ancre: [0.417, 0.929, 0.36],
  },
  {
    slug: 'cadeau',
    surtitre: 'Offrir un Reboot',
    titre: 'Offrir un Reboot',
    texte: 'À qui aimeriez-vous offrir un moment à part ?',
    decor: 'Une console en pierre sous une voûte, une enveloppe ivoire nouée d’un ruban.',
    action: 'Préparer mon cadeau',
    vers: '/offrir',
    ancre: [0.453, 0.919, 0.34],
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
