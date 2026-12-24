import { useState } from "react";
import { Button, Dialog, Field, Select, Stack } from "@luma/web";
import {
  Heart,
  Star,
  Car,
  Wifi,
  AirVent,
  CookingPot,
  DoorOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { photos } from "../../playground-native/photos";
import {
  stays,
  initial,
  toggle,
  options,
  guests,
  iso,
  nights,
  gallery,
  captions,
  title,
  review,
  money,
  fmt,
} from "../../playground-native/stays";
import { useWorkspace } from "./useWorkspace";
import "./Travel.css";
export function Booking() {
  const [data, update] = useWorkspace("stays", initial);
  return (
    <div className="stayApp">
      <Listing id={0} data={data} update={update} />
    </div>
  );
}
type Data = ReturnType<typeof initial>;
export function Listing({
  id,
  back,
  usd = false,
  data,
  update,
}: {
  id: number;
  back?: () => void;
  usd?: boolean;
  data: Data;
  update: (v: Data) => void;
}) {
  const s = stays[id],
    pics = back
      ? [
          ...new Set([
            s.pic,
            ...(id >= 16 ? [8, 21, 24, 22, 25] : [4, 20, 22, 23, 25]),
          ]),
        ].slice(0, 5)
      : gallery,
    name = back ? s.kind + " in " + s.city : title,
    saved = data.saved.includes(id);
  const [photo, view] = useState(-1),
    [preview, show] = useState(false),
    [a, start] = useState(data.start),
    [b, end] = useState(data.end),
    [count, change] = useState(data.count),
    n = nights(a, b),
    price = money(s.rate, usd),
    total = money(n * s.rate, usd);
  const bill = n ? (
    <>
      <div className="stBetween">
        {price} × {n} night{n === 1 ? "" : "s"}
        <span>{total}</span>
      </div>
      <strong className="stBetween">
        Total before taxes<span>{total}</span>
      </strong>
    </>
  ) : (
    <p role="alert">Choose a future stay with checkout after check-in.</p>
  );
  return (
    <div className="stayListing">
      <div className="stBetween">
        {back ? (
          <Button variant="secondary" onPress={back}>
            <ChevronLeft />
            All stays
          </Button>
        ) : (
          <h2>{name}</h2>
        )}
        <Button
          variant="quiet"
          aria-pressed={saved}
          onPress={() => update({ ...data, saved: toggle(data.saved, id) })}
        >
          <Heart size={19} fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
      {back && <h2>{name}</h2>}
      <div className="stayPhotos">
        {pics.map((pic, i) => (
          <button
            key={pic}
            onClick={() => view(i)}
            aria-label={"Open photo " + (i + 1)}
          >
            <img src={String(photos[pic])} alt={back ? s.kind : captions[i]} />
          </button>
        ))}
      </div>
      <div className="stayDetails">
        <div>
          <h3>
            {id >= 16 ? "Hotel room" : "Entire home"} in {s.city}, {s.state}
          </h3>
          <p>
            {guests(s.capacity)} · {s.capacity / 2} bedroom
            {s.capacity > 2 ? "s" : ""} · {s.capacity / 2} bed
            {s.capacity > 2 ? "s" : ""}
          </p>
          <div className="stRule">
            <img src={String(photos[6])} alt="" />
            <div>
              Hosted by Maya<small>Superhost · 6 years hosting</small>
            </div>
          </div>
          <div className="stRule">
            <DoorOpen />
            <div>
              Self check-in<small>Use the keypad to let yourself in.</small>
            </div>
          </div>
          <div className="stRule">
            <Calendar />
            <div>
              Flexible arrival<small>Check in any time after 3 pm.</small>
            </div>
          </div>
          <h3>What this place offers</h3>
          <div className="stPerks">
            {[Wifi, Car, CookingPot, AirVent].map((Icon, i) => (
              <span key={i}>
                <Icon size={21} />
                {["Wi-Fi", "Free parking", "Kitchen", "Air conditioning"][i]}
              </span>
            ))}
          </div>
        </div>
        <div className="stayBill">
          <div className="stBetween">
            <span>
              <strong>{price}</strong> per night
            </span>
            <Button
              variant="quiet"
              onPress={() => document.getElementById("stayReview")?.focus()}
            >
              <Star size={16} fill="currentColor" />
              {s.rating}
            </Button>
          </div>
          <div className="stDates">
            <Field
              label="Check-in"
              type="date"
              min={iso()}
              value={a}
              onChange={(e) => start(e.target.value)}
            />
            <Field
              label="Checkout"
              type="date"
              min={a}
              value={b}
              onChange={(e) => end(e.target.value)}
            />
          </div>
          <Select
            label="Guests"
            value={guests(count)}
            options={options(s.capacity)}
            onChange={(v) => change(parseInt(v))}
          />
          <Button
            disabled={!n}
            onPress={() => {
              if (!back) update({ ...data, start: a, end: b, count });
              show(true);
            }}
          >
            Reserve
          </Button>
          <small>You won’t be charged</small>
          {bill}
        </div>
      </div>
      <div className="stayReview" id="stayReview" tabIndex={-1}>
        <div>
          <h2>{s.rating}</h2>
          {s.favorite ? "Guest favorite" : "Guest rating"}
        </div>
        <div>
          <div className="stRule">
            <img src={String(photos[29])} alt="" />
            <div>
              Julian<small>Stayed for three nights</small>
            </div>
          </div>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={14} fill="currentColor" />
          ))}
          <p>{review}</p>
        </div>
      </div>
      {preview && (
        <Dialog title="Review your stay" onClose={() => show(false)}>
          <Stack>
            <h3>{name}</h3>
            <p>
              {fmt(a)} – {fmt(b)} · {guests(count)}
            </p>
            {bill}
            <p>This is a preview. No reservation or payment will be made.</p>
            <Button onPress={() => show(false)}>Done</Button>
          </Stack>
        </Dialog>
      )}
      {photo >= 0 && (
        <div
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              view((photo + (e.key === "ArrowRight" ? 1 : 4)) % 5);
            }
          }}
        >
          <Dialog
            title={back ? name : captions[photo]}
            onClose={() => view(-1)}
          >
            <img
              style={{ width: "100%", maxHeight: "55vh", objectFit: "contain" }}
              src={String(photos[pics[photo]])}
              alt={back ? name : captions[photo]}
            />
            <div className="stBetween">
              <Button
                autoFocus
                variant="secondary"
                aria-label="Previous photo"
                onPress={() => view((photo + 4) % 5)}
              >
                <ChevronLeft />
              </Button>
              {photo + 1} / 5
              <Button
                variant="secondary"
                aria-label="Next photo"
                onPress={() => view((photo + 1) % 5)}
              >
                <ChevronRight />
              </Button>
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
