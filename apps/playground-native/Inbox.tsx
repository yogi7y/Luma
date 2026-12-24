import React, { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  View,
  Pressable,
  KeyboardAvoidingView,
  TextInput,
} from "react-native";
import {
  Avatar,
  Button,
  Field,
  ScreenHeader,
  Stack,
  Tabs,
  Text,
  corners,
  textStyle,
  useColors,
} from "@luma/native";
import {
  Inbox as Mail,
  Clock,
  CheckCircle,
  ArrowUp,
  ChevronLeft,
  Ellipsis,
  Flag,
} from "lucide-react-native";
import { Sheet, Tool, row, useWorkspace } from "./Workspace";
import {
  seedInbox,
  folders,
  queues,
  orders,
  filterMail,
  age,
  stamp,
  snippet,
  members,
  teams,
  draft,
  send,
  wake,
  log,
  type Ticket,
} from "./mail";
export function Inbox({ back }: { back: () => void }) {
  const c = useColors(),
    [all, set] = useWorkspace("inbox", seedInbox),
    [folder, tab] = useState(folders[0]),
    [scope, choose] = useState("All"),
    [order, sort] = useState(0),
    [q, search] = useState(""),
    [id, open] = useState(0),
    [mode, reply] = useState(0),
    [sheet, show] = useState(""),
    scroll = useRef<React.ElementRef<typeof ScrollView>>(null),
    input = useRef<React.ElementRef<typeof TextInput>>(null);
  useEffect(() => {
    const expire = () => {
      const next = wake(all);
      if (next.some((x, i) => x !== all[i])) set(next);
    };
    expire();
    const timer = setInterval(expire, 30000);
    return () => clearInterval(timer);
  }, [all]);
  const status = folders.indexOf(folder),
    x = all.find((x) => x.id === id),
    between = { ...row, justifyContent: "space-between" } as const,
    rule = { borderBottomWidth: 1, borderColor: c.edge },
    list = filterMail(all, status, scope, q, order);
  function save(t: Ticket) {
    set(all.map((item) => (item.id === t.id ? t : item)));
  }
  function close() {
    show("");
  }
  if (!x)
    return (
      <View style={{ flex: 1, paddingBottom: 68 }}>
        <View style={{ paddingHorizontal: 16, gap: 10 }}>
          <ScreenHeader
            title={folder}
            actionWidth={100}
            leading={<Tool label="Back" icon={ChevronLeft} onPress={back} />}
            trailing={
              <Button
                variant="quiet"
                onPress={() => show("Sort conversations")}
              >
                {orders[order].split(" ")[0]}
              </Button>
            }
          />
          <Field
            label="Search"
            value={q}
            onChange={search}
            placeholder="Search people, companies or messages"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 4 }}
          >
            {queues.slice(0, 4).map((v) => (
              <Button
                key={v}
                variant={v === scope ? "secondary" : "quiet"}
                onPress={() => choose(v)}
              >
                {v + " " + filterMail(all, status, v, q, order).length}
              </Button>
            ))}
          </ScrollView>
        </View>
        <ScrollView
          key={folder + scope + order + q}
          contentContainerStyle={{ paddingHorizontal: 18 }}
        >
          {list.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={t.name}
              onPress={() => {
                open(t.id);
                save({ ...t, unread: false });
                reply(0);
              }}
              style={{
                ...row,
                ...rule,
                paddingVertical: 16,
                alignItems: "flex-start",
              }}
            >
              <Avatar name={t.name} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={between}>
                  <View style={{ ...row, gap: 6 }}>
                    {t.unread && (
                      <View
                        accessibilityLabel="Unread"
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: c.brand,
                        }}
                      />
                    )}
                    <Text kind="label-lg">{t.name}</Text>
                  </View>
                  <View style={{ ...row, gap: 4 }}>
                    {t.priority && (
                      <Flag size={14} color={c.warn} fill={c.warn} />
                    )}
                    <Text kind="caption">{age(t.time)}</Text>
                  </View>
                </View>
                <Text
                  kind="body-sm"
                  numberOfLines={2}
                  style={{ color: t.unread ? c.ink : c.mute }}
                >
                  {snippet(t)}
                </Text>
                <Text kind="caption" style={{ color: c.mute }}>
                  {t.company} · {teams[t.team]} · {members[t.owner]}
                </Text>
              </View>
            </Pressable>
          ))}
          {!list.length && (
            <Button
              variant="quiet"
              onPress={() => {
                search("");
                choose("All");
                tab(folders[0]);
              }}
            >
              Clear filters
            </Button>
          )}
        </ScrollView>
        <Tabs
          options={folders}
          value={folder}
          onChange={(v) => {
            tab(v);
            choose("All");
            search("");
          }}
          renderIcon={(v, color) => {
            const Icon = [Mail, Clock, CheckCircle][folders.indexOf(v)];
            return <Icon color={color} size={22} />;
          }}
        />
        <Sheet title={sheet} close={close}>
          <Stack>
            {orders.map((v, i) => (
              <Button
                key={v}
                variant={order === i ? "secondary" : "quiet"}
                onPress={() => {
                  sort(i);
                  close();
                }}
              >
                {v}
              </Button>
            ))}
          </Stack>
        </Sheet>
      </View>
    );
  const home = () => {
    close();
    open(0);
  };
  function statusChange(status: number, delay = 0) {
    save(
      log(
        { ...x!, status, until: delay ? Date.now() + delay * 60000 : 0 },
        ["Returned to inbox", "Snoozed", "Resolved"][status],
      ),
    );
    close();
  }
  function submit() {
    save(send(x!, mode));
    input.current?.focus();
  }
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, paddingBottom: 68 }}
    >
      <View style={{ ...rule, paddingHorizontal: 10 }}>
        <ScreenHeader
          title={x.name}
          actionWidth={92}
          leading={
            <View style={row}>
              <Tool label="Back" icon={ChevronLeft} onPress={home} />
              <Avatar name={x.name} size="small" />
            </View>
          }
          trailing={
            <View style={{ ...row, gap: 0 }}>
              <Tool
                label={x.priority ? "Remove priority" : "Mark priority"}
                icon={Flag}
                selected={x.priority}
                onPress={() => save({ ...x, priority: !x.priority })}
              />
              <Tool
                label="Conversation details"
                icon={Ellipsis}
                onPress={() => show("Conversation #" + id)}
              />
            </View>
          }
        />
        <Text kind="caption" style={{ textAlign: "center" }}>
          {x.company} · {teams[x.team]}
        </Text>
        <View style={{ ...between, gap: 2, paddingVertical: 8 }}>
          <Button variant="quiet" onPress={() => show("Assign conversation")}>
            {x.owner === 0 ? "Me" : members[x.owner].split(" ")[0]}
          </Button>
          {x.status !== 2 && (
            <Button
              variant="quiet"
              onPress={() => (x.status ? statusChange(0) : show("Snooze for"))}
            >
              {x.status ? "Unsnooze" : "Snooze"}
            </Button>
          )}
          <Button onPress={() => statusChange(x.status === 2 ? 0 : 2)}>
            {x.status === 2 ? "Reopen" : "Resolve"}
          </Button>
        </View>
      </View>
      <ScrollView
        ref={scroll}
        onContentSizeChange={() =>
          scroll.current?.scrollToEnd({ animated: false })
        }
        contentContainerStyle={{ gap: 16, padding: 18 }}
      >
        {x.messages.map(([k, text, time], i) =>
          k === 3 ? (
            <Text
              key={i}
              kind="caption"
              style={{ textAlign: "center", color: c.mute }}
            >
              {text} · {stamp(time)}
            </Text>
          ) : (
            <View
              key={i}
              style={{
                alignSelf:
                  k === 1 ? "flex-end" : k === 2 ? "stretch" : "flex-start",
                maxWidth: k === 2 ? "100%" : "86%",
                ...corners(18),
                padding: 14,
                gap: 6,
                backgroundColor: k === 1 ? c["background-selected"] : c.desk,
              }}
            >
              <Text>{text}</Text>
              <Text kind="caption" style={{ color: c.mute }}>
                {k === 2
                  ? "Internal note · You"
                  : k
                    ? "You"
                    : x.name.split(" ")[0]}{" "}
                · {stamp(time)}
              </Text>
            </View>
          ),
        )}
        {x.status === 1 && (
          <Text>Snoozed until {new Date(x.until).toLocaleString()}</Text>
        )}
      </ScrollView>
      <View
        style={{
          marginHorizontal: 12,
          padding: 12,
          ...corners(18),
          borderWidth: 1,
          borderColor: c.line,
          gap: 8,
        }}
      >
        <View style={between}>
          <Tabs
            options={["Reply", "Note"]}
            value={mode ? "Note" : "Reply"}
            onChange={(v) => {
              reply(+(v === "Note"));
              input.current?.focus();
            }}
          />
          <Text kind="caption">
            {mode ? "Team only" : x.status ? "Reply reopens" : "Simulated"}
          </Text>
        </View>
        <View style={row}>
          <TextInput
            ref={input}
            accessibilityLabel="Message"
            value={x.draft[mode]}
            placeholder={
              mode
                ? "Leave an internal note"
                : "Reply to " + x.name.split(" ")[0] + "…"
            }
            placeholderTextColor={c.mute}
            onChangeText={(v) => save(draft(x, mode, v))}
            multiline
            style={{
              ...textStyle("body-md"),
              color: c.ink,
              flex: 1,
              maxHeight: 120,
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mode ? "Add note" : "Send reply"}
            disabled={!x.draft[mode].trim()}
            onPress={submit}
            style={{
              backgroundColor: c.brand,
              opacity: x.draft[mode].trim() ? 1 : 0.45,
              padding: 11,
              ...corners(16),
            }}
          >
            <ArrowUp size={22} color={c.on} />
          </Pressable>
        </View>
      </View>
      <Sheet title={sheet} close={close}>
        <Stack>
          {sheet === "Assign conversation" ? (
            members.map((m, i) => (
              <Button
                key={m}
                variant={x.owner === i ? "secondary" : "quiet"}
                onPress={() => {
                  save(
                    log({ ...x, owner: i }, i === 4 ? m : "Assigned to " + m),
                  );
                  close();
                }}
              >
                {m}
              </Button>
            ))
          ) : sheet === "Snooze for" ? (
            [30, 60, 240, 1440].map((v, i) => (
              <Button
                key={v}
                variant="quiet"
                onPress={() => statusChange(1, v)}
              >
                {["30 minutes", "1 hour", "4 hours", "24 hours"][i]}
              </Button>
            ))
          ) : (
            <>
              <Text kind="heading-md">{x.name}</Text>
              <Text>{x.email}</Text>
              <Text>
                {x.company} · {x.plan} plan
              </Text>
              <Text>
                {x.city} · {x.channel ? "Email" : "Chat"}
              </Text>
              <Text>{x.tags.join(" · ")}</Text>
              <Button
                onPress={() => {
                  save({ ...x, unread: true });
                  home();
                }}
              >
                Mark as unread
              </Button>
            </>
          )}
        </Stack>
      </Sheet>
    </KeyboardAvoidingView>
  );
}
