/* =====================================================================
   INVITATION DETAILS — edit everything guests read here.
   ---------------------------------------------------------------------
   • Date and time are written once (start / end). The weekday, the date
     card, the time range and the countdown are all derived from them.
   • Times use ISO format with the India offset (+05:30).
   • Also update the <title> and social-preview <meta> tags in index.html
     if you change the hosts or ceremony name (link previews can't read JS).
   ===================================================================== */
window.INVITATION = {
  // Opening screen, above the front door
  introBlessing: "॥ शुभ गृहप्रवेश ॥",
  introTitle: "Housewarming Ceremony",
  doorWelcome: "Welcome", // shown inside, as the door opens

  hosts: "Soni Family",
  hostsLine: "invites you to the",
  ceremony: "Griha Pravesh",
  ceremonyNote: "the housewarming of our new home",

  start: "2026-12-13T12:00:00+05:30", // countdown counts down to this
  end: "2026-12-13T16:00:00+05:30",
  timeZone: "Asia/Kolkata",

  venueLines: ["Tulsi Utkarsh", "Behind Rangoli Lawns", "Kathora Naka, Amravati"],
  mapUrl: "https://www.google.com/maps?q=20.961708,77.759727",

  countdownDoneMessage: "The celebration has begun. Welcome to our new home!",

  // One string per paragraph
  closingMessage: [
    "With hearts full of joy, we begin a new chapter in our home. Please join the Soni family as we celebrate this auspicious beginning.",
    "Your presence and blessings will make our Griha Pravesh truly special. We look forward to celebrating with you!",
  ],
  signOff: "Soni Family",

  /* Background music. It swells in as the door opens (cutting the ribbon,
     or "Skip to invitation", is the tap that lets the browser play sound), and guests
     can pause it any time with the music button.
     Leave src empty to use the built-in instrumental (a soft pad, mellow
     tanpura and bansuri-style flute in Raag Bhupali, generated live).
     To use your own recording, see "Use your own music" in README.md:
     put the MP3 in the audio/ folder and set src, e.g.
     music: { src: "audio/welcome.mp3", volume: 0.7 }
     volume goes from 0 (silent) to 1 (full). */
  music: { src: "audio/griha-pravesh.mp3", volume: 0.7 },
};
