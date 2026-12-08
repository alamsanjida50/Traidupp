import { describe, expect, it } from "vitest";
import { clampPhotoOffset, POSTER_WIDTH, POSTER_HEIGHT, TITLE_LIMIT } from "@/lib/professionalPoster";

describe("participant poster rules", () => {
  it("exports the requested 1080 by 1350 format", () => {
    expect(POSTER_WIDTH).toBe(1080);
    expect(POSTER_HEIGHT).toBe(1350);
  });
  it("limits job titles to 40 characters", () => { expect(TITLE_LIMIT).toBe(40); });
  it("keeps a cover-fit portrait inside the frame", () => {
    expect(clampPhotoOffset({ image: {} as CanvasImageSource, width: 600, height: 1200 }, 1, { x: 100, y: 1000 })).toEqual({ x: 0, y: 285 });
  });
  it("allows zoomed images to move without exposing blank edges", () => {
    expect(clampPhotoOffset({ image: {} as CanvasImageSource, width: 600, height: 630 }, 2, { x: -999, y: 999 })).toEqual({ x: -300, y: 315 });
  });
});