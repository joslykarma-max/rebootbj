// Le détail de chaque lieu : ce que l'offre comprend, son déroulé, les questions fréquentes.
// Une page par lieu, à l'adresse /lieux/<slug>. Le titre, la phrase et l'image viennent de `lieux.ts`.
//
// Tout le texte est ici, pour être relu et ajusté sans toucher aux composants.
// Aucun prix, aucune adresse : la Maison les confirme avec chaque demande (direction artistique).

import { BUDGETS, OCCASIONS } from './demandes'

export type Repere = { libelle: string; valeur: string }

export type Bloc =
  /** Des cartes « titre + texte » : ce qui est compris. */
  | { type: 'inclus'; titre: string; items: { titre: string; texte: string }[] }
  /** Une frise : le déroulé dans le temps. */
  | { type: 'deroule'; titre: string; note?: string; etapes: { moment: string; texte: string }[] }
  /** Des étapes numérotées : comment se passe la demande. */
  | { type: 'etapes'; titre: string; note?: string; etapes: { titre: string; texte?: string }[] }
  /** Des pastilles : idées, occasions, budgets. */
  | { type: 'pastilles'; titre: string; aide?: string; items: readonly string[] }
  /** Une liste simple, à cocher mentalement : à prévoir. */
  | { type: 'liste'; titre: string; items: string[] }
  /** Des cartes avec image vers d'autres lieux. */
  | { type: 'lieux'; titre: string; aide?: string; liens: { slug: string; href?: string; libelle?: string }[] }
  /** La fiche de la prochaine édition de groupe. */
  | { type: 'edition'; titre: string }
  /** Un encart mis en avant. */
  | { type: 'encart'; surtitre?: string; titre: string; texte: string }
  /** Questions fréquentes, dépliables. */
  | { type: 'faq'; titre: string; questions: { q: string; r: string }[] }

/** Un moment d'une page en scènes : une heure sur le fil du soir, une image, une phrase. */
export type Scene = {
  /** Repère sur le fil, par exemple « 19 h 30 ». */
  heure: string
  moment: string
  phrase: string
  /** Ce que la Maison prépare pour ce moment. */
  prepare: { titre: string; texte: string }
  /** Image verticale (3:4) dans public/experiences/<slug>/. */
  image: string
  alt: string
}

/**
 * Une page qu'on traverse au lieu de la lire : l'ouverture, les scènes, puis la carte à composer.
 * `ciel` donne la couleur de chaque écran, dans cet ordre (ouverture, scènes, carte) :
 * assez foncée pour le texte clair.
 */
export type Recit = {
  scenes: Scene[]
  ciel: string[]
  /** Repères du fil pour l'ouverture et la carte. */
  debut: string
  fin: string
  carte: { titre: string; note?: string }
}

/** `court` : libellé plus bref, pour la barre du bas et les cartes étroites (sinon `libelle`). */
export type Lien = { libelle: string; href: string; court?: string }

export type Offre = {
  /** Le lien qui mène à cette page depuis la marche, adapté à l'offre. */
  invitation: string
  /** Le paragraphe d'ouverture, plus long que la phrase du lieu. */
  accroche: string
  reperes: Repere[]
  blocs: Bloc[]
  /** Si présent, la page se traverse en scènes (components/detail/Recit.tsx) ; les blocs
   *  « pastilles » et « faq » servent alors à la carte de fin. */
  recit?: Recit
  action: Lien
  actionSecondaire?: Lien
}

