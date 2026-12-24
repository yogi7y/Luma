import {
  Users as FlowUsers,
  Files as FlowFiles,
  ListTodo as FlowListTodo,
  FolderPlus as FlowFolderPlus,
} from "lucide-react-native";
import { Workflow, workflows } from "./Workflows";
import React, { useState, useEffect } from "react";
import { Keyboard, View, Pressable, ScrollView } from "react-native";
import {
  Button,
  Stack,
  Field,
  Text,
  Status,
  List,
  Skeleton,
  useColors,
  corners,
} from "@luma/native";
import {
  Command,
  LockKeyhole,
  CloudOff,
  Loader,
  FolderOpen,
  ChevronLeft,
  Activity,
  ListChecks,
  FileText,
  SunMedium,
  Eye,
  EyeOff,
  Plus,
  Check,
} from "lucide-react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { activity, documents } from "./gallery-data";
export const patterns = {
  Authentication: LockKeyhole,
  Loading: Loader,
  Empty: FolderOpen,
  Error: CloudOff,
  "Command Palette": Command,
  "Team access": FlowUsers,
  "Shared documents": FlowFiles,
  "Project dashboard": FlowListTodo,
  "Create a project": FlowFolderPlus,
};
export function PatternScreen({
  name,
  back,
}: {
  name: string;
  back: () => void;
}) {
  const c = useColors();
  if (name in workflows) return <Workflow name={name} back={back} />;
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: 20,
        paddingBottom: 80,
        gap: 24,
        flexGrow: 1,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={back}
        style={{ width: 44, height: 44, justifyContent: "center" }}
      >
        <ChevronLeft color={c.brand} />
      </Pressable>
      {name === "Authentication" ? (
        <SignIn />
      ) : name === "Empty" ? (
        <Lists />
      ) : (
        <Updates files={name === "Loading"} />
      )}
    </ScrollView>
  );
}
function SignIn() {
  const c = useColors();
  const [phase, set] = useState<"form" | "pending" | "done">("form");
  const [email, address] = useState(""),
    [password, enter] = useState("");
  const [visible, reveal] = useState(false),
    [attempted, attempt] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  useEffect(() => {
    if (phase !== "pending") return;
    const timer = setTimeout(() => set("done"), 1100);
    return () => clearTimeout(timer);
  }, [phase]);
  function submit() {
    attempt(true);
    if (!valid || password.length < 8) return;
    Keyboard.dismiss();
    address("");
    enter("");
    reveal(false);
    attempt(false);
    set("pending");
  }
  return (
    <>
      <View
        style={{
          height: 164,
          ...corners(24),
          overflow: "hidden",
          backgroundColor: c["background-selected"],
        }}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 360 164"
          preserveAspectRatio="xMidYMax slice"
        >
          <Circle cx={234} cy={85} r={45} fill={c.paper} />
          <Path
            fill={c.mute}
            opacity={0.24}
            d="M0 105 Q60 57 155 101 T360 92V164H0Z"
          />
          <Path fill={c.brand} d="M0 144 Q110 148 221 105 T360 92V164H0Z" />
          {Array.from({ length: 8 }, (_, i) => (
            <Path
              key={i}
              d={`M-2 ${150 + i * 6} Q110 ${156 + i * 8} 221 ${112 + i * 9} T362 ${99 + i * 10}`}
              stroke={c.on}
              strokeOpacity={0.4}
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </Svg>
        <Stack
          style={{
            position: "absolute",
            top: 20,
            left: 20,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <SunMedium color={c.brand} />
          <Text kind="heading-md">Luma</Text>
        </Stack>
      </View>
      {phase === "done" ? (
        <Stack>
          <Text kind="heading-lg" accessibilityLiveRegion="polite">
            You’re signed in
          </Text>
          <Text>Your demo details were discarded.</Text>
          <Button onPress={() => set("form")}>Reset demo</Button>
        </Stack>
      ) : (
        <Stack gap={16}>
          <Text kind="display" accessibilityRole="header">
            Sign in
          </Text>
          <Field
            label="Email"
            value={email}
            onChange={address}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="off"
            editable={phase === "form"}
            error={
              attempted && !valid ? "Enter a valid email address." : undefined
            }
          />
          <Field
            label="Password"
            value={password}
            onChange={enter}
            secureTextEntry={!visible}
            autoComplete="off"
            autoCapitalize="none"
            editable={phase === "form"}
            error={
              attempted && password.length < 8
                ? "Use at least 8 characters."
                : undefined
            }
          />
          <Pressable
            accessibilityRole="button"
            disabled={phase === "pending"}
            onPress={() => reveal(!visible)}
            style={{
              minHeight: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            {visible ? (
              <EyeOff color={c.brand} size={18} />
            ) : (
              <Eye color={c.brand} size={18} />
            )}
            <Text>{visible ? "Hide password" : "Show password"}</Text>
          </Pressable>
          <Button loading={phase === "pending"} onPress={submit}>
            Sign in
          </Button>
          <Text kind="body-sm" style={{ color: c.mute }}>
            {phase === "pending"
              ? "Checking demo details…"
              : "Use sample details. This demo doesn’t send or save them."}
          </Text>
        </Stack>
      )}
    </>
  );
}
function Illustration({ offline = false }: { offline?: boolean }) {
  const c = useColors(),
    Symbol = offline ? Activity : ListChecks,
    Badge = offline ? CloudOff : Plus;
  return (
    <View style={{ width: 204, alignSelf: "center", marginVertical: 32 }}>
      <View
        style={{
          position: "absolute",
          inset: 0,
          ...corners(20),
          backgroundColor: c["background-selected"],
          transform: [{ rotate: "-9deg" }],
        }}
      />
      <Stack
        style={{
          ...corners(20),
          padding: 20,
          backgroundColor: c.soft,
          transform: [{ rotate: "4deg" }],
        }}
      >
        <Symbol size={24} color={c.brand} />
        {offline ? (
          <Svg height={72} width="100%" viewBox="0 0 160 70">
            <Path
              d="M6 45 Q24 15 45 33 T71 22 M102 42 Q123 52 154 14"
              fill="none"
              stroke={c.brand}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </Svg>
        ) : (
          ["Write the brief", "Review designs", "Share with team"].map(
            (task) => (
              <Stack
                key={task}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <Check color={c.brand} size={14} />
                <Text kind="body-sm">{task}</Text>
              </Stack>
            ),
          )
        )}
      </Stack>
      <View
        style={{
          position: "absolute",
          right: -12,
          bottom: -16,
          padding: 12,
          ...corners(),
          backgroundColor: c.brand,
        }}
      >
        <Badge color={c.on} />
      </View>
    </View>
  );
}
function Lists() {
  const [items, save] = useState<string[]>([]),
    [name, rename] = useState(""),
    [editing, edit] = useState(false);
  function close() {
    edit(false);
    rename("");
    Keyboard.dismiss();
  }
  return (
    <>
      <Text kind="heading-md">My lists</Text>
      {!editing && !items.length && <Illustration />}
      <Text kind="heading-lg" accessibilityRole="header">
        {editing ? "New list" : items.length ? "Your lists" : "No lists yet"}
      </Text>
      {editing ? (
        <Stack>
          <Field
            label="List name"
            value={name}
            maxLength={60}
            onChange={rename}
          />
          <Button
            disabled={!name.trim()}
            onPress={() => {
              save([...items, name.trim()]);
              close();
            }}
          >
            Save list
          </Button>
          <Button variant="quiet" onPress={close}>
            Cancel
          </Button>
        </Stack>
      ) : (
        <>
          {items.length ? (
            <List>
              {items.map((item, i) => (
                <Text key={i} style={{ paddingVertical: 16 }}>
                  {item}
                </Text>
              ))}
            </List>
          ) : (
            <Text>Keep related tasks together in one list.</Text>
          )}
          <Button onPress={() => edit(true)}>Create list</Button>
        </>
      )}
    </>
  );
}
function Updates({ files }: { files: boolean }) {
  const c = useColors();
  const [phase, set] = useState<"error" | "loading" | "ready">(
    files ? "loading" : "error",
  );
  useEffect(() => {
    if (phase !== "loading") return;
    const id = setTimeout(() => set("ready"), files ? 3000 : 1200);
    return () => clearTimeout(id);
  }, [phase, files]);
  const rows = files
    ? documents.map((title, i) => [
        title,
        ["PDF", "Document", "Spreadsheet"][i % 3],
      ])
    : activity;
  if (phase === "error")
    return (
      <>
        <Text kind="heading-md">Team activity</Text>
        <Illustration offline />
        <Text kind="heading-lg">Activity unavailable</Text>
        <Text>
          We couldn’t fetch the latest updates. Check your connection and try
          again.
        </Text>
        <Button onPress={() => set("loading")}>Try again</Button>
      </>
    );
  return (
    <>
      <Text kind="heading-lg" accessibilityRole="header">
        {files ? "Files" : "Activity"}
      </Text>
      {phase === "loading" ? (
        <Text accessibilityLiveRegion="polite">
          {files ? "Loading files…" : "Refreshing activity…"}
        </Text>
      ) : (
        <Status tone="success">
          {files ? "8 files loaded" : "Activity updated"}
        </Status>
      )}
      <List separatorInset={40}>
        {rows.map(([title, meta]) => (
          <Stack
            key={title}
            style={{
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <FileText color={c.brand} size={20} />
            <Stack gap={4} style={{ flex: 1 }}>
              {phase === "loading" ? (
                <Skeleton lines={2} />
              ) : (
                <>
                  <Text>{title}</Text>
                  <Text kind="caption" style={{ color: c.mute }}>
                    {meta}
                  </Text>
                </>
              )}
            </Stack>
          </Stack>
        ))}
      </List>
      <Button
        variant="secondary"
        disabled={phase === "loading"}
        onPress={() => set("loading")}
      >
        {files ? "Reload files" : "Refresh activity"}
      </Button>
    </>
  );
}
