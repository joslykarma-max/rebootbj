// Le détail de chaque lieu, à l'adresse /lieux/<slug> : une page qu'on traverse en scènes
// (components/detail/Recit.tsx). L'ouverture reprend le titre, la phrase et la photo de `lieux.ts` ;
// viennent ensuite quatre moments, chacun avec son image, puis une carte à composer.
//
// Tout le texte est ici, pour être relu et ajusté sans toucher aux composants.
// Aucun prix, aucune adresse : la Maison les confirme avec chaque demande (direction artistique).

import { BUDGETS, OCCASIONS } from './demandes'

export type Repere = { libelle: string; valeur: string }

/** `court` : libellé plus bref, pour les endroits étroits (sinon `libelle`). */
export type Lien = { libelle: string; href: string; court?: string }

/** Un moment de la page : un repère sur le fil, une image, une phrase. */
export type Scene = {
  /** Sur le fil du bas : une heure ou un mot court. */
  repere: string
  /** Au-dessus du titre, en italique. */
  heure: string
  moment: string
  phrase: string
  /** Petit texte sous la phrase : ce que la Maison prépare pour ce moment. */
  detail: { titre: string; texte: string }
  /** Image verticale (3:4) dans public/experiences/<slug>/. */
  image: string
  alt: string
}

/** Ce que contient la carte de fin. */
export type ContenuCarte =
  /** Des idées à cocher, reprises dans la demande (`?envie=`). */
  | { type: 'cases'; aide: string; items: readonly string[] }
  /** Un choix unique, transmis au formulaire (`?budget=` ou `?experience=`). */
  | { type: 'choix'; aide: string; parametre: 'budget' | 'experience'; options: readonly { valeur: string; libelle: string }[] }
  /** Des liens vers d'autres lieux, avec leur image. */
  | { type: 'liens'; aide: string; slugs: string[] }
  /** Une simple liste, à garder en tête. */
  | { type: 'liste'; titre: string; items: string[] }
  /** La prochaine grande table (voir EDITION). */
  | { type: 'edition' }

export type Recit = {
  /** Le bouton de l'ouverture, par exemple « Commencer la soirée ». */
  commencer: string
  /** Le lien direct vers la carte, par exemple « Aller à la carte du soir ». */
  raccourci: string
  scenes: Scene[]
  /** Couleur de chaque écran (ouverture, scènes, carte) : assez foncée pour le texte clair. */
  ciel: string[]
  /** Repères du fil pour l'ouverture et la carte. */
  debut: string
  fin: string
  carte: { titre: string; accroche: string; note?: string; contenu: ContenuCarte[] }
}

export type Offre = {
  /** Le lien qui mène à cette page depuis la marche, adapté à l'offre. */
  invitation: string
  /** Présentation en une ou deux phrases : description pour les moteurs de recherche. */
  accroche: string
  reperes: Repere[]
  recit: Recit
  faq?: { q: string; r: string }[]
  action: Lien
  actionSecondaire?: Lien
}

/**
 * La prochaine grande table. `null` tant que l'édition n'est pas annoncée :
 * la carte affiche alors « À annoncer » et propose d'être prévenu.
 * Pour annoncer une édition, remplir l'objet, par exemple :
 *   { theme: 'Les sauces du Sud', date: 'Samedi 13 mars 2027, 19 h', lieu: 'Haie Vive',
 *     duree: 'Environ 3 heures', prix: '25 000 FCFA par personne',
 *     inclusions: ['Le dîner et les boissons', 'Une démonstration en cuisine', 'Une place préparée à votre nom'] }
 */
export const EDITION: null | {
  theme: string
  date: string
  lieu: string
  duree: string
  prix: string
  inclusions: string[]
} = null

const MOMENTS_A_OFFRIR = [
  { valeur: 'soir-a-deux', libelle: 'Un soir à deux' },
  { valeur: 'au-fil-de-l-eau', libelle: 'Une journée au fil de l’eau' },
  { valeur: 'sur-mesure', libelle: 'Un moment sur mesure' },
] as const

const en = (slug: string, nom: string) => `/experiences/${slug}/${nom}.webp`

