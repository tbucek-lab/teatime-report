import { buildComments } from "./build";

// 100 comments + 43 replies = 143. The first two are the ones in the mockup.
export const RESTAURANT_COMMENTS = buildComments("restaurant", [
  ["tammy.ng", "This spot looks so nice, where is it?", "3d", 241, [
    ["morgansterny", "North Park! Right off 30th St 🤍", "3d", 52],
    ["tammy.ng", "Going this weekend!!", "3d", 14],
  ]],
  ["alex.chenn", "Adding this to my list!! 😍", "2d", 187],
  ["sarahh.kim", "@kevinlin we should go here", "3d", 98, [
    ["kevinlin", "Saturday morning? I’m in", "3d", 31],
    ["sarahh.kim", "It’s a date ☕", "3d", 22],
  ]],
  ["jordan.eats", "The natural light in here is everything", "3d", 156, [
    ["morgansterny", "It was even prettier in person", "3d", 19],
  ]],
  ["mia.tanaka", "This looks like the coziest place to spend a whole afternoon", "3d", 134, [
    ["morgansterny", "We stayed for like four hours 😂", "3d", 40],
  ]],
  ["natalie.w", "Those pendant lights 😍", "3d", 89, [
    ["kelsey.r", "Right?? I want them in my apartment", "3d", 8],
  ]],
  ["chris.alvarez", "This is giving dream coffee shop", "3d", 77],
  ["b.harper", "@leah.m we NEED to go here", "3d", 65, [
    ["leah.m", "Say less. Sunday?", "3d", 18],
    ["b.harper", "Sunday it is 🙌", "3d", 9],
  ]],
  ["kelsey.r", "The windows looking down into the café are so cool", "3d", 72],
  ["dev.patel", "Okay this is the most aesthetic coffee shop I’ve ever seen", "3d", 81, [
    ["morgansterny", "It really is 😍", "3d", 10],
  ]],
  ["jess.romero", "Sunlight + coffee + good people = perfect day", "3d", 58],
  ["matt.jleung", "Morgan always finds the best spots", "3d", 64, [
    ["morgansterny", "It’s a gift 😌", "3d", 21],
  ]],
  ["grace.liu", "Saving this for my next trip to SD", "3d", 47],
  ["olivia.park", "@em.wright coffee date here soon?", "3d", 39, [
    ["em.wright", "Yes please!! Pick a day", "3d", 11],
  ]],
  ["tyler.m", "That long shared table is such a vibe", "3d", 36, [
    ["sarahh.kim", "Perfect for a big group hangout", "3d", 4],
  ]],
  ["ashleyn", "I want to work from here every day", "3d", 52, [
    ["morgansterny", "The wifi is great too, just saying 👀", "3d", 13],
  ]],
  ["ben.s", "This looks so peaceful", "3d", 22],
  ["rachel.lin", "The green accents are so pretty", "3d", 28],
  ["noah.g", "How is this place real", "3d", 33, [
    ["morgansterny", "I asked myself the same thing 😂", "3d", 6],
  ]],
  ["hannah.leigh", "Coffee dates are the best dates ☕", "3d", 41],
  ["ryan.choi", "@marco.v we should go here before work one day", "3d", 27, [
    ["marco.v", "Bet. Tuesday?", "3d", 6],
  ]],
  ["lena.huang", "The skylights 😍😍", "3d", 30, [
    ["jordan.eats", "The skylights are the best part", "3d", 3],
  ]],
  ["itsmeyuki", "Need a coffee date here asap", "3d", 19],
  ["dana.k", "This is my kind of place", "3d", 24],
  ["sophie.t", "The vibes look immaculate", "3d", 31],
  ["claire.d", "What did you order?", "3d", 12, [
    ["morgansterny", "Honey oat latte. 10/10 recommend", "3d", 17],
    ["claire.d", "Ordering that immediately", "2d", 4],
  ]],
  ["jonahw", "Love how bright and open it is", "3d", 15],
  ["kai.morgan", "This is the coffee shop of my dreams", "3d", 21],
  ["tasha.b", "Okay we have to go. @deshawn.c", "3d", 18, [
    ["deshawn.c", "Already planning it 😤", "2d", 7],
  ]],
  ["nat.g", "Sunlight hitting just right ✨", "3d", 20],
  ["jamie.c", "Looks like such a good spot to catch up with friends", "2d", 16],
  ["bri.cooks", "I need to know what pastries they have 👀", "2d", 14, [
    ["morgansterny", "The almond croissant is life changing", "2d", 12],
  ]],
  ["eatwith.priya", "The architecture in here is so cool", "2d", 25],
  ["j.huang", "Can we go here together please @lila.nguyen", "2d", 13, [
    ["lila.nguyen", "YES. Next week!", "2d", 5],
  ]],
  ["lucy.fields", "Everyone looks so happy here", "2d", 11],
  ["sam.oh", "Adding to the San Diego list ✅", "2d", 9],
  ["will.bryant", "Love the warm wood tones", "2d", 10],
  ["erin.c", "This is so cute!!", "2d", 8],
  ["cass.t", "The plants make it 🌿", "2d", 12],
  ["owen.p", "That upstairs room looks so cozy", "2d", 14, [
    ["morgansterny", "There’s a whole reading nook up there!", "2d", 9],
  ]],
  ["mei.wong", "Okay I’m convinced, we’re going @ana.sofia", "2d", 11, [
    ["ana.sofia", "Already put it in the calendar", "2d", 4],
  ]],
  ["isabelle.r", "The best kind of coffee dates indeed 🤍", "2d", 15],
  ["adam.f", "Looks like a great place to read a book", "2d", 7],
  ["frank.l", "This looks amazing", "2d", 5],
  ["zoe.h", "I would live here if they let me", "2d", 13, [
    ["morgansterny", "Same 😂", "2d", 3],
  ]],
  ["sean.o", "Wait this is in North Park?? How have I never been", "2d", 9, [
    ["morgansterny", "It’s pretty new! Opened a few months ago", "2d", 8],
  ]],
  ["val.green", "Great people make every coffee better ☕", "2d", 6],
  ["nico.b", "That staircase view 😍", "2d", 8],
  ["juliana.s", "So cute, we need to go @rosie.m", "2d", 7, [
    ["rosie.m", "Omg yes, I’ve been wanting a new spot", "2d", 3],
  ]],
  ["travelwith.tom", "Love finding places like this", "2d", 4],
  ["cafe.collective.sd", "Love this spot! ☕ Follow us for more SD coffee recs", "2d", 0],
  ["matteo.c", "The light in here is unreal", "2d", 6],
  ["bea.walsh", "This makes me want to grab a latte right now", "2d", 8],
  ["derek.m", "This is such a cool space", "2d", 5],
  ["amira.k", "We should go!! @hannah.k", "2d", 9, [
    ["hannah.k", "Let’s do it this weekend!", "2d", 4],
  ]],
  ["ollie.s", "Perfect study spot", "2d", 6],
  ["lea.m", "The design of this place is so thoughtful", "2d", 7],
  ["rob.l", "Need", "2d", 3],
  ["kat.lopez", "Looks like a dream", "2d", 5],
  ["josh.a", "The way the sun comes through those windows 😍", "2d", 10, [
    ["nat.g", "That light is everything", "2d", 2],
  ]],
  ["g.olsen", "Adding this to my weekend plans", "2d", 4],
  ["priya.k", "So many good people in one place 🥹", "2d", 6],
  ["laurenpk", "This is the cutest coffee shop ever", "2d", 8, [
    ["morgansterny", "Right?! I was obsessed", "2d", 5],
  ]],
  ["the.real.oliver", "Coffee date? @sophia.mendez", "2d", 5, [
    ["sophia.mendez", "Always ☕", "2d", 2],
  ]],
  ["nina.paints", "I would sit by that window all day and sketch", "2d", 7],
  ["tomas.rivera", "Sunlight and good conversation is all I need", "2d", 4],
  ["kayla.m", "This place is gorgeous", "2d", 6],
  ["j.whitfield", "Love the vibe so much", "2d", 3],
  ["priya.travels", "Okay San Diego just jumped up my list", "2d", 5],
  ["marcus.lee", "So bright and clean, love it", "2d", 4],
  ["emily.travels", "Ugh I miss SD so much", "1d", 8, [
    ["morgansterny", "Come back!! I’ll take you here", "1d", 6],
  ]],
  ["jen.k", "This looks like such a happy place", "1d", 5],
  ["alexis.grant", "Best kind of coffee date fr", "1d", 4],
  ["daniel.k", "Looks like a great place to meet up with friends", "1d", 3],
  ["hikewithhana", "@maddie.hikes we should go here after our next hike", "1d", 9, [
    ["maddie.hikes", "Coffee after a hike is the best reward", "1d", 4],
  ]],
  ["chloe.ann", "This is beautiful", "1d", 4],
  ["sky.chaser", "That afternoon light 🤩", "1d", 6],
  ["grant.w", "Cool spot!", "1d", 2],
  ["ryan.d", "The ceiling details are so nice", "1d", 3],
  ["lila.nguyen", "Can’t wait to go!!", "1d", 4],
  ["mike.huang", "Love how many people are hanging out here", "1d", 5],
  ["erin.lee", "This looks so fun, we should all go @tammy.ng @alex.chenn", "1d", 11, [
    ["tammy.ng", "Group coffee date!!", "1d", 6],
    ["alex.chenn", "I’m so in", "1d", 5],
  ]],
  ["coach.dave", "Good coffee, good company. Can’t beat it.", "1d", 6],
  ["sophia.mendez", "Need this in my life", "1d", 3],
  ["kenzie.rae", "Obsessed with this place already and I haven’t even been", "1d", 7, [
    ["morgansterny", "You’re going to love it!", "1d", 2],
  ]],
  ["nicole.ward", "Is it busy on weekends?", "1d", 2, [
    ["morgansterny", "Mornings get packed, afternoons are perfect", "1d", 4],
  ]],
  ["j.ellison", "Looks so welcoming", "1d", 2],
  ["tiff.okoro", "This is such a vibe 😍", "1d", 5],
  ["ryan.p", "Coffee run here soon? @the.mikeyb", "1d", 4, [
    ["the.mikeyb", "You buying? 😂", "1d", 6],
    ["ryan.p", "Fine. This time.", "1d", 3],
  ]],
  ["hannahbeth", "The decor is so pretty", "1d", 3],
  ["auntie.renee", "Looks lovely sweetheart!", "1d", 4, [
    ["morgansterny", "Thank you!! 🤍", "1d", 1],
  ]],
  ["marcus.bell", "That’s a great looking spot", "1d", 2],
  ["brianna.l", "Dream workspace", "22h", 4],
  ["goldens.everyday", "Is it dog friendly? 🐶", "21h", 3, [
    ["morgansterny", "The patio is!", "20h", 2],
  ]],
  ["sam.wanders", "Next time I’m in town, we’re going here", "19h", 5, [
    ["morgansterny", "Deal!", "18h", 2],
  ]],
  ["lukas.n", "So cool", "17h", 1],
  ["pia.santos", "This is giving cozy and bright at the same time", "15h", 3],
  ["theo.k", "We should go @will.bryant", "12h", 4, [
    ["will.bryant", "I’ll drive", "11h", 2],
  ]],
  ["vanessa.q", "Love this so much", "6h", 2],
  ["luis.m", "Need a coffee now ☕", "2h", 1],
]);
