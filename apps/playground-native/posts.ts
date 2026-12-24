export const covers = [
  "Sunlit living room",
  "Pool house",
  "Forest cabin",
  "Palm beach",
  "City apartment",
  "Modern home",
];
export const filters = ["All posts", "Drafts", "Published"];
export function fresh() {
  return {
    title: "",
    body: "",
    cover: null as number | null,
    author: "John Doe",
    tags: [] as string[],
    access: "Public",
    excerpt: "",
    slug: "",
    published: false,
    featured: false,
    stamp: Date.now(),
  };
}
export type Post = ReturnType<typeof fresh>;
export const title = (p: Post) => p.title.trim() || "Untitled";
export const status = (p: Post) => (p.published ? "Published" : "Draft");
export const words = (p: Post) => (p.body.match(/\S+/g) ?? []).length;
export const slug = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\d]+/gu, "-")
    .replace(/^-|-$/g, "");
export const posts = () =>
  [
    {
      title: "A room that keeps time",
      cover: 0,
      tags: ["Design", "Interiors"],
      excerpt:
        "In a flat in Bengaluru, a narrow stripe of sunlight sets the pace for a working day.",
      body: `At nine each morning, a rectangle of light lands on the left arm of our sofa. By eleven, it has crossed two cushions and reached the place where I put my coffee. That’s usually when I remember to drink it.

We moved here in June, during a week of solid rain. The estate agent had told us the flat faced east. I took his word for it until September.

> The first piece of furniture we bought was a table. The first thing we moved was the table.

## A better place to work

My desk spent its first month under the window. On paper, this made perfect sense. I could see a rain tree, the terrace opposite and a little triangle of Ulsoor Lake. In practice, I could see all three reflected in my screen.

One Saturday my sister came over with a drill. While we waited for the neighbours downstairs to wake up, we pushed the desk against the short wall by the kitchen. The window was now on my left. I could read the smallest type on a drawing without leaning in.

We put the drill away. The holes it was meant to make are still marked in pencil, two small crosses above the skirting board.

## The afternoon shift

At four the light comes back, bounced off the white wall of the building opposite. It lasts just long enough for tea. On days when I work elsewhere, I find myself looking up at four, waiting for the room to change.`,
    },
    {
      title: "Notes from the last ferry",
      cover: 3,
      tags: ["Travel"],
      body: "At the jetty in Fort Kochi, a man with a bag of bread was reading yesterday’s paper. The ferry was late. He offered me the sports section.\n\nOn the other side a row of scooters waited with their headlights on, each beam drawing a silver line across the water.",
    },
    {
      title: "The house above the bend",
      cover: 2,
      tags: ["Field notes"],
      body: "The house disappears when the road turns. You have just enough time to count the windows before the trees close over it again.\n\nI walked back to check. There were five, and in the fifth a small yellow light had come on.",
      published: true,
    },
  ].map((p, i): Post => ({
    ...fresh(),
    ...p,
    stamp: Date.now() - (i * 48 + 1) * 3600000,
  }));
export const matches = (p: Post, filter: string) =>
  filter === filters[0] || p.published === (filter === filters[2]);