export const OFFRES: Record<string, Offre> = {
  maison: {
    invitation: 'Découvrir la Maison',
    accroche:
      'Reboot est une maison de moments. Vous nous dites ce que vous avez envie de vivre ; nous l’imaginons, nous le préparons et nous le faisons exister. Pour vous, à deux, entre amis, ou pour quelqu’un que vous aimez.',
    reperes: [
      { libelle: 'Où', valeur: 'Cotonou et ses environs' },
      { libelle: 'Pour qui', valeur: 'Seul, à deux ou en groupe' },
      { libelle: 'Tarif', valeur: 'Sur devis, selon votre envie' },
      { libelle: 'Réponse', valeur: 'WhatsApp, appel ou e-mail' },
    ],
    recit: {
      commencer: 'Entrer dans la Maison',
      raccourci: 'Voir les moments de la Maison',
      debut: 'Bienvenue',
      fin: 'Les moments',
      ciel: ['#6e3a22', '#683620', '#613220', '#5a2e20', '#4a2a22', '#3e231d'],
      scenes: [
        {
          repere: 'Raconter',
          heure: 'D’abord',
          moment: 'Vous racontez',
          phrase: 'Une envie, une date, un budget indicatif : quelques questions suffisent.',
          detail: { titre: 'Comme vous préférez', texte: 'Par WhatsApp, par téléphone ou par e-mail.' },
          image: en('maison', 'racontez'),
          alt: 'Un banc près d’une fenêtre à claustras, un carnet ouvert, un téléphone et un verre de bissap.',
        },
        {
          repere: 'Imaginer',
          heure: 'Ensuite',
          moment: 'Nous imaginons',
          phrase: 'Nous composons le moment autour de votre histoire.',
          detail: { titre: 'Votre proposition', texte: 'Une proposition et un devis, ajustés avec vous avant tout engagement.' },
          image: en('maison', 'imaginons'),
          alt: 'Une table de travail couverte de croquis, d’échantillons de tissus et de fleurs séchées.',
        },
        {
          repere: 'Vivre',
          heure: 'Le jour venu',
          moment: 'Vous vivez',
          phrase: 'Tout est prêt. Il ne reste qu’à être là.',
          detail: { titre: 'Pour qui', texte: 'Pour vous, à deux, entre amis, ou pour quelqu’un que vous aimez.' },
          image: en('maison', 'vivez'),
          alt: 'La cour de la Maison au coucher du soleil, coussins, lanternes et pétales de bougainvillier.',
        },
        {
          repere: 'Un jour',
          heure: 'Un jour',
          moment: 'Le village Reboot',
          phrase: 'Réunir chaque année, pendant quelques jours, celles et ceux qui ont vécu un Reboot.',
          detail: { titre: 'Une ambition', texte: 'Ce n’est pas encore ouvert : c’est l’horizon de la Maison.' },
          image: en('maison', 'village'),
          alt: 'Un petit village de maisons chaulées entre les palmiers, au bord d’une lagune, au crépuscule.',
        },
      ],
      carte: {
        titre: 'Les moments de la Maison',
        accroche: 'Par où commencer ?',
        note: 'Chaque moment est composé avec vous, sur devis.',
        contenu: [
          { type: 'liens', aide: 'Choisissez un moment pour le découvrir.', slugs: ['soir-a-deux', 'au-fil-de-l-eau', 'atelier', 'grande-table', 'cadeau'] },
        ],
      },
    },
    action: { libelle: 'Commander mon Reboot', href: '/commander' },
    actionSecondaire: { libelle: 'Nous écrire', href: '/contact' },
  },

  'soir-a-deux': {
    invitation: 'Voir ce que comprend la soirée',
    accroche:
      'Une soirée pensée autour de vous deux : votre histoire, vos goûts, ce que vous avez envie de vous dire. Nous préparons le lieu, la table et le rythme du soir, pour qu’il ne vous reste qu’à vous retrouver.',
    reperes: [
      { libelle: 'Pour', valeur: 'Deux personnes' },
      { libelle: 'Durée', valeur: 'Une soirée' },
      { libelle: 'Où', valeur: 'À Cotonou, lieu choisi avec vous' },
      { libelle: 'Tarif', valeur: 'Sur devis' },
    ],
    recit: {
      commencer: 'Commencer la soirée',
      raccourci: 'Aller à la carte du soir',
      debut: 'Avant',
      fin: 'À vous',
      ciel: ['#6a3322', '#5e2b23', '#532429', '#4a1d24', '#351722', '#2a121c'],
      scenes: [
        {
          repere: '19 h',
          heure: '19 h',
          moment: 'L’arrivée',
          phrase: 'On vous accueille. Le lieu est prêt, la lumière baisse.',
          detail: { titre: 'Nous préparons · Le lieu', texte: 'Un intérieur calme, choisi ou aménagé pour l’occasion.' },
          image: en('soir-a-deux', 'arrivee'),
          alt: 'Une porte en bois entrouverte, un chemin de bougies et de fleurs de frangipanier qui mène à l’intérieur.',
        },
        {
          repere: '19 h 30',
          heure: '19 h 30',
          moment: 'L’apéritif',
          phrase: 'Un premier verre, le temps de poser la journée.',
          detail: { titre: 'Nous préparons · L’ambiance', texte: 'La lumière, la musique et les fleurs, accordées à votre histoire.' },
          image: en('soir-a-deux', 'aperitif'),
          alt: 'Deux verres et quelques bouchées sur un muret, face à la mer au coucher du soleil.',
        },
        {
          repere: '20 h 30',
          heure: '20 h 30',
          moment: 'Le dîner',
          phrase: 'Les plats arrivent à votre rythme, sans que personne ne s’impose.',
          detail: { titre: 'Nous préparons · La table', texte: 'Dressée pour deux, avec un menu composé selon vos goûts.' },
          image: en('soir-a-deux', 'diner'),
          alt: 'Une table dressée pour deux, bougies allumées et bouquet de bougainvilliers, la mer de nuit derrière.',
        },
        {
          repere: '22 h',
          heure: '22 h',
          moment: 'Votre moment',
          phrase: 'La surprise, le mot lu à voix haute, la chanson : ce que vous avez imaginé.',
          detail: { titre: 'Nous préparons · Le fil du soir', texte: 'Une attention, un mot, une surprise : vous nous le confiez, nous l’orchestrons.' },
          image: en('soir-a-deux', 'moment'),
          alt: 'Une carte pliée contre un petit cadeau, une bougie, et une guitare près de la fenêtre ouverte sur la mer.',
        },
      ],
      carte: {
        titre: 'La carte du soir',
        accroche: 'Votre soirée, à composer',
        note: 'Chaque soirée est composée avec vous : ce déroulé n’est qu’un exemple.',
        contenu: [
          {
            type: 'cases',
            aide: 'Dites-nous ce qui vous ressemble, nous voyons ce qui est possible.',
            items: [
              'Anniversaire de rencontre',
              'Demande en mariage',
              'Retrouvailles',
              'Une surprise sans raison',
              'Musique jouée en live',
              'Un photographe discret',
              'Un message caché dans le décor',
              'Des fleurs à l’arrivée',
            ],
          },
        ],
      },
    },
    faq: [
      {
        q: 'Peut-on organiser une demande en mariage ?',
        r: 'Oui. Dites-le-nous dans votre demande : nous préparons le moment en toute discrétion.',
      },
      {
        q: 'Nous n’avons pas encore de date précise.',
        r: 'Une période suffit. Nous confirmons la disponibilité avec vous avant tout engagement.',
      },
      {
        q: 'Peut-on l’offrir ?',
        r: 'Oui, depuis « Offrir un Reboot » : la personne reçoit une enveloppe avec votre message.',
      },
    ],
    action: { libelle: 'Imaginer mon moment à deux', href: '/commander?experience=soir-a-deux' },
    actionSecondaire: { libelle: 'L’offrir', href: '/offrir?experience=soir-a-deux' },
  },

  'au-fil-de-l-eau': {
    invitation: 'Voir le déroulé de la journée',
    accroche:
      'Quitter la ville quelques heures. Une route, un sentier, une eau qui coule, et le temps qui ralentit. Nous organisons le trajet, le lieu et ce qu’il faut pour en profiter : vous n’avez qu’à venir.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul, à deux ou entre amis' },
      { libelle: 'Durée', valeur: 'Une demi-journée ou une journée' },
      { libelle: 'Départ', valeur: 'Depuis Cotonou' },
      { libelle: 'Tarif', valeur: 'Sur devis' },
    ],
    recit: {
      commencer: 'Partir pour la journée',
      raccourci: 'Aller au carnet de route',
      debut: 'Avant',
      fin: 'Carnet',
      ciel: ['#1e3a2f', '#1b3a38', '#1d3d33', '#20402f', '#3a3020', '#2a2619'],
      scenes: [
        {
          repere: 'Le matin',
          heure: 'Le matin',
          moment: 'On passe vous prendre',
          phrase: 'Sans se presser, à l’heure qui vous convient.',
          detail: { titre: 'Nous organisons · Le trajet', texte: 'Départ et retour depuis Cotonou, à l’heure qui vous convient.' },
          image: en('au-fil-de-l-eau', 'matin'),
          alt: 'Une voiture qui attend devant le portail d’une maison chaulée, au petit matin, sous les palmiers.',
        },
        {
          repere: 'En route',
          heure: 'En route',
          moment: 'La ville s’éloigne',
          phrase: 'Les paysages changent, le temps ralentit.',
          detail: { titre: 'Nous organisons · Le lieu', texte: 'Un coin de nature choisi selon votre envie : l’eau, la forêt, le calme.' },
          image: en('au-fil-de-l-eau', 'route'),
          alt: 'Une piste de latérite rouge à travers la campagne verte et les palmeraies.',
        },
        {
          repere: 'Sur place',
          heure: 'Sur place',
          moment: 'Au bord de l’eau',
          phrase: 'Une courte marche, l’eau si elle s’y prête, ou simplement s’asseoir.',
          detail: { titre: 'Nous organisons · La pause', texte: 'Un repas ou un pique-nique préparé, à prendre au bord de l’eau.' },
          image: en('au-fil-de-l-eau', 'pause'),
          alt: 'Un pique-nique sur un rocher au bord d’une rivière, panier, fruits et tasses, près d’une cascade.',
        },
        {
          repere: 'Le retour',
          heure: 'Le retour',
          moment: 'Avant la nuit',
          phrase: 'On vous raccompagne, reposé.',
          detail: { titre: 'Nous organisons · L’accompagnement', texte: 'Quelqu’un de la Maison veille au rythme et aux détails.' },
          image: en('au-fil-de-l-eau', 'retour'),
          alt: 'Une pirogue vide au bord d’une lagune calme, au coucher du soleil.',
        },
      ],
      carte: {
        titre: 'Le carnet de route',
        accroche: 'Votre journée, à composer',
        note: 'Le rythme, la marche et le lieu sont adaptés à vous.',
        contenu: [
          {
            type: 'liste',
            titre: 'À prévoir',
            items: ['Des chaussures pour marcher', 'Une tenue de rechange', 'Un maillot, si vous aimez l’eau', 'Rien d’autre : le reste est prévu'],
          },
        ],
      },
    },
    faq: [
      { q: 'Faut-il être sportif ?', r: 'Non. La marche est courte et le rythme est le vôtre : nous en parlons avant.' },
      { q: 'Peut-on venir avec des enfants ?', r: 'Oui, dites-le-nous : nous choisissons un lieu qui leur convient.' },
      { q: 'Et s’il pleut ?', r: 'Nous surveillons la météo et vous proposons une autre date si besoin.' },
    ],
    action: { libelle: 'Choisir la nature', href: '/commander?experience=au-fil-de-l-eau' },
    actionSecondaire: { libelle: 'L’offrir', href: '/offrir?experience=au-fil-de-l-eau' },
  },

  atelier: {
    invitation: 'Voir ce qu’on peut imaginer',
    accroche:
      'Une envie qui ne rentre dans aucune case ? C’est ici qu’on la compose. Un anniversaire, une surprise, une fête de famille, un moment pour souffler : vous racontez, nous imaginons le reste avec vous.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul, à deux ou à plusieurs' },
      { libelle: 'Demande', valeur: 'Une question par écran' },
      { libelle: 'Réponse', valeur: 'Devis et disponibilité confirmés par Reboot' },
      { libelle: 'Tarif', valeur: 'Selon votre budget' },
    ],
    recit: {
      commencer: 'Voir ce qu’on peut imaginer',
      raccourci: 'Commencer directement',
      debut: 'L’atelier',
      fin: 'À vous',
      ciel: ['#6b4e26', '#644723', '#5c4023', '#553b22', '#4d3520', '#422e1c'],
      scenes: [
        {
          repere: 'Fête',
          heure: 'Par exemple',
          moment: 'Un anniversaire surprise',
          phrase: 'Les proches réunis en secret, la table prête, et la porte qui s’ouvre.',
          detail: { titre: 'Nous imaginons', texte: 'Le lieu, le déroulé, la surprise : vous gardez le secret, nous faisons le reste.' },
          image: en('atelier', 'anniversaire'),
          alt: 'Une longue table éclairée à la bougie, un gâteau aux bougies allumées et des guirlandes lumineuses.',
        },
        {
          repere: 'Famille',
          heure: 'Ou bien',
          moment: 'Une fête de famille',
          phrase: 'Trois générations autour d’une même table, sans que personne ne passe la soirée en cuisine.',
          detail: { titre: 'Nous préparons', texte: 'Le repas, la place de chacun, la musique.' },
          image: en('atelier', 'famille'),
          alt: 'Une grande table familiale sous un manguier, plats partagés et lanternes dans les branches.',
        },
        {
          repere: 'Souffler',
          heure: 'Ou encore',
          moment: 'Un week-end pour souffler',
          phrase: 'Deux jours loin de tout, pensés pour ne penser à rien.',
          detail: { titre: 'Nous organisons', texte: 'Le lieu, les repas, le rythme : vous arrivez, tout est prêt.' },
          image: en('atelier', 'souffler'),
          alt: 'Une chambre calme ouverte sur une plage bordée de palmiers, un plateau de petit-déjeuner sur le lit.',
        },
        {
          repere: 'Retour',
          heure: 'Ou même',
          moment: 'Un retour au pays',
          phrase: 'Revenir, retrouver les siens, et redécouvrir ce qu’on croyait connaître.',
          detail: { titre: 'Nous composons', texte: 'Les retrouvailles, les visites, les tables : à votre rythme.' },
          image: en('atelier', 'retour'),
          alt: 'Une entrée préparée pour un retour : une valise posée près de la porte, des fleurs et des boissons fraîches.',
        },
      ],
      carte: {
        titre: 'Votre demande',
        accroche: 'Et vous, quelle envie ?',
        note: 'Envoyer une demande ne vous engage à rien : Reboot vous recontacte pour confirmer le devis et la disponibilité.',
        contenu: [
          {
            type: 'cases',
            aide: 'Quelques idées de départ',
            items: [
              'Un anniversaire surprise',
              'Une demande en mariage',
              'Un week-end pour souffler',
              'Une fête de famille',
              'Un moment entre collègues',
              'Un retour au pays',
              'Faire découvrir Cotonou',
            ],
          },
          {
            type: 'choix',
            aide: 'Votre budget indicatif',
            parametre: 'budget',
            options: BUDGETS.map((b) => ({ valeur: b, libelle: b })),
          },
        ],
      },
    },
    action: { libelle: 'Commencer ma demande', href: '/commander?experience=sur-mesure' },
    actionSecondaire: { libelle: 'Nous écrire', href: '/contact' },
  },

  'grande-table': {
    invitation: 'Voir la prochaine édition',
    accroche:
      'De temps en temps, la Maison dresse une grande table. On y vient seul, à deux ou entre amis, pour une découverte commune : un repas, un thème, et des gens qu’on ne connaissait pas encore.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul ou accompagné' },
      { libelle: 'Format', valeur: 'Une édition, un thème' },
      { libelle: 'Prochaine date', valeur: 'À annoncer' },
      { libelle: 'Tarif', valeur: 'Annoncé avec l’édition' },
    ],
    recit: {
      commencer: 'Prendre place',
      raccourci: 'Voir la prochaine édition',
      debut: 'Avant',
      fin: 'Édition',
      ciel: ['#3a2a4a', '#342748', '#2f2546', '#2d2545', '#262040', '#1f1a36'],
      scenes: [
        {
          repere: '19 h',
          heure: '19 h',
          moment: 'L’accueil',
          phrase: 'Votre nom est à table : on vous attend.',
          detail: { titre: 'Une place préparée', texte: 'Seul, à deux ou entre amis : chacun a la sienne.' },
          image: en('grande-table', 'accueil'),
          alt: 'Une petite table d’accueil avec des verres et des cartons pliés, un chemin de lanternes vers la grande table.',
        },
        {
          repere: '20 h',
          heure: '20 h',
          moment: 'La table',
          phrase: 'Un thème guide la soirée : une cuisine, une musique, un savoir-faire.',
          detail: { titre: 'Une découverte commune', texte: 'Chaque édition a son thème, annoncé à l’avance.' },
          image: en('grande-table', 'table'),
          alt: 'La grande table sous l’arbre et les guirlandes, couverte de plats à partager.',
        },
        {
          repere: '21 h',
          heure: '21 h',
          moment: 'Les voisins de table',
          phrase: 'On place chacun pour que les conversations naissent d’elles-mêmes.',
          detail: { titre: 'Des rencontres', texte: 'On vient seul, on repart en ayant rencontré du monde.' },
          image: en('grande-table', 'voisins'),
          alt: 'Des convives attablés sous les guirlandes, vus de loin, qui discutent et rient.',
        },
        {
          repere: '23 h',
          heure: '23 h',
          moment: 'Rien à organiser',
          phrase: 'Vous venez, tout est prêt. Vous repartez quand vous voulez.',
          detail: { titre: 'La fin du soir', texte: 'Un dernier verre sous les guirlandes.' },
          image: en('grande-table', 'fin'),
          alt: 'La grande table après le dîner, chaises repoussées, bougies presque consumées.',
        },
      ],
      carte: {
        titre: 'La prochaine édition',
        accroche: 'Une place pour vous',
        contenu: [{ type: 'edition' }],
      },
    },
    faq: [
      {
        q: 'Je viens seul, est-ce que ça se fait ?',
        r: 'Bien sûr : la grande table est pensée pour qu’on puisse venir seul et repartir en ayant rencontré du monde.',
      },
      { q: 'Combien de places ?', r: 'Le nombre de places est annoncé avec chaque édition.' },
      { q: 'Comment serai-je prévenu ?', r: 'Par WhatsApp, appel ou e-mail, comme vous le préférez. Rien d’autre.' },
    ],
    action: { libelle: 'Être prévenu de la prochaine édition', court: 'Me prévenir', href: '/groupe' },
  },

  cadeau: {
    invitation: 'Voir comment offrir',
    accroche:
      'Offrir un moment plutôt qu’un objet. Vous choisissez pour qui, pour quelle occasion et quel moment ; nous préparons une enveloppe avec votre mot, et la Maison s’occupe du reste.',
    reperes: [
      { libelle: 'Pour', valeur: 'Quelqu’un que vous aimez' },
      { libelle: 'Remise', valeur: 'Une enveloppe avec votre message' },
      { libelle: 'Tarif', valeur: 'Selon le moment choisi' },
    ],
    recit: {
      commencer: 'Préparer un cadeau',
      raccourci: 'Aller à l’enveloppe',
      debut: 'Offrir',
      fin: 'Enveloppe',
      ciel: ['#5a4536', '#544030', '#4e3b30', '#4b3b31', '#42342b', '#382c25'],
      scenes: [
        {
          repere: 'Pour qui',
          heure: 'D’abord',
          moment: 'Pour qui',
          phrase: 'Son prénom, et l’occasion.',
          detail: { titre: 'Pour toutes les occasions', texte: OCCASIONS.join(', ') + '.' },
          image: en('cadeau', 'pour-qui'),
          alt: 'Un petit paquet en papier ivoire noué d’un ruban anthracite, posé sur une console près d’un vase de fleurs blanches.',
        },
        {
          repere: 'Le moment',
          heure: 'Ensuite',
          moment: 'Le moment',
          phrase: 'Un soir à deux, une journée au fil de l’eau, ou un moment sur mesure.',
          detail: { titre: 'Et un budget indicatif', texte: 'Il nous aide à proposer juste.' },
          image: en('cadeau', 'moment'),
          alt: 'Une enveloppe ivoire sur une table, devant une fenêtre ouverte sur une lagune au coucher du soleil.',
        },
        {
          repere: 'Votre mot',
          heure: 'Puis',
          moment: 'Votre mot',
          phrase: 'Quelques lignes de vous, glissées dans l’enveloppe. Facultatif.',
          detail: { titre: 'L’enveloppe', texte: 'Papier ivoire, ruban anthracite, et le prénom de la personne.' },
          image: en('cadeau', 'mot'),
          alt: 'Une enveloppe ivoire, une carte manuscrite, un stylo-plume et un cachet de cire.',
        },
        {
          repere: 'Le jour',
          heure: 'Le jour venu',
          moment: 'La surprise',
          phrase: 'La personne découvre son moment. La Maison s’occupe du reste.',
          detail: { titre: 'Rien sans votre accord', texte: 'Nous vous contactons d’abord pour finaliser le cadeau.' },
          image: en('cadeau', 'jour'),
          alt: 'Une enveloppe posée sur l’oreiller d’un lit baigné de lumière, à côté d’un petit bouquet.',
        },
      ],
      carte: {
        titre: 'L’enveloppe',
        accroche: 'Que voulez-vous offrir ?',
        note: 'Rien n’est envoyé à la personne sans votre accord.',
        contenu: [{ type: 'choix', aide: 'Le moment à offrir', parametre: 'experience', options: MOMENTS_A_OFFRIR }],
      },
    },
    action: { libelle: 'Préparer mon cadeau', href: '/offrir' },
  },
}