/**
 * La prochaine grande table. `null` tant que l'édition n'est pas annoncée :
 * la page affiche alors « À annoncer » et propose d'être prévenu.
 * Pour annoncer une édition, remplir l'objet, par exemple :
 *   { theme: 'Les sauces du Sud', date: 'Samedi 13 mars 2027, 19 h', lieu: 'Cotonou, Haie Vive',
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
    blocs: [
      {
        type: 'etapes',
        titre: 'Comment ça se passe',
        etapes: [
          { titre: 'Vous racontez', texte: 'Une envie, une date, un budget indicatif : quelques questions suffisent.' },
          {
            titre: 'Nous imaginons',
            texte: 'Nous composons le moment autour de votre histoire, puis nous revenons vers vous avec une proposition et un devis.',
          },
          { titre: 'Vous vivez', texte: 'Le jour venu, tout est prêt. Il ne reste qu’à être là.' },
        ],
      },
      {
        type: 'lieux',
        titre: 'Ce que la Maison propose',
        liens: [{ slug: 'soir-a-deux' }, { slug: 'au-fil-de-l-eau' }, { slug: 'atelier' }, { slug: 'grande-table' }, { slug: 'cadeau' }],
      },
      {
        type: 'encart',
        surtitre: 'Une ambition',
        titre: 'Un jour, le village Reboot',
        texte:
          'Réunir, chaque année et pendant quelques jours, celles et ceux qui ont vécu un Reboot, dans un village pensé pour l’occasion. Ce n’est pas encore ouvert : c’est l’horizon de la Maison.',
      },
    ],
    action: { libelle: 'Découvrir les expériences', href: '/lieux#soir-a-deux' },
    actionSecondaire: { libelle: 'Nous écrire', href: '/contact' },
  },

  'soir-a-deux': {
    invitation: 'Voir ce que comprend la soirée',
    accroche:
      'Une soirée pensée autour de vous deux : votre histoire, vos goûts, ce que vous avez envie de vous dire. Nous préparons le lieu, la table et le rythme du soir, pour qu’il ne vous reste qu’à vous retrouver.',
    reperes: [
      { libelle: 'Pour', valeur: 'Deux personnes' },
      { libelle: 'Durée', valeur: 'Une soirée' },
      { libelle: 'Où', valeur: 'À Cotonou, lieu choisi avec vous' },
      { libelle: 'Tarif', valeur: 'Sur devis' },
    ],
    blocs: [
      {
        type: 'pastilles',
        titre: 'Des idées pour la composer',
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
      {
        type: 'faq',
        titre: 'Vos questions',
        questions: [
          {
            q: 'Peut-on organiser une demande en mariage ?',
            r: 'Oui. Dites-le-nous dans votre demande : nous préparons le moment en toute discrétion.',
          },
          {
            q: 'Nous n’avons pas encore de date précise.',
            r: 'Une période suffit. Nous confirmons la disponibilité avec vous avant tout engagement.',
          },
          {
            q: 'Peut-on l’offrir ?',
            r: 'Oui, depuis « Offrir un Reboot » : la personne reçoit une enveloppe avec votre message.',
          },
        ],
      },
    ],
    recit: {
      debut: 'Avant',
      fin: 'À vous',
      ciel: ['#6a3322', '#5e2b23', '#532429', '#4a1d24', '#351722', '#2a121c'],
      scenes: [
        {
          heure: '19 h',
          moment: 'L’arrivée',
          phrase: 'On vous accueille. Le lieu est prêt, la lumière baisse.',
          prepare: { titre: 'Le lieu', texte: 'Un intérieur calme, choisi ou aménagé pour l’occasion.' },
          image: '/experiences/soir-a-deux/arrivee.webp',
          alt: 'Une porte en bois entrouverte, un chemin de bougies et de fleurs de frangipanier qui mène à l’intérieur.',
        },
        {
          heure: '19 h 30',
          moment: 'L’apéritif',
          phrase: 'Un premier verre, le temps de poser la journée.',
          prepare: { titre: 'L’ambiance', texte: 'La lumière, la musique et les fleurs, accordées à votre histoire.' },
          image: '/experiences/soir-a-deux/aperitif.webp',
          alt: 'Deux verres et quelques bouchées sur un muret, face à la mer au coucher du soleil.',
        },
        {
          heure: '20 h 30',
          moment: 'Le dîner',
          phrase: 'Les plats arrivent à votre rythme, sans que personne ne s’impose.',
          prepare: { titre: 'La table', texte: 'Dressée pour deux, avec un menu composé selon vos goûts.' },
          image: '/experiences/soir-a-deux/diner.webp',
          alt: 'Une table dressée pour deux, bougies allumées et bouquet de bougainvilliers, la mer de nuit derrière.',
        },
        {
          heure: '22 h',
          moment: 'Votre moment',
          phrase: 'La surprise, le mot lu à voix haute, la chanson : ce que vous avez imaginé.',
          prepare: { titre: 'Le fil du soir', texte: 'Une attention, un mot, une surprise : vous nous le confiez, nous l’orchestrons.' },
          image: '/experiences/soir-a-deux/moment.webp',
          alt: 'Une carte pliée contre un petit cadeau, une bougie, et une guitare près de la fenêtre ouverte sur la mer.',
        },
      ],
      carte: {
        titre: 'La carte du soir',
        note: 'Chaque soirée est composée avec vous : ce déroulé n’est qu’un exemple.',
      },
    },
    action: { libelle: 'Imaginer mon moment à deux', href: '/commander?experience=soir-a-deux' },
    actionSecondaire: { libelle: 'L’offrir', href: '/offrir?experience=soir-a-deux' },
  },

  'au-fil-de-l-eau': {
    invitation: 'Voir le déroulé de la journée',
    accroche:
      'Quitter la ville quelques heures. Une route, un sentier, une eau qui coule, et le temps qui ralentit. Nous organisons le trajet, le lieu et ce qu’il faut pour en profiter : vous n’avez qu’à venir.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul, à deux ou entre amis' },
      { libelle: 'Durée', valeur: 'Une demi-journée ou une journée' },
      { libelle: 'Départ', valeur: 'Depuis Cotonou' },
      { libelle: 'Tarif', valeur: 'Sur devis' },
    ],
    blocs: [
      {
        type: 'inclus',
        titre: 'Ce que nous organisons',
        items: [
          { titre: 'Le trajet', texte: 'Départ et retour depuis Cotonou, à l’heure qui vous convient.' },
          { titre: 'Le lieu', texte: 'Un coin de nature choisi selon votre envie : l’eau, la forêt, le calme.' },
          { titre: 'La pause', texte: 'Un repas ou un pique-nique préparé, à prendre au bord de l’eau.' },
          { titre: 'L’accompagnement', texte: 'Quelqu’un de la Maison veille au rythme et aux détails.' },
        ],
      },
      {
        type: 'deroule',
        titre: 'Une journée, par exemple',
        note: 'Le rythme, la marche et le lieu sont adaptés à vous.',
        etapes: [
          { moment: 'Le matin', texte: 'On passe vous prendre, sans se presser.' },
          { moment: 'En route', texte: 'Les paysages changent, la ville s’éloigne.' },
          { moment: 'Sur place', texte: 'Une courte marche, l’eau si elle s’y prête, ou simplement s’asseoir.' },
          { moment: 'Le retour', texte: 'Avant la nuit, reposé.' },
        ],
      },
      {
        type: 'liste',
        titre: 'À prévoir',
        items: ['Des chaussures pour marcher', 'Une tenue de rechange', 'Un maillot, si vous aimez l’eau', 'Rien d’autre : le reste est prévu'],
      },
      {
        type: 'faq',
        titre: 'Vos questions',
        questions: [
          { q: 'Faut-il être sportif ?', r: 'Non. La marche est courte et le rythme est le vôtre : nous en parlons avant.' },
          { q: 'Peut-on venir avec des enfants ?', r: 'Oui, dites-le-nous : nous choisissons un lieu qui leur convient.' },
          { q: 'Et s’il pleut ?', r: 'Nous surveillons la météo et vous proposons une autre date si besoin.' },
        ],
      },
    ],
    action: { libelle: 'Choisir la nature', href: '/commander?experience=au-fil-de-l-eau' },
    actionSecondaire: { libelle: 'L’offrir', href: '/offrir?experience=au-fil-de-l-eau' },
  },

  atelier: {
    invitation: 'Comment se passe une demande',
    accroche:
      'Une envie qui ne rentre dans aucune case ? C’est ici qu’on la compose. Un anniversaire, une surprise, une fête de famille, un moment pour souffler : vous racontez, nous imaginons le reste avec vous.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul, à deux ou à plusieurs' },
      { libelle: 'Demande', valeur: 'Une question par écran' },
      { libelle: 'Réponse', valeur: 'Devis et disponibilité confirmés par Reboot' },
      { libelle: 'Tarif', valeur: 'Selon votre budget indicatif' },
    ],
    blocs: [
      {
        type: 'etapes',
        titre: 'Votre demande, écran par écran',
        note: 'Envoyer une demande ne vous engage à rien : Reboot vous recontacte pour confirmer le devis et la disponibilité.',
        etapes: [
          { titre: 'Votre envie', texte: 'Une expérience de la Maison, ou la vôtre en quelques mots.' },
          { titre: 'Combien vous serez' },
          { titre: 'Quand', texte: 'Une date, ou « je suis flexible ».' },
          { titre: 'Votre budget indicatif' },
          { titre: 'Comment vous joindre', texte: 'WhatsApp, appel ou e-mail.' },
          { titre: 'Le récapitulatif', texte: 'Chaque réponse reste modifiable avant l’envoi.' },
        ],
      },
      {
        type: 'pastilles',
        titre: 'Quelques idées de départ',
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
        type: 'pastilles',
        titre: 'Les budgets indicatifs',
        aide: 'Il nous aide à proposer juste. Vous pouvez aussi le définir avec nous.',
        items: BUDGETS,
      },
    ],
    action: { libelle: 'Commencer ma demande', href: '/commander' },
    actionSecondaire: { libelle: 'Nous écrire', href: '/contact' },
  },

  'grande-table': {
    invitation: 'Voir la prochaine édition',
    accroche:
      'De temps en temps, la Maison dresse une grande table. On y vient seul, à deux ou entre amis, pour une découverte commune : un repas, un thème, et des gens qu’on ne connaissait pas encore.',
    reperes: [
      { libelle: 'Pour', valeur: 'Seul ou accompagné' },
      { libelle: 'Format', valeur: 'Une édition, un thème' },
      { libelle: 'Prochaine date', valeur: 'À annoncer' },
      { libelle: 'Tarif', valeur: 'Annoncé avec l’édition' },
    ],
    blocs: [
      { type: 'edition', titre: 'La prochaine édition' },
      {
        type: 'inclus',
        titre: 'Une grande table, comment ça se passe',
        items: [
          { titre: 'Une place préparée', texte: 'Votre nom est à table : on vous attend.' },
          { titre: 'Une découverte commune', texte: 'Un thème guide la soirée : une cuisine, une musique, un savoir-faire.' },
          { titre: 'Des voisins de table', texte: 'On place chacun pour que les conversations naissent d’elles-mêmes.' },
          { titre: 'Rien à organiser', texte: 'Vous venez, tout est prêt.' },
        ],
      },
      {
        type: 'faq',
        titre: 'Vos questions',
        questions: [
          {
            q: 'Je viens seul, est-ce que ça se fait ?',
            r: 'Bien sûr : la grande table est pensée pour qu’on puisse venir seul et repartir en ayant rencontré du monde.',
          },
          { q: 'Combien de places ?', r: 'Le nombre de places est annoncé avec chaque édition.' },
          { q: 'Comment serai-je prévenu ?', r: 'Par WhatsApp, appel ou e-mail, comme vous le préférez. Rien d’autre.' },
        ],
      },
    ],
    action: { libelle: 'Être prévenu de la prochaine édition', court: 'Me prévenir', href: '/groupe' },
  },

  cadeau: {
    invitation: 'Voir comment offrir',
    accroche:
      'Offrir un moment plutôt qu’un objet. Vous choisissez pour qui, pour quelle occasion et quel moment ; nous préparons une enveloppe avec votre mot, et la Maison s’occupe du reste.',
    reperes: [
      { libelle: 'Pour', valeur: 'Quelqu’un que vous aimez' },
      { libelle: 'Quoi', valeur: 'Un soir à deux, au fil de l’eau, ou sur mesure' },
      { libelle: 'Remise', valeur: 'Une enveloppe avec votre message' },
      { libelle: 'Tarif', valeur: 'Selon le moment choisi' },
    ],
    blocs: [
      {
        type: 'lieux',
        titre: 'Les moments à offrir',
        liens: [
          { slug: 'soir-a-deux', href: '/offrir?experience=soir-a-deux', libelle: 'Offrir ce soir' },
          { slug: 'au-fil-de-l-eau', href: '/offrir?experience=au-fil-de-l-eau', libelle: 'Offrir cette journée' },
          { slug: 'atelier', href: '/offrir?experience=sur-mesure', libelle: 'Offrir un moment sur mesure' },
        ],
      },
      {
        type: 'etapes',
        titre: 'Préparer un cadeau',
        note: 'Rien n’est envoyé à la personne sans votre accord : nous vous contactons d’abord pour finaliser.',
        etapes: [
          { titre: 'Son prénom' },
          { titre: 'L’occasion' },
          { titre: 'Le moment', texte: 'Et un budget indicatif.' },
          { titre: 'Votre mot', texte: 'Glissé dans l’enveloppe. Facultatif.' },
          { titre: 'Vos coordonnées' },
          { titre: 'L’enveloppe', texte: 'Le récapitulatif, à relire avant l’envoi.' },
        ],
      },
      { type: 'pastilles', titre: 'Pour toutes les occasions', items: OCCASIONS },
      {
        type: 'encart',
        surtitre: 'L’enveloppe',
        titre: 'Papier ivoire, ruban anthracite',
        texte: 'Votre message à l’intérieur, le moment choisi, et le prénom de la personne. La façon de la remettre se décide avec vous.',
      },
    ],
    action: { libelle: 'Préparer mon cadeau', href: '/offrir' },
  },
}
