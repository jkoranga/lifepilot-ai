const BIRTHDAY_TEMPLATES = {
  Wife: [
    "Happy Birthday, {name}! Another year of you making everything brighter. I love you endlessly. ❤️",
    "To my favorite person, {name} — happiest of birthdays. Here's to more adventures together. Love you!",
  ],
  Husband: [
    "Happy Birthday, {name}! Grateful for every single day with you. Love you always.",
  ],
  Son: [
    "Happy Birthday {name}! Watching you grow up is the best part of my life. Love you, champ!",
    "Happiest birthday to my amazing son {name}! May this year bring you all the joy you deserve.",
  ],
  Daughter: [
    "Happy Birthday {name}! You light up our world every single day. Love you, sweetheart!",
  ],
  Friend: [
    "Happy Birthday {name}! Hope your day is as awesome as you are. Let's catch up soon!",
    "Wishing you the best birthday yet, {name}! 🎉",
  ],
  Relative: [
    "Happy Birthday {name}! Wishing you good health and happiness in the year ahead.",
  ],
  Client: [
    "Wishing you a very Happy Birthday, {name}! Hope you have a wonderful year ahead. Best wishes!",
  ],
  default: [
    "Happy Birthday, {name}! Wishing you a fantastic year ahead. 🎂",
    "Happiest of birthdays to you, {name}! Hope your day is full of joy.",
  ],
};

const ANNIVERSARY_TEMPLATES = [
  "Happy Anniversary, {name}! Here's to many more years of love and laughter together.",
  "Wishing {name} a beautiful anniversary — may your bond grow stronger every year.",
];

export function generateWishOptions(person, occasion = 'birthday') {
  if (occasion === 'anniversary') {
    return ANNIVERSARY_TEMPLATES.map((t) => t.replace('{name}', person.name));
  }
  const templates = BIRTHDAY_TEMPLATES[person.relation] || BIRTHDAY_TEMPLATES.default;
  return templates.map((t) => t.replace('{name}', person.name));
}

export function generateWhatsAppMessage(person, occasion = 'birthday') {
  const options = generateWishOptions(person, occasion);
  return options[0];
}
