import { useState, useLayoutEffect, useRef, type ReactNode } from "react";
import {
  Button,
  Field,
  Dialog,
  TextArea,
  Slider,
  Stack,
  Select,
} from "@luma/web";
import {
  BookOpen,
  ChevronLeft,
  Bookmark,
  BookmarkCheck,
  Archive,
  Inbox,
  PanelLeft,
  PanelRight,
  Maximize2,
  Minimize2,
  Plus,
  X,
  Trash2,
  Clock,
} from "lucide-react";
import {
  library,
  story,
  plain,
  minutes,
  merge,
  type Story,
  type Mark,
} from "../../playground-native/stories";
import { photos } from "../../playground-native/photos";
import { useWorkspace, useKeys } from "./useWorkspace";
import "./Reader.css";
export function Reader() {
  const [db, set] = useWorkspace("reader", () => library()),
    [list, browse] = useState(false),
    [view, filter] = useState("Inbox"),
    [sort, order] = useState("Recent"),
    [q, search] = useState(""),
    [zen, focus] = useState(false),
    [toc, left] = useState(innerWidth > 1150),
    [notes, right] = useState(innerWidth >= 920),
    [modal, show] = useState(""),
    [pos, cursor] = useState(-1),
    [pending, mark] = useState<Mark[]>([]),
    [pasted, paste] = useState(""),
    paper = useRef<HTMLDivElement>(null),
    d = db.docs[db.current];
  useLayoutEffect(() => {
    if (paper.current)
      paper.current.scrollTop =
        d.progress *
        Math.max(0, paper.current.scrollHeight - paper.current.clientHeight);
  }, [db.current, list]);
  function patch(fields: Partial<Story>, item = d) {
    set((prev) => ({
      ...prev,
      docs: prev.docs.map((x, i) =>
        i === db.docs.indexOf(item) ? { ...x, ...fields } : x,
      ),
    }));
  }
  function open(item: Story) {
    set({ ...db, current: db.docs.indexOf(item) });
    browse(false);
    focus(false);
    cursor(-1);
    mark([]);
  }
  function jump(i: number) {
    cursor(i);
    if (innerWidth < 920) {
      left(false);
      right(false);
    }
    requestAnimationFrame(() =>
      document
        .getElementById("para" + i)
        ?.scrollIntoView?.({ block: "center" }),
    );
  }
  function go() {
    browse(true);
    focus(false);
    mark([]);
  }
  function move(x: Story, place: string) {
    patch({ place: x.place === place ? "Inbox" : place }, x);
    if (!list) go();
  }
  function selection() {
    const s = window.getSelection(),
      out: Mark[] = [];
    if (s && !s.isCollapsed && s.rangeCount) {
      const r = s.getRangeAt(0);
      paper.current?.querySelectorAll<HTMLElement>("[data-p]").forEach((el) => {
        if (!r.intersectsNode(el)) return;
        const i = Number(el.dataset.p),
          before = document.createRange();
        before.selectNodeContents(el);
        if (el.contains(r.startContainer))
          before.setEnd(r.startContainer, r.startOffset);
        const a = el.contains(r.startContainer) ? before.toString().length : 0;
        if (el.contains(r.endContainer))
          before.setEnd(r.endContainer, r.endOffset);
        const b = el.contains(r.endContainer)
          ? before.toString().length
          : plain(d, i).length;
        if (b > a) out.push({ i, a, b });
      });
    }
    mark(out);
    return out;
  }
  function highlight(add: Mark[]) {
    patch({ notes: merge(d.notes, add) });
    mark([]);
    window.getSelection()?.removeAllRanges();
  }
  function remove(m: Mark) {
    patch({ notes: d.notes.filter((x) => x !== m) });
  }
  function text(i: number) {
    const t = plain(d, i),
      out: ReactNode[] = [];
    let start = 0;
    for (const m of d.notes.filter((m) => m.i === i)) {
      out.push(
        t.slice(start, m.a),
        <mark key={m.a} onClick={() => remove(m)}>
          {t.slice(m.a, m.b)}
        </mark>,
      );
      start = m.b;
    }
    return [...out, t.slice(start)];
  }
  function toggle(side: boolean) {
    if (side) {
      left(!toc);
      if (innerWidth < 920) right(false);
    } else {
      right(!notes);
      if (innerWidth < 920) left(false);
    }
  }
  useKeys((k) => {
    if (list) {
      if (k !== "/") return;
      document.getElementById("bookSearch")?.focus();
    } else if (k === "f" || (k === "escape" && zen)) focus(!zen);
    else if (k === "escape") go();
    else if (k === "s") patch({ saved: !d.saved });
    else if (k === "e" || k === "l") move(d, k === "e" ? "Archive" : "Later");
    else if (k === "[" || k === "]") toggle(k === "[");
    else if (k === "arrowup" || k === "arrowdown") {
      const step = k === "arrowup" ? -1 : 1;
      let i = pos + step;
      if (d.lines[i] === "@") i += step;
      jump(Math.max(0, Math.min(d.lines.length - 1, i)));
    } else if (k === "h") {
      const selected = selection(),
        i = Math.max(0, pos);
      highlight(
        selected.length ? selected : [{ i, a: 0, b: plain(d, i).length }],
      );
    } else return;
    return true;
  });
  function icon(Icon: typeof X, label: string, fn: () => void) {
    return (
      <Button variant="quiet" aria-label={label} title={label} onPress={fn}>
        <Icon size={18} />
      </Button>
    );
  }
  function actions(x: Story) {
    return (
      <>
        {icon(
          x.saved ? BookmarkCheck : Bookmark,
          x.saved ? "Unsave" : "Save",
          () => patch({ saved: !x.saved }, x),
        )}
        {icon(
          x.place === "Archive" ? Inbox : Archive,
          x.place === "Archive" ? "Return to Inbox" : "Archive",
          () => move(x, "Archive"),
        )}
      </>
    );
  }
  const entries = db.docs.filter(
    (x) =>
      (view === "All" ||
        view === x.place ||
        view === x.tag ||
        (view === "Saved" && x.saved) ||
        (view === "Highlights" && x.notes.length)) &&
      [x.title, x.source, x.author, x.note, ...x.lines]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (sort === "Title") entries.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "Reading time") entries.sort((a, b) => minutes(a) - minutes(b));
  const pct = Math.round(d.progress * 100) + "%";
  return (
    <div id="reader">
      {list ? (
        <div className="r-layout">
          <aside className="r-aside r-menu">
            <strong>
              <BookOpen /> Reader
            </strong>
            {[
              "All",
              "Saved",
              "Highlights",
              ...new Set(db.docs.map((x) => x.tag)),
            ].map((v) => (
              <Button
                key={v}
                variant={view === v ? "secondary" : "quiet"}
                onPress={() => {
                  filter(v);
                  search("");
                }}
              >
                {v === "All" ? "Library" : v}
              </Button>
            ))}
            <Button variant="secondary" onPress={() => open(d)}>
              Resume reading
            </Button>
          </aside>
          <div className="r-library">
            <div className="readRow">
              <h2>Library</h2>
              <Field
                id="bookSearch"
                type="search"
                label="Search library"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <Button onPress={() => show("Add document")}>
                <Plus />
                Add document
              </Button>
            </div>
            <div className="readRow">
              {["Inbox", "Later", "Archive", "All"].map((v) => (
                <Button
                  key={v}
                  variant={v === view ? "secondary" : "quiet"}
                  onPress={() => filter(v)}
                >
                  {v}
                </Button>
              ))}
            </div>
            <div className="readRow">
              <small>
                {entries.length} document{entries.length === 1 ? "" : "s"}
              </small>
              <Select
                label="Sort documents"
                value={sort}
                options={["Recent", "Title", "Reading time"]}
                onChange={order}
              />
            </div>
            {entries.map((x) => (
              <div className="readRow r-item" key={db.docs.indexOf(x)}>
                {x.photo !== null && (
                  <button
                    className="readerThumbnail"
                    aria-label={"Open " + x.title}
                    onClick={() => open(x)}
                  >
                    <img src={String(photos[x.photo])} alt="" />
                  </button>
                )}
                <button className="r-open" onClick={() => open(x)}>
                  <strong>{x.title}</strong>
                  <small>
                    {x.source} · {x.author} · {minutes(x)} min read{" "}
                    {x.progress > 0
                      ? " · " + Math.round(x.progress * 100) + "%"
                      : ""}
                  </small>
                  <small className="readExcerpt">
                    {view === "Highlights"
                      ? x.notes
                          .map((m) => plain(x, m.i).slice(m.a, m.b))
                          .join(" … ")
                      : plain(x, 0)}
                  </small>
                </button>
                {actions(x)}
                {icon(
                  Clock,
                  x.place === "Later" ? "Return to inbox" : "Read later",
                  () => move(x, "Later"),
                )}
              </div>
            ))}
            {!entries.length && <p>No articles found.</p>}
          </div>
        </div>
      ) : (
        <>
          {!zen ? (
            <div className="readHead readRow">
              <Button variant="quiet" onPress={go}>
                <ChevronLeft size={18} />
                Library
              </Button>
              {icon(PanelLeft, "Contents", () => toggle(true))}
              <span className="r-center">
                {d.source} · {minutes(d)} min read
              </span>
              <span style={{ flex: 1 }} />
              {actions(d)}
              <Button
                aria-label="Reading preferences"
                variant="quiet"
                onPress={() => show("Reading preferences")}
              >
                Aa
              </Button>
              <Button
                variant="quiet"
                aria-label="Focus mode"
                onPress={() => focus(true)}
              >
                <Maximize2 size={18} />
                <span>Focus</span>
              </Button>
              {icon(PanelRight, "Notebook", () => toggle(false))}
              <div className="r-track" style={{ width: pct }} />
            </div>
          ) : (
            <div className="r-exit">
              {icon(Minimize2, "Exit focus mode", () => focus(false))}
            </div>
          )}
          <div className="r-layout">
            {toc && !zen && (
              <aside className="r-aside r-toc">
                <div className="readRow">
                  <h3>Contents</h3>
                  {icon(X, "Close contents", () => left(false))}
                </div>
                {d.lines.map((v, i) =>
                  !i || v.startsWith("#") ? (
                    <Button variant="quiet" key={i} onPress={() => jump(i)}>
                      {i ? plain(d, i) : "Introduction"}
                    </Button>
                  ) : null,
                )}
                <footer>{pct} read</footer>
              </aside>
            )}
            <div
              className="r-scroll"
              ref={paper}
              tabIndex={0}
              onScroll={(e) => {
                const el = e.currentTarget;
                patch({
                  progress:
                    el.scrollTop /
                    Math.max(1, el.scrollHeight - el.clientHeight),
                });
                mark([]);
              }}
            >
              <article style={{ maxWidth: db.measure }}>
                <div className="readRow">
                  <BookOpen size={17} />
                  {d.source}
                </div>
                <h1>{d.title}</h1>
                <div className="r-credit">
                  {d.author} · {minutes(d)} min read · {d.tag}
                </div>
                <div
                  className="r-paper"
                  style={{ fontSize: db.size, lineHeight: db.line }}
                  onMouseUp={selection}
                >
                  {d.lines.map((v, i) => {
                    const Tag =
                      d.tag === "Personal"
                        ? "p"
                        : v.startsWith("#")
                          ? "h2"
                          : v.startsWith(">")
                            ? "blockquote"
                            : "p";
                    return v === "@" && d.photo !== null ? (
                      <img
                        key={i}
                        src={String(photos[d.photo])}
                        alt={d.title}
                      />
                    ) : (
                      <Tag
                        id={"para" + i}
                        data-p={i}
                        key={i}
                        className={pos === i ? "cursor" : undefined}
                      >
                        {text(i)}
                      </Tag>
                    );
                  })}
                </div>
                <div className="readRow r-bottom">
                  <Button variant="quiet" onPress={go}>
                    Back to library
                  </Button>
                  <Button
                    variant="secondary"
                    onPress={() => move(d, "Archive")}
                  >
                    {d.place === "Archive" ? "Return to Inbox" : "Archive"}
                  </Button>
                </div>
              </article>
            </div>
            {notes && !zen && (
              <aside className="r-aside r-notes">
                <div className="readRow">
                  <strong>Notebook</strong>
                  {icon(X, "Close notebook", () => right(false))}
                </div>
                <TextArea
                  label="Document note"
                  value={d.note}
                  onChange={(note) => patch({ note })}
                />
                <strong>Highlights · {d.notes.length}</strong>
                {d.notes.map((m) => (
                  <div className="r-note" key={m.i + ":" + m.a}>
                    <button className="r-jump" onClick={() => jump(m.i)}>
                      {plain(d, m.i).slice(m.a, m.b)}
                    </button>
                    <div className="readRow">
                      <small>Paragraph {m.i + 1}</small>
                      {icon(Trash2, "Remove highlight", () => remove(m))}
                    </div>
                  </div>
                ))}
              </aside>
            )}
          </div>
          {!!pending.length && (
            <div className="r-tool">
              <Button onPress={() => highlight(pending)}>Highlight</Button>
            </div>
          )}
        </>
      )}
      {modal && (
        <Dialog title={modal} onClose={() => show("")}>
          {modal === "Add document" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  name = String(f.get("title")).trim();
                if (!name || !pasted.trim()) return;
                set({
                  ...db,
                  current: 0,
                  docs: [
                    story(
                      name,
                      String(f.get("author")).trim() || "Unknown author",
                      "Pasted text",
                      "Personal",
                      null,
                      pasted.trim(),
                    ),
                    ...db.docs,
                  ],
                });
                paste("");
                filter("Inbox");
                search("");
                show("");
                browse(false);
                cursor(-1);
              }}
            >
              <Stack>
                <Field name="title" label="Title" required />
                <Field name="author" label="Author" />
                <TextArea
                  label="Article text"
                  value={pasted}
                  onChange={paste}
                />
                <Button type="submit">Add to library</Button>
              </Stack>
            </form>
          ) : (
            <Stack>
              <Slider
                label="Font size"
                min={16}
                max={30}
                value={db.size}
                onChange={(size) => set({ ...db, size })}
              />
              <Slider
                label="Line height"
                min={1.3}
                max={2.1}
                step={0.02}
                value={db.line}
                onChange={(line) => set({ ...db, line })}
              />
              <Slider
                label="Text width"
                min={460}
                max={880}
                step={10}
                value={db.measure}
                onChange={(measure) => set({ ...db, measure })}
              />
              <Button
                variant="quiet"
                onPress={() =>
                  set({ ...db, size: 18, line: 1.56, measure: 680 })
                }
              >
                Reset
              </Button>
              <Button onPress={() => show("")}>Done</Button>
            </Stack>
          )}
        </Dialog>
      )}
    </div>
  );
}
