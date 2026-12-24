import { useRef, useState } from "react";
import {
  Avatar,
  Button,
  CurrencyField,
  Dialog,
  Field,
  Select,
  Stack,
  TrendChart,
} from "@luma/web";
import {
  Orbit,
  House,
  ArrowLeftRight,
  CreditCard,
  ListChecks,
  Send,
  Wallet,
  Banknote,
  Landmark,
  CircleDollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Repeat2,
  Download,
  Search,
  ChevronDown,
  Menu,
  Lock,
  LockOpen,
} from "lucide-react";
import {
  initial,
  accounts,
  numbers,
  cash,
  holders,
  cards,
  ranges,
  moves,
  date,
  period,
  balance,
  trend,
  matches,
  payment,
  record,
  save,
  lock,
  type Entry,
  type Payment,
} from "../../playground-native/ledger";
import { useKeys, useWorkspace } from "./useWorkspace";
import "./Finance.css";
const routes = ["Home", "Transactions", "Payments", "Requests", "Cards"],
  icons = [House, ArrowLeftRight, Send, ListChecks, CreditCard],
  symbols = [Wallet, Banknote, Landmark, CircleDollarSign],
  ops = [ArrowUpRight, ArrowDownLeft, Repeat2, Download];
export function Finance() {
  const [s, set] = useWorkspace("finance", initial),
    [page, route] = useState("Home"),
    [account, choose] = useState(-1),
    [range, span] = useState(30),
    [cursor, seek] = useState(30),
    [kind, filter] = useState("All types"),
    [q, search] = useState(""),
    [modal, show] = useState(""),
    [detail, inspect] = useState<Entry>(),
    [draft, edit] = useState<Payment>(),
    [error, report] = useState("");
  const field = useRef<HTMLInputElement>(null),
    view = useRef<HTMLDivElement>(null);
  const home = page === "Home",
    overview = home || page === "Account",
    items = s.rows.filter(
      (r) => page !== "Payments" || (r.cents < 0 && r.kind !== "Transfer"),
    ),
    list = items
      .filter(
        (r) =>
          matches(r, account, q) && (kind === "All types" || r.kind === kind),
      )
      .slice(0, home ? 7 : undefined);
  const flow = s.rows.filter(
    (r) =>
      r.age < range &&
      (account < 0 ? r.kind !== "Transfer" : r.account === account),
  );
  function close() {
    show("");
    inspect(undefined);
    edit(undefined);
    report("");
  }
  function go(name: string, i = -1) {
    close();
    route(name);
    choose(i);
    filter("All types");
    search("");
    view.current!.scrollTop = 0;
  }
  useKeys((k) => {
    if (k === "/" || k === "mod+k") {
      field.current?.focus();
      return true;
    }
  });
  const nav = (
    <>
      {[...routes, ...accounts].map((n, i) => {
        const a = i - routes.length,
          Icon = a < 0 ? icons[i] : symbols[a],
          active = a < 0 ? n === page : page === "Account" && account === a;
        return (
          <Stack gap={6} key={n}>
            {a === 0 && <small>Accounts</small>}
            <Button
              variant="quiet"
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
              onPress={() => (a < 0 ? go(n) : go("Account", a))}
            >
              <Icon size={17} />
              {n}
              {n === "Requests" && s.pending.length > 0 && (
                <b className="end">{s.pending.length}</b>
              )}
            </Button>
          </Stack>
        );
      })}
    </>
  );
  const actions = (
    <div className="quick">
      {moves.map((name, i) => {
        const Icon = ops[i];
        return (
          <Button
            variant="quiet"
            key={name}
            onPress={() => {
              show("");
              edit(payment(name, account));
            }}
          >
            <Icon size={17} />
            {name}
          </Button>
        );
      })}
    </div>
  );
  const transfer = draft?.action === "Transfer",
    out = transfer || draft?.action === "Send";
  return (
    <div id="bank">
      <aside>
        <div className="row logo">
          <Orbit size={26} />
          Meridian
        </div>
        <div className="org">Meridian Labs, Inc.</div>
        {nav}
        <div className="row person">
          <Avatar name="Aarav Rao" />
          <div>
            Aarav Rao<small>Administrator</small>
          </div>
        </div>
      </aside>
      <div className="financeMain" ref={view}>
        <header>
          <Button
            className="menu btn"
            variant="quiet"
            aria-label="Navigation"
            onPress={() => show("Navigation")}
          >
            <Menu size={18} />
          </Button>
          <label className="find">
            <Search size={18} />
            <input
              className="lu-field"
              type="search"
              placeholder="Search transactions"
              aria-label="Search transactions"
              ref={field}
              value={q}
              onChange={(e) => {
                go("Transactions");
                search(e.target.value);
              }}
            />
          </label>
          <Button className="btn" onPress={() => show("Move money")}>
            Move money
            <ChevronDown size={16} />
          </Button>
        </header>
        <h1>
          {home
            ? "Welcome, Aarav"
            : page === "Account"
              ? accounts[account] + " ••" + numbers[account]
              : page}
        </h1>
        {page === "Cards" ? (
          <div className="cardgrid">
            {holders.map((name, i) => {
              const Icon = s.locked[i] ? LockOpen : Lock;
              return (
                <section key={name}>
                  <div className="plastic">
                    <div className="between">
                      <Orbit size={28} />
                      DEBIT
                    </div>
                    <strong>••••　••••　••••　{cards[i]}</strong>
                    {name}
                  </div>
                  <div className="between">
                    {s.locked[i] ? "Locked" : "Active"}
                    <Button
                      className="btn"
                      variant="secondary"
                      onPress={() => set(lock(s, i))}
                    >
                      <Icon size={16} />
                      {s.locked[i] ? "Unlock card" : "Lock card"}
                    </Button>
                  </div>
                </section>
              );
            })}
          </div>
        ) : page === "Requests" ? (
          <Stack>
            <Button
              className="btn"
              variant="secondary"
              onPress={() => edit(payment("Request", account))}
            >
              Request payment
            </Button>
            {!s.pending.length && (
              <div className="empty">No outstanding requests</div>
            )}
            {s.pending.map((r) => (
              <section className="between" key={r.id}>
                <div>
                  {r.name}
                  <small>
                    {date(r.age)} · {accounts[r.account]}
                  </small>
                </div>
                <strong>{cash(r.cents)}</strong>
                <Button className="btn" onPress={() => set(save(s, r))}>
                  Mark received
                </Button>
              </section>
            ))}
          </Stack>
        ) : (
          <>
            {overview && (
              <>
                {actions}
                <div className="overview">
                  <section>
                    <div className="between">
                      <h2>{home ? "Total balance" : "Available balance"}</h2>
                      <Select
                        label="Balance period"
                        options={ranges.map(period)}
                        value={period(range)}
                        onChange={(v) => {
                          const n = ranges[ranges.map(period).indexOf(v)];
                          span(n);
                          seek(n);
                        }}
                      />
                    </div>
                    <div className="total">{cash(balance(s, account))}</div>
                    <div className="flows">
                      {["Money in", "Money out"].map((title, i) => (
                        <div key={title}>
                          <small>{title}</small>
                          {cash(
                            Math.abs(
                              flow.reduce(
                                (n, r) =>
                                  n + (r.cents > 0 === !i ? r.cents : 0),
                                0,
                              ),
                            ),
                          )}
                        </div>
                      ))}
                    </div>
                    <TrendChart
                      area="minimum"
                      dashedGrid
                      tickSpacing={94}
                      maxTicks={4}
                      label="Balance history"
                      data={trend(s, account, range)}
                      selected={cursor}
                      onSelect={seek}
                      unit="USD"
                    />
                  </section>
                  <section className="accountbox">
                    <h2>Accounts</h2>
                    {accounts.map((a, i) => {
                      const Icon = symbols[i];
                      return (
                        <Button
                          variant="quiet"
                          key={a}
                          onPress={() => go("Account", i)}
                        >
                          <span className="coin">
                            <Icon size={17} />
                          </span>
                          <span>
                            {a}
                            <small>••{numbers[i]}</small>
                          </span>
                          <strong className="end">{cash(balance(s, i))}</strong>
                        </Button>
                      );
                    })}
                  </section>
                </div>
              </>
            )}
            {home ? (
              <div className="between">
                <h2>Recent transactions</h2>
                <Button
                  variant="quiet"
                  className="more"
                  onPress={() => go("Transactions")}
                >
                  View all
                </Button>
              </div>
            ) : (
              <div className="filters">
                {overview ? (
                  <h2>Transactions</h2>
                ) : (
                  <Select
                    label="Account"
                    options={["All accounts", ...accounts]}
                    value={accounts[account] ?? "All accounts"}
                    onChange={(v) => choose(accounts.indexOf(v))}
                  />
                )}
                <Select
                  label="Type"
                  value={kind}
                  options={["All types", ...new Set(items.map((r) => r.kind))]}
                  onChange={filter}
                />
              </div>
            )}
            <div className="log">
              <div className="entry labels">
                <span>Date</span>
                <span>Description</span>
                <span>Type</span>
                <span>Account</span>
                <span className="end">Amount</span>
              </div>
              {list.map((r) => (
                <Button
                  key={r.id}
                  variant="quiet"
                  className="entry"
                  onPress={() => inspect(r)}
                >
                  <span>{date(r.age)}</span>
                  <span className="row">
                    <span className="coin">{r.name[0]}</span>
                    <strong>{r.name}</strong>
                  </span>
                  <span>{r.kind}</span>
                  <span>
                    {accounts[r.account]} · {numbers[r.account]}
                  </span>
                  <strong className={"end " + (r.cents > 0 ? "credit" : "")}>
                    {r.cents > 0 ? "+" : ""}
                    {cash(r.cents)}
                  </strong>
                </Button>
              ))}
              {!list.length && (
                <div className="empty">No matching transactions</div>
              )}
            </div>
          </>
        )}
      </div>
      {modal && (
        <Dialog title={modal} onClose={close}>
          <Stack>{modal === "Navigation" ? nav : actions}</Stack>
        </Dialog>
      )}
      {detail && (
        <Dialog title="Transaction details" onClose={close}>
          <Stack>
            <small>
              {date(detail.age)}, 2026 · {detail.kind}
            </small>
            <strong>{cash(detail.cents)}</strong>
            {detail.name}
            <p>
              {accounts[detail.account]} ••{numbers[detail.account]}
            </p>
            <Field
              label="Memo"
              maxLength={140}
              value={detail.memo}
              onChange={(e) => inspect({ ...detail, memo: e.target.value })}
            />
            <Button
              onPress={() => {
                set(save(s, detail));
                close();
              }}
            >
              Save memo
            </Button>
          </Stack>
        </Dialog>
      )}
      {draft && (
        <Dialog title={draft.action + " money"} onClose={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const next = record(s, draft);
              if (typeof next === "string") return report(next);
              set(next);
              go(draft.action === "Request" ? "Requests" : "Transactions");
            }}
          >
            <Stack>
              <small>
                Simulation only · No money or messages will be sent.
              </small>
              <Select
                label={out ? "From" : "To"}
                options={accounts}
                value={accounts[draft.from]}
                onChange={(v) => edit({ ...draft, from: accounts.indexOf(v) })}
              />
              <small>{cash(balance(s, draft.from))} available</small>
              {transfer ? (
                <Select
                  label="To"
                  options={accounts}
                  value={accounts[draft.to]}
                  onChange={(v) => edit({ ...draft, to: accounts.indexOf(v) })}
                />
              ) : (
                <Field
                  label={out ? "Recipient" : "Payer"}
                  maxLength={50}
                  value={draft.who}
                  onChange={(e) => edit({ ...draft, who: e.target.value })}
                />
              )}
              <CurrencyField
                label="Amount (USD)"
                value={draft.amount}
                onChange={(amount) => edit({ ...draft, amount })}
              />
              <Field
                label="Memo"
                maxLength={140}
                value={draft.memo}
                onChange={(e) => edit({ ...draft, memo: e.target.value })}
              />
              {error && <p role="alert">{error}</p>}
              <Button type="submit">Record {draft.action.toLowerCase()}</Button>
            </Stack>
          </form>
        </Dialog>
      )}
    </div>
  );
}
