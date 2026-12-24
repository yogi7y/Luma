import React from "react";
import { View, ScrollView, Pressable } from "react-native";
import {
  Avatar,
  Pagination,
  Button,
  Checkbox,
  Dropdown,
  Field,
  ScreenHeader,
  Skeleton,
  Stack,
  Switch,
  RadioGroup,
  Tabs,
  Text,
  TextArea,
  useColors,
} from "@luma/native";
import { ChevronLeft } from "lucide-react-native";
import { Tool, Sheet, row } from "./Workspace";
import {
  useTeam,
  roles,
  useBoard,
  owners,
  states,
  statuses,
  priorities,
  useProject,
  access,
  steps,
  useDocuments,
  stages,
} from "./workflowModel";
const between = { ...row, justifyContent: "space-between" } as const;
function Team() {
  const t = useTeam(),
    c = useColors();
  return (
    <Stack>
      <Text kind="heading-lg">Workspace members</Text>
      <Field label="Find a member" value={t.q} onChange={t.search} />
      <View style={between}>
        <Text>{t.count}</Text>
        <Button onPress={() => t.show(true)}>Invite member</Button>
      </View>
      {!!t.message && <Text accessibilityLiveRegion="polite">{t.message}</Text>}
      {t.rows.map((m) => (
        <View
          key={m.name}
          style={{
            ...row,
            borderBottomWidth: 1,
            borderColor: c.edge,
            paddingBottom: 14,
          }}
        >
          <Avatar name={m.name} />
          <View style={{ flex: 1, minWidth: 110 }}>
            <Text kind="label-md">{m.name}</Text>
            <Text kind="caption">{m.status}</Text>
          </View>
          <View style={{ minWidth: 120 }}>
            <Dropdown
              label="Role"
              value={m.role}
              options={roles}
              clearable={false}
              onChange={(v) => v && t.change(m.name, v)}
            />
          </View>
        </View>
      ))}
      {!t.rows.length && (
        <Button variant="quiet" onPress={() => t.search("")}>
          No matching members · Clear search
        </Button>
      )}
      <Sheet
        title={t.invite ? "Invite member" : ""}
        close={() => t.show(false)}
      >
        <Stack>
          <Text>Local preview only. No email will be sent.</Text>
          <Field
            label="Email address"
            value={t.email}
            onChange={t.enter}
            error={t.error}
            maxLength={80}
          />
          <Dropdown
            label="Role"
            options={roles}
            value={t.role}
            clearable={false}
            onChange={(v) => v && t.choose(v)}
          />
          <Button onPress={t.submit}>Invite</Button>
        </Stack>
      </Sheet>
    </Stack>
  );
}
function Board() {
  const b = useBoard(),
    d = b.draft,
    c = useColors();
  return (
    <Stack>
      <View style={between}>
        <Text kind="heading-lg">Product launch</Text>
        <Text>{b.count}</Text>
      </View>
      <Button onPress={b.start}>New issue</Button>
      <Tabs options={statuses} value={b.tab} onChange={b.go} />
      <Field label="Search issues" value={b.q} onChange={b.search} />
      <Button variant="quiet" onPress={() => b.sort(!b.ordered)}>
        {b.ordered ? "Original order" : "Sort by priority"}
      </Button>
      <Checkbox {...b.selectAll} />
      {!!b.ids.length && (
        <View style={row}>
          <Text>{b.ids.length} selected</Text>
          <Button onPress={b.complete}>Mark done</Button>
          <Button variant="quiet" onPress={b.clear}>
            Clear
          </Button>
        </View>
      )}
      {!!b.message && <Text accessibilityLiveRegion="polite">{b.message}</Text>}
      {b.rows.map((x) => (
        <View
          key={x.id}
          style={{
            ...row,
            paddingBottom: 14,
            borderBottomWidth: 1,
            borderColor: c.edge,
          }}
        >
          <Checkbox
            label={"P-" + x.id}
            checked={b.ids.includes(x.id)}
            onChange={() => b.toggle(x.id)}
          />
          <Pressable
            style={{ flex: 1, gap: 5 }}
            accessibilityRole="button"
            accessibilityLabel={x.name}
            onPress={() => b.edit(x)}
          >
            <Text kind="label-lg">{x.name}</Text>
            <Text kind="caption">
              {states[x.state]} · {owners[x.owner]} · {priorities[x.priority]}
            </Text>
          </Pressable>
        </View>
      ))}
      {!b.rows.length && <Button onPress={b.reset}>Clear filters</Button>}
      <Sheet
        title={d ? (d.id ? "Edit issue" : "New issue") : ""}
        close={() => b.edit(undefined)}
      >
        {d && (
          <Stack>
            <Field
              label="Issue title"
              value={d.name}
              onChange={(name) => b.edit({ ...d, name })}
            />
            {(["state", "owner", "priority"] as const).map((k, i) => {
              const a = [states, owners, priorities][i];
              return (
                <Dropdown
                  key={k}
                  label={["Status", "Owner", "Priority"][i]}
                  options={a}
                  value={a[d[k]]}
                  clearable={false}
                  onChange={(v) => v && b.edit({ ...d, [k]: a.indexOf(v) })}
                />
              );
            })}
            <Button disabled={!d.name.trim()} onPress={b.save}>
              {d.id ? "Save changes" : "Create issue"}
            </Button>
          </Stack>
        )}
      </Sheet>
    </Stack>
  );
}
function Project() {
  const p = useProject(),
    d = p.draft,
    c = useColors();
  return (
    <Stack>
      <View style={between}>
        <Text>
          Step {p.step + 1} of 4 · {steps[p.step]}
        </Text>
        <Button variant="quiet" disabled={p.busy} onPress={p.reset}>
          Start over
        </Button>
      </View>
      <View style={{ height: 5, backgroundColor: c.edge }}>
        <View
          style={{
            height: 5,
            backgroundColor: c.brand,
            width: `${25 * (p.step + 1)}%`,
          }}
        />
      </View>
      <Text kind="heading-lg">
        {
          ["New project", "Who can join?", "Review project", "Project created"][
            p.step
          ]
        }
      </Text>
      {p.step === 0 ? (
        <>
          <Field
            label="Project name"
            maxLength={72}
            value={d.name}
            onChange={(name) => p.patch({ name })}
          />
          <TextArea
            label="Description (optional)"
            maxLength={450}
            value={d.desc}
            onChange={(desc) => p.patch({ desc })}
          />
        </>
      ) : p.step === 1 ? (
        <>
          <RadioGroup
            label="Access"
            value={d.scope}
            options={access}
            onChange={(scope) => p.patch({ scope })}
          />
          <Switch
            label="Notify me when someone joins"
            value={d.notify}
            onChange={(notify) => p.patch({ notify })}
          />
        </>
      ) : (
        <>
          <Text kind="heading-md">{d.name}</Text>
          {!!d.desc && <Text>{d.desc}</Text>}
          <Text>{d.scope}</Text>
          <Text>Join notifications {d.notify ? "on" : "off"}</Text>
          {p.step === 2 ? (
            <Switch
              label="Simulate a failed save"
              disabled={p.busy}
              value={d.fail}
              onChange={(fail) => p.patch({ fail })}
            />
          ) : (
            <Text>Local preview only. No notifications were sent.</Text>
          )}
        </>
      )}
      {!!p.error && (
        <Text accessibilityRole="alert" style={{ color: c.danger }}>
          {p.error}
        </Text>
      )}
      <Button disabled={p.busy} onPress={p.advance}>
        {p.label}
      </Button>
      {p.step > 0 && p.step < 3 && (
        <Button variant="quiet" disabled={p.busy} onPress={p.back}>
          Previous step
        </Button>
      )}
    </Stack>
  );
}
function Documents() {
  const d = useDocuments();
  return (
    <Stack>
      <Tabs options={stages} value={d.stage} onChange={d.show} />
      {d.stage === "Loading" ? (
        <>
          <Text>Loading documents…</Text>
          <Skeleton lines={8} />
        </>
      ) : d.stage === "Ready" ? (
        <>
          <Text>Shared with the project team</Text>
          <Tabs options={d.filters} value={d.filter} onChange={d.change} />
          {d.files.map((name) => (
            <Button key={name} variant="quiet" onPress={() => d.select(name)}>
              {name}
            </Button>
          ))}
          <Pagination page={d.page} pages={d.pages} onChange={d.go} />
        </>
      ) : (
        <>
          <Text kind="heading-md">
            {d.stage === "Empty"
              ? "No shared documents"
              : "Couldn’t load documents"}
          </Text>
          <Text>
            {d.stage === "Empty"
              ? "Share a document to give your team access."
              : "Your local edits are safe."}
          </Text>
          <Button onPress={() => d.show("Loading")}>
            {d.stage === "Empty" ? "Share sample" : "Try again"}
          </Button>
        </>
      )}
      <Sheet title={d.selected} close={() => d.select("")}>
        <Text>Shared with the project team · Read only</Text>
      </Sheet>
    </Stack>
  );
}
export const workflows: Record<string, () => React.ReactElement> = {
  "Team access": Team,
  "Shared documents": Documents,
  "Project dashboard": Board,
  "Create a project": Project,
};
export function Workflow({ name, back }: { name: string; back: () => void }) {
  const Demo = workflows[name];
  return (
    <View style={{ flex: 1, paddingHorizontal: 18 }}>
      <ScreenHeader
        title={name}
        leading={<Tool label="Back" icon={ChevronLeft} onPress={back} />}
      />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 92 }}
      >
        <Demo />
      </ScrollView>
    </View>
  );
}
