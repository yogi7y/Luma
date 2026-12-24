import { useState, useRef, useEffect } from "react";
import { Button, Dialog, Slider, Switch, Select, Stack } from "@luma/web";
import {
  Heart,
  House,
  Hotel,
  Search,
  SlidersHorizontal,
  Globe,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { photos } from "../../playground-native/photos";
import {
  stays,
  defaults,
  tabs,
  sorts,
  money,
  initial,
  options,
  results,
  toggle,
  iso,
  fmt,
} from "../../playground-native/stays";
import { useWorkspace, useKeys } from "./useWorkspace";
import { Listing } from "./Booking";
import "./Travel.css";
function Rail({
  title,
  ids,
  saved,
  save,
  open,
  usd,
}: {
  title: string;
  ids: number[];
  saved: number[];
  save: (i: number) => void;
  open: (i: number) => void;
  usd: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [pos, set] = useState([false, false]);
  useEffect(() => {
    const el = ref.current!;
    function check() {
      set([
        el.scrollLeft > 2,
        el.scrollWidth - el.scrollLeft > el.clientWidth + 2,
      ]);
    }
    check();
    el.addEventListener("scroll", check);
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [ids]);
  return (
    <div className="stayRail">
      <div className="stBetween">
        <h3>{title}</h3>
        {pos.some(Boolean) && (
          <div>
            {[ChevronLeft, ChevronRight].map((Icon, i) => (
              <Button
                key={i}
                aria-label={(i ? "Next " : "Previous ") + title}
                variant="secondary"
                disabled={!pos[i]}
                onPress={() => {
                  const el = ref.current!;
                  el.scrollBy({
                    left: (i ? 1 : -1) * (el.children[0].clientWidth + 18),
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                  });
                }}
              >
                <Icon size={16} />
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="stayTrack" ref={ref}>
        {ids.map((i) => {
          const s = stays[i];
          return (
            <article key={i}>
              <button className="stayOpen" onClick={() => open(i)}>
                <span>
                  <img src={String(photos[s.pic])} alt={s.kind} />
                  {s.favorite && <b>Guest favorite</b>}
                </span>
                <span className="stBetween">
                  <strong>
                    {s.city}, {s.state}
                  </strong>
                  <small>
                    <Star size={12} fill="currentColor" /> {s.rating}
                  </small>
                </span>
                <small>{money(s.rate * 3, usd)} for 3 nights</small>
              </button>
              <button
                aria-label={"Save " + s.city}
                className="stayHeart"
                aria-pressed={saved.includes(i)}
                onClick={() => save(i)}
              >
                <Heart
                  size={22}
                  fill={saved.includes(i) ? "var(--brand)" : "#0005"}
                />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
export function Travel() {
  const [q, apply] = useState(defaults),
    [draft, set] = useState(defaults),
    [tab, choose] = useState(tabs[0]),
    [dialog, show] = useState(""),
    [usd, unit] = useState(false),
    [data, update] = useWorkspace("stays", initial),
    [id, open] = useState(-1),
    origin = useRef<HTMLElement | null>(null);
  const rows = results(q, tab, data.saved),
    close = () => show("");
  function back() {
    open(-1);
    requestAnimationFrame(() =>
      origin.current?.isConnected
        ? origin.current.focus()
        : document
            .querySelector<HTMLElement>(".stayTabs button[aria-pressed=true]")
            ?.focus(),
    );
  }
  useKeys((k) => {
    if (k === "escape" && id >= 0) {
      back();
      return true;
    }
    if (k === "/" && id < 0) {
      document.getElementById("destination")?.focus();
      return true;
    }
  });
  return (
    <div className="stayApp">
      <div hidden={id >= 0}>
        <div className="stayHead">
          <h2>Find a stay</h2>
          <div className="stayTabs">
            {tabs.map((t, i) => {
              const Icon = [House, Hotel, Heart][i];
              return (
                <Button
                  key={t}
                  variant="quiet"
                  aria-pressed={t === tab}
                  onPress={() => choose(t)}
                >
                  <Icon size={20} />
                  {t}
                </Button>
              );
            })}
          </div>
          <div>
            <Button variant="secondary" onPress={() => show("Filters")}>
              <SlidersHorizontal size={18} />
              Filters
            </Button>
            <Button
              variant="quiet"
              aria-label="Display currency"
              onPress={() => show("Display currency")}
            >
              <Globe size={20} />
            </Button>
          </div>
        </div>
        <form
          className="staySearch"
          onSubmit={(e) => {
            e.preventDefault();
            apply(draft);
          }}
        >
          <label>
            Where
            <select
              id="destination"
              value={draft.where}
              onChange={(e) => set({ ...draft, where: e.target.value })}
            >
              <option value="">Anywhere</option>
              {[...new Set(stays.flatMap((s) => [s.city, s.state]))]
                .sort()
                .map((x) => (
                  <option key={x}>{x}</option>
                ))}
            </select>
          </label>
          <label>
            When
            <input
              type="date"
              min={iso()}
              value={draft.arrival}
              onChange={(e) => set({ ...draft, arrival: e.target.value })}
            />
          </label>
          <label>
            Who
            <select
              value={draft.count}
              onChange={(e) => set({ ...draft, count: +e.target.value })}
            >
              {options(6).map((x, i) => (
                <option key={x} value={i + 1}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" aria-label="Search stays">
            <Search size={22} />
          </Button>
        </form>
        {rows.length === 1 && (
          <Button
            variant="quiet"
            onPress={() => {
              apply(defaults);
              set(defaults);
              choose("Homes");
            }}
          >
            Clear filters
          </Button>
        )}
        {rows[0][1].length ? (
          rows.map(([name, ids]) => (
            <Rail
              key={name}
              title={name + (q.arrival ? " · " + fmt(q.arrival) : "")}
              ids={ids}
              saved={data.saved}
              usd={usd}
              save={(i) => update({ ...data, saved: toggle(data.saved, i) })}
              open={(i) => {
                origin.current = document.activeElement as HTMLElement;
                open(i);
              }}
            />
          ))
        ) : (
          <h3>No stays found</h3>
        )}
      </div>
      {id >= 0 && (
        <Listing
          id={id}
          back={back}
          usd={usd}
          data={{ ...data, start: q.arrival || data.start, count: q.count }}
          update={({ saved }) => update({ ...data, saved })}
        />
      )}
      {dialog && (
        <Dialog
          title={dialog}
          onClose={() => {
            set({ ...draft, max: q.max, sort: q.sort, fav: q.fav });
            close();
          }}
        >
          <Stack>
            {dialog === "Filters" ? (
              <>
                <Slider
                  label="Nightly price limit"
                  min={5000}
                  max={20000}
                  step={500}
                  value={draft.max}
                  format={(n) => money(n, usd)}
                  onChange={(max) => set({ ...draft, max })}
                />
                <Select
                  label="Sort by"
                  options={sorts}
                  value={draft.sort}
                  onChange={(sort) => set({ ...draft, sort })}
                />
                <Switch
                  label="Guest favorites only"
                  checked={draft.fav}
                  onChange={(fav) => set({ ...draft, fav })}
                />
                <Button
                  onPress={() => {
                    apply({
                      ...q,
                      max: draft.max,
                      sort: draft.sort,
                      fav: draft.fav,
                    });
                    close();
                  }}
                >
                  Apply filters
                </Button>
              </>
            ) : (
              ["Indian rupee (INR)", "US dollar (USD)"].map((name, i) => (
                <Button
                  key={name}
                  variant={usd === !!i ? "primary" : "secondary"}
                  onPress={() => {
                    unit(!!i);
                    close();
                  }}
                >
                  {name}
                </Button>
              ))
            )}
          </Stack>
        </Dialog>
      )}
    </div>
  );
}
