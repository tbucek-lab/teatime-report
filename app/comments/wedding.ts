import { buildComments } from "./build";

// A friend's wedding: Jasmine (jas.marie) and Andre (dre.wallace).
// 21 comments + 7 replies = 28. The first two are the ones in the mockup.
export const WEDDING_COMMENTS = buildComments("wedding", [
  ["lily.mason", "Iconic. Still gives me chills!", "2d", 37, [
    ["saturday.frames", "Right?! I teared up taking it", "2d", 9],
  ]],
  ["taylor_park", "What a beautiful day. 🤍", "1d", 22],
  ["jas.marie", "I’m crying all over again. Thank you for capturing this 😭🤍", "2d", 48, [
    ["saturday.frames", "Love you both so much. Best weekend ever", "2d", 12],
    ["dre.wallace", "Best day of my life, no contest", "2d", 15],
  ]],
  ["dre.wallace", "Still can’t believe I got to marry her 🙏", "2d", 41],
  ["auntie.renee", "My baby girl looks like an angel 😍 So proud of you both", "2d", 30, [
    ["jas.marie", "Love you Auntie!! Thank you for everything this weekend 🤍", "2d", 8],
  ]],
  ["marcus.bell", "Andre’s smile says it all", "2d", 19],
  ["kenzie.rae", "THAT DRESS. I have no words", "2d", 26],
  ["brianna.l", "OMG!!! This picture is perfect! Is it AI?", "1d", 14],
  ["tiff.okoro", "Still recovering from that dance floor 💃", "2d", 17, [
    ["marcus.bell", "Andre’s uncle took over the dance floor and refused to give it back", "1d", 11],
  ]],
  ["j.ellison", "Congratulations you two! So happy for you ❤️", "2d", 9],
  ["nicole.ward", "The flower arch was unreal. Who did the florals?", "1d", 6, [
    ["jas.marie", "@petal.and.stem! They were amazing to work with", "1d", 4],
  ]],
  ["coach.dave", "Took that man years to learn how to dance. Worth it.", "1d", 8],
  ["sophia.mendez", "Crying at my desk rn 😭", "1d", 10],
  ["alexis.grant", "Bridesmaid duty complete 🫡 love you Jas", "1d", 13],
  ["daniel.k", "Congrats Andre & Jasmine! 🥂", "1d", 5],
  ["hannahbeth", "The ocean behind them 😍 what a setting", "1d", 4],
  ["mama.wallace", "Welcome to the family, Jasmine. We love you 🤍", "1d", 27, [
    ["jas.marie", "Love you so much 🥹", "22h", 6],
  ]],
  ["ryan.p", "Two of the best people I know. Cheers to forever", "20h", 7],
  ["weddingvibes.daily", "Stunning! 😍 Tag us in your wedding photos for a feature 💍", "18h", 0],
  ["grace.liu", "Jasmine you look so happy, that’s everything", "14h", 5],
  ["the.mikeyb", "Still can’t believe Andre cried before she even walked out 😂", "8h", 12],
]);
