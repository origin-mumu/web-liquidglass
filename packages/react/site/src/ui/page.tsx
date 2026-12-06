import type { ReactNode } from "react";

import { useText, type Text } from "../i18n";

export function Page({ title, lead, children }: { title: Text; lead: Text; children: ReactNode }) {
  const t = useText();
  return (
    <article className="page">
      <header>
        <h1>{t(...title)}</h1>
        <p className="lead">{t(...lead)}</p>
      </header>
      {children}
    </article>
  );
}

export interface Prop {
  name: string;
  type: string;
  default?: string;
  description: Text;
}

export function Props({ rows }: { rows: Prop[] }) {
  const t = useText();
  return (
    <div className="props">
      <table>
        <thead>
          <tr>
            <th>{t("Prop", "属性")}</th>
            <th>{t("Type", "类型")}</th>
            <th>{t("Default", "默认值")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
                <p>{t(...row.description)}</p>
              </td>
              <td>
                <code>{row.type}</code>
              </td>
              <td>{row.default ? <code>{row.default}</code> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
