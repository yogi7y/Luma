import React, { useState, useRef } from "react";
import { ScrollView, View, Pressable, Image } from "react-native";
import {
  Button,
  Text,
  Stack,
  ScreenHeader,
  Tabs,
  useColors,
  corners,
} from "@luma/native";
import {
  ChevronLeft,
  BookOpen,
  Type,
  Bookmark,
  BookmarkCheck,
  Minimize,
  Plus,
  Minus,
} from "lucide-react-native";
import { photos } from "./photos";
import { library, minutes, plain, type Story } from "./stories";
import { Tool, row, useWorkspace } from "./Workspace";
export function Reader({ back }: { back: () => void }) {
  const c = useColors(),
    [db, set] = useWorkspace("reader", () => library(true)),
    [mode, change] = useState("Read"),
    [filter, choose] = useState("All"),
    d = db.docs[db.current],
    scroll = useRef<React.ElementRef<typeof ScrollView>>(null),
    positions = useRef(new Map<number, number>()),
    pending = useRef<number | null>(null),
    ratio = useRef(d.progress),
    [percent, display] = useState(Math.round(d.progress * 100)),
    focus = mode === "Focus",
    marking = mode === "Mark",
    between = { ...row, justifyContent: "space-between" } as const;
  function patch(fields: Partial<Story>) {
    set({
      ...db,
      docs: db.docs.map((x, i) =>
        i === db.current ? { ...x, progress: ratio.current, ...fields } : x,
      ),
    });
  }
  function go(index: number, line?: number) {
    pending.current = line ?? null;
    ratio.current = db.docs[index].progress;
    display(Math.round(ratio.current * 100));
    set({ ...db, current: index });
    change("Read");
  }
  function home() {
    patch({});
    change("Library");
  }
  function mark(i: number) {
    patch({
      notes: d.notes.some((m) => m.i === i)
        ? d.notes.filter((m) => m.i !== i)
        : [...d.notes, { i, a: 0, b: plain(d, i).length }],
    });
  }
  if (mode === "Library")
    return (
      <Stack style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 68 }}>
        <ScreenHeader
          title="Library"
          leading={<Tool label="Back" icon={ChevronLeft} onPress={back} />}
          trailing={
            <Tool
              label="Resume reading"
              icon={BookOpen}
              onPress={() => go(db.current)}
            />
          }
        />
        <Tabs
          options={["All", "Saved", "Highlights"]}
          value={filter}
          onChange={choose}
        />
        <ScrollView>
          {db.docs.map((x, i) =>
            filter === "Highlights" ? (
              x.notes.map((m) => (
                <Pressable
                  key={i + "-" + m.i}
                  accessibilityRole="button"
                  accessibilityLabel={x.title}
                  onPress={() => go(i, m.i)}
                  style={{
                    gap: 8,
                    paddingVertical: 16,
                    borderBottomWidth: 1,
                    borderColor: c.edge,
                  }}
                >
                  <Text kind="caption">{x.title}</Text>
                  <Text kind="body-lg">{plain(x, m.i)}</Text>
                </Pressable>
              ))
            ) : filter === "Saved" && !x.saved ? null : (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={x.title}
                onPress={() => go(i)}
                style={{
                  ...row,
                  paddingVertical: 16,
                  borderBottomWidth: 1,
                  borderColor: c.edge,
                }}
              >
                <Image
                  source={photos[x.photo!]}
                  style={{ width: 82, height: 76, ...corners(16) }}
                />
                <View style={{ flex: 1 }}>
                  <Text kind="label-lg">{x.title}</Text>
                  <Text kind="caption">
                    {x.source} · {minutes(x)} min read
                  </Text>
                </View>
              </Pressable>
            ),
          )}
          {!db.docs.some(
            (x) =>
              filter === "All" ||
              (filter === "Saved" ? x.saved : x.notes.length),
          ) && (
            <Text>
              {filter === "Saved"
                ? "Bookmark a story to save it here."
                : "Use the highlighter as you read to collect passages here."}
            </Text>
          )}
        </ScrollView>
      </Stack>
    );
  return (
    <View style={{ flex: 1, paddingBottom: 68 }}>
      {!focus && (
        <>
          <View style={{ ...between, paddingHorizontal: 12 }}>
            <View style={row}>
              <Tool label="Back" icon={ChevronLeft} onPress={back} />
              <Button variant="quiet" onPress={home}>
                Library
              </Button>
            </View>
            <View style={row}>
              <Tool
                label="Reading settings"
                icon={Type}
                selected={mode === "Settings"}
                onPress={() =>
                  change(mode === "Settings" ? "Read" : "Settings")
                }
              />
              <Tool
                label={d.saved ? "Unsave" : "Save"}
                icon={d.saved ? BookmarkCheck : Bookmark}
                onPress={() => patch({ saved: !d.saved })}
              />
            </View>
          </View>
          <View
            style={{
              height: 2,
              width: `${percent}%`,
              backgroundColor: c.brand,
            }}
          />
        </>
      )}
      <ScrollView
        ref={scroll}
        key={db.current}
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingVertical: 26,
          gap: 18,
        }}
        scrollEventThrottle={100}
        onScroll={(e) => {
          const a = e.nativeEvent;
          ratio.current = Math.min(
            1,
            Math.max(
              0,
              a.contentOffset.y /
                Math.max(1, a.contentSize.height - a.layoutMeasurement.height),
            ),
          );
          display(Math.round(ratio.current * 100));
        }}
        onScrollEndDrag={() => patch({})}
        onMomentumScrollEnd={() => patch({})}
        onContentSizeChange={(_, height) => {
          const line = pending.current;
          requestAnimationFrame(() =>
            scroll.current?.measure?.((_x, _y, _w, h) => {
              scroll.current?.scrollTo({
                y:
                  line === null
                    ? Math.max(0, height - h) * ratio.current
                    : Math.max(0, (positions.current.get(line) ?? 0) - 18),
                animated: false,
              });
              pending.current = null;
            }),
          );
        }}
      >
        <Text kind="label-md" style={{ color: c.brand }}>
          {d.source}
        </Text>
        <Text kind="heading-xl">{d.title}</Text>
        <Text style={{ color: c.mute }}>
          {d.author} · {minutes(d)} min read
        </Text>
        <Image
          source={photos[d.photo!]}
          style={{ width: "100%", height: 222, ...corners(18) }}
        />
        {d.lines.map((line, i) => {
          if (line === "@") return null;
          const marked = d.notes.some((m) => m.i === i),
            heading = line.startsWith("#"),
            quote = line.startsWith(">");
          return (
            <Pressable
              key={i}
              disabled={!marking}
              accessible={marking}
              accessibilityRole={marking ? "button" : undefined}
              accessibilityLabel={marking ? "Paragraph " + (i + 1) : undefined}
              accessibilityState={{ selected: marked }}
              onLayout={(e) => positions.current.set(i, e.nativeEvent.layout.y)}
              onPress={() => mark(i)}
              style={{
                borderLeftWidth: quote ? 3 : 0,
                borderColor: c.brand,
                paddingLeft: quote ? 14 : 0,
                backgroundColor: marked
                  ? c["background-selected"]
                  : "transparent",
              }}
            >
              <Text
                kind={heading ? "heading-lg" : "body-lg"}
                style={
                  heading
                    ? {}
                    : {
                        fontSize: db.size,
                        lineHeight: Math.round(db.size * db.line),
                      }
                }
              >
                {plain(d, i)}
              </Text>
            </Pressable>
          );
        })}
        <Button variant="quiet" onPress={home}>
          Back to library
        </Button>
      </ScrollView>
      <View
        style={{
          paddingHorizontal: 16,
          borderTopWidth: 1,
          borderColor: c.edge,
        }}
      >
        {focus ? (
          <Tool
            label="Leave focus"
            icon={Minimize}
            onPress={() => change("Read")}
          />
        ) : marking ? (
          <View style={between}>
            <Text>Tap a paragraph to mark or clear</Text>
            <Button variant="quiet" onPress={() => change("Read")}>
              Done
            </Button>
          </View>
        ) : mode === "Settings" ? (
          <>
            <View style={between}>
              <Text kind="heading-md">Reading settings</Text>
              <Button variant="quiet" onPress={() => change("Read")}>
                Done
              </Button>
            </View>
            <View style={between}>
              <Text>Text size</Text>
              <Tool
                icon={Minus}
                label="Smaller text"
                onPress={() => set({ ...db, size: Math.max(14, db.size - 1) })}
              />
              <Text>{db.size}px</Text>
              <Tool
                icon={Plus}
                label="Larger text"
                onPress={() => set({ ...db, size: Math.min(28, db.size + 1) })}
              />
            </View>
            <View style={between}>
              <Text>Line spacing</Text>
              <Button
                variant="quiet"
                onPress={() => set({ ...db, line: db.line > 1.6 ? 1.56 : 1.9 })}
              >
                {db.line > 1.6 ? "Wide" : "Regular"}
              </Button>
            </View>
          </>
        ) : (
          <View style={between}>
            <Button variant="quiet" onPress={() => change("Mark")}>
              Highlight
            </Button>
            <Text kind="caption">{percent}%</Text>
            <Button variant="quiet" onPress={() => change("Focus")}>
              Focus
            </Button>
          </View>
        )}
      </View>
    </View>
  );
}
