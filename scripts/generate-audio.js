import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Replace with Alice's voice ID
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; 
const API_KEY = process.env.ELEVENLABS_API_KEY || 

const AUDIO_DIR = path.join(__dirname, '../public/audio');

if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

const linesToGenerate = {
  // Intro / Welcome
  'intro': "Welcome to the world of pie charts! Let's discover, how to read data, in a single picture.",
  
  // Wonder Phase
  'wonder_main': "John asked the whole class: 'How do you get to school?' Twenty-two answers came back. How can they show all twenty-two answers... in one single picture?",
  
  // Story Phase
  'story_0': 'John asked his class: "How do you get to school?" With 22 different answers, he needed a way to show all the data in one single picture. Enter, the pie chart! A pie chart shows the whole class at once!',
  'story_1': 'John and his friends, Mike and Sarah, surveyed their class about favourite fruits. A pie chart takes all the answers, and splits them into colourful slices. One whole circle, split into categories!',
  'story_2': 'John looked at the colourful pie chart. The biggest, widest slice stood out instantly, no counting needed! That slice tells you which answer won the most votes in the whole class. Biggest slice, equals Most votes, equals Most popular!',
  'story_3': 'By comparing the sizes of the slices, you can easily tell which answers had more votes. No need for complicated numbers, just look at the size! Compare slices, to compare votes!',
  'story_4': 'Sometimes a slice takes up exactly half of the circle. That means 50%! A quarter of the circle means 25%. Now you are ready to read any pie chart! Half is 50%, a Quarter is 25%!',

  // Simulate Phase
  'sim_intro_1': "Click each fruit from the tray. Watch it instantly appear in the pie chart!",
  'sim_intro_2': "Drag the slider, to make the slice match the percentage target!",
  'sim_intro_3': "Find the largest and smallest slices, to answer the questions!",
  'sim_intro_4': "Compare the slices. Which category is bigger?",
  'sim_intro_5': "Predict the missing slice, based on the rest of the pie!",

  // Play & Reflect Phase
  'play_intro': "Welcome to the Practice Phase! Let's test your pie chart skills. Answer correctly, to earn badges!",
  'reflect_intro': "Great job! Let's reflect on what we learned today about pie charts.",
  
  // Feedback
  'very_good': "Very good!",
  'wrong': "Wrong!"
};

async function generateAudio(id, text) {
  const filePath = path.join(AUDIO_DIR, `${id}.mp3`);
  
  console.log(`Generating audio for: ${id}...`);
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
    console.log(`Successfully generated ${id}.mp3`);
  } catch (error) {
    console.error(`Failed to generate ${id}:`, error);
  }
}

async function main() {
  for (const [id, text] of Object.entries(linesToGenerate)) {
    await generateAudio(id, text);
    // slight delay to avoid rate limits
    await new Promise(r => setTimeout(r, 500));
  }
  console.log("All audio generation complete!");
}

main();
