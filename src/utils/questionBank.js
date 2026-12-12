function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(array) { return array.slice().sort(() => Math.random() - 0.5); }

function generateOptions(correct, offset = 1) {
    let opts = new Set([correct]);
    while(opts.size < 4) {
        let wr = correct + randInt(-3 * offset, 3 * offset);
        if (wr !== correct && wr > 0) opts.add(wr);
    }
    return shuffle(Array.from(opts));
}

// Pre-define 10 unique questions for each world to guarantee no repetition
const W0_DATA = [
  [12, 3], [15, 3], [16, 4], [20, 4], [24, 6], [18, 2], [14, 2], [25, 5], [30, 5], [21, 3]
];
function genWorld0(id) {
    const [total, numGroups] = W0_DATA[id % 10];
    const ans = total / numGroups;
    const opts = generateOptions(ans, 1);
    return { world: 0, id: `w0_${id}`, questionText: `Share ${total} apples equally among ${numGroups} friends. How many apples does each friend get?`, visual: 'text', correctAnswer: String(ans), options: opts.map(String), explanation: `${total} divided by ${numGroups} equals ${ans}.` };
}

const W1_DATA = [
  [12, 4], [15, 5], [16, 2], [20, 5], [24, 4], [18, 6], [14, 7], [25, 5], [30, 6], [21, 7]
];
function genWorld1(id) {
    const [total, perGroup] = W1_DATA[id % 10];
    const ans = total / perGroup;
    const opts = generateOptions(ans, 1);
    return { world: 1, id: `w1_${id}`, questionText: `You have ${total} cookies. You put ${perGroup} cookies in each bag. How many bags do you need?`, visual: 'text', correctAnswer: String(ans), options: opts.map(String), explanation: `${total} grouped by ${perGroup} makes ${ans} bags.` };
}

const W2_DATA = [
  [3, 4], [5, 4], [6, 3], [4, 7], [8, 2], [3, 8], [9, 3], [7, 5], [6, 6], [5, 5]
];
function genWorld2(id) {
    const [numGroups, perGroup] = W2_DATA[id % 10];
    const ans = numGroups * perGroup;
    const opts = generateOptions(ans, 2);
    return { world: 2, id: `w2_${id}`, questionText: `There are ${numGroups} boxes. Each box has ${perGroup} toys. How many toys are there in total?`, visual: 'text', correctAnswer: String(ans), options: opts.map(String), explanation: `${numGroups} boxes of ${perGroup} is ${numGroups} x ${perGroup} = ${ans}.` };
}

const W3_DATA = [
  { total: 18, num: 3, isShare: true, obj: 'stickers', cont: 'pages', verb: 'put' },
  { total: 20, num: 4, isShare: false, obj: 'candies', cont: 'jars', verb: 'store' },
  { total: 24, num: 6, isShare: true, obj: 'marbles', cont: 'bags', verb: 'place' },
  { total: 28, num: 7, isShare: false, obj: 'flowers', cont: 'vases', verb: 'arrange' },
  { total: 32, num: 8, isShare: true, obj: 'cards', cont: 'decks', verb: 'split' },
  { total: 15, num: 5, isShare: false, obj: 'pencils', cont: 'cups', verb: 'keep' },
  { total: 27, num: 9, isShare: true, obj: 'buttons', cont: 'boxes', verb: 'divide' },
  { total: 36, num: 6, isShare: false, obj: 'blocks', cont: 'towers', verb: 'stack' },
  { total: 40, num: 5, isShare: true, obj: 'beads', cont: 'strings', verb: 'thread' },
  { total: 22, num: 2, isShare: false, obj: 'coins', cont: 'purses', verb: 'save' }
];
function genWorld3(id) {
    const sc = W3_DATA[id % 10];
    let q, ans;
    if (sc.isShare) {
        q = `Sarah has ${sc.total} ${sc.obj}. She wants to ${sc.verb} them equally into ${sc.num} ${sc.cont}. How many ${sc.obj} go into each ${sc.cont.slice(0, -1)}?`;
        ans = sc.total / sc.num;
    } else {
        q = `Mike has ${sc.total} ${sc.obj}. He wants to ${sc.verb} exactly ${sc.num} into each ${sc.cont.slice(0, -1)}. How many ${sc.cont} does he need?`;
        ans = sc.total / sc.num;
    }
    const opts = generateOptions(ans, 1);
    return { world: 3, id: `w3_${id}`, questionText: q, visual: 'text', correctAnswer: String(ans), options: opts.map(String), explanation: sc.isShare ? `${sc.total} shared into ${sc.num} groups is ${ans}.` : `${sc.total} grouped by ${sc.num} makes ${ans} groups.` };
}

const W4_DATA = [
  [50, 5], [80, 10], [100, 20], [60, 5], [120, 10], [90, 10], [40, 5], [150, 10], [140, 20], [70, 5]
];
function genWorld4(id) {
    const [total, numGroups] = W4_DATA[id % 10];
    const ans = total / numGroups;
    const opts = generateOptions(ans, 3);
    return { world: 4, id: `w4_${id}`, questionText: `A big party has ${total} balloons. They are shared equally among ${numGroups} children. How many balloons does each child get?`, visual: 'text', correctAnswer: String(ans), options: opts.map(String), explanation: `${total} shared among ${numGroups} children is ${ans} each.` };
}

export function generateSessionQuestions() {
  const bank = [];
  let idCounter = 1;
  // Generating 10 questions per world
  for (let i = 0; i < 10; i++) bank.push(genWorld0(idCounter++));
  for (let i = 0; i < 10; i++) bank.push(genWorld1(idCounter++));
  for (let i = 0; i < 10; i++) bank.push(genWorld2(idCounter++));
  for (let i = 0; i < 10; i++) bank.push(genWorld3(idCounter++));
  for (let i = 0; i < 10; i++) bank.push(genWorld4(idCounter++));
  return bank;
}
