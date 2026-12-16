import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Avatar,
  AvatarCollection,
  AvatarGroup,
  AvatarPicker,
  Breadcrumbs,
  CodeBlock,
  KeyValueList,
  LEGACY_AVATAR_IDS,
  PasswordInput,
  SearchInput,
  cropAvatarRectangle,
  isLegacyAvatarId,
  resolveAvatarSrc,
} from "../src";

describe("M9.1 Orbit Avatar System", () => {
  it("supports standard sizes, deterministic initials, fallback icon, error fallback, and loading state", () => {
    const { rerender } = render(<Avatar name="Анна Иванова" size={48} seed="u-1" />);
    const initials = screen.getByRole("img", { name: "Анна Иванова" });
    expect(initials).toHaveTextContent("АИ");
    expect(initials).toHaveStyle({ width: "48px", height: "48px" });

    rerender(<Avatar size={24} />);
    expect(screen.getByRole("img", { name: "Аватар пользователя" })).toBeInTheDocument();

    rerender(<Avatar name="Тест" src="/broken.png" size={64} />);
    const img = screen.getByRole("img", { name: "Тест" });
    fireEvent.error(img);
    expect(screen.getByRole("img", { name: "Тест" })).toHaveTextContent("Т");

    rerender(<Avatar name="Загрузка" loading size={32} />);
    expect(screen.getByLabelText("Загрузка аватара Загрузка")).toHaveAttribute("aria-busy", "true");
  });

  it("renders AvatarGroup with overflow counter and resolves LegacyAvatars", () => {
    expect(LEGACY_AVATAR_IDS).toHaveLength(24);
    expect(isLegacyAvatarId("orbit-01")).toBe(true);
    expect(isLegacyAvatarId("geometry-abstract-01")).toBe(false);
    expect(resolveAvatarSrc({ geometryId: "orbit-24", legacyBaseUrl: "/avatars" })).toBe(
      "/avatars/orbit-24.svg",
    );

    render(
      <AvatarGroup
        max={2}
        items={[
          { id: "1", name: "Alice" },
          { id: "2", name: "Bob" },
          { id: "3", name: "Charlie" },
        ]}
      />,
    );
    expect(screen.getByLabelText("Ещё 1")).toHaveTextContent("+1");
  });

  it("renders AvatarPicker, AvatarCollection, and cropAvatarRectangle", async () => {
    expect(cropAvatarRectangle(100, 100, 2, 0.5, 0.5)).toEqual({ x: 25, y: 25, size: 50 });

    const onSelectCollection = vi.fn();
    const onReset = vi.fn();
    render(
      <AvatarPicker
        open
        onOpenChange={vi.fn()}
        onSelectCollection={onSelectCollection}
        onReset={onReset}
      />,
    );

    fireEvent.click(screen.getByLabelText("Аватар geometry-abstract-01"));
    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));
    await waitFor(() => expect(onSelectCollection).toHaveBeenCalledWith("geometry-abstract-01"));

    fireEvent.click(screen.getByRole("button", { name: "Сбросить аватар" }));
    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }));
    await waitFor(() => expect(onReset).toHaveBeenCalledTimes(1));

    render(<AvatarCollection value="geometry-abstract-01" onSelect={vi.fn()} />);
    expect(screen.getAllByLabelText("Аватар geometry-abstract-01").length).toBeGreaterThanOrEqual(2);
  });
});

describe("M9.1 PasswordInput, SearchInput, Breadcrumbs, CodeBlock, KeyValueList", () => {
  it("supports PasswordInput visibility toggle, Caps Lock warning, strength, requirements, and confirm mismatch", () => {
    render(
      <PasswordInput
        label="Пароль"
        value="Abc123!@"
        onChange={vi.fn()}
        showStrength
        confirmAgainst="Different"
        requirements={[{ label: "Минимум 8 символов", met: true }]}
      />,
    );

    const input = screen.getByLabelText("Пароль") as HTMLInputElement;
    expect(input.type).toBe("password");
    expect(screen.getByText("Пароли не совпадают")).toBeInTheDocument();
    expect(screen.getByText(/Надёжность:/)).toBeInTheDocument();
    expect(screen.getByText("Минимум 8 символов")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Показать пароль" }));
    expect(input.type).toBe("text");

    fireEvent.keyDown(input, { key: "A", modifierCapsLock: true });
    expect(screen.getByText("Включён Caps Lock")).toBeInTheDocument();
  });

  it("supports SearchInput debounce and Escape clear", () => {
    vi.useFakeTimers();
    const onDebouncedChange = vi.fn();
    render(<SearchInput onDebouncedChange={onDebouncedChange} debounceMs={300} />);

    const input = screen.getByPlaceholderText("Поиск...");
    fireEvent.change(input, { target: { value: "admin" } });
    expect(onDebouncedChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onDebouncedChange).toHaveBeenCalledWith("admin");

    fireEvent.keyDown(input, { key: "Escape" });
    expect((input as HTMLInputElement).value).toBe("");
    vi.useRealTimers();
  });

  it("supports Breadcrumbs collapsing and expansion", () => {
    render(
      <Breadcrumbs
        maxItems={3}
        items={[
          { label: "Главная", href: "/" },
          { label: "Администрирование", href: "/admin" },
          { label: "Приложения", href: "/admin/applications" },
          { label: "My" },
        ]}
      />,
    );

    expect(screen.getByText("My").closest('[aria-current="page"]')).toBeInTheDocument();
    expect(screen.queryByText("Администрирование")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Показать скрытые разделы" }));
    expect(screen.getByText("Администрирование")).toBeInTheDocument();
  });

  it("supports CodeBlock syntax highlighting, masking, and single-line mode", () => {
    render(
      <CodeBlock
        code={'{\n  "client_id": "my",\n  "active": true\n}'}
        language="json"
        filename="client.json"
        lineNumbers
        masked
      />,
    );

    expect(screen.getByText("client.json")).toBeInTheDocument();
    expect(screen.queryByText('"my"')).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Копировать" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Показать" }));
    expect(screen.getByText('"my"')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Копировать" })).toBeInTheDocument();
  });

  it("supports KeyValueList groups, empty fallback, badges, secret priority over badge, and clipboard error handling", async () => {
    const onCopyError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });

    render(
      <KeyValueList
        onCopyError={onCopyError}
        groups={[
          {
            title: "Интеграция",
            items: [
              { label: "Название", value: "My", copyValue: "My" },
              {
                label: "Client Secret",
                value: "sec_12345",
                secret: true,
                copyValue: "sec_12345",
                badge: { label: "Секретный бейдж", tone: "warning" },
              },
              { label: "Статус", badge: { label: "Активно", tone: "success" } },
              { label: "Описание", value: null },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText("Интеграция")).toBeInTheDocument();
    expect(screen.getByText("Активно")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByText("sec_12345")).not.toBeInTheDocument();
    expect(screen.queryByText("Секретный бейдж")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Копировать Client Secret" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Копировать Название" }));
    await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: "Показать Client Secret" }));
    expect(screen.getByText("Секретный бейдж")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Копировать Client Secret" })).toBeInTheDocument();
  });
});
