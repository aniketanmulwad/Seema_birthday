/**
 * ============================================================================
 *  A LITTLE WORLD FOR SEEMA — PERSONALISATION FILE
 * ============================================================================
 *
 *  Every message, caption, reason card, and line of the birthday letter lives
 *  in this file so you can easily customise the website in one place.
 *
 *  QUICK GUIDE:
 *  - Names & greetings:  Edit `recipientName`, `landing`, and `celebration`.
 *  - Photo gallery:      Keep photos inside `public/photos/` and update the
 *                        `image`, `dateLabel`, `caption`, and `story` fields
 *                        inside `memories`.
 *  - Eight reasons:      Edit each `title` and `message` inside `reasons`.
 *  - Birthday letter:    Edit `date`, `salutation`, `paragraphs`, `closing`,
 *                        and `signature` inside `letter`.
 *  - Final screen:       Edit the closing message inside `final`.
 */

export interface MemoryPhoto {
  id: string;
  /** Path to a photo inside public/photos/, e.g. '/photos/seema-1.jpg' */
  image: string;
  /** Short description of the photo (used for accessibility) */
  alt: string;
  /** Small label shown above the caption (e.g. 'Memory 01' or a date) */
  dateLabel: string;
  /** Short caption displayed beneath the Polaroid photo */
  caption: string;
  /** Personal note shown when Seema taps the photo to open it */
  story: string;
  /** Gentle Polaroid tilt angle in degrees (desktop only) */
  tilt: number;
}

export interface LittleReason {
  id: string;
  number: string;
  title: string;
  message: string;
}

export interface WishItem {
  id: string;
  number: string;
  icon: 'sparkles' | 'heart' | 'star';
  title: string;
  description: string;
}

export type UsLetterBlockPosition = 'left' | 'right' | 'center' | 'full';

export interface UsLetterBlock {
  id: string;
  /** Optional photo path inside public/photos/ or /src/assets/images/. Leave '' for text-only paragraph. */
  image: string;
  /** Short accessibility description */
  alt: string;
  /** Editable caption written beneath the photo */
  caption: string;
  /** Position of the photo relative to the paragraph text */
  position: UsLetterBlockPosition;
  /** Optional small date or moment heading above the paragraph */
  label?: string;
  /** Paragraph copy paired with this photo (or standalone letter paragraph) */
  text: string;
}

export type UsGalleryFrameSize = 'wide' | 'portrait' | 'square' | 'compact';

export interface UsMemoryPhoto {
  id: string;
  /** Path to a photo inside public/photos/ (e.g. '/photos/memory1-01.jpg'). Leave '' for a clean empty frame. */
  image: string;
  /** Short description of the photo (for accessibility) */
  alt: string;
  /** Editable caption written beneath the photo */
  caption: string;
  /** Optional longer note displayed inside the fullscreen lightbox */
  note: string;
  /** Editorial frame size inside the memory page gallery */
  size: UsGalleryFrameSize;
  /** Optional object-position focal preset for gallery framing */
  position?: string;
  /** Optional tiny date or place stamp (unboxed metadata) */
  stamp?: string;
}

export interface UsMemoryChapter {
  id: string;
  number: string;
  title: string;
  date: string;
  location: string;
  coverImage: string;
  coverAlt: string;
  /** Optional object-position focal preset for cover framing */
  coverPosition?: string;
  shortDescription: string;
  introStory: string;
  longStory: string;
  closingNote: string;
  photos: UsMemoryPhoto[];
}

