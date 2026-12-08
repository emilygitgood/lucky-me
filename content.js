/* =========================================================
   lucky me!  ·  content.js
   ---------------------------------------------------------
   This is the ONE file you edit to change what's on the site.
   Everything is a plain list. Copy a { ... } block, paste it,
   change the words. Keep the commas between blocks.
   ========================================================= */

window.SITE = {

  /* ---------- intro animation ----------
     "color"  = every letter a different color
     "black"  = all black
     Tip: add ?intro=black or ?intro=color to the URL to preview. */
  introStyle: "color",
  /* show the intro once per visit ("session") or on every load ("always") */
  introShow: "session",

  /* ---------- banner ----------
     photo: the fridge picture behind the title. Take it WITHOUT letters on the fridge:
            the "lucky me!" magnets are drawn on top by the site (so they can move). */
  banner: {
    photo: "assets/banner/fridge.jpg",
    spot: [0.47, 0.60],   // the empty patch of fridge the letters sit in (0–1 across, 0–1 down the photo)
    letterSize: 100       // letter size, in pixels of fridge.jpg (2400 wide)
  },

  /* ---------- the flip-through frames on the home page ----------
     Tap a picture to flip to the next one. The "open" button goes to its page.
     image: a file in assets/frames/
     NAMING RULE: a frame automatically links to the writing piece with the SAME NAME.
       assets/frames/dancing.jpg  →  writing/dancing.html
     link:   send it somewhere else instead (a page or any URL)
     button: true = the big red button. Pressing it throws confetti, then goes to link.
     open:   the words on the open button */
  frames: [
    { image: "assets/frames/dp-coverpage.jpg", title: "Design Principles Book", note: "click to see what I think good design is",
      button: true, open: "push it →", warn: "opens a new page ↗",
      link: "https://emilygitgood.github.io/good-design/" },
    /* focus: which part of the picture stays in view when it's cropped ("50% 100%" = bottom middle) */
    { image: "assets/frames/phil-happ.jpg", title: "Ugly, Messy, Alive", note: "an essay", focus: "50% 88%" },
    { image: "assets/frames/dancing.jpg",   title: "Dancing Elements",   note: "an essay" },
    { image: "assets/frames/devotion.jpg",  title: "devotion",           note: "a poem" }
  ],

  /* ---------- calendar ----------
     Each month can have its own designed calendar (an .svg from Illustrator, or a .png/.jpg).
     Put it in assets/calendar/ named by month. Pictures inside an .svg calendar
     lift up when you hover them. Months with no picture get a plain calendar. */
  calendar: {
    art: {
      "2026-12": "assets/calendar/2026-12.svg"
    },
    events: []
  },

  /* ---------- the monthly ----------
     Newest first. The first one shows on the home page; every one shows on the archive page.
     image:    your designed spread (assets/monthly/)
     svg:      (optional) the spread as an .svg. Anything wrapped in <g class="lift"> rises on hover.
     blucifer: the walking Blucifer + BOOM BOOM BOOM (november only) */
  monthly: [
    {
      month: "november 2026",
      image: "assets/monthly/2026-11.jpg",
      svg: "assets/monthly/2026-11.svg",   // made from your Illustrator file: text stays sharp
      blucifer: true
    }
  ],

  /* ---------- music i'm listening to ----------
     record: the song on the spinning record (cover = album art in assets/music/, optional) */
  musicIntro: "Dutifully, the Spotify Wrapped came out a couple of days ago. My top 5 songs were:",
  record: { song: "Kiss Me", artist: "Sixpence None the Richer", cover: "" },
  music: [
    { song: "Kiss Me", artist: "Sixpence None the Richer", link: "" },
    { song: "The Only Exception", artist: "Paramore", link: "" },
    { song: "Give You My Lovin", artist: "Mazzy Star", link: "" },
    { song: "Watermelon", artist: "John + Jane Q. Public", link: "" },
    { song: "Where Is My Mind?", artist: "Pixies", link: "" }
  ],

  /* ---------- the 3D model ----------
     file:    a .glb in assets/model/. Leave "" to show the placeholder figure.
     outfits: extra .glb files of clothes made to fit the model (same scale/position).
              Each one becomes a button under the model. */
  model: {
    file: "assets/model/smiski.glb",
    color: "#dfe8a6",   // the model file has no color, so it's painted this smiski green ("" = use the file's own colors)
    glow: true,         // a soft glow-in-the-dark look
    outfits: [
      // { name: "red sweater", file: "assets/model/sweater.glb" }
    ]
  },

  /* ---------- "welcome!!!" blurb above the 3D model ---------- */
  me: "Hellloooo! Welcome to lucky me!, a little corner of the WORLD WIDE WEB for my writing, the things I make, monthly updates, and other things I like. Here’s a model of a Smiski I’m working on. Spin it around if you want. →",

  /* ---------- the little blog post under the frames on the home page ----------
     body: one "..." per paragraph. Leave body empty and only the note shows. */
  homePost: {
    title: "first real blog post",
    body: [],
    note: "in progress. come back another time!"
  },

  /* ---------- writing ----------
     Each piece is a file in writing/. Copy writing/_template.html to start a new one.
     name:  the file name without .html. If assets/frames/<name>.jpg exists it's used as the picture.
     date:  "YYYY-MM-DD", the day you wrote it. The list is sorted newest first.
     tags:  pick from writingCategories below (these are the filter buttons on the writing page) */
  writingCategories: ["essay", "poem", "little thoughts"],
  writing: [
    { name: "phil-happ", title: "Ugly, Messy, Alive: A Case Against the Happiness Duty", date: "2026-07-26", tags: ["essay"],
      blurb: "to be human is to be ugly, messy, and imperfect, and yet we are told, constantly, that we should be happy anyway." },
    { name: "devotion", title: "devotion", date: "2024-12-14", tags: ["poem"],
      blurb: "shrines dedicated to you live in twin corners of my room" },
    { name: "dancing", title: "Dancing Elements", date: "2024-04-11", tags: ["essay"],
      blurb: "an 8th-grade dance, a summer concert, a lively ghost named Mary Love, and a little girl spinning at the farmer's market." }
  ],

  /* ---------- stuff i've made ----------
     date:  "YYYY-MM" when you made it. The page sorts by this (newest first unless you pick otherwise).
     link:  an outside URL (opens in a new tab) or a page on this site
     image: a picture in assets/made/
     category: one of the filter buttons below (madeCategories) */
  madeCategories: ["design work", "textiles", "randos"],
  made: [
    { title: "Good Design", kind: "interactive book", category: "design work", date: "2026-12", link: "https://emilygitgood.github.io/good-design/",
      image: "assets/made/good-design.jpg", blurb: "An interactive book of ten design principles. Spin the wheel to peek at each one." },
    { title: "Tidepool", kind: "studio project", category: "design work", date: "2026-12", link: "https://emilygitgood.github.io/epod3100/#top",
      image: "assets/made/tidepool.jpg", blurb: "This is the studio project I worked on this semester!" },
    { title: "Dress for 'Something Rotten!'", kind: "costume construction", category: "textiles", date: "2024-12", link: "made/dress.html",
      image: "assets/made/dress/hero.jpg", blurb: "A period-style ensemble dress I drafted, draped, and sewed for CU Boulder's production of Something Rotten!" }
  ],

  /* ---------- about page ---------- */
  about: {
    photo: "assets/about/photome.jpg",
    hello: "Hi!! I’m Emily!",
    bio: [
      "I’m a human who loves this planet, people, play, and learning. I like to make things and learn.",
      "I started lucky me! because 1. I feel super lucky and grateful to have the life that I do (yay!) and 2. I really enjoy writing, but I don’t make enough time for it, so this is my super non-committal and casual way to make up for that. Andd 3. I want a digital scrap/memory book!"
    ],
    currently: [
      { label: "making",    value: "this website and a bunch of 3d models" },
      { label: "reading",   value: "braiding sweetgrass by Robin Wall Kimmerer" },
      { label: "listening", value: "Rockin’ Back Inside My Heart by Julee Cruise" },
      { label: "into",      value: "regrettably pranking people gah." }
    ],
    contact: ""   // e.g. "hello@example.com" (leave "" to hide)
  },

  /* ---------- links shown in the footer / about page ---------- */
  links: [
    { label: "Good Design", url: "https://emilygitgood.github.io/good-design/" },
    { label: "Tidepool",    url: "https://emilygitgood.github.io/epod3100/#top" }
  ]
};
