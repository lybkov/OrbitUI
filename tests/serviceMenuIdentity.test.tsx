import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../src/components/Tooltip";
import { ServiceSwitcher } from "../src/components/ServiceSwitcher";
import { parseMenuResponse, parseSafeSvg } from "../src/components/serviceMenuUtils";

describe("serviceMenuUtils & ServiceSwitcher identity", () => {
  it("parses extended menu items while keeping backwards compatibility", () => {
    const parsed = parseMenuResponse({
      items: [
        {
          name: "Auth",
          url: "https://auth.lybkov.ru",
          icon: "shield-check",
          icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 2L2 7"/></svg>',
          app_id: "auth",
          accent_color: "#34D399",
          icon_light_url: "https://auth.lybkov.ru/api/v1/identity/resources/abc/light-icon.svg",
          icon_dark_url: "https://auth.lybkov.ru/api/v1/identity/resources/abc/dark-icon.svg",
        },
        {
          name: "Legacy",
          url: "https://legacy.lybkov.ru",
          icon: "server",
          icon_svg: '<svg viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="2"/></svg>',
        },
      ],
    });
    expect(parsed).toHaveLength(2);
    expect(parsed?.[0]).toMatchObject({
      name: "Auth",
      app_id: "auth",
      accent_color: "#34D399",
      icon_light_url: "https://auth.lybkov.ru/api/v1/identity/resources/abc/light-icon.svg",
      icon_dark_url: "https://auth.lybkov.ru/api/v1/identity/resources/abc/dark-icon.svg",
    });
    expect(parsed?.[1].app_id).toBeUndefined();
  });

  it("supports safe SVGs with non-24x24 viewBox and gradients while blocking XSS", () => {
    const safe = parseSafeSvg(
      '<svg viewBox="0 0 100 100"><defs><linearGradient id="g"><stop offset="0%" stop-color="#fff"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>',
    );
    expect(safe).not.toBeNull();
    expect(safe?.props.viewBox).toBe("0 0 100 100");

    expect(parseSafeSvg('<svg viewBox="0 0 24 24"><script>alert(1)</script></svg>')).toBeNull();
    expect(
      parseSafeSvg('<svg viewBox="0 0 24 24"><path d="M0 0" onclick="alert(1)"/></svg>')?.children[0]
        .props.onclick,
    ).toBeUndefined();
    expect(
      parseSafeSvg('<svg viewBox="0 0 24 24"><rect fill="url(https://evil.example/x)"/></svg>'),
    ).toBeNull();
  });

  it("renders AppIcon with individual icon and accent color in ServiceSwitcher", () => {
    render(
      <TooltipProvider>
        <ServiceSwitcher
        currentServiceUrl="https://my.lybkov.ru"
        items={[
          {
            name: "Auth",
            url: "https://auth.lybkov.ru",
            icon: "shield",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 2L2 7"/></svg>',
            app_id: "auth",
            accent_color: "#34D399",
            icon_light_url: "https://auth.lybkov.ru/api/v1/identity/resources/abc/light-icon.svg",
          },
          {
            name: "My",
            url: "https://my.lybkov.ru",
            icon: "heart",
            icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 21"/></svg>',
            app_id: "my",
            accent_color: "#0EA5B7",
          },
        ]}
        />
      </TooltipProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Сервисы" });
    fireEvent.click(trigger);

    const authBtn = screen.getByRole("button", { name: "Auth" });
    const authIcon = authBtn.querySelector('[data-app-id="auth"]');
    expect(authIcon).not.toBeNull();
    const img = authIcon?.querySelector("img");
    expect(img?.getAttribute("src")).toBe(
      "https://auth.lybkov.ru/api/v1/identity/resources/abc/light-icon.svg",
    );

    const myBtn = screen.getByRole("button", { name: "My" });
    const myIcon = myBtn.querySelector('[data-app-id="my"]');
    expect(myIcon).not.toBeNull();
  });
});
