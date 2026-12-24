import React, { useState, useRef } from "react";
import {
  ScrollView,
  View,
  Image,
  Pressable,
  useWindowDimensions,
} from "react-native";
import {
  Button,
  Dropdown,
  Stack,
  Text,
  useColors,
  corners,
  DatePicker,
} from "@luma/native";
import {
  Star,
  Heart,
  ChevronRight,
  ChevronLeft,
  Wifi,
  Car,
  AirVent,
  CookingPot,
  DoorOpen,
  Calendar,
} from "lucide-react-native";
import { photos } from "./photos";
import { useWorkspace, Sheet, row, Tool } from "./Workspace";
import {
  initial,
  title,
  review,
  gallery,
  captions,
  guests,
  options,
  toggle,
  money,
  iso,
  fmt,
  nights,
} from "./stays";
export function Booking({ back }: { back: () => void }) {
  const c = useColors(),
    { width } = useWindowDimensions(),
    [data, update] = useWorkspace("stays", initial),
    [d, set] = useState(data),
    [dialog, show] = useState(""),
    [calendar, pick] = useState(""),
    [photo, view] = useState(0),
    [index, setIndex] = useState(0),
    reviewY = useRef(0),
    scroll = useRef<React.ElementRef<typeof ScrollView>>(null),
    n = nights(d.start, d.end),
    total = money(n * 8200),
    saved = data.saved.includes(0);
  const between = { ...row, justifyContent: "space-between" } as const,
    rule = { borderTopWidth: 1, borderColor: c.edge, paddingTop: 20 };
  function dates() {
    set(data);
    show("Check availability");
  }
  function person(name: string, sub: string, id: number) {
    return (
      <View style={{ ...row, ...rule }}>
        <Image
          source={photos[id]}
          style={{ width: 48, height: 48, borderRadius: 24 }}
        />
        <View>
          <Text kind="label-md">{name}</Text>
          <Text kind="body-sm">{sub}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, paddingBottom: 68 }}>
      <ScrollView ref={scroll}>
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) =>
              setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
            }
          >
            {gallery.map((pic, i) => (
              <Pressable
                key={pic}
                accessibilityRole="button"
                accessibilityLabel={"Open photo " + (i + 1)}
                onPress={() => {
                  view(i);
                  show("Photos");
                }}
              >
                <Image source={photos[pic]} style={{ width, height: 315 }} />
              </Pressable>
            ))}
          </ScrollView>
          <View
            style={{
              position: "absolute",
              left: 18,
              top: 16,
              borderRadius: 22,
              backgroundColor: c.paper,
            }}
          >
            <Tool label="Back" icon={ChevronLeft} onPress={back} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? "Unsave" : "Save"}
            onPress={() => update({ ...data, saved: toggle(data.saved, 0) })}
            style={{
              position: "absolute",
              right: 18,
              top: 16,
              borderRadius: 22,
              backgroundColor: c.paper,
              padding: 11,
            }}
          >
            <Heart size={22} color={c.brand} fill={saved ? c.brand : "none"} />
          </Pressable>
          <Text
            kind="caption"
            style={{
              position: "absolute",
              bottom: 16,
              right: 18,
              backgroundColor: "#0009",
              color: "white",
              padding: 6,
              ...corners(9),
            }}
          >
            {index + 1} / 5
          </Text>
        </View>
        <View style={{ padding: 24, gap: 18 }}>
          <Text kind="heading-xl">{title}</Text>
          <Text>Entire home in Assagao, Goa</Text>
          <Text>4 guests · 2 bedrooms · 2 beds</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Guest reviews"
            onPress={() =>
              scroll.current?.scrollTo({
                y: 315 + reviewY.current,
                animated: false,
              })
            }
          >
            <View style={row}>
              <Star size={16} color={c.ink} fill={c.ink} />
              <Text kind="label-md">4.98 · Guest favorite</Text>
            </View>
          </Pressable>
          {person("Hosted by Maya", "Superhost · 6 years hosting", 6)}
          <View style={{ ...row, ...rule }}>
            <DoorOpen color={c.ink} />
            <View>
              <Text kind="label-md">Self check-in</Text>
              <Text>Use the keypad to let yourself in.</Text>
            </View>
          </View>
          <View style={row}>
            <Calendar color={c.ink} />
            <View>
              <Text kind="label-md">Flexible arrival</Text>
              <Text>Check in any time after 3 pm.</Text>
            </View>
          </View>
          <Text kind="heading-md" style={rule}>
            What this place offers
          </Text>
          <View style={{ ...row, rowGap: 18 }}>
            {[Wifi, Car, CookingPot, AirVent].map((Icon, i) => (
              <View key={i} style={{ ...row, width: "48%" }}>
                <Icon size={21} color={c.ink} />
                <Text>
                  {["Wi-Fi", "Free parking", "Kitchen", "Air conditioning"][i]}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{ ...rule, alignItems: "center" }}
            onLayout={(e) => (reviewY.current = e.nativeEvent.layout.y)}
          >
            <Text kind="metric-lg">4.98</Text>
            <Text kind="heading-md">Guest favorite</Text>
            <View
              style={{ ...row, gap: 4 }}
              accessible
              accessibilityLabel="5 out of 5 stars"
            >
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={15} color={c.ink} fill={c.ink} />
              ))}
            </View>
          </View>
          {person("Julian", "Stayed for three nights", 29)}
          <Text>{review}</Text>
        </View>
      </ScrollView>
      <View style={{ ...between, ...rule, padding: 15 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit dates"
          onPress={dates}
        >
          <Text kind="label-md">₹8,200 / night</Text>
          <Text kind="body-sm">
            {fmt(data.start)} – {fmt(data.end)}
          </Text>
        </Pressable>
        <Button onPress={dates}>Check availability</Button>
      </View>
      <Sheet
        title={dialog}
        close={() => {
          pick("");
          show("");
        }}
      >
        <Stack>
          {dialog === "Photos" ? (
            <>
              <Image
                source={photos[gallery[photo]]}
                style={{ width: "100%", height: width - 48, ...corners(18) }}
              />
              <Text>{captions[photo]}</Text>
              <View style={between}>
                <Tool
                  label="Previous photo"
                  icon={ChevronLeft}
                  onPress={() => view((photo + 4) % 5)}
                />
                <Text>{photo + 1} / 5</Text>
                <Tool
                  label="Next photo"
                  icon={ChevronRight}
                  onPress={() => view((photo + 1) % 5)}
                />
              </View>
            </>
          ) : (
            <>
              {dialog === "Review your stay" ? (
                <>
                  <Text kind="heading-md">{title}</Text>
                  <Button variant="quiet" onPress={dates}>
                    {fmt(d.start) +
                      " – " +
                      fmt(d.end) +
                      " · " +
                      guests(d.count) +
                      " · Edit"}
                  </Button>
                </>
              ) : (
                <>
                  {(["start", "end"] as const).map((k) => (
                    <View key={k}>
                      <Button
                        variant="secondary"
                        onPress={() => pick(calendar === k ? "" : k)}
                      >
                        {(k === "start" ? "Check-in" : "Checkout") +
                          " · " +
                          fmt(d[k])}
                      </Button>
                      {calendar === k && (
                        <DatePicker
                          value={new Date(d[k] + "T12:00")}
                          onChange={(value) => {
                            if (value) set({ ...d, [k]: iso(value) });
                            pick("");
                          }}
                        />
                      )}
                    </View>
                  ))}
                  <Dropdown
                    label="Guests"
                    value={guests(d.count)}
                    clearable={false}
                    options={options(4)}
                    onChange={(v) => v && set({ ...d, count: parseInt(v) })}
                  />
                </>
              )}
              {n ? (
                <>
                  <View style={between}>
                    <Text>
                      ₹8,200 × {n} night{n === 1 ? "" : "s"}
                    </Text>
                    <Text>{total}</Text>
                  </View>
                  <View style={between}>
                    <Text kind="label-lg">Total before taxes</Text>
                    <Text kind="label-lg">{total}</Text>
                  </View>
                </>
              ) : (
                <Text>Choose a future stay with checkout after check-in.</Text>
              )}
              <Text kind="body-sm">
                This is a preview. No reservation or payment will be made.
              </Text>
              {dialog === "Review your stay" ? (
                <Button onPress={() => show("")}>Done</Button>
              ) : (
                <Button
                  disabled={!n}
                  onPress={() => {
                    update(d);
                    pick("");
                    show("Review your stay");
                  }}
                >
                  Reserve
                </Button>
              )}
            </>
          )}
        </Stack>
      </Sheet>
    </View>
  );
}
