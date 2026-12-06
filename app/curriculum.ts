export type Card = { tamil: string; hint: string; picture?: string; parts?: string[]; context?: string; example?: { word: string; meaning: string } };
export type Level = { title: string; tamil: string; caption: string; symbol: string; theme: string };
export type Lesson = { id: string; level: number; title: string; cards: Card[] };

export const levels: Level[] = [
  {title:'Vowels', tamil:'உயிரெழுத்துகள்', caption:'Meet the 12 Tamil vowels.', symbol:'அ', theme:'green'},
  {title:'Consonants', tamil:'மெய்யெழுத்துகள்', caption:'Learn 18 consonants and the புள்ளி.', symbol:'க்', theme:'purple'},
  {title:'Letter combinations', tamil:'உயிர்மெய்யெழுத்துகள்', caption:'Build all 216 vowel–consonant pairs.', symbol:'கா', theme:'orange'},
  {title:'First words', tamil:'சிறு சொற்கள்', caption:'Read and build familiar Tamil words.', symbol:'மரம்', theme:'blue'},
  {title:'Aathichoodi', tamil:'ஆத்திச்சூடி', caption:'Explore short lines by Avvaiyar.', symbol:'ஔ', theme:'pink'},
];

const vowelLetters = 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ'.split(' ');
const vowelSounds = 'a aa i ii u uu e ee ai o oo au'.split(' ');
const signs = ['', 'ா', 'ி', 'ீ', 'ு', 'ூ', 'ெ', 'ே', 'ை', 'ொ', 'ோ', 'ௌ'];
const stems = 'க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன'.split(' ');
const stemSounds = 'k ng ch ny ṭ ṇ th n p m y r l v zh ḷ ṟ ṉ'.split(' ');

const vowelExamples = [
  ['அம்மா', 'Mother'], ['ஆடு', 'Goat'], ['இலை', 'Leaf'], ['ஈ', 'Fly'],
  ['உப்பு', 'Salt'], ['ஊர்', 'Town'], ['எலி', 'Mouse'], ['ஏணி', 'Ladder'],
  ['ஐந்து', 'Five'], ['ஒன்று', 'One'], ['ஓநாய்', 'Wolf'], ['ஔவை', 'Avvai'],
];
export const vowels = vowelLetters.map((tamil, i) => ({
  tamil, hint: vowelSounds[i], example: {word: vowelExamples[i][0], meaning: vowelExamples[i][1]},
}));
export const consonants = stems.map((stem, i) => ({tamil: stem + '்', hint: stemSounds[i]}));
export const aytham = {tamil:'ஃ', hint:'Aytham'};
export const families = stems.map((stem, i) => signs.map((sign, j) => ({
  tamil:(stem + sign).normalize('NFC'),
  hint:stemSounds[i] + vowelSounds[j],
  parts:[consonants[i].tamil, vowels[j].tamil],
})));

const words: Card[][] = [
  [
    {tamil:'இலை', hint:'Leaf', picture:'🍃', parts:['இ','லை']},
    {tamil:'மரம்', hint:'Tree', picture:'🌳', parts:['ம','ர','ம்']},
    {tamil:'பூ', hint:'Flower', picture:'🌼', parts:['பூ']},
    {tamil:'மலை', hint:'Mountain', picture:'⛰️', parts:['ம','லை']},
  ],
  [
    {tamil:'குடை', hint:'Umbrella', picture:'☂️', parts:['கு','டை']},
    {tamil:'பந்து', hint:'Ball', picture:'⚽', parts:['ப','ந்','து']},
    {tamil:'படகு', hint:'Boat', picture:'⛵', parts:['ப','ட','கு']},
    {tamil:'வீடு', hint:'House', picture:'🏠', parts:['வீ','டு']},
  ],
  [
    {tamil:'பால்', hint:'Milk', picture:'🥛', parts:['பா','ல்']},
    {tamil:'மீன்', hint:'Fish', picture:'🐟', parts:['மீ','ன்']},
    {tamil:'பழம்', hint:'Fruit', picture:'🍎', parts:['ப','ழ','ம்']},
    {tamil:'முட்டை', hint:'Egg', picture:'🥚', parts:['மு','ட்','டை']},
  ],
];

const verses: Card[][] = [
  [
    {tamil:'அறம் செய விரும்பு', hint:'Choose to do good.', context:'Help a friend pick up their crayons.'},
    {tamil:'ஆறுவது சினம்', hint:'Let anger cool down.', context:'Take a breath when you feel upset.'},
    {tamil:'இயல்வது கரவேல்', hint:'Help when you can.', context:'Offer to help someone who is carrying too much.'},
  ],
  [
    {tamil:'ஈவது விலக்கேல்', hint:'Let others give.', context:'Let your friend share their crayons.'},
    {tamil:'உடையது விளம்பேல்', hint:'Avoid boasting about what you have.', context:'Enjoy your new toy without showing off.'},
    {tamil:'ஊக்கமது கைவிடேல்', hint:'Keep trying.', context:'Try another time when a puzzle feels hard.'},
  ],
];

function groups<T>(items: T[], size: number) {
  return Array.from({length: Math.ceil(items.length / size)}, (_, i) => items.slice(i * size, (i + 1) * size));
}

const vowelLessons = groups(vowels, 2).map((cards, i) => ({
  id:'v-' + i, level:0, title:i === 0 ? 'Your first Tamil vowels' : cards.map(card => card.tamil).join(' & '), cards,
}));
const consonantLessons = groups(consonants, 3).map((cards, i) => ({
  id:'c-' + i, level:1, title:cards.map(card => card.tamil).join(' · '), cards,
}));
const combinationLessons = families.flatMap((family, i) => groups(family, 4).map((cards, j) => ({
  id:'u-' + i + '-' + j, level:2, title:consonants[i].tamil + ' family • Part ' + (j + 1), cards,
})));

export const lessons: Lesson[] = [
  ...vowelLessons, ...consonantLessons, {id:'aytham', level:1, title:'Meet the aytham', cards:[aytham]},
  ...combinationLessons,
  ...words.map((cards, i) => ({id:'w-' + i, level:3, title:['Outdoors','Things around us','Food and animals'][i], cards})),
  ...verses.map((cards, i) => ({id:'a-' + i, level:4, title:['Kindness and calm','Giving and perseverance'][i], cards})),
];
