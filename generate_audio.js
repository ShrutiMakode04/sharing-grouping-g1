import fs from 'fs';
import path from 'path';

const API_KEY = 
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL = 'eleven_multilingual_v2';

const audios = [
  { name: 'intro', text: "Grade 1 Maths. Basic Sharing and Grouping. Let's explore sharing and grouping! Learn to share things equally, make groups, and discover the secrets of fair division! Your Learning Journey: Wonder, Story, Simulate, Practice, Reflect. Start Learning." },
  { name: 'wonder', text: 'Sarah brought 15 delicious chocolate chip cookies to share with John and Mike. They all want the exact same amount. But wait... how can they divide the cookies so it is completely fair for everyone?' },
  { name: 'story_1', text: "A Picnic Adventure. John, Mike, and Sarah went on a fun picnic together. They brought a big basket filled with yummy treats to share. Sharing makes everything more fun! Let's see what they brought!" },
  { name: 'story_2', text: "The Big Apple Problem. They found 12 juicy red apples in the basket. But how can three friends share them fairly? Everyone wants an equal amount! Fair sharing means everyone gets the exact same! How many will each get?" },
  { name: 'story_3', text: "Sharing Equally. They carefully dealt the apples one by one onto 3 plates. In the end, each plate had exactly 4 apples. 12 shared among 3 is 4! Equal sharing is just like division! Wow! 4 apples each!" },
  { name: 'story_4', text: "Cookie Piles. Next, they found a huge pile of 15 chocolate chip cookies. They decided to make small groups of 5 cookies each to save for later. Grouping means putting items into equal sets! Let's group the cookies!" },
  { name: 'story_5', text: "Perfect Groups. They put 5 cookies into each paper bag. Since there were 15 cookies, they made exactly 3 bags! Now they are ready for their picnic. Sharing and grouping go hand in hand! You are a Sharing Pro!" },
  { name: 'sim_1', text: 'Station 1! Share Equally. Click the plates to distribute the items one by one until everyone has the same amount!' },
  { name: 'sim_2', text: 'Station 2! Make Groups. Select the correct number of items to pack them into boxes!' },
  { name: 'sim_3', text: 'Station 3! Array Builder. Arrange the scattered items into neat rows and columns!' },
  { name: 'sim_4', text: 'Station 4! Balance the Scale. Move items between the baskets until they all have the exact same amount!' },
  { name: 'correct', text: 'Very good!' },
  { name: 'incorrect', text: 'Incorrect.' },
];

async function generate() {
  const dir = path.join(process.cwd(), 'public', 'audio');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  for (const item of audios) {
    const filePath = path.join(dir, `${item.name}.mp3`);
    console.log(`Generating ${item.name}.mp3...`);
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': API_KEY,
        },
        body: JSON.stringify({
          text: item.text,
          model_id: MODEL,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate ${item.name}: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      fs.writeFileSync(filePath, Buffer.from(buffer));
      console.log(`Successfully saved ${item.name}.mp3`);
    } catch (e) {
      console.error(e);
    }
  }
}

generate();
