import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PasswordGate } from "./PasswordGate";

describe("PasswordGate", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
    cleanup();
  });

  it("renders the password prompt and hides children when no session exists", () => {
    const { container } = render(
      <PasswordGate>
        <div>workbench-secret</div>
      </PasswordGate>
    );

    expect(screen.getByRole("dialog", { name: "智算配置工具" })).toBeTruthy();
    expect(container.textContent).not.toContain("workbench-secret");
  });

  it("reveals children after the correct password is submitted", async () => {
    const user = userEvent.setup();
    render(
      <PasswordGate>
        <div>workbench-secret</div>
      </PasswordGate>
    );

    await user.type(screen.getByLabelText("访问密码"), "rjebgaigc");
    await user.click(screen.getByRole("button", { name: "进入" }));

    expect(await screen.findByText("workbench-secret")).toBeTruthy();
    expect(sessionStorage.getItem("ai-cluster-bom-gate:passed")).toBe("1");
  });

  it("shows an error after a wrong password and keeps the gate closed", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PasswordGate>
        <div>workbench-secret</div>
      </PasswordGate>
    );

    await user.type(screen.getByLabelText("访问密码"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "进入" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent ?? "").toMatch(/密码错误/);
    expect(container.textContent).not.toContain("workbench-secret");
  });

  it("skips the gate when an existing session flag is present", () => {
    sessionStorage.setItem("ai-cluster-bom-gate:passed", "1");

    render(
      <PasswordGate>
        <div>workbench-secret</div>
      </PasswordGate>
    );

    expect(screen.getByText("workbench-secret")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("disables the submit button while the input is empty", () => {
    render(
      <PasswordGate>
        <div>workbench-secret</div>
      </PasswordGate>
    );

    expect((screen.getByRole("button", { name: "进入" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
