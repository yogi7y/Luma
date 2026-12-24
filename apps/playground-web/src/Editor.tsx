import {
  useEffect,
  useRef,
  useState,
  createElement,
  type ReactNode,
} from "react";
import {
  Button,
  Dialog,
  Confirmation,
  Field,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  TextArea,
} from "@luma/web";
import {
  ChevronLeft,
  CloudCheck,
  PanelRight,
  Plus,
  X,
  Pencil,
  Bold,
  Italic,
  Heading2,
  Quote,
  List,
  Type,
  Copy,
  Trash2,
} from "lucide-react";
import {
  posts,
  fresh,
  title,
  slug,
  status,
  words,
  covers,
  filters,
  matches,
  type Post,
} from "../../playground-native/posts";
import { photos } from "../../playground-native/photos";
import { useWorkspace } from "./useWorkspace";
import "./Editor.css";
type Run = string | { tag: string; children: Run[] };
type Story = Post & { runs?: Run[] };
const allowed = [
  "p",
  "div",
  "b",
  "strong",
  "i",
  "em",
  "ul",
  "li",
  "blockquote",
  "h2",
  "br",
];
function serialize(node: Node): Run[] {
  return Array.from(node.childNodes, (n) =>
    n instanceof HTMLElement && allowed.includes(n.localName)
      ? { tag: n.localName, children: serialize(n) }
      : (n.textContent ?? ""),
  );
}
function content(p: Story): ReactNode {
  function render(r: Run, i: number): ReactNode {
    if (typeof r === "string") return r;
    if (!allowed.includes(r.tag)) return null;
    return createElement(
      r.tag,
      { key: i },
      r.tag === "br" ? undefined : r.children.map(render),
    );
  }
  return p.runs
    ? p.runs.map(render)
    : p.body
        .split(/\n\n+/)
        .map((s, i) =>
          s.startsWith("## ") ? (
            <h2 key={i}>{s.slice(3)}</h2>
          ) : s.startsWith("> ") ? (
            <blockquote key={i}>{s.slice(2)}</blockquote>
          ) : (
            <p key={i}>{s}</p>
          ),
        );
}
const styles = [
    "Bold",
    "Italic",
    "Heading",
    "Quote",
    "Bullet list",
    "Paragraph",
  ],
  icons = [Bold, Italic, Heading2, Quote, List, Type];
