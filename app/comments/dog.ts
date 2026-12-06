import { buildComments } from "./build";

// 20 comments + 8 replies = 28. The first two are the ones in the mockup.
export const DOG_COMMENTS = buildComments("dog", [
  ["jess.lim", "He’s adorable. 🥺", "2d", 41, [
    ["milo.and.mornings", "He knows it too 😅", "2d", 12],
  ]],
  ["carolynw", "My dog does the exact same thing.", "2d", 33, [
    ["milo.and.mornings", "Golden retriever rules: the couch belongs to them, we just rent it", "2d", 9],
    ["carolynw", "Ours has a whole schedule. 1pm nap, 3pm nap, 5pm nap", "1d", 6],
  ]],
  ["ben.okafor", "That’s a man who has earned his rest", "2d", 28],
  ["sophie.waits", "the paw hanging over the edge 😭😭", "2d", 25],
  ["rachel.dunn", "How old is he? He looks just like our boy did at that age", "2d", 14, [
    ["milo.and.mornings", "He just turned 4! Still a puppy at heart", "2d", 8],
    ["rachel.dunn", "4 is the best age. Enjoy every nap 🤍", "1d", 3],
  ]],
  ["marcus.t", "Not him taking up the whole couch while you get the corner", "1d", 22],
  ["hannah.leigh", "@ellie.r this is Bear every single Sunday", "2d", 11, [
    ["ellie.r", "LITERALLY. Then he acts exhausted after doing nothing all day", "1d", 5],
  ]],
  ["dan_the_plantman", "Love that mug, where’s it from?", "1d", 4, [
    ["milo.and.mornings", "A local pottery market! I’ll try to find the maker’s name", "1d", 2],
  ]],
  ["goldens.everyday", "🐶❤️❤️", "1d", 7],
  ["nina.paints", "This is the coziest photo I’ve seen all week", "1d", 15],
  ["tomas.rivera", "Afternoon plans: cancelled. Nap: scheduled.", "1d", 18],
  ["petfeature.hub", "Cute! 🔥 DM us to get featured on our page 🐾", "1d", 0],
  ["kayla.m", "That blanket looks so comfy, I’d nap too", "22h", 3],
  ["j.whitfield", "Milo for president", "20h", 9],
  ["priya.k", "His little nose 😍", "18h", 6],
  ["the.real.oliver", "Mood.", "15h", 4],
  ["grandma.joan", "What a handsome boy. Give him a scratch behind the ears from me", "12h", 10, [
    ["milo.and.mornings", "Will do, Joan! 🥰", "11h", 2],
  ]],
  ["chris.b", "Is he a golden or a mix? Gorgeous coat", "9h", 1],
  ["laurenpk", "I need to know what he’s dreaming about", "5h", 2],
  ["sam.oh", "😴😴😴", "2h", 0],
]);
