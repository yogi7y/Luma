import { useLayoutEffect, useRef } from "react";
import {
  Avatar,
  Pagination,
  Button,
  Checkbox,
  Select,
  Field,
  Dialog,
  Stack,
  RadioGroup,
  Switch,
  TextArea,
  Tabs,
  Table,
  Skeleton,
} from "@luma/web";
import { FileText, Plus } from "lucide-react";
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
} from "../../playground-native/workflowModel";
import { useKeys } from "./useWorkspace";
import "./Workflows.css";
export function Team() {
  const t = useTeam();
  useKeys((k) => {
    if (k === "/") {
      document.getElementById("memberSearch")?.focus();
      return true;
    }
    if (k === "i") {
      t.show(true);
      return true;
    }
  });
  return (
    <div className="workDemo">
      <div className="workBar">
        <h1>Workspace members</h1>
        <Button onPress={() => t.show(true)}>
          <Plus size={18} />
          Invite member
        </Button>
      </div>
      <div className="workBar">
        <Field
          id="memberSearch"
          label="Find a member"
          type="search"
          value={t.q}
          onChange={(e) => t.search(e.target.value)}
        />
        <span>{t.count}</span>
      </div>
      {t.message && <p role="status">{t.message}</p>}
      {t.rows.map((m) => (
        <div className="memberRow" key={m.name}>
          <Avatar name={m.name} />
          <div>
            {m.name}
            <small>{m.status}</small>
          </div>
          <Select
            label={"Role for " + m.name}
            value={m.role}
            options={roles}
            onChange={(v) => t.change(m.name, v)}
          />
        </div>
      ))}
      {!t.rows.length && (
        <Button variant="quiet" onPress={() => t.search("")}>
          No matching members · Clear search
        </Button>
      )}
      {t.invite && (
        <Dialog title="Invite member" onClose={() => t.show(false)}>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              t.submit();
            }}
          >
            <Stack>
              <p>Local preview only. No email will be sent.</p>
              <Field
                label="Email address"
                type="email"
                value={t.email}
                error={t.error}
                maxLength={80}
                onChange={(e) => t.enter(e.target.value)}
              />
              <Select
                label="Role"
                options={roles}
                value={t.role}
                onChange={t.choose}
              />
              <Button type="submit">Invite</Button>
            </Stack>
          </form>
        </Dialog>
      )}
    </div>
  );
}
export function Board() {
  const b = useBoard(),
    d = b.draft;
  useKeys((k) => {
    if (k === "/") {
      document.getElementById("issueSearch")?.focus();
      return true;
    }
    if (k === "n") {
      b.start();
      return true;
    }
  });
  return (
    <div className="workDemo wide">
      <div className="workBar">
        <h1>Product launch</h1>
        <span>{b.count}</span>
        <Button variant="secondary" onPress={() => b.sort(!b.ordered)}>
          {b.ordered ? "Original order" : "Sort by priority"}
        </Button>
        <Button onPress={b.start}>
          <Plus size={18} />
          New issue
        </Button>
      </div>
      <div className="workBar">
        <Tabs options={statuses} value={b.tab} onChange={b.go} />
        <Field
          label="Search issues"
          id="issueSearch"
          type="search"
          value={b.q}
          onChange={(e) => b.search(e.target.value)}
        />
      </div>
      {!!b.ids.length && (
        <div className="workBar">
          <span>{b.ids.length} selected</span>
          <Button onPress={b.complete}>Mark done</Button>
          <Button variant="quiet" onPress={b.clear}>
            Clear
          </Button>
        </div>
      )}
      {b.message && <p role="status">{b.message}</p>}
      <Table aria-label="Product launch issues">
        <thead>
          <tr>
            <th scope="col">
              <Checkbox {...b.selectAll} />
            </th>
            {["Issue", "Status", "Owner", "Priority"].map((v) => (
              <th scope="col" key={v}>
                {v}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((x) => (
            <tr key={x.id}>
              <td>
                <Checkbox
                  label={"P-" + x.id}
                  checked={b.ids.includes(x.id)}
                  onChange={() => b.toggle(x.id)}
                />
              </td>
              <td>
                <Button variant="quiet" onPress={() => b.edit(x)}>
                  {x.name}
                </Button>
              </td>
              <td>{states[x.state]}</td>
              <td>{owners[x.owner]}</td>
              <td>{priorities[x.priority]}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      {!b.rows.length && <Button onPress={b.reset}>Clear filters</Button>}
      {d && (
        <Dialog
          title={d.id ? "Edit issue" : "New issue"}
          onClose={() => b.edit(undefined)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              b.save();
            }}
          >
            <Stack>
              <Field
                label="Issue title"
                value={d.name}
                onChange={(e) => b.edit({ ...d, name: e.target.value })}
              />
              {(["state", "owner", "priority"] as const).map((k, i) => {
                const a = [states, owners, priorities][i];
                return (
                  <Select
                    key={k}
                    label={["Status", "Owner", "Priority"][i]}
                    options={a}
                    value={a[d[k]]}
                    onChange={(v) => b.edit({ ...d, [k]: a.indexOf(v) })}
                  />
                );
              })}
              <Button disabled={!d.name.trim()} type="submit">
                {d.id ? "Save changes" : "Create issue"}
              </Button>
            </Stack>
          </form>
        </Dialog>
      )}
    </div>
  );
}
export function Project() {
  const form = useRef<HTMLFormElement>(null);
  const p = useProject(),
    d = p.draft;
  useLayoutEffect(() => {
    form.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [p.step]);
  useLayoutEffect(() => {
    if (p.error)
      form.current
        ?.querySelector<HTMLElement>(
          p.step === 2 ? 'button[type="submit"]' : "input",
        )
        ?.focus();
  }, [p.error, p.step]);
  return (
    <form
      ref={form}
      aria-busy={p.busy}
      className="workDemo flow"
      onSubmit={(e) => {
        e.preventDefault();
        p.advance();
      }}
    >
      <Stack gap={22}>
        <div className="workBar">
          {steps.map((v, i) => (
            <small key={v} aria-current={p.step === i ? "step" : undefined}>
              {i + 1} {v}
            </small>
          ))}
          <Button variant="quiet" disabled={p.busy} onPress={p.reset}>
            Start over
          </Button>
        </div>
        <h1 tabIndex={-1}>
          {
            [
              "New project",
              "Who can join?",
              "Review project",
              "Project created",
            ][p.step]
          }
        </h1>
        {p.step === 0 ? (
          <>
            <Field
              label="Project name"
              maxLength={72}
              value={d.name}
              placeholder="Website refresh"
              onChange={(e) => p.patch({ name: e.target.value })}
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
              options={access}
              value={d.scope}
              onChange={(scope) => p.patch({ scope })}
            />
            <Switch
              label="Notify me when someone joins"
              checked={d.notify}
              onChange={(notify) => p.patch({ notify })}
            />
          </>
        ) : (
          <>
            <h2>{d.name}</h2>
            {d.desc && <p>{d.desc}</p>}
            <p>{d.scope}</p>
            <small>Join notifications {d.notify ? "on" : "off"}</small>
            {p.step === 2 ? (
              <Switch
                label="Simulate a failed save"
                checked={d.fail}
                disabled={p.busy}
                onChange={(fail) => p.patch({ fail })}
              />
            ) : (
              <p>Local preview only. No notifications were sent.</p>
            )}
          </>
        )}
        {p.error && <p role="alert">{p.error}</p>}
        <div className="workBar">
          {p.step > 0 && p.step < 3 && (
            <Button variant="secondary" disabled={p.busy} onPress={p.back}>
              Back
            </Button>
          )}
          <Button disabled={p.busy} type="submit">
            {p.label}
          </Button>
        </div>
      </Stack>
    </form>
  );
}
export function Documents() {
  const d = useDocuments();
  return (
    <div className="workDemo">
      <Stack gap={24}>
        <h1>Shared documents</h1>
        <Tabs options={stages} value={d.stage} onChange={d.show} />
        {d.stage === "Loading" ? (
          <>
            <p>Loading documents…</p>
            <Skeleton lines={8} />
          </>
        ) : d.stage === "Ready" ? (
          <>
            <p>Shared with the project team</p>
            <Tabs options={d.filters} value={d.filter} onChange={d.change} />
            {d.files.map((name) => (
              <Button key={name} variant="quiet" onPress={() => d.select(name)}>
                <FileText size={18} />
                {name}
              </Button>
            ))}
            <Pagination page={d.page} pages={d.pages} onChange={d.go} />
          </>
        ) : (
          <>
            <h2>
              {d.stage === "Empty"
                ? "No shared documents"
                : "Couldn’t load documents"}
            </h2>
            <p>
              {d.stage === "Empty"
                ? "Share a document to give your team access."
                : "Your local edits are safe."}
            </p>
            <Button onPress={() => d.show("Loading")}>
              {d.stage === "Empty" ? "Share sample" : "Try again"}
            </Button>
          </>
        )}
      </Stack>
      {d.selected && (
        <Dialog title={d.selected} onClose={() => d.select("")}>
          <p>Shared with the project team · Read only</p>
        </Dialog>
      )}
    </div>
  );
}
