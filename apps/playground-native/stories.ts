export type Mark = { i: number; a: number; b: number };
export function story(
  title: string,
  author: string,
  source: string,
  tag: string,
  photo: number | null,
  body: string,
  place = "Inbox",
) {
  return {
    title,
    author,
    source,
    tag,
    photo,
    lines: body.split("\n"),
    place,
    notes: [] as Mark[],
    note: "",
    progress: 0,
    saved: false,
  };
}
export function library(native = false) {
  const docs = [
    story(
      "Learning to hear a forest",
      "Ananya Menon",
      "The Field Journal",
      "Nature",
      2,
      `On the first morning in the hills, I woke to the sound of a truck reversing. Three short beeps, a pause, three more. I lay very still and tried to picture the road a truck would have taken to reach us.
The nearest road was a forty-minute walk away. The truck, when I finally located it, was a small grey bird on the sill.
I had come to the Western Ghats to make a recording of silence. In my bag were two microphones, a pair of headphones and a folded square of foam that I had cut from an old yoga mat. I had an extraordinarily precise idea of what silence ought to sound like.
#The first five minutes
Ravi, who looked after the bungalow, had offered to take me out before breakfast. He walked with a long umbrella under one arm and stopped every few yards to flick a leech off his sandal. We settled on a low wall overlooking the valley.
>“Give it five minutes,” he said. “That’s how long it takes you to stop hearing yourself.”
I switched on the recorder. For the first minute all I could hear was the little zip on my jacket hitting the case. Then I heard my own breathing. Then Ravi’s. A drop of water landed on a leaf and ran down three more leaves in quick succession.
@
#Distance, in layers
Back at the bungalow I listened again. There was an engine somewhere, a long way off. A bee went past my left ear. In the space between the engine and the bee I could pick out a dozen different distances, each occupied by something going about its business.
I drew a map on the back of a receipt. Near the middle I put a dot for the recorder. A little to the left I drew the bee. When I got to the engine I had to turn the receipt over.
We spent the next four mornings at the wall. On Tuesday a man came up the path carrying a steel tiffin. We heard him long before we saw him. Each time he changed hands the latch caught the lid with a bright, familiar sound.
On Wednesday he came again. I recognised his walk before I heard the tin.
#What the tape kept
In the city, a week later, I played the recordings to my father. He listened with his elbows on the dining table, the headphones pressed hard against his ears. Halfway through the second track he held up a finger.
“Wind?” I asked.
“Bamboo,” he said. “The hollow ones knock together.”
As a boy he had slept in a room behind a stand of bamboo. On windy nights he could tell how hard it was blowing by the number of stems that reached his window. One was ordinary weather. Three meant someone would be up on the roof in the morning.
I went back to the beginning of the track. There it was, a quick wooden clatter, almost lost under the water. I had heard it a hundred times by then.
#An open window
These days I record for five minutes at the kitchen window before I put the kettle on. There’s the milk van, the lift starting up, the scrape of a chair in the flat above. Once, quite distinctly, a child practising the same four bars on a flute.
I still have the folder I made for the trip. It’s called Silence. There are thirty-seven files in it, and I can tell you where I was standing for every one.`,
    ),
    story(
      "The useful side of an empty room",
      "Kabir Shah",
      "Common Ground",
      "Design",
      0,
      `We left the front room empty for a fortnight because the truck carrying our furniture had broken down outside Pune. By the time it arrived, we had developed quite a taste for the arrangement.
#Room to move
On Monday the room was a laundry. On Wednesday two children from upstairs brought down a pair of plastic bats. On Sunday we rolled up the rug and spread a paper pattern for a dress across the tiles.
I drew the position of the new sofa in chalk. One end ran straight across the bowling crease.
#A smaller sofa
In the end we sold it to a neighbour and bought two chairs. They have felt pads under their feet so a six-year-old can move them. The chalk marks are still there, under the rug.`,
    ),
    story(
      "A line drawn by the tide",
      "Ira D’Souza",
      "Coast Letter",
      "Nature",
      3,
      `My aunt gives directions by the tide. At low water you take the beach, turn at the blue boat and climb the steps behind the chapel. At high water it’s the long way round.
#A different map
Once I tried to draw both routes. She took the pencil from me and added a third, a narrow path through the palms that she used only in May.
“Mangoes,” she said, handing the pencil back.
#The way home
I kept the map. Every summer she checks it for changes. Last year a new wall went in, and a dotted line appeared across the bottom of the page.`,
    ),
    story(
      "The view from the night shift",
      "Dev Anand",
      "City Almanac",
      "Cities",
      4,
      `Every night at half past eleven, the windows across the street go dark in sequence. First the accountant, then the tailor, then the little restaurant that sells idlis until it runs out of batter.
#After hours
The top floor stays lit. For years I imagined a novelist up there, measuring the night in cups of tea.
Yesterday I met the tenant in the lift. He grows orchids under lamps. He’s in bed by ten.`,
    ),
    story(
      "Swimming before sunrise",
      "Rohan Nair",
      "The Sunday Swim",
      "Essays",
      1,
      `The first person in the pool has a small job to do. There is a net behind the pump house and a collection of leaves floating in the deep end.
#Four lengths
When I started swimming I resented those ten minutes. Now I look forward to them. The net makes a sound like the turning of a page.
By the time the others arrive, the water is clear and my shoulders are warm. I swim four slow lengths before the sun clears the wall.`,
      "Later",
    ),
    story(
      "A front step wide enough for two",
      "Tara Roy",
      "Common Ground",
      "Design",
      5,
      `The architect asked how many people lived in the house. My grandmother counted the regular visitors and said eleven. There were four of us.
#A place to sit
He made the front step wide enough for two people to sit on with their legs stretched out. A second step ran at right angles to the first.
On the day we moved in, the neighbours brought tea. We drank it outside while the boxes waited in the hall.`,
      "Archive",
    ),
  ];
  if (!native) {
    docs[0].notes = [
      { i: 2, a: 0, b: docs[0].lines[2].indexOf(".") + 1 },
      { i: 5, a: 0, b: docs[0].lines[5].length },
    ];
    docs[0].note = "Try this from the balcony before the first bus goes by.";
    docs[1].saved = true;
  }
  return { docs, current: 0, size: 18, measure: 680, line: 1.56 };
}
export type Story = ReturnType<typeof story>;
export const minutes = (d: Story) =>
  Math.ceil(d.lines.join(" ").split(/\s+/).length / 220);
export const plain = (d: Story, i: number) =>
  d.tag === "Personal" ? d.lines[i] : d.lines[i].replace(/^[#>]/, "");
export function merge(notes: Mark[], add: Mark[]) {
  const out: Mark[] = [];
  for (const m of [...notes, ...add].sort((x, y) => x.i - y.i || x.a - y.a)) {
    const last = out.at(-1);
    if (last && last.i === m.i && last.b >= m.a) last.b = Math.max(last.b, m.b);
    else out.push({ ...m });
  }
  return out;
}
