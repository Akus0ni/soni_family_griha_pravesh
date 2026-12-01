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

  closingMessage:
    "With hearts full of joy, we begin a new chapter in our home. Please join the Soni family as we celebrate this auspicious beginning. Your presence and blessings will make our Griha Pravesh truly special. We look forward to celebrating with you!",
  signOff: "Soni Family",

  /* Background music.
     Leave src empty to use the built-in instrumental (tanpura drone with a
     santoor-style melody in Raag Bhupali, generated live in the browser).
     To use a recording instead, put the file in /audio and set e.g.
     src: "audio/shehnai.mp3" — make sure you have the rights to use it. */
  music: { src: "" },
};