export const birthdayContent = {
  /** Person's name & top bar title */
  recipientName: 'Seema',
  senderSignature: 'Always yours',
  brandTitle: 'For Seema',

  /** Top Navigation Labels */
  navigation: {
    celebration: 'Celebration',
    memories: 'Memories',
    reasons: 'Reasons',
    letter: 'Letter',
    final: 'Finale',
    wishes: 'Wishes',
    us: 'Us ♡',
    envelopeButtonLabel: 'Envelope',
  },

  /** Screen 1 — Landing Page */
  landing: {
    eyebrow: 'A LITTLE MOMENT JUST FOR YOU ',
    heading: 'Hey Cutie! 🎀',
    subtext: 'A little birthday surprise,with a thousand unspoken feeling.',
    buttonLabel: 'Open Your Surprise 💌',
    openingLabel: 'Opening your surprise…',
    envelopeNote: 'Just for Seema',
    envelopeTag: 'Happy Birthday',
  },

  /** Screen 2 — Birthday Celebration */
  celebration: {
    eyebrow: 'Chapter One',
    heading: 'Happy Birthday, Seema!',
    subheading:
      'Take a slow breath, think of all the little things that made you smile this year, and make a wish for all the beautiful moments yet to come., and blow out every candle.',
    hintIdle:
      'Tap each candle one by one, or press the button below to blow them all out.',
    hintRemainingSingle: 'Just one candle left — make it count.',
    hintRemainingMultiple: '{count} candles still glowing — keep going.',
    blowingLabel: 'Making a wish…',
    wishRevealedTitle: 'I hope life is always a little kinder to your heart.',
    wishRevealedBody:
      'May you always have reasons to smile, people who understand your silence, dreams that come true, and little moments that remind you how special you are. And whenever you come across these words, remember that someone truly wished the best for you.',
    blowButtonLabel: 'Blow Out the Candles',
    blowRemainingSingle: 'Blow Out the Last Candle',
    blowRemainingMultiple: 'Blow Out {count} Candles',
    relightButtonLabel: 'Relight Candles',
    skipButtonLabel: 'Next chapter',
    nextButtonLabel: 'See You 🙈',
    candleCount: 5,
  },

  /** Screen 3 — Photo Memories (All 6 photos live inside public/photos/) */
  memoriesIntro: {
    eyebrow: 'Chapter Two',
    heading: 'A Beauty Beyond Words ',
    subheading:
      "Sometimes, I wish you could see yourself through my eyes, just for a moment. Maybe then you'd understand how beautiful you are, in ways you don't even notice. So, here's a little reminder of the person you are.",
    counterOfLabel: 'of',
    nextButtonLabel: 'Read Little Reasons',
  },
  memories: [
    {
      id: 'memory-01',
      image: '/photos/Screenshot_2026-12-26-11-38-36-555_com.instagram.android.png',
      alt: 'Seema smiling warmly in a deep maroon embroidered saree during golden hour',
      dateLabel: 'You 01',
      caption: 'The smile that speaks without words',
      story:
        'You didn’t even have to try here — just resting your chin on your hand, lost in a happy thought, and looking like the calmest, prettiest part of the whole evening.',
      tilt: -2.2,
    },
    {
      id: 'memory-02',
      image: '/photos/Screenshot_2026-12-26-11-39-07-314_com.openai.chatgpt.png',
      alt: 'Candid sunlit portrait of Seema smiling gently in a maroon embroidered saree',
      dateLabel: 'You 02',
      caption: 'Beautiful, without even trying ',
      story:
        'The candid moments are always my favourite. Right when the afternoon light hits just right and your smile slips out before you even notice the camera.',
      tilt: 1.8,
    },
    {
      id: 'memory-03',
      image: '/photos/Screenshot_2026-12-26-11-38-56-145_com.openai.chatgpt.png',
      alt: 'Seema standing outdoors in a maroon and silver saree against a soft garden backdrop',
      dateLabel: 'You 03',
      caption: 'A little word of your own',
      story:
        'Some photos simply feel warm the second you look at them. Everything about this one — the maroon saree, the soft light, the quiet confidence — feels so effortlessly you.',
      tilt: -1.4,
    },
    {
      id: 'memory-04',
      image: '/photos/Screenshot_2026-12-26-11-40-02-224_com.instagram.android.png',
      alt: 'Seema looking up with a joyful smile in golden sunlight',
      dateLabel: 'You 04',
      caption: "There's something about your simplicity ",
      story:
        'There is something really honest about the way you smile in this frame. It feels like the middle of a good conversation nobody wanted to end.',
      tilt: 2.1,
    },
    {
      id: 'memory-05',
      image: '/photos/Screenshot_2026-12-26-11-39-20-209_com.openai.chatgpt.png',
      alt: 'Close-up sunlit portrait of Seema smiling back in a maroon saree',
      dateLabel: 'You 05',
      caption: 'A beauty that makes even ordinary moments feel special',
      story:
        'Some days just need a reminder of what good warmth looks like. This quick look over your shoulder does that every single time.',
      tilt: -1.7,
    },
    {
      id: 'memory-06',
      image: '/photos/Screenshot_2026-12-26-11-39-45-063-edit_com.openai.chatgpt.jpg',
      alt: 'Seated outdoor portrait of Seema in a maroon embroidered saree',
      dateLabel: 'You 06',
      caption: 'A beautiful soul with the purest heart.',
      story:
        'Out of all the birthdays and ordinary days still ahead, I hope they are filled with moments that make you smile just like this.',
      tilt: 1.5,
    },
  ] as MemoryPhoto[],

  /** Screen 4 — Little Reasons (Edit any of the 4 cards below) */
  reasonsIntro: {
    eyebrow: 'Chapter Three',
    heading: 'Four Little Reasons You Mean So Much',
    subheading:
      'Tap each heart to turn it over and read a small note I wanted you to know.',
    counterOfLabel: 'of',
    counterOpenedLabel: 'opened',
    reasonCardPrefix: 'Reason',
    tapToOpenLabel: 'Tap to open',
    tapToFoldLabel: 'Tap to fold',
    revealAllLabel: 'Reveal all notes',
    foldAllLabel: 'Fold all hearts',
    nextButtonLabel: 'Open Your Letter',
  },
  reasons: [
    {
      id: 'reason-1',
      number: '01',
      title: 'How calm you make things',
      message:
        'Being around you just feels easy. Even when a day has been loud or tiring, talking to you somehow makes everything slow down.',
    },
    {
      id: 'reason-2',
      number: '02',
      title: 'Your laugh',
      message:
        'The real, unguarded one that makes everyone else start smiling too. It genuinely fixes a bad mood faster than anything else.',
    },
    {
      id: 'reason-3',
      number: '03',
      title: 'You actually remember',
      message:
        'You pay attention to the small things people mention once and forget they said. That kind of care is rarer than you think.',
    },
    {
      id: 'reason-4',
      number: '04',
      title: 'How steady you are',
      message:
        'Even when things get stressful or don’t go as planned, you handle them quietly and keep moving forward without losing your kindness.',
    },
  ] as LittleReason[],

  /** Screen 5 — A Letter (Edit the salutation, paragraphs, closing & signature) */
  letterIntro: {
    eyebrow: 'Chapter Four',
    heading: 'A Note Written Just for You',
    subheading:
      'Tap the seal to open the envelope and read what I wanted to tell you today.',
    openButtonLabel: 'Open the Letter',
    openingButtonLabel: 'Unfolding letter…',
    foldButtonLabel: 'Fold Letter Back',
    nextButtonLabel: 'One Last Surprise',
  },
  letter: {
    date: 'On Your Birthday',
    stampText: 'Seema · With Love',
    salutation: 'Dear Seema,',
    paragraphs: [
      'Happy Birthday. Before the day gets busy with calls, messages, and cake, I wanted to make a small, quiet space that is just for you.',
      'We spend so much time rushing through normal days that we rarely stop to tell the people we care about how much they actually mean to us. Today felt like the right day to say it properly — thank you for being such a genuinely warm, thoughtful person to know.',
      'I admire how kindly you treat people, how easily you make ordinary moments feel comfortable, and how real your smile always is. You carry a quiet strength with you, even when you don’t realise how much others notice and appreciate it.',
      'For this new year, I just hope life is gentle with you. I hope you get slow, peaceful mornings, chances that excite you, good music, great food, and lots of reasons to laugh hard. And whenever you have a long day, I hope you remember that you are deeply valued — exactly as you are.',
    ],
    closing: 'Wishing you the happiest birthday,',
    signature: 'With all my warmth, always',
  },

  /** Screen 6 — Final Surprise */
  final: {
    eyebrow: 'Always Wishing You Well',
    heading: 'You deserve all the happiness in the world, Seema.',
    subheading:
      'May this birthday bring you soft mornings, proud milestones, and the kind of joy that stays long after the candles are gone.',
    signature: 'Made with care, just for you.',
    showerButtonLabel: 'Send a Heart Shower',
    replayButtonLabel: 'Replay from the Beginning',
    footerLinks: {
      celebration: 'Birthday Cake',
      memories: 'Photo Memories',
      reasons: 'Little Reasons',
      letter: 'Your Letter',
    },
  },

  /** Screen 7 — Three Wishes, Just for You ♡ */
  threeWishes: {
    openFromFinaleLabel: 'Make Your Three Wishes ♡',
    eyebrow: 'A Little Magic · Just for Seema',
    heading: 'Three Wishes, Just for You ♡',
    subtitle: 'Every little wish deserves a little magic.',
    wakeButtonLabel: 'Wake Up Your Genie',
    tapLampHint: 'Tap the lamp to awaken your genie',
    genieAwakeMessage: 'Your genie is here! You have three wishes waiting for you.',
    progressHeading: 'Your Wishes',
    progressUnitLabel: 'Wishes Sent',
    wishCardPrefix: 'Wish',
    wishPlaceholder: 'Write your wish here...',
    emptyWishHint: 'Write a little wish first before sending ♡',
    sendButtonLabel: 'Send My Wish',
    reopenWhatsAppLabel: 'Open WhatsApp Again',
    confirmSentLabel: "I've Sent My Wish",
    awaitingConfirmHint: 'Once you press send in WhatsApp, confirm below.',
    grantedStatusLabel: 'Wish Sent ♡',
    celebrationHeading: 'Your Three Wishes Are on Their Way! ♡',
    celebrationMessage:
      'May every little wish in your heart find its way to happiness.',
    reliveButtonLabel: 'Relive the Magic',
    continueToUsLabel: 'Continue to Our Little Story ♡',
    whatsappHeading: '✨ A New Wish from Seema ♡',
    whatsappWishNumberLabel: 'Wish Number:',
    whatsappBodyLabel: 'My Wish:',
    whatsappFooter: 'Sent from: Three Wishes, Just for You ♡',
    /**
     * WhatsApp recipient number in international format WITHOUT '+' or spaces
     * (e.g. '919876543210'). Leave blank to let WhatsApp prompt for a recipient.
     * You can also update this inside Edit Website → Three Wishes.
     */
    whatsappNumber: '',
    lampImage: '/src/assets/images/magic_lamp_gold_1798465388580.jpg',
    genieImage: '/src/assets/images/genie_spirit_pastel_1798465387885.jpg',
    wishes: [
      {
        id: 'wish-01',
        number: '01',
        icon: 'sparkles',
        title: 'First Little Wish',
        description:
          'Something sweet that would make your day shine a little brighter.',
      },
      {
        id: 'wish-02',
        number: '02',
        icon: 'heart',
        title: 'Second Heart Wish',
        description:
          'A moment, surprise, or memory your heart has been dreaming of.',
      },
      {
        id: 'wish-03',
        number: '03',
        icon: 'star',
        title: 'Third Starry Wish',
        description:
          'Anything at all — big or small — you would love to see come true.',
      },
    ] as WishItem[],
  },

  /**
   * ==========================================================================
   *  Screen 8 — "Us ♡" Personal Memory Journal & Four Chapters
   * ==========================================================================
   *
   *  HOW TO ADD YOUR OWN PHOTOS LATER:
   *  1. Place your new photos inside `public/photos/` (e.g. `meeting1-01.jpg`).
   *  2. Open "Edit Website" → "Us & Memories", or edit this file directly,
   *     and set `image: '/photos/meeting1-01.jpg'` on any letter block or
   *     memory gallery slot.
   *  3. You can add as many new photo slots to any memory chapter as you like.
   */
  littlePlaceUs: {
    openFromFinaleLabel: 'A Little Place Called Us ♡',
    eyebrow: 'A Private Journal · Just Us',
    heading: 'Our Little Story ♡',
    subtitle: 'A quiet letter, saved photographs, and every meeting still waiting to be written.',
    journalDate: '2026 — 2027 · A Living Keepsake',
    letterSalutation: 'My dear Seema,',
    letterPhoto: {
      image: '/src/assets/images/memory_coffee_morning_1798264727334.jpg',
      alt: 'Two warm coffee cups resting beside soft blush flowers on a wooden table',
      caption: 'Slow mornings, good tea, and easy conversations',
    },
    letterClosing: 'With every quiet hope for the year ahead,',
    letterSignature: 'Always yours ♡',
    letterBlocks: [
      {
        id: 'letter-01',
        image: '',
        alt: '',
        caption: '',
        position: 'center',
        label: 'Opening Note',
        text: 'I wanted to keep one corner of this website that does not end when your birthday does. Something slower, softer, and ours — a journal where we can tuck away the afternoons we spend together, the small photographs nobody else gets to see, and the words I never want to lose to busy weeks.',
      },
      {
        id: 'letter-02',
        image: '',
        alt: '',
        caption: '',
        position: 'center',
        label: 'The Little Things',
        text: 'My favourite parts of knowing you are rarely loud. They happen in quiet cafes when two cups go cold because we kept talking, in the small glances that turn into laughter, and in the way ordinary minutes suddenly feel unhurried the second you are there.',
      },
      {
        id: 'letter-03',
        image: '',
        alt: '',
        caption: '',
        position: 'center',
        label: 'Why This Page Exists',
        text: 'Over the next year, every time we meet, walk somewhere new, share a dessert, or catch a sunset worth remembering, I want to come back to this little journal and save it here properly — not just in a crowded camera roll, but beside a few honest words about how that day felt.',
      },
      {
        id: 'letter-04',
        image: '',
        alt: '',
        caption: '',
        position: 'center',
        label: 'Looking Ahead',
        text: 'Replace this demo letter anytime from the "Edit Website" button whenever you want to write your own words. Add a photo on the left, tuck one on the right, or leave a full-width frame right beneath a favourite paragraph.',
      },
      {
        id: 'letter-05',
        image: '',
        alt: '',
        caption: '',
        position: 'center',
        label: '',
        text: 'Until we fill every blank page below, thank you for being the warmth inside this story. Turn gently to our four chapters whenever you want to revisit a moment — or imagine the next one.',
      },
    ] as UsLetterBlock[],
    memoriesSectionEyebrow: 'Our Memories',
    memoriesSectionHeading: 'Two Chapters to Keep',
    memoriesSectionSubheading:
      'Each chapter holds its own story, date, location, and growing photo gallery. Open any memory below to step inside.',
    openMemoryLabel: 'Open Memory',
    backToMemoriesLabel: 'Back to Our Memories',
    previousMemoryLabel: 'Previous Memory',
    nextMemoryLabel: 'Next Memory',
    storySectionLabel: 'The Full Story',
    gallerySectionLabel: 'Saved Photographs',
    emptyPhotoHint: 'Ready for a new photo',
    photoPrefix: 'Photo',
    memoryPrefix: 'Memory',
    chapterPrefix: 'Chapter',
    frameSingularLabel: 'Frame',
    framePluralLabel: 'Frames',
    photoSlotSingularLabel: 'photo slot',
    photoSlotPluralLabel: 'photo slots',
    playSongButtonLabel: 'Play our song ♡',
    audioPlayLabel: 'Play',
    audioPauseLabel: 'Pause',
    counterOfLabel: 'of',
    showerButtonLabel: 'Send a Heart Shower',
    endingLine: 'Here is to the memories we saved, and the ones waiting right around the corner. ♡',
    replayButtonLabel: 'Replay from the Beginning',
    memories: [
      {
        id: 'memory-01',
        number: '01',
        title: 'First Quiet Evening',
        date: 'Chapter Date · Editable',
        location: 'Our Favourite Corner',
        coverImage: '/assets/aistudio/IMG-20261229-WA0005_1__986c36c7.jpg',
        coverAlt: 'Seema laughing warmly outdoors in a green blouse, red and gold saree, and red alta on her hand',
        coverPosition: '50% 58%',
        shortDescription:
          'Where the conversation stretched past sunset and everything felt effortlessly warm.',
        introStory:
          'Some evenings settle into your memory before they even finish — warm lights, unhurried laughter, and the quiet feeling that you did not want to check the clock.',
        longStory:
          'This is your demo story for Memory 1. Write down how the day began, what made you both laugh, the little sentence you still remember, or the song that was playing nearby.\n\nAs the year goes on, open Edit Website → Us & Memories to swap in your real photos from this meeting, add dates and locations, and keep adding as many frames as you want.',
        closingNote: 'I still remember how easy it felt to just sit there and talk. ♡',
        photos: [
          {
            id: 'm1-p1',
            image: '/assets/aistudio/IMG-20261229-WA0010_1__fcc1332f.jpg',
            alt: 'Black-and-white portrait of Seema smiling softly in a traditional saree and jewellery against foliage',
            caption: 'The soft light that stayed with us',
            note: 'Swap this image with a favourite wide shot from Memory 1 via Edit Website → Us & Memories.',
            size: 'portrait',
            position: '50% 58%',
            stamp: 'Frame 01',
          },
          {
            id: 'm1-p2',
            image: '/assets/aistudio/IMG-20261229-WA0012_cd965dbc.jpg',
            alt: 'Seema turning gently toward the camera with one hand raised beside her hair in a red and gold saree',
            caption: 'A candid smile before anyone noticed',
            note: 'Place your photo in public/photos/ and set its path in the editor.',
            size: 'portrait',
            position: '50% 80%',
            stamp: 'Frame 02',
          },
          {
            id: 'm1-p3',
            image: '/assets/aistudio/IMG-20261229-WA0009_f98e9ea7.jpg',
            alt: 'Seema smiling warmly in a green blouse and red brocade saree with folded hands showing red alta',
            caption: 'The small detail worth saving',
            note: 'Every little detail from that evening belongs right here.',
            size: 'portrait',
            position: '50% 65%',
            stamp: 'Frame 03',
          },
          {
            id: 'm1-p4',
            image: '/assets/aistudio/IMG-20261229-WA0007_0200d287.jpg',
            alt: 'Full-length portrait of Seema standing outdoors in a green blouse and red and gold saree',
            caption: 'One last glance before heading home',
            note: 'You can add even more photo slots inside this chapter anytime.',
            size: 'portrait',
            position: '50% 80%',
            stamp: 'Frame 04',
          },
        ],
      },
      {
        id: 'memory-02',
        number: '02',
        title: 'Sunlight & Slow Walks',
        date: 'Chapter Date · Editable',
        location: 'Afternoon Outing',
        coverImage: '/assets/aistudio/IMG-20260921-WA0041_d622f227.jpg',
        coverAlt: 'Seema standing beside a carved stone temple wearing a dark green floral embroidered salwar suit',
        coverPosition: '50% 100%',
        shortDescription:
          'Golden hour light, nowhere we had to rush to, and the happiest kind of quiet.',
        introStory:
          'An afternoon that felt like a deep breath — sunlight through the trees, warm air, and simple conversations that carried us further than planned.',
        longStory:
          'Use Memory 2 for your next outing, coffee date, or weekend walk together. You can write a single paragraph or break it into several paragraphs by pressing Enter twice.\n\nEverything saved inside Edit Website stays in your browser draft and can be exported as JSON whenever you are ready to publish updates.',
        closingNote: 'Good company turns any simple afternoon into a keepsake. ♡',
        photos: [
          {
            id: 'm2-p1',
            image: '/assets/aistudio/IMG-20260921-WA0029_f2819666.jpg',
            alt: 'Seema turning to smile warmly beside carved stone temple architecture in a dark green embroidered dupatta',
            caption: 'Golden light across the whole afternoon',
            note: 'Replace with your favourite cover moment from Memory 2.',
            size: 'portrait',
            position: '50% 80%',
            stamp: 'Frame 01',
          },
          {
            id: 'm2-p2',
            image: '/assets/aistudio/IMG-20260921-WA0028_ab024555.jpg',
            alt: 'Seema smiling softly while gently holding her dark green floral embroidered dupatta in front of carved temple stonework',
            caption: 'Coffee, snacks, and shared laughter',
            note: 'Ready for a candid photograph from this outing.',
            size: 'portrait',
            position: '50% 95%',
            stamp: 'Frame 02',
          },
          {
            id: 'm2-p3',
            image: '/assets/aistudio/IMG-20261229-WA0015_3adadf59.jpg',
            alt: 'Seema smiling beside ancient carved temple tiers, gently touching her earring in a dark green floral salwar suit',
            caption: 'Paused right in the middle of a story',
            note: 'Add a caption that brings you straight back to the moment.',
            size: 'portrait',
            position: '50% 80%',
            stamp: 'Frame 03',
          },
          {
            id: 'm2-p4',
            image: '/assets/aistudio/IMG-20261229-WA0014_4247b1a3.jpg',
            alt: 'Close three-quarter portrait of Seema smiling softly beside carved temple stone wearing a dark green floral suit',
            caption: 'Our favourite walk back',
            note: 'A calm frame to close this sunlit afternoon.',
            size: 'portrait',
            position: '50% 80%',
            stamp: 'Frame 04',
          },
        ],
      },
    ] as UsMemoryChapter[],
  },
};

export type BirthdayContent = typeof birthdayContent;
