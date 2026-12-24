import React, { useState } from "react";
import {
  Image,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Keyboard,
} from "react-native";
import {
  Button,
  Stack,
  Text,
  ScreenHeader,
  Tabs,
  useColors,
  corners,
  textStyle,
} from "@luma/native";
import { ChevronLeft, Eye, Trash2, Feather } from "lucide-react-native";
import { useWorkspace, row, Tool, Sheet } from "./Workspace";
import {
  posts,
  fresh,
  title,
  words,
  status,
  matches,
  covers,
  filters,
  type Post,
} from "./posts";
import { photos } from "./photos";
const between = { ...row, justifyContent: "space-between" } as const;
export function Editor({ back }: { back: () => void }) {
  const c = useColors(),
    [all, set] = useWorkspace("posts", posts),
    [mode, go] = useState("Posts"),
    [index, select] = useState(0),
    [filter, choose] = useState(filters[0]),
    [copy, hold] = useState<Post>(),
    [panel, show] = useState("");
  const p = copy ?? all[index],
    visible = all.filter((x) => matches(x, filter)),
    preview = mode === "Preview";
  function open(i: number) {
    select(i);
    hold(all[i]?.published ? { ...all[i] } : undefined);
    go("Edit");
  }
  function home() {
    Keyboard.dismiss();
    hold(undefined);
    show("");
    go("Posts");
  }
  function patch(changes: Partial<Post>) {
    const next = { ...p, ...changes, stamp: Date.now() };
    if (copy) hold(next);
    else set(all.map((item, i) => (i === index ? next : item)));
  }
  function publish(published: boolean) {
    set(all.map((item, i) => (i === index ? { ...p, published } : item)));
    choose(published ? filters[2] : filters[1]);
    home();
  }
  function image(cover: number, large = true) {
    return (
      <Image
        source={photos[cover]}
        accessibilityLabel={covers[cover]}
        resizeMode="cover"
        style={{
          width: large ? "100%" : 84,
          height: large ? 190 : 72,
          ...corners(large ? 18 : 12),
        }}
      />
    );
  }
  if (mode === "Posts")
    return (
      <Stack style={{ flex: 1, paddingHorizontal: 18, paddingTop: 8 }}>
        <ScreenHeader
          title="Fieldnotes"
          titleIcon={<Feather size={20} color={c.brand} />}
          actionWidth={104}
          leading={<Tool label="Back" icon={ChevronLeft} onPress={back} />}
          trailing={
            <Button
              onPress={() => {
                set([fresh(), ...all]);
                select(0);
                hold(undefined);
                choose(filters[0]);
                go("Edit");
              }}
            >
              New post
            </Button>
          }
        />
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 94 }}>
          <Text kind="heading-xl">Posts</Text>
          <Tabs options={filters} value={filter} onChange={choose} />
          {visible.map((item, i) => {
            const hero = i === 0 && item.cover !== null;
            return (
              <Pressable
                key={all.indexOf(item)}
                accessibilityRole="button"
                accessibilityLabel={title(item)}
                style={{
                  borderBottomWidth: 1,
                  borderColor: c.edge,
                  paddingBottom: 18,
                  gap: 12,
                }}
                onPress={() => open(all.indexOf(item))}
              >
                {hero && image(item.cover!)}
                <View style={between}>
                  <Stack gap={5} style={{ flex: 1 }}>
                    {!hero && <Text kind="heading-sm">{title(item)}</Text>}
                    <Text
                      kind="caption"
                      style={{ color: hero ? c.brand : c.mute }}
                    >
                      {status(item)} · {item.tags[0] || item.author}
                    </Text>
                    {hero && (
                      <>
                        <Text kind="heading-xl">{title(item)}</Text>
                        <Text style={{ color: c.mute }}>
                          {item.body.slice(0, 98)}
                          {item.body.length > 98 ? "…" : ""}
                        </Text>
                      </>
                    )}
                  </Stack>
                  {!hero && item.cover !== null && image(item.cover, false)}
                </View>
              </Pressable>
            );
          })}
          {!visible.length && <Text>No posts here yet.</Text>}
        </ScrollView>
      </Stack>
    );
  return (
    <Stack style={{ flex: 1, paddingTop: 8, paddingBottom: 72 }}>
      {preview ? (
        <ScreenHeader
          title="Preview"
          actionWidth={88}
          leading={
            <Button variant="quiet" onPress={() => go("Edit")}>
              Edit
            </Button>
          }
          trailing={<Text kind="caption">Local only</Text>}
        />
      ) : (
        <ScreenHeader
          title={copy ? "Editing copy" : "Draft saved"}
          actionWidth={84}
          leading={
            <Button variant="quiet" onPress={home}>
              {copy ? "Cancel" : "Posts"}
            </Button>
          }
          trailing={
            <Tool
              icon={Eye}
              label="Preview"
              onPress={() => {
                Keyboard.dismiss();
                go("Preview");
              }}
            />
          }
        />
      )}
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          gap: 16,
          paddingBottom: 40,
        }}
      >
        {preview ? (
          <>
            <Text kind="heading-xl">{title(p)}</Text>
            <Text style={{ color: c.mute }}>By {p.author}</Text>
            {p.cover !== null && image(p.cover)}
            {p.body.split(/\n+/).map((line, i) =>
              line.startsWith("## ") ? (
                <Text key={i} kind="heading-lg">
                  {line.slice(3)}
                </Text>
              ) : line.startsWith("> ") ? (
                <Text
                  key={i}
                  style={{
                    paddingLeft: 16,
                    borderLeftWidth: 3,
                    borderColor: c.brand,
                  }}
                >
                  {line.slice(2)}
                </Text>
              ) : (
                <Text kind="body-lg" key={i}>
                  {line}
                </Text>
              ),
            )}
          </>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                p.cover === null ? "Add cover" : "Change cover"
              }
              style={{ gap: 8, minHeight: 44, justifyContent: "center" }}
              onPress={() => {
                Keyboard.dismiss();
                show("Cover image");
              }}
            >
              {p.cover !== null && image(p.cover)}
              <Text kind="label-md" style={{ color: c.brand }}>
                {p.cover === null ? "Add cover" : "Change cover"}
              </Text>
            </Pressable>
            <TextInput
              accessibilityLabel="Post title"
              placeholder="Post title"
              placeholderTextColor={c.mute}
              value={p.title}
              onChangeText={(title) => patch({ title })}
              style={{ ...textStyle("heading-xl"), color: c.ink }}
              multiline
              scrollEnabled={false}
            />
            <TextInput
              accessibilityLabel="Post body"
              placeholder="Start writing…"
              placeholderTextColor={c.mute}
              value={p.body}
              onChangeText={(body) => patch({ body })}
              multiline
              scrollEnabled={false}
              textAlignVertical="top"
              style={{ ...textStyle("body-lg"), color: c.ink, minHeight: 320 }}
            />
          </>
        )}
      </ScrollView>
      <View style={{ ...between, paddingHorizontal: 16 }}>
        {preview ? (
          <>
            {p.published ? (
              <Button variant="quiet" onPress={() => publish(false)}>
                Unpublish
              </Button>
            ) : (
              <Text>Fieldnotes</Text>
            )}
            {p.title.trim() && p.body.trim() ? (
              <Button onPress={() => publish(true)}>
                {p.published ? "Update post" : "Publish post"}
              </Button>
            ) : (
              <Text kind="caption">Add a title and body to publish</Text>
            )}
          </>
        ) : (
          <>
            <Tool
              label="Delete post"
              icon={Trash2}
              onPress={() => show("Delete this post?")}
            />
            <Text kind="caption">{words(p)} words</Text>
            <Button
              onPress={() => {
                Keyboard.dismiss();
                go("Preview");
              }}
            >
              {p.published ? "Manage" : "Publish"}
            </Button>
          </>
        )}
      </View>
      <Sheet title={panel} close={() => show("")}>
        {panel === "Cover image" ? (
          <Stack>
            <View style={row}>
              {covers.map((name, i) => (
                <Pressable
                  accessibilityRole="button"
                  key={name}
                  accessibilityLabel={name}
                  style={{ width: "48%" }}
                  onPress={() => {
                    patch({ cover: i });
                    show("");
                  }}
                >
                  <Image
                    source={photos[i]}
                    style={{ width: "100%", height: 108, ...corners(14) }}
                  />
                </Pressable>
              ))}
            </View>
            {p.cover !== null && (
              <Button
                variant="secondary"
                onPress={() => {
                  patch({ cover: null });
                  show("");
                }}
              >
                Remove
              </Button>
            )}
          </Stack>
        ) : (
          <Stack>
            <Button
              variant="destructive"
              onPress={() => {
                set(all.filter((_, i) => i !== index));
                home();
              }}
            >
              Delete permanently
            </Button>
            <Button variant="quiet" onPress={() => show("")}>
              Cancel
            </Button>
          </Stack>
        )}
      </Sheet>
    </Stack>
  );
}
