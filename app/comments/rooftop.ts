import { buildComments } from "./build";

// 115 comments + 48 replies = 163. The first two are the ones in the mockup.
export const ROOFTOP_COMMENTS = buildComments("rooftop", [
  ["sarahh.kim", "This lighting is unreal 😍", "2d", 412, [
    ["lily.chen", "Golden hour did all the work 🌇", "2d", 88],
  ]],
  ["matt.jleung", "So pretty! Where is this? I need to check it out", "2d", 156, [
    ["lily.chen", "Juniper Rooftop in Williamsburg! The sunsets there are insane", "2d", 71],
    ["matt.jleung", "Going this Friday, thank you!!", "2d", 19],
  ]],
  ["mia.tanaka", "STOP you look so good 😍", "2d", 298, [
    ["lily.chen", "Stoppp 🥹 love you", "2d", 45],
  ]],
  ["jess.lim", "Main character energy", "2d", 241, [
    ["lily.chen", "Felt very main character up there 😌", "2d", 33],
  ]],
  ["kevinlin", "The skyline behind you is crazy", "2d", 187, [
    ["lily.chen", "It’s even better in person", "2d", 21],
  ]],
  ["ana.sofia", "Okay model 💅", "2d", 203, [
    ["lily.chen", "😂😂 the lighting did me a favor", "2d", 30],
  ]],
  ["olivia.park", "Where are you?? This view is everything", "2d", 145, [
    ["lily.chen", "Brooklyn rooftop! Details above ⬆️", "2d", 22],
  ]],
  ["tammy.ng", "The most beautiful girl on the most beautiful rooftop", "2d", 176, [
    ["lily.chen", "You’re too sweet 🥹", "2d", 27],
  ]],
  ["kenzie.rae", "You’re glowing!!", "2d", 164, [
    ["lily.chen", "It’s the sunset glow 😂", "2d", 18],
  ]],
  ["jordan.eats", "That drink looks so refreshing 🍹", "2d", 88, [
    ["lily.chen", "Cucumber lime spritz. Perfect for the heat", "2d", 17],
  ]],
  ["emily.chen", "Pretty girl on a pretty rooftop ✨", "2d", 131, [
    ["mia.tanaka", "Literally!!", "2d", 9],
  ]],
  ["maddie.hikes", "Need to be there right now", "2d", 74],
  ["hannah.leigh", "That candlelight + sunset combo 😍", "2d", 97, [
    ["lily.chen", "The candles really set the mood", "2d", 8],
  ]],
  ["b.harper", "Gorgeous!!! 😍😍", "2d", 82, [
    ["lily.chen", "🥰", "2d", 4],
  ]],
  ["alex.chenn", "Okay but this is the best photo of you ever", "2d", 119, [
    ["lily.chen", "All credit to my friend who took it 📸", "2d", 26],
    ["rachel.lin", "You’re welcome 😌", "2d", 41],
  ]],
  ["dev.patel", "That smile 🥹", "2d", 66],
  ["lucy.fields", "The colors in the sky are unreal", "2d", 58],
  ["sophie.t", "Where is this rooftop?? Need it for my birthday", "2d", 49, [
    ["lily.chen", "Juniper in Williamsburg! Perfect for a birthday", "2d", 12],
  ]],
  ["nat.g", "This is such a vibe", "2d", 44],
  ["grace.liu", "Stunning as always 🤍", "2d", 63, [
    ["lily.chen", "Love you Grace 🤍", "2d", 6],
  ]],
  ["kai.morgan", "The sunset is matching your energy", "2d", 37],
  ["noah.g", "Why is this marked as AI? It looks like a normal photo", "2d", 52],
  ["itsmeyuki", "Queen of rooftops 👑", "2d", 41, [
    ["rosie.m", "Facts 👑", "2d", 7],
  ]],
  ["priya.k", "That city view 😍", "2d", 35],
  ["chris.alvarez", "Okay Brooklyn looks amazing", "2d", 29],
  ["natalie.w", "Your hair looks so good!!", "2d", 47, [
    ["lily.chen", "The humidity was being kind for once 😂", "2d", 14],
  ]],
  ["laurenpk", "I need to go to this rooftop asap", "2d", 33],
  ["j.huang", "This is the vibe for summer", "2d", 26],
  ["rosie.m", "Hottest girl in Brooklyn 🔥", "2d", 58, [
    ["lily.chen", "Rosie 😭", "2d", 9],
  ]],
  ["kelsey.r", "The way the light hits your face 😍", "2d", 39, [
    ["lily.chen", "Thank you so much!!", "2d", 4],
  ]],
  ["tasha.b", "Where is this?! Asking for me", "2d", 21, [
    ["kevinlin", "Juniper Rooftop, she said up top!", "2d", 8],
  ]],
  ["sam.oh", "This looks like a movie still", "2d", 30],
  ["ashleyn", "Okay I’m booking a trip to NYC", "2d", 27, [
    ["lily.chen", "Come visit!! I’ll take you", "2d", 7],
  ]],
  ["mei.wong", "The candles 🥹", "2d", 18],
  ["claire.d", "Busy week who? You look so relaxed", "2d", 22, [
    ["lily.chen", "Needed this before Monday hit 😮‍💨", "2d", 9],
  ]],
  ["tyler.m", "Brooklyn sunsets are undefeated", "2d", 25],
  ["lena.huang", "The prettiest 💕", "2d", 31, [
    ["lily.chen", "Love you Lena 💕", "2d", 3],
  ]],
  ["isabelle.r", "Rooftop reset approved ✅", "2d", 19],
  ["cass.t", "This photo is art", "2d", 23],
  ["nina.paints", "I want to paint this", "2d", 34, [
    ["lily.chen", "Please do!! I’d frame it", "2d", 11],
  ]],
  ["jamie.c", "Love this for you", "2d", 14],
  ["zoe.h", "That skyline 😍😍", "2d", 17],
  ["marco.v", "Okay where do I make a reservation", "2d", 12, [
    ["lily.chen", "Walk-ins only before 6! Get there early", "2d", 9],
  ]],
  ["dana.k", "You look so happy here", "2d", 20],
  ["ben.s", "Love the vibe of this place", "2d", 9],
  ["juliana.s", "Literally glowing ✨", "2d", 26, [
    ["lily.chen", "Stop 😭", "2d", 5],
  ]],
  ["owen.p", "This view is unreal", "2d", 11],
  ["jonahw", "The city looks so pretty from up there", "2d", 8],
  ["em.wright", "Gorgeous girl 😍", "2d", 21, [
    ["lily.chen", "🥹🤍", "2d", 2],
  ]],
  ["tomas.rivera", "This belongs on a magazine cover", "2d", 16],
  ["sky.chaser", "Nothing beats a NYC sunset", "1d", 18],
  ["bea.walsh", "This is so pretty I can’t", "1d", 14],
  ["val.green", "The golden hour glow on you 🤩", "1d", 17, [
    ["lily.chen", "Golden hour is my best friend", "1d", 4],
  ]],
  ["lila.nguyen", "Pretty pretty pretty", "1d", 12],
  ["travelwith.tom", "Adding this rooftop to my NYC list", "1d", 9],
  ["kat.lopez", "Obsessed with this photo", "1d", 15],
  ["hikewithhana", "You look so peaceful 🤍", "1d", 11],
  ["derek.m", "That view though", "1d", 6],
  ["amira.k", "Where is this?? I need to go!!", "1d", 10, [
    ["sarahh.kim", "Juniper Rooftop! Go at sunset", "1d", 13],
  ]],
  ["josh.a", "The city lights coming on behind you 😍", "1d", 8],
  ["chloe.ann", "You’re so pretty omg", "1d", 19, [
    ["lily.chen", "You’re prettier!!", "1d", 5],
  ]],
  ["lea.m", "This is so dreamy", "1d", 9],
  ["nico.b", "Looks like a perfect evening", "1d", 7],
  ["ryan.choi", "Brooklyn suits you", "1d", 13, [
    ["lily.chen", "Brooklyn and I are in love", "1d", 5],
  ]],
  ["frank.l", "Beautiful shot", "1d", 4],
  ["g.olsen", "That umbrella and skyline combo 👌", "1d", 3],
  ["erin.c", "So cute 😍", "1d", 6],
  ["kayla.m", "Wait why does it say made with AI? This is so clearly you 😂", "1d", 34],
  ["adam.f", "Unreal view", "1d", 4],
  ["priya.travels", "This is giving NYC summer at its best", "1d", 11],
  ["matteo.c", "The candlelight 👌", "1d", 5],
  ["j.whitfield", "Looking amazing!", "1d", 3],
  ["hannahbeth", "I love this so much", "1d", 7],
  ["coach.dave", "Great shot, Lily!", "1d", 4],
  ["tiff.okoro", "Okay girl 😍😍", "1d", 12, [
    ["lily.chen", "🥰🥰", "1d", 3],
  ]],
  ["daniel.k", "What a view!", "1d", 3],
  ["alexis.grant", "Girls’ night here soon??", "1d", 22, [
    ["lily.chen", "YES let’s plan it", "1d", 8],
    ["alexis.grant", "Making the group chat now", "1d", 6],
  ]],
  ["marcus.lee", "Perfect evening vibes", "1d", 4],
  ["sophia.mendez", "You look stunning", "1d", 9, [
    ["lily.chen", "Thank you!! 🤍", "1d", 2],
  ]],
  ["brianna.l", "I need this rooftop in my life", "1d", 6],
  ["nicole.ward", "Is it hard to get a table up there?", "1d", 3, [
    ["lily.chen", "Weeknights are easy! Weekends get busy", "1d", 4],
  ]],
  ["ollie.s", "So pretty 😍", "1d", 2],
  ["j.ellison", "Love this photo", "1d", 3],
  ["pia.santos", "That sky is perfection", "1d", 6],
  ["ryan.p", "Classic Lily, always finding the best spots", "1d", 8, [
    ["lily.chen", "It’s a talent 😌", "1d", 4],
  ]],
  ["will.bryant", "Wow", "1d", 2],
  ["theo.k", "That drink looks amazing", "1d", 5],
  ["grant.w", "Beautiful", "1d", 1],
  ["vanessa.q", "The prettiest rooftop and the prettiest girl", "1d", 10, [
    ["lily.chen", "Okay you’re too nice 🥹", "1d", 3],
  ]],
  ["the.mikeyb", "Lily stop being so photogenic, it’s unfair", "1d", 14, [
    ["lily.chen", "Never 😂", "1d", 6],
  ]],
  ["erin.lee", "The sun setting behind the buildings 😍", "1d", 5],
  ["luis.m", "This is a whole mood", "1d", 3],
  ["mike.huang", "Love the city behind you", "1d", 4],
  ["lindachen", "My beautiful daughter 🥹 Be safe in the city!", "1d", 31, [
    ["lily.chen", "Mom 😭 love you", "1d", 18],
  ]],
  ["lukas.n", "So good", "1d", 1],
  ["rob.l", "Stunning 🔥", "1d", 2],
  ["nyc.rooftop.guide", "Gorgeous! 🌇 Tag us in your next rooftop pic for a feature", "1d", 0],
  ["deshawn.c", "That view is crazy", "22h", 3],
  ["ellie.r", "You look like a movie star", "21h", 7, [
    ["lily.chen", "Stop it 😭", "21h", 2],
  ]],
  ["jen.k", "Sunset and a smile, perfect combo", "20h", 5],
  ["sam.wanders", "Where is this? Need it on my list", "18h", 4, [
    ["lily.chen", "Juniper Rooftop in Williamsburg! You’ll love it", "17h", 3],
  ]],
  ["sean.o", "Okay this is gorgeous", "16h", 2],
  ["meg.o", "Literally a postcard", "15h", 3],
  ["josie.t", "The prettiest pic on my feed today", "13h", 6, [
    ["lily.chen", "That means so much!", "12h", 2],
  ]],
  ["dylan.ross", "Great photo!", "12h", 2],
  ["ruby.k", "Not you being the prettiest person on the roof", "10h", 8, [
    ["lily.chen", "😂😂 love you", "9h", 3],
  ]],
  ["andre.h", "That city view never gets old", "9h", 2],
  ["ivy.l", "I need to know where those earrings are from 😍", "7h", 5, [
    ["lily.chen", "Little shop in SoHo! I’ll send you the link", "6h", 3],
  ]],
  ["peter.n", "Gorgeous", "5h", 1],
  ["maya.explores", "Okay I’m going this weekend", "4h", 4],
  ["riley.j", "This is so pretty 😍", "3h", 2],
  ["jasmine.t", "Glowing!!", "2h", 3],
  ["mateo.r", "Amazing view", "1h", 1],
  ["nora.b", "Obsessed 😍", "45m", 2],
  ["kira.s", "So beautiful", "20m", 0],
]);