function Writing({
  p,
  patch,
}: {
  p: Story;
  patch: (v: Partial<Story>) => void;
}) {
  const [start] = useState(p),
    body = useRef<HTMLDivElement>(null),
    [point, position] = useState<{ left: number; top: number }>(),
    selection = useRef<Range | null>(null);
  function remember() {
    const s = window.getSelection();
    if (
      !s?.rangeCount ||
      !body.current?.contains(s.anchorNode) ||
      !body.current.contains(s.focusNode)
    )
      return;
    const r = s.getRangeAt(0).cloneRange();
    selection.current = r;
    if (r.collapsed) {
      position(undefined);
      return;
    }
    const box = r.getBoundingClientRect?.();
    if (box)
      position({
        left: Math.max(
          8,
          Math.min(innerWidth - 286, box.left + box.width / 2 - 136),
        ),
        top: Math.max(8, box.top - 54),
      });
  }
  function sync() {
    const el = body.current!;
    patch({ runs: serialize(el), body: el.innerText ?? el.textContent ?? "" });
  }
  useEffect(() => {
    const close = () => position(undefined);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.querySelector(".editorToolbar")) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("scroll", close, true);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      <h1
        id="headline"
        role="textbox"
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        aria-label="Post title"
        data-hint="Post title"
        onInput={(e) => patch({ title: e.currentTarget.textContent ?? "" })}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            body.current?.focus();
          }
        }}
      >
        {start.title}
      </h1>
      <Button
        id="addFormat"
        variant="quiet"
        aria-label="Format text"
        aria-expanded={!!point}
        onPress={() => {
          const r = body.current!.getBoundingClientRect();
          position(
            point
              ? undefined
              : { top: Math.max(6, r.top - 54), left: Math.max(8, r.left) },
          );
        }}
      >
        <Plus size={20} />
      </Button>
      <div
        ref={body}
        role="textbox"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        id="writing"
        className="g-copy"
        aria-label="Post body"
        data-hint="Start writing…"
        onInput={sync}
        onMouseUp={remember}
        onKeyUp={remember}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand(
            "insertText",
            false,
            e.clipboardData.getData("text/plain"),
          );
        }}
        onDrop={(e) => e.preventDefault()}
      >
        {content(start)}
      </div>
      {point && (
        <div
          role="toolbar"
          aria-label="Formatting"
          className="editorToolbar"
          style={point}
        >
          {icons.map((Icon, i) => (
            <Button
              variant="quiet"
              key={i}
              aria-label={styles[i]}
              onMouseDown={(e) => e.preventDefault()}
              onPress={() => {
                body.current?.focus();
                const r = selection.current,
                  s = window.getSelection();
                if (r && body.current?.contains(r.commonAncestorContainer)) {
                  s?.removeAllRanges();
                  s?.addRange(r);
                }
                const block = ["", "", "h2", "blockquote", "", "p"][i];
                document.execCommand(
                  block
                    ? "formatBlock"
                    : ["bold", "italic", "", "", "insertUnorderedList"][i],
                  false,
                  block,
                );
                sync();
                position(undefined);
              }}
            >
              <Icon size={17} />
            </Button>
          ))}
        </div>
      )}
    </>
  );
}
function picture(i: number, cls = "") {
  return <img src={String(photos[i])} alt={covers[i]} className={cls} />;
}
export function Editor() {
  const [all, set, temporary] = useWorkspace<Story[]>("posts", posts),
    [index, select] = useState(0),
    [mode, go] = useState(all.length ? "Editor" : "Posts"),
    [filter, choose] = useState(filters[0]),
    [query, search] = useState(""),
    [tag, type] = useState(""),
    [panel, toggle] = useState(innerWidth >= 800),
    [modal, show] = useState(""),
    [saved, say] = useState("");
  const p = all[index],
    writing = mode === "Editor",
    list = mode === "Posts",
    visible = all.filter(
      (s) =>
        matches(s, filter) &&
        [s.title, s.author, ...s.tags]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
    );
  function patch(changes: Partial<Story>) {
    set((items) =>
      items.map((s, i) =>
        i === index ? { ...s, ...changes, stamp: Date.now() } : s,
      ),
    );
    say("");
  }
  function open(i: number) {
    select(i);
    go("Editor");
    type("");
    say("");
    show("");
  }
  function create(duplicate = false) {
    set([
      duplicate
        ? {
            ...p,
            title: title(p) + " (copy)",
            slug: "",
            stamp: Date.now(),
            published: false,
          }
        : fresh(),
      ...all,
    ]);
    open(0);
  }
  function add() {
    if (tag.trim() && !p.tags.includes(tag.trim()))
      patch({ tags: [...p.tags, tag.trim()] });
    type("");
  }
  function close() {
    show("");
  }
  function save() {
    set([...all]);
    say("Saved on this device");
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.defaultPrevented || modal || document.querySelector(".lu-canvas"))
        return;
      if (e.key === "Escape" && !list && !writing) {
        e.preventDefault();
        go("Editor");
        return;
      }
      if (!writing || !(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      } else if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        go("Desktop");
      }
    }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  });
  const publish = p && (
    <Button
      className="btn"
      onPress={() =>
        show(p.title.trim() && p.body.trim() ? "publish" : "Finish your post")
      }
    >
      {p.published ? "Update" : "Publish"}
    </Button>
  );
  return (
    <div id="ghost">
      {list ? (
        <div className="g-stream">
          <div className="g-list">
            <div className="between">
              <h1>Posts</h1>
              <Button onPress={() => create()}>
                <Plus size={17} />
                New post
              </Button>
            </div>
            <div className="between">
              <SegmentedControl
                label="Filter posts"
                options={filters}
                value={filter}
                onChange={choose}
              />
              <Field
                label="Search posts"
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            {visible.map((s) => (
              <Button
                className="g-post"
                variant="quiet"
                key={all.indexOf(s)}
                onPress={() => open(all.indexOf(s))}
              >
                {s.cover !== null ? (
                  picture(s.cover, "g-thumb")
                ) : (
                  <span className="g-thumb">
                    <Pencil size={16} />
                  </span>
                )}
                <span>
                  <b>{title(s)}</b>
                  <small>
                    {status(s)} · {s.author} · {s.tags.join(", ")}
                  </small>
                </span>
              </Button>
            ))}
            {!visible.length && <p>No posts found.</p>}
          </div>
        </div>
      ) : writing ? (
        <>
          <div className="g-main">
            <div className="between g-head">
              <div className="row">
                <Button
                  variant="quiet"
                  onPress={() => {
                    go("Posts");
                    choose(filters[0]);
                    search("");
                  }}
                >
                  <ChevronLeft size={17} />
                  Posts
                </Button>
                <span className="g-sub">{status(p)}</span>
                <Button aria-label="Save post" variant="quiet" onPress={save}>
                  <CloudCheck size={17} />
                  Saved
                </Button>
              </div>
              <div className="row">
                <Button variant="quiet" onPress={() => go("Desktop")}>
                  Preview
                </Button>
                {publish}
                {!panel && (
                  <Button
                    aria-label="Post settings"
                    variant="quiet"
                    onPress={() => toggle(true)}
                  >
                    <PanelRight size={17} />
                  </Button>
                )}
              </div>
            </div>
            <div className="g-stream">
              <div className="g-compose" key={index + ":" + all.length}>
                <Button
                  variant="quiet"
                  className={p.cover !== null ? "g-cover" : ""}
                  onPress={() => show("Feature image")}
                >
                  {p.cover === null ? (
                    "Add feature image"
                  ) : (
                    <>
                      {picture(p.cover)}
                      <span>
                        <Pencil size={16} />
                        Change image
                      </span>
                    </>
                  )}
                </Button>
                <Writing p={p} patch={patch} />
              </div>
            </div>
            <div className="g-foot between">
              <small>
                {words(p)} words · {Math.max(1, Math.ceil(words(p) / 200))} min
                read
              </small>
              <small role="status">
                {temporary
                  ? "Storage unavailable. Changes are in memory."
                  : saved || "Saved"}
              </small>
            </div>
          </div>
          {panel && (
            <aside className="g-panel">
              <div className="between g-settings">
                <strong>Post settings</strong>
                <Button
                  variant="quiet"
                  aria-label="Close settings"
                  onPress={() => toggle(false)}
                >
                  <X size={18} />
                </Button>
              </div>
              <div className="g-fields">
                <Field
                  label="Post URL"
                  value={p.slug}
                  placeholder={slug(p.title) || "post-url"}
                  onChange={(e) => patch({ slug: e.target.value })}
                  onBlur={() => patch({ slug: slug(p.slug) })}
                />
                <div>
                  Tags
                  <div className="g-tags">
                    {p.tags.map((t) => (
                      <Button
                        variant="quiet"
                        aria-label={"Remove " + t}
                        key={t}
                        onPress={() =>
                          patch({ tags: p.tags.filter((v) => v !== t) })
                        }
                      >
                        {t}
                        <X size={13} />
                      </Button>
                    ))}
                    <input
                      aria-label="Add tag"
                      placeholder="Add tag"
                      value={tag}
                      onChange={(e) => type(e.target.value)}
                      onBlur={add}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          add();
                        }
                      }}
                    />
                  </div>
                </div>
                <label>
                  Post access
                  <Select
                    label="Post access"
                    options={["Public", "Members only", "Paid members only"]}
                    value={p.access}
                    onChange={(access) => patch({ access })}
                  />
                </label>
                <Field
                  label="Authors"
                  value={p.author}
                  onChange={(e) => patch({ author: e.target.value })}
                />
                <div>
                  <TextArea
                    label="Excerpt"
                    maxLength={300}
                    value={p.excerpt}
                    onChange={(excerpt) => patch({ excerpt })}
                  />
                  <small>{p.excerpt.length}/300</small>
                </div>
                <Switch
                  label="Feature this post"
                  checked={p.featured}
                  onChange={(featured) => patch({ featured })}
                />
                <div className="g-actions">
                  <Button variant="quiet" onPress={() => create(true)}>
                    <Copy size={16} />
                    Duplicate post
                  </Button>
                  {p.published && (
                    <Button
                      variant="quiet"
                      onPress={() => patch({ published: false })}
                    >
                      Revert to draft
                    </Button>
                  )}
                  <Button
                    variant="quiet"
                    className="g-danger"
                    onPress={() => show("delete")}
                  >
                    <Trash2 size={16} />
                    Delete post
                  </Button>
                </div>
              </div>
            </aside>
          )}
        </>
      ) : (
        <div className="g-main">
          <div className="between g-head">
            <Button variant="quiet" onPress={() => go("Editor")}>
              <ChevronLeft size={17} />
              Editor
            </Button>
            <SegmentedControl
              label="Preview size"
              options={["Desktop", "Mobile"]}
              value={mode}
              onChange={go}
            />
            {publish}
          </div>
          <div className="g-stream g-preview">
            <article className={"g-print " + mode.toLowerCase()}>
              <div className="between">
                <b>Fieldwork</b>
                <small>{p.tags.join(" · ")}</small>
              </div>
              <h1>{title(p)}</h1>
              <p>{p.excerpt}</p>
              <p>
                {p.author} ·{" "}
                {new Date(p.stamp).toLocaleDateString("en-GB", {
                  dateStyle: "medium",
                })}{" "}
                · {p.access}
              </p>
              {p.cover !== null && picture(p.cover)}
              <div className="g-copy">{content(p)}</div>
            </article>
          </div>
        </div>
      )}
      {modal === "Feature image" && (
        <Dialog title={modal} onClose={close}>
          <div className="g-grid">
            {covers.map((n, i) => (
              <Button
                key={n}
                variant="quiet"
                onPress={() => {
                  patch({ cover: i });
                  close();
                }}
              >
                {picture(i)}
              </Button>
            ))}
          </div>
          {p.cover !== null && (
            <Button
              variant="quiet"
              onPress={() => {
                patch({ cover: null });
                close();
              }}
            >
              Remove image
            </Button>
          )}
        </Dialog>
      )}
      {modal === "delete" && (
        <Confirmation
          destructive
          title="Delete this post?"
          confirmLabel="Delete post"
          onClose={close}
          onConfirm={() => {
            set(all.filter((x) => x !== p));
            close();
            go("Posts");
          }}
        >
          {title(p)} will be removed from this device.
        </Confirmation>
      )}
      {modal === "publish" && (
        <Confirmation
          title={p.published ? "Update this post?" : "Ready to publish?"}
          confirmLabel={p.published ? "Update post" : "Publish now"}
          onClose={close}
          onConfirm={() => {
            patch({ published: true });
            close();
            go("Editor");
            say("Published locally");
          }}
        >
          <Stack>
            <b>{title(p)}</b>
            <p>Fieldwork · {p.access}</p>
            <p>This publication stays on this device. No email will be sent.</p>
          </Stack>
        </Confirmation>
      )}
      {modal === "Finish your post" && (
        <Dialog title={modal} onClose={close}>
          <p>Add a title and some text before publishing.</p>
          <Button onPress={close}>Return to editor</Button>
        </Dialog>
      )}
    </div>
  );
}
