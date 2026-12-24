import { Fragment } from "react";
import {
  AllocationRing,
  Button,
  Field,
  Dialog,
  Select,
  Stack,
  Switch,
  Avatar,
} from "@luma/web";
import { allocationColors } from "@luma/core";
import {
  Plus,
  Wallet,
  ArrowLeftRight,
  CheckCircle,
  CircleDashed,
  CreditCard,
  Banknote,
  Pencil,
} from "lucide-react";
import {
  months,
  seedBudget,
  useBudget,
  cats,
  accounts,
  money,
  reviews,
} from "../../playground-native/budget";
import { useWorkspace, useKeys } from "./useWorkspace";
import "./Spending.css";
const colors = [
    ...allocationColors("var(--brand)"),
    "var(--info)",
    "var(--warn)",
  ],
  pages = ["Transactions", "Budget", "Needs review", ...accounts];
export function Spending() {
  const [data, set] = useWorkspace("budget", seedBudget),
    b = useBudget(data, set),
    d = b.draft,
    plan = b.page === "Budget",
    groups = b.groups.filter((g) => g.v > 0);
  useKeys((k) => {
    if (k === "n") {
      b.start();
      return true;
    }
    if (k === "/" && !plan) {
      document.getElementById("ledgerSearch")?.focus();
      return true;
    }
  });
  function drill(i: number) {
    if (plan) b.go("Transactions", i);
    else b.filter(i);
    document.querySelector(".spendMain")?.scrollTo?.(0, 0);
  }
  return (
    <div className="spendApp">
      <aside>
        <h2>
          <Wallet size={22} />
          Spending
        </h2>
        {pages.map((v, i) => {
          const Icon = [
            ArrowLeftRight,
            Wallet,
            CheckCircle,
            CreditCard,
            CreditCard,
            Banknote,
          ][i];
          return (
            <Fragment key={v}>
              {i === 3 && <small>Accounts</small>}
              <Button
                variant={b.page === v ? "secondary" : "quiet"}
                onPress={() => b.go(v)}
              >
                <Icon size={17} />
                {v}
                {i === 2 && <span>{b.items.filter((t) => t.p).length}</span>}
              </Button>
            </Fragment>
          );
        })}
        <div className="spProfile">
          <Avatar name="Neha Shah" />
          <div>
            Neha Shah<small>Household</small>
          </div>
        </div>
      </aside>
      <div className="spendMain">
        <div className="spBar">
          <h2>{b.page}</h2>
          <Select
            label="Month"
            options={months}
            value={b.month}
            onChange={b.choose}
          />
          <Button onPress={() => b.start()}>
            <Plus size={17} />
            Add transaction
          </Button>
        </div>
        <div className="spCols">
          <div>
            {plan ? (
              <Stack>
                {b.values.map((v, i) => (
                  <div key={i}>
                    <div className="spBar">
                      <Button variant="quiet" onPress={() => drill(i)}>
                        {cats[i]}
                      </Button>
                      <Button
                        variant="quiet"
                        aria-label={"Edit monthly limit for " + cats[i]}
                        onPress={() => b.changeLimit(i)}
                      >
                        {money(v)} of {money(b.limits[i])}
                        <Pencil size={15} />
                      </Button>
                    </div>
                    <div className="spTrack">
                      <div
                        style={{
                          width: Math.min(100, (v / b.limits[i]) * 100) + "%",
                          background:
                            v > b.limits[i] ? "var(--danger)" : colors[i],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </Stack>
            ) : (
              <>
                <div className="spBar">
                  <Field
                    label="Search transactions"
                    type="search"
                    id="ledgerSearch"
                    value={b.q}
                    onChange={(e) => b.search(e.target.value)}
                  />
                  <Select
                    label="Category"
                    value={cats[b.cat] ?? "All categories"}
                    options={["All categories", ...cats]}
                    onChange={(v) => b.filter(cats.indexOf(v))}
                  />
                  <Select
                    label="Review"
                    value={reviews[b.review]}
                    options={reviews}
                    onChange={(v) => b.check(reviews.indexOf(v))}
                  />
                </div>
                {b.list.map((t, i) => {
                  const Mark = t.p ? CircleDashed : CheckCircle;
                  return (
                    <Fragment key={t.id}>
                      {b.list[i - 1]?.date !== t.date && (
                        <div className="spDay">
                          {new Date(t.date + "T12:00").toLocaleDateString(
                            "en-US",
                            { weekday: "long", month: "short", day: "numeric" },
                          )}
                          <span>
                            {money(
                              b.list
                                .filter((x) => x.date === t.date)
                                .reduce(
                                  (n, x) => n + (x.c === 7 ? x.v : -x.v),
                                  0,
                                ),
                            )}
                          </span>
                        </div>
                      )}
                      <div className="spRow">
                        <button onClick={() => b.start(t)}>
                          <Avatar name={t.name} />
                          <span>
                            {t.name}
                            <small>{accounts[t.a]}</small>
                          </span>
                          <small>{cats[t.c]}</small>
                          <strong
                            style={{
                              color: t.c === 7 ? "var(--success)" : undefined,
                            }}
                          >
                            {money(t.c === 7 ? t.v : -t.v)}
                          </strong>
                        </button>
                        <Button
                          variant="quiet"
                          aria-label={
                            (t.p ? "Mark reviewed " : "Flag ") + t.name
                          }
                          onPress={() => b.toggle(t)}
                        >
                          <Mark size={17} />
                        </Button>
                      </div>
                    </Fragment>
                  );
                })}
                {!b.list.length && (
                  <Button variant="quiet" onPress={() => b.go("Transactions")}>
                    No transactions · Clear filters
                  </Button>
                )}
              </>
            )}
          </div>
          <div className="spTotals">
            <div className="spBar">
              <h3>Spending</h3>
              <small>{(plan ? b.items : b.list).length} records</small>
            </div>
            <AllocationRing
              label="Spending by category"
              data={groups.map(({ v, i }) => ({
                label: cats[i],
                value: v,
                color: colors[i],
              }))}
              onSelect={(i) => drill(groups[i].i)}
            >
              <small>Total spent</small>
              {money(b.spent)}
            </AllocationRing>
            {groups.map(({ v, i }) => (
              <Button key={i} variant="quiet" onPress={() => drill(i)}>
                <i style={{ background: colors[i] }} />
                {cats[i]}
                <span>{money(v)}</span>
              </Button>
            ))}
            <hr />
            {(plan
              ? [
                  [
                    b.left < 0 ? "Over budget" : "Left to spend",
                    Math.abs(b.left),
                  ],
                ]
              : [
                  ["Income", b.income],
                  ["Net cash flow", b.income - b.spent],
                ]
            ).map(([name, v]) => (
              <div className="spBar" key={name}>
                {name}
                <strong>{money(+v)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
      {(d || b.limit >= 0) && (
        <Dialog
          title={
            d
              ? d.id
                ? "Transaction details"
                : "Add transaction"
              : cats[b.limit]
          }
          onClose={b.close}
        >
          <Stack>
            {d && (
              <Field
                label="Merchant"
                maxLength={48}
                value={d.name}
                onChange={(e) => b.edit({ ...d, name: e.target.value })}
              />
            )}
            <Field
              label={d ? "Amount (₹)" : cats[b.limit] + " monthly limit (₹)"}
              inputMode="decimal"
              value={b.amount}
              onChange={(e) => b.price(e.target.value)}
            />
            {d && (
              <>
                <Field
                  label="Date"
                  type="date"
                  min="2026-10-01"
                  max="2026-12-31"
                  value={d.date}
                  onChange={(e) => b.edit({ ...d, date: e.target.value })}
                />
                <div className="spPair">
                  <Select
                    label="Category"
                    options={cats}
                    value={cats[d.c]}
                    onChange={(v) => b.edit({ ...d, c: cats.indexOf(v) })}
                  />
                  <Select
                    label="Account"
                    options={accounts}
                    value={accounts[d.a]}
                    onChange={(v) => b.edit({ ...d, a: accounts.indexOf(v) })}
                  />
                </div>
                <Field
                  label="Note"
                  value={d.note}
                  onChange={(e) => b.edit({ ...d, note: e.target.value })}
                />
                <Switch
                  label="Needs review"
                  checked={d.p}
                  onChange={(p) => b.edit({ ...d, p })}
                />
                {d.c !== 7 && (
                  <Switch
                    label="Split expense"
                    checked={!!b.split}
                    onChange={b.divide}
                  />
                )}
                {b.split && (
                  <>
                    <Select
                      label="Second category"
                      value={cats[b.c2]}
                      options={cats.slice(0, 7)}
                      onChange={(v) => b.assign(cats.indexOf(v))}
                    />
                    <Field
                      label="Second amount"
                      value={b.other}
                      onChange={(e) => b.second(e.target.value)}
                    />
                    <p>
                      {+b.other >= +b.amount
                        ? "Second amount must be smaller than the total."
                        : money(+b.amount - +b.other) + " in " + cats[d.c]}
                    </p>
                  </>
                )}
              </>
            )}
            <Button disabled={!b.ok} onPress={b.save}>
              Save changes
            </Button>
            {!!d?.id && (
              <Button variant="destructive" onPress={b.remove}>
                {b.confirm ? "Confirm deletion" : "Delete transaction"}
              </Button>
            )}
          </Stack>
        </Dialog>
      )}
    </div>
  );
}
