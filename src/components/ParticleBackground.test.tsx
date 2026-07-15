import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ParticleBackground } from "./ParticleBackground";

it("renders an inline decorative particle background", () => {
  render(<ParticleBackground />);

  expect(screen.getByLabelText("科技粒子背景")).toBeTruthy();
});
