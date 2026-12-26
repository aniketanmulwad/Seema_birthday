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

export type UsPhotoFrameStyle = 'feature' | 'polaroid' | 'filmstrip' | 'portrait';

export interface UsPhotoSlot {
  id: string;
  /** Short slot number shown gently on the scrapbook frame (e.g. '01') */
  number: string;
  /**
   * Path to a photo inside `public/photos/`, e.g. '/photos/outing-01.jpg'.
   * Leave as '' until you place your personal outing photos in `public/photos/`.
   */
  image: string;
  /** Short description of the photo (for accessibility) */
  alt: string;
  /** Editable caption written beneath the frame */
  caption: string;
  /** Optional longer memory note shown when a populated photo is opened fullscreen */
  note: string;
  /** Visual frame style inside the scrapbook collage */
  frame: UsPhotoFrameStyle;
  /** Subtle tilt angle in degrees (desktop scrapbook feel) */
  tilt: number;
  /** Optional tiny date or place stamp (e.g. 'Golden hour · Park walk') */
  stamp?: string;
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

  /** Screen 4 — Little Reasons (Edit any of the 8 cards below) */
  reasonsIntro: {
    eyebrow: 'Chapter Three',
    heading: 'Eight Little Reasons You Mean So Much',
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
    {
      id: 'reason-5',
      number: '05',
      title: 'Your honest heart',
      message:
        'When you care about someone, it’s never halfway or for show. You show up genuinely, and people always feel lucky to have you in their corner.',
    },
    {
      id: 'reason-6',
      number: '06',
      title: 'The warmth in your smile',
      message:
        'Whether you are dressed up for a special day or just laughing in the middle of an ordinary afternoon, you light up every photo without even trying.',
    },
    {
      id: 'reason-7',
      number: '07',
      title: 'Your little joys',
      message:
        'I love how happy the simple things make you — a good song, a pretty evening sky, a thoughtful gesture. It makes life around you feel fuller.',
    },
    {
      id: 'reason-8',
      number: '08',
      title: 'Just being yourself',
      message:
        'You don’t need to change a single thing to be loved or appreciated. Who you already are, Seema, is more than enough.',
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

  /**
   * ==========================================================================
   *  Screen 7 — "A Little Place Called Us ♡" (Personal Outing Photo Journal)
   * ==========================================================================
   *
   *  HOW TO ADD YOUR OUTING PHOTOS:
   *  1. Upload your outing photos into:  public/photos/
   *     For example:  public/photos/outing-01.jpg
   *                   public/photos/outing-02.jpg
   *  2. In any slot below, replace `image: ''` with:
   *       image: '/photos/outing-01.jpg',
   *  3. Edit `caption`, `note`, `alt`, and `stamp` to match that exact moment.
   *
   *  HOW TO REMOVE A PHOTO SLOT:
   *  - Simply delete that slot's `{ ... },` block from the `photos` list below.
   *
   *  HOW TO REARRANGE PHOTOS:
   *  - Cut and paste any `{ ... },` block into a new position in the list.
   *  - You can also change its `frame` between:
   *      'feature'   (large editorial print)
   *      'polaroid'  (classic ivory Polaroid with washi tape)
   *      'filmstrip' (35mm film-strip row — grouped together automatically)
   *      'portrait'  (soft matte journal print)
   */
  littlePlaceUs: {
    openFromFinaleLabel: 'A Little Place Called Us ♡',
    eyebrow: 'A Private Corner · Our Outing',
    heading: 'A Little Place Called Us ♡',
    subtitle: 'Some moments are too beautiful to stay just in memories.',
    paragraph:
      'These are little pieces of a day I wish I could keep forever. Every picture holds a moment, a smile and a memory that will always be special to me.',
    journalDate: 'From the day behind the camera',
    filmStripLabel: 'ROLL 01 · UNFORGETTABLE DAY',
    filmStripTag: '35mm · Keepsake',
    photoPrefix: 'Photo',
    emptySlotHint: 'Ready for your outing snap',
    playSongButtonLabel: 'Play our song ♡',
    audioPlayLabel: 'Play',
    audioPauseLabel: 'Pause',
    counterOfLabel: 'of',
    showerButtonLabel: 'Send a Heart Shower',
    endingLine: "And if I could relive one day, I'd choose this one again. ♡",
    replayButtonLabel: 'Replay from the Beginning',
    photos: [
      {
        id: 'us-01',
        number: '01',
        image: '',
        alt: 'Outing photograph 01',
        caption: 'Where the day first felt like magic',
        note: 'Add your favourite opening photograph from the outing — the frame that still takes you right back to that afternoon.',
        frame: 'feature',
        tilt: -0.6,
        stamp: 'Frame 01 · Cover Print',
      },
      {
        id: 'us-02',
        number: '02',
        image: '',
        alt: 'Outing photograph 02',
        caption: 'The smile I caught before you noticed',
        note: 'A candid click from the day we spent walking, talking, and losing track of time.',
        frame: 'polaroid',
        tilt: 2.1,
        stamp: 'Frame 02',
      },
      {
        id: 'us-03',
        number: '03',
        image: '',
        alt: 'Outing photograph 03',
        caption: 'Soft light & unhurried laughter',
        note: 'Every quiet pause between conversations deserved to be saved somewhere safe.',
        frame: 'polaroid',
        tilt: -1.8,
        stamp: 'Frame 03',
      },
      {
        id: 'us-04',
        number: '04',
        image: '',
        alt: 'Outing photograph 04',
        caption: 'Frame one — just starting out',
        note: 'First frame on the mini film strip from our outing.',
        frame: 'filmstrip',
        tilt: 0,
        stamp: '04A',
      },
      {
        id: 'us-05',
        number: '05',
        image: '',
        alt: 'Outing photograph 05',
        caption: 'Frame two — halfway to golden hour',
        note: 'Middle frame on the mini film strip from our outing.',
        frame: 'filmstrip',
        tilt: 0,
        stamp: '05A',
      },
      {
        id: 'us-06',
        number: '06',
        image: '',
        alt: 'Outing photograph 06',
        caption: 'Frame three — my favourite look back',
        note: 'Final frame on the mini film strip from our outing.',
        frame: 'filmstrip',
        tilt: 0,
        stamp: '06A',
      },
      {
        id: 'us-07',
        number: '07',
        image: '',
        alt: 'Outing photograph 07',
        caption: 'Stillness before the sun dipped low',
        note: 'A calm portrait taken when the light turned warm and soft.',
        frame: 'portrait',
        tilt: -1.4,
        stamp: 'Frame 07',
      },
      {
        id: 'us-08',
        number: '08',
        image: '',
        alt: 'Outing photograph 08',
        caption: 'A detail I never want to forget',
        note: 'The tiny moments from that day always stay the longest.',
        frame: 'polaroid',
        tilt: 1.9,
        stamp: 'Frame 08',
      },
      {
        id: 'us-09',
        number: '09',
        image: '',
        alt: 'Outing photograph 09',
        caption: 'Golden light all around you',
        note: 'One more large favourite photograph from behind my camera.',
        frame: 'feature',
        tilt: 0.7,
        stamp: 'Frame 09 · Feature Print',
      },
      {
        id: 'us-10',
        number: '10',
        image: '',
        alt: 'Outing photograph 10',
        caption: 'The last click before heading home',
        note: 'The frame that closes this little chapter — until our next outing.',
        frame: 'portrait',
        tilt: -1.2,
        stamp: 'Frame 10',
      },
    ] as UsPhotoSlot[],
  },
};

export type BirthdayContent = typeof birthdayContent;
