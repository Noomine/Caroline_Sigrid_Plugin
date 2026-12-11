import { describe, expect, test } from "vitest";
import urlBuilder from "../src/urlBuilder";

describe("url builder tests", () => {
  test("Given valid url props for architecture then valid url is built", () => {
    const expected =
      "https://sigrid-says.com/rest/analysis-results/api/v1/architecture-quality/ucll/team-04-plugins?endDate=2026-11-27";

    const url = urlBuilder({
      host: "https://sigrid-says.com",
      accountName: "ucll",
      system: "team-04-plugins",
      type: "architecture",
      endDate: "2026-11-27",
      now: new Date(),
    });

    expect(url).toEqual(expected);
  });

  test("Given valid url props for architecture without end date then valid url is built", () => {
    const expected =
      "https://sigrid-says.com/rest/analysis-results/api/v1/architecture-quality/ucll/team-04-plugins";

    const url = urlBuilder({
      host: "https://sigrid-says.com",
      accountName: "ucll",
      system: "team-04-plugins",
      type: "architecture",
      now: new Date(),
    });

    expect(url).toEqual(expected);
  });


});
